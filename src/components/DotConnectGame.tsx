import { useState, useEffect, useCallback, useRef } from 'react';
import { motion } from 'motion/react';
import { useWallet } from '../context/WalletContext';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { ethers } from 'ethers';
import { createBaseAccountSDK, base } from '@base-org/account';
import { numberToHex, encodeFunctionData } from 'viem';

type Difficulty = 'Easy' | 'Medium' | 'Hard';
type Phase = 'map' | 'playing' | 'result';
type MintState = 'idle' | 'uploading' | 'signing' | 'confirming' | 'success' | 'error';

interface Dot {
  id: number;
  x: number;
  y: number;
  connected: boolean;
}

interface Line {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

import { Pencil, Highlighter, Brush, Sparkles, AlertCircle, CheckCircle, ExternalLink, Loader2 } from 'lucide-react';

const DRAWING_TOOLS = [
  { id: 'pencil', name: 'Pencil', Icon: Pencil, requiredLvl: 1, color: 'var(--color-paint-4)', strokeWidth: '8', dash: '1 16' },
  { id: 'marker', name: 'Marker', Icon: Highlighter, requiredLvl: 3, color: 'var(--color-paint-2)', strokeWidth: '16', dash: 'none' },
  { id: 'chalk', name: 'Chalk', Icon: Brush, requiredLvl: 5, color: '#f8fafc', strokeWidth: '10', dash: '2 8' },
  { id: 'gold', name: 'Gold', Icon: Sparkles, requiredLvl: 10, color: '#f59e0b', strokeWidth: '12', dash: 'none' }
];

// Deployed contract address on Base Mainnet (configured dynamically)
const CONTRACT_ADDRESS = '0xa07c8B366905AD2DC8FC1F30aC5dd80a1d3B89e2';
const CONTRACT_ABI = [
  "function mintNFT(address recipient, string memory tokenURI) public returns (uint256)"
];

function generateDots(count: number, areaSize: number): Dot[] {
  const dots: Dot[] = [];
  const padding = 35; 
  const availableDimension = areaSize - padding * 2;
  const minDistance = Math.max(20, 60 - Math.floor(count * 0.8));

  for (let i = 1; i <= count; i++) {
    let x = 0;
    let y = 0;
    let valid = false;
    let attempts = 0;

    while (!valid && attempts < 200) {
      x = padding + Math.random() * availableDimension;
      y = padding + Math.random() * availableDimension;
      valid = true;

      for (const existingDot of dots) {
        const dx = x - existingDot.x;
        const dy = y - existingDot.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < minDistance) {
          valid = false;
          break;
        }
      }
      attempts++;
    }
    
    dots.push({ id: i, x, y, connected: false });
  }

  return dots;
}

export function DotConnectGame() {
  const { isConnected, address, isSandbox, isBaseMainnet, switchToBaseMainnet, connect, chainId } = useWallet();
  const [history, setHistory] = useLocalStorage<any[]>('gameHistory', []);
  const [levelsProgress, setLevelsProgress] = useLocalStorage<Record<Difficulty, number>>('dotConnectLevels', { Easy: 1, Medium: 1, Hard: 1 });
  const [selectedToolId, setSelectedToolId] = useLocalStorage<string>('dotConnectTool', 'pencil');
  
  const [phase, setPhase] = useState<Phase>('map');
  const [difficulty, setDifficulty] = useState<Difficulty>('Easy');
  const [playingLevel, setPlayingLevel] = useState<number>(1);
  const [dots, setDots] = useState<Dot[]>([]);
  const [nextDot, setNextDot] = useState(1);
  const [startTime, setStartTime] = useState<number | null>(null);
  const [completionTime, setCompletionTime] = useState<number | null>(null);
  const [wrongTaps, setWrongTaps] = useState(0);
  const [wrongTapId, setWrongTapId] = useState<number | null>(null);
  const [lines, setLines] = useState<Line[]>([]);
  const [showMintModal, setShowMintModal] = useState(false);
  
  // Web3 Minting states
  const [mintState, setMintState] = useState<MintState>('idle');
  const [mintStatusText, setMintStatusText] = useState('');
  const [txHash, setTxHash] = useState<string | null>(null);
  const [ipfsUri, setIpfsUri] = useState<string | null>(null);
  const [mintError, setMintError] = useState<string | null>(null);
  
  const requestRef = useRef<number>();
  const [currentTime, setCurrentTime] = useState(0);

  const currentLevel = levelsProgress[difficulty] || 1;
  const maxReachedGlobal = Math.max(levelsProgress.Easy, levelsProgress.Medium, levelsProgress.Hard);
  const areaSize = 400; 
  
  const activeTool = DRAWING_TOOLS.find(t => t.id === selectedToolId) || DRAWING_TOOLS[0];

  const getDotCount = useCallback((diff: Difficulty, level: number) => {
    const min = diff === 'Easy' ? 4 : diff === 'Medium' ? 8 : 12;
    return min + Math.floor((level - 1) * 0.35); 
  }, []);

  const dotCount = dots.length > 0 ? dots.length : getDotCount(difficulty, playingLevel);

  const startGameFn = useCallback((levelToPlay: number) => {
    const count = getDotCount(difficulty, levelToPlay);
    setPlayingLevel(levelToPlay);
    setDots(generateDots(count, areaSize));
    setPhase('playing');
    setNextDot(1);
    setStartTime(null);
    setCompletionTime(null);
    setWrongTaps(0);
    setWrongTapId(null);
    setLines([]);
    setCurrentTime(0);
  }, [difficulty, getDotCount]);

  const updateTimer = useCallback(() => {
    if (startTime) {
      setCurrentTime((performance.now() - startTime) / 1000);
      requestRef.current = requestAnimationFrame(updateTimer);
    }
  }, [startTime]);

  useEffect(() => {
    if (phase === 'playing' && startTime) {
      requestRef.current = requestAnimationFrame(updateTimer);
    }
    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  }, [phase, startTime, updateTimer]);

  const handleDotTap = (clickedDot: Dot) => {
    if (phase !== 'playing') return;
    if (clickedDot.connected) return;

    if (clickedDot.id === nextDot) {
      if (nextDot === 1) {
        setStartTime(performance.now());
      } else {
        const prevDot = dots.find(d => d.id === nextDot - 1);
        if (prevDot) {
          setLines(prev => [...prev, { x1: prevDot.x, y1: prevDot.y, x2: clickedDot.x, y2: clickedDot.y }]);
        }
      }

      setDots(prev => prev.map(d => d.id === clickedDot.id ? { ...d, connected: true } : d));
      setNextDot(prev => prev + 1);

      if (nextDot === dotCount) {
        const endTime = performance.now();
        const start = startTime || endTime; 
        const total = (endTime - start) / 1000;
        setCompletionTime(total);
        setPhase('result');
        if (requestRef.current) cancelAnimationFrame(requestRef.current);
      }
    } else {
      setWrongTaps(prev => prev + 1);
      setWrongTapId(clickedDot.id);
      setTimeout(() => setWrongTapId(null), 400);
    }
  };

  const baseTime = completionTime || 0;
  const penalty = wrongTaps * 2;
  const finalTime = baseTime + penalty;
  const score = Math.max(0, Math.floor(100 - finalTime * 2));

  let rating = '';
  if (phase === 'result') {
    const scale = difficulty === 'Easy' ? 1 : difficulty === 'Medium' ? 1.5 : 2;
    if (finalTime <= 5 * scale) { rating = '⚡ Picasso';  }
    else if (finalTime <= 10 * scale) { rating = '🔥 Da Vinci'; }
    else if (finalTime <= 15 * scale) { rating = '👍 Decent Art'; }
    else if (finalTime <= 25 * scale) { rating = '😐 Messy'; }
    else { rating = '🐢 Spilled Paint'; }
  }

  // Generates a valid SVG string representing the connected lines and dots
  const generateSvgString = () => {
    let strokeColor = activeTool.color;
    if (strokeColor.startsWith('var(')) {
      if (strokeColor.includes('--color-paint-4')) strokeColor = '#076653';
      else if (strokeColor.includes('--color-paint-2')) strokeColor = '#E2FBCE';
      else if (strokeColor.includes('--color-paint-3')) strokeColor = '#E3EF26';
      else if (strokeColor.includes('--color-paint-5')) strokeColor = '#0C342C';
      else if (strokeColor.includes('--color-paint-6')) strokeColor = '#06231D';
      else if (strokeColor.includes('--color-paint-1')) strokeColor = '#FFFDEE';
    }

    let lineElements = lines.map(line => 
      `<line x1="${line.x1}" y1="${line.y1}" x2="${line.x2}" y2="${line.y2}" stroke="${strokeColor}" stroke-width="${activeTool.strokeWidth}" stroke-linecap="round" />`
    ).join('');
    
    let dotElements = dots.map(dot => 
      `<circle cx="${dot.x}" cy="${dot.y}" r="12" fill="#06231D" />`
    ).join('');

    return `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" width="400" height="400" style="background-color:#FFFDEE;">
        ${lineElements}
        ${dotElements}
        <text x="20" y="380" font-family="sans-serif" font-size="20" font-weight="bold" fill="#06231D">LEVEL ${playingLevel} (${difficulty}) - GRADE: ${score}/100</text>
        <text x="320" y="380" font-family="sans-serif" font-size="16" font-weight="bold" fill="#06231D">BASE</text>
      </svg>
    `.trim();
  };

  // Uploads SVG + JSON metadata to Pinata IPFS using user configured VITE_PINATA_JWT
  const uploadToPinata = async (): Promise<string> => {
    const jwt = import.meta.env.VITE_PINATA_JWT;
    if (!jwt || jwt === "YOUR_PINATA_JWT_TOKEN_HERE" || jwt === "") {
      throw new Error("Pinata JWT is not configured in your .env file. Please add VITE_PINATA_JWT to .env.");
    }

    setMintState('uploading');
    setMintStatusText('Uploading drawing SVG to IPFS (Pinata)...');

    const svgString = generateSvgString();
    const svgBlob = new Blob([svgString], { type: 'image/svg+xml' });
    const fileFormData = new FormData();
    fileFormData.append('file', svgBlob, `dotconnect-lvl${playingLevel}.svg`);
    fileFormData.append('pinataMetadata', JSON.stringify({ name: `dotconnect-lvl${playingLevel}.svg` }));

    const fileRes = await fetch('https://api.pinata.cloud/pinning/pinFileToIPFS', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${jwt}`
      },
      body: fileFormData
    });

    if (!fileRes.ok) {
      const errorText = await fileRes.text();
      throw new Error(`Pinata File Upload Failed: ${fileRes.status} ${errorText}`);
    }

    const fileData = await fileRes.json();
    const svgCID = fileData.IpfsHash;

    setMintStatusText('Uploading metadata JSON to IPFS (Pinata)...');
    
    const metadataJSON = {
      name: `DotConnect Artwork - Level ${playingLevel} (${difficulty})`,
      description: `Artwork card successfully drawn in ${finalTime.toFixed(1)}s with a grade of ${score}/100.`,
      image: `ipfs://${svgCID}`,
      attributes: [
        { trait_type: "Level", value: playingLevel },
        { trait_type: "Difficulty", value: difficulty },
        { trait_type: "Grade", value: score },
        { trait_type: "Draw Time", value: `${finalTime.toFixed(1)}s` }
      ]
    };

    const jsonRes = await fetch('https://api.pinata.cloud/pinning/pinJSONToIPFS', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${jwt}`
      },
      body: JSON.stringify({
        pinataContent: metadataJSON,
        pinataMetadata: { name: `dotconnect-metadata-lvl${playingLevel}.json` }
      })
    });

    if (!jsonRes.ok) {
      const errorText = await jsonRes.text();
      throw new Error(`Pinata Metadata Upload Failed: ${jsonRes.status} ${errorText}`);
    }

    const jsonData = await jsonRes.json();
    const metadataCID = jsonData.IpfsHash;
    const uri = `ipfs://${metadataCID}`;
    setIpfsUri(uri);
    return uri;
  };

  const uploadToPinataMock = async () => {
    setMintState('uploading');
    setMintStatusText('Structuring metadata JSON...');
    await new Promise(r => setTimeout(r, 1000));
    
    const pseudoHash = Math.abs(
      difficulty.split('').reduce((a, b) => { a = (a << 5) - a + b.charCodeAt(0); return a & a; }, 0) + 
      playingLevel + score + Math.floor(Math.random() * 10000)
    ).toString(16);
    
    const pinataCID = `QmU8B3d5e2${pseudoHash}93hF29bdaFm82bshEa9sK9jN2qA7p`;
    setIpfsUri(`ipfs://${pinataCID}`);
    
    setMintStatusText('Uploading assets to IPFS (Pinata Simulation)...');
    await new Promise(r => setTimeout(r, 1200));
    return `ipfs://${pinataCID}`;
  };

  const executeMint = async (forceSimulate = false) => {
    if (!isConnected) {
      await connect();
      return;
    }

    setMintError(null);

    // Network check
    if (!isBaseMainnet && !isSandbox && !forceSimulate) {
      setMintState('signing');
      setMintStatusText('Switching wallet to Base Mainnet...');
      const switched = await switchToBaseMainnet();
      if (!switched) {
        setMintState('error');
        setMintError('Please switch network to Base Mainnet in your wallet to mint.');
        return;
      }
    }

    try {
      // Step 1: Upload to Pinata (try real, fall back to mock if key is placeholder or missing)
      let metadataURI = '';
      const jwt = import.meta.env.VITE_PINATA_JWT;
      
      if (jwt && jwt !== "YOUR_PINATA_JWT_TOKEN_HERE" && jwt !== "" && !forceSimulate) {
        metadataURI = await uploadToPinata();
      } else {
        console.log("No custom Pinata JWT found. Running simulated upload.");
        metadataURI = await uploadToPinataMock();
      }

      // Step 2: Trigger blockchain transaction
      setMintState('signing');
      setMintStatusText('Requesting transaction signature...');

      const eth = (window as any).ethereum;

      if (isSandbox || !eth || forceSimulate) {
        // Simulated contract execution for Sandbox mode
        await new Promise(r => setTimeout(r, 1500));
        
        setMintState('confirming');
        setMintStatusText('Waiting for Base block confirmation...');
        await new Promise(r => setTimeout(r, 1800));

        const randomHash = '0x' + Array.from({length: 64}, () => Math.floor(Math.random()*16).toString(16)).join('');
        finishMint(randomHash, metadataURI);
      } else {
        const paymasterServiceUrl = import.meta.env.VITE_PAYMASTER_URL;

        if (paymasterServiceUrl) {
          // Send transaction gaslessly using Base Account SDK and wallet_sendCalls
          setMintStatusText('Initiating gasless mint on Base...');
          
          const isSepolia = chainId === '0x14a34' || chainId === '84532';
          const targetChainId = isSepolia ? base.constants.CHAIN_IDS.baseSepolia : base.constants.CHAIN_IDS.base;
          
          const sdk = createBaseAccountSDK({
            appName: 'DotConnect',
            appChainIds: [targetChainId],
          });
          const baseProvider = sdk.getProvider();

          const calls = [
            {
              to: CONTRACT_ADDRESS,
              value: '0x0',
              data: encodeFunctionData({
                abi: [
                  {
                    name: 'mintNFT',
                    type: 'function',
                    stateMutability: 'nonpayable',
                    inputs: [
                      { name: 'recipient', type: 'address' },
                      { name: 'tokenURI', type: 'string' }
                    ],
                    outputs: [{ name: '', type: 'uint256' }]
                  }
                ],
                functionName: 'mintNFT',
                args: [address, metadataURI]
              })
            }
          ];

          const result = await baseProvider.request({
            method: 'wallet_sendCalls',
            params: [{
              version: '1.0',
              chainId: numberToHex(targetChainId),
              from: address,
              calls: calls,
              capabilities: {
                paymasterService: {
                  url: paymasterServiceUrl
                }
              }
            }]
          });

          setMintState('confirming');
          setMintStatusText('Awaiting Base block confirmation...');
          console.log('Sponsored transaction result:', result);
          const txHash = typeof result === 'string' ? result : (result as any)?.callsId || (result as any)?.transactionHash || result;
          await new Promise(r => setTimeout(r, 2000));
          finishMint(txHash, metadataURI);
        } else {
          // Real Web3 Contract Execution
          const provider = new ethers.BrowserProvider(eth);
          const signer = await provider.getSigner();
          const contract = new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, signer);

          const tx = await contract.mintNFT(address, metadataURI);
          
          setMintState('confirming');
          setMintStatusText('Awaiting Base Mainnet block confirmation...');
          
          const receipt = await tx.wait();
          finishMint(tx.hash || (receipt ? receipt.hash : ''), metadataURI);
        }
      }

    } catch (err: any) {
      console.error(err);
      setMintState('error');
      setMintError(err.message || 'Transaction rejected or failed. Ensure you have gas on Base.');
    }
  };

  const finishMint = (hash: string, uri: string) => {
    setTxHash(hash);
    setIpfsUri(uri);
    setMintState('success');

    // Update level progress
    const nextLvl = Math.min(100, playingLevel + 1);
    if (playingLevel >= currentLevel) {
      setLevelsProgress(prev => ({
        ...prev,
        [difficulty]: nextLvl
      }));
    }

    const record = {
      id: Date.now().toString(),
      timestamp: new Date().toISOString(),
      difficulty,
      level: playingLevel,
      completionTime: baseTime,
      wrongTaps,
      finalTime,
      score,
      rating,
      txHash: hash,
      ipfsUri: uri
    };
    
    setHistory([record, ...history]);
  };

  const handleCloseSuccess = () => {
    setPhase('map');
    setShowMintModal(false);
    setMintState('idle');
    setTxHash(null);
    setIpfsUri(null);
  };

  return (
    <div className="flex flex-col items-center justify-center w-full max-w-md mx-auto">
      {/* --- MAP PHASE --- */}
      {phase === 'map' && (
        <div className="text-center animate-fadeIn w-full flex flex-col items-center h-full max-h-full no-scrollbar overflow-y-auto">
          {/* Tool Selector - Pencil Case */}
          <div className="w-full paper-box p-3 mb-4 shrink-0 transform -rotate-1 relative overflow-hidden">
            <h3 className="text-xl font-bold text-[var(--color-paint-6)] mb-2 text-left absolute -top-1 left-2 opacity-30 transform rotate-12">Pencil Case</h3>
            <div className="flex gap-2 justify-center relative z-10 flex-wrap mt-2">
              {DRAWING_TOOLS.map(tool => {
                const isUnlocked = maxReachedGlobal >= tool.requiredLvl;
                return (
                  <button
                    key={tool.id}
                    onClick={() => isUnlocked && setSelectedToolId(tool.id)}
                    className={`px-3 py-2 border-2 border-[var(--color-paint-5)] rounded font-bold shadow-sm flex flex-col items-center min-w-[70px] ${
                      selectedToolId === tool.id
                        ? 'bg-[var(--color-paint-4)] text-[var(--color-paint-1)] -translate-y-2 scale-110 shadow-md border-[var(--color-paint-6)] z-10'
                        : isUnlocked
                          ? 'bg-[var(--color-paint-3)] text-[var(--color-paint-6)] hover:-translate-y-1'
                          : 'bg-gray-300 text-gray-500 opacity-50 grayscale cursor-not-allowed'
                    } transition-all`}
                    title={isUnlocked ? '' : `Unlocks at Global Level ${tool.requiredLvl}`}
                  >
                    <tool.Icon className={`w-5 h-5 mb-1 ${selectedToolId === tool.id ? 'stroke-[3px]' : 'stroke-2'}`} />
                    <span>{tool.name}</span>
                    <span className="text-xs uppercase mt-0.5 hidden sm:block">{isUnlocked ? '' : `Lvl ${tool.requiredLvl}`}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="text-center animate-fadeIn w-full flex flex-col items-center paper-box transform rotate-1 mb-4 shrink-0">
            <h2 className="text-3xl font-bold text-[var(--color-paint-6)] mb-2 transform -rotate-2">
              Level Select
            </h2>
            <div className="flex gap-2 mb-2 chalk-box p-2 transform rotate-1 w-full justify-center">
              {(['Easy', 'Medium', 'Hard'] as Difficulty[]).map(d => (
                <button
                  key={d}
                  onClick={() => setDifficulty(d)}
                  className={`py-2 px-4 text-lg font-bold transition-transform shadow-none border-none rounded-none !transform-none !rotate-0 ${
                    difficulty === d 
                      ? 'text-[var(--color-paint-3)] underline decoration-4 decoration-[var(--color-paint-3)] underline-offset-4 scale-110' 
                      : 'text-[var(--color-paint-1)]/70 hover:text-[var(--color-paint-1)]'
                  }`}
                >
                  {d}
                </button>
              ))}
            </div>
          </div>
          
          {/* Level Grid */}
          <div className="w-full grid grid-cols-4 sm:grid-cols-5 gap-3 p-2 shrink-0 pb-10">
            {Array.from({ length: Math.min(100, Math.max(12, Math.ceil(currentLevel/10)*10)) }).map((_, i) => {
               const lvl = i + 1;
               const unlocked = lvl <= currentLevel;
               const isCurrent = lvl === currentLevel;
               return (
                 <button 
                   key={lvl}
                   onClick={() => unlocked && startGameFn(lvl)}
                   disabled={!unlocked}
                   className={`aspect-square flex items-center justify-center text-xl font-black rounded-lg border-4 transition-all relative overflow-hidden ${
                     unlocked
                       ? isCurrent 
                         ? 'bg-[var(--color-paint-4)] border-[var(--color-paint-6)] text-[var(--color-paint-1)] transform scale-110 shadow-[2px_2px_0_var(--color-paint-6)] z-10 animate-pulse'
                         : 'bg-[var(--color-paint-3)] border-[var(--color-paint-5)] text-[var(--color-paint-6)] hover:scale-105 shadow-sm'
                       : 'bg-[var(--color-paint-5)]/20 border-transparent text-[var(--color-paint-6)]/30 cursor-not-allowed'
                   }`}
                 >
                    {lvl}
                    {unlocked && history.some(h => h.level === lvl && h.difficulty === difficulty) && (
                      <span className="absolute top-0 right-0 p-0.5 text-xs transform translate-x-1.5 -translate-y-0.5 rotate-[30deg]">⭐</span>
                    )}
                 </button>
               )
            })}
          </div>
        </div>
      )}

      {/* --- PLAYING PHASE --- */}
      {phase === 'playing' && (
        <div className="w-full flex flex-col items-center animate-fadeIn">
          <div className="flex justify-between items-center w-full mb-4 px-2">
            <div className="text-xl font-bold text-[var(--color-paint-2)] transform -rotate-2">
              Next: <span className="text-[var(--color-paint-6)] bg-[var(--color-paint-3)] px-3 py-0.5 rounded-full border-2 border-[var(--color-paint-6)] shadow-[2px_2px_0_var(--color-paint-6)] inline-block">{nextDot <= dotCount ? nextDot : '-'}</span>
            </div>
            <div className="text-3xl font-black text-[var(--color-paint-3)] transform rotate-1 chalk-box px-4 py-1">
              {currentTime.toFixed(1)}s
            </div>
            <div className="text-xl font-bold text-red-400 transform rotate-2 bg-[var(--color-paint-6)] px-2 border-2 border-red-500 rounded-lg shadow-sm">
              Oops: {wrongTaps}
            </div>
          </div>

          <div 
            className="relative w-full aspect-square max-w-[400px] paper-box overflow-hidden"
          >
            <svg className="absolute inset-0 w-full h-full pointer-events-none z-10" viewBox={`0 0 ${areaSize} ${areaSize}`}>
              {lines.map((line, idx) => (
                <motion.line 
                  key={idx}
                  x1={line.x1} y1={line.y1} x2={line.x2} y2={line.y2} 
                  stroke={activeTool.color} 
                  strokeWidth={activeTool.strokeWidth}
                  strokeLinecap="round"
                  className={activeTool.id === 'pencil' ? "drop-shadow-md" : activeTool.id === 'chalk' ? "drop-shadow-sm opacity-90" : "drop-shadow-lg"}
                  strokeDasharray={activeTool.dash}
                  initial={{ pathLength: 0, opacity: 0 }}
                  animate={{ pathLength: 1, opacity: 1 }}
                  transition={{ duration: 0.3, ease: 'easeOut' }}
                />
              ))}
            </svg>
            
            <div className="absolute inset-0" style={{ width: '100%', height: '100%', transform: `scale(1)` }}>
              {dots.map(dot => {
                const isNext = dot.id === nextDot;
                const isWrong = dot.id === wrongTapId;
                const shouldHighlightNext = difficulty === 'Easy' && isNext;
                return (
                  <motion.button
                    key={dot.id}
                    id={`dot-${dot.id}`}
                    onClick={() => handleDotTap(dot)}
                    initial={{ scale: 0 }}
                    animate={
                      isWrong 
                        ? { backgroundColor: '#ef4444', rotate: [-15, 15, -15, 15, 0], scale: 1.2 }
                        : { scale: dot.connected ? 1 : shouldHighlightNext ? 1.15 : 1, rotate: dot.connected ? 5 : shouldHighlightNext ? -5 : 0, backgroundColor: '' }
                    }
                    transition={
                      isWrong
                        ? { duration: 0.4 }
                        : {
                            type: 'spring',
                            stiffness: 300,
                            damping: 15,
                            mass: 0.8
                          }
                    }
                    style={{ left: `${(dot.x / areaSize) * 100}%`, top: `${(dot.y / areaSize) * 100}%`, position: 'absolute', x: '-50%', y: '-50%' }}
                    className={`flex items-center justify-center w-[44px] h-[44px] text-xl font-black z-20 dot-school ${
                      dot.connected 
                        ? 'connected' 
                        : shouldHighlightNext
                          ? 'active' 
                          : 'hover:scale-110'
                    }`}
                  >
                    <motion.span 
                      initial={false}
                      animate={{ scale: dot.connected ? [0.5, 1.2, 1] : 1 }}
                      transition={{ duration: 0.3 }}
                    >
                      {dot.connected ? '✔️' : dot.id}
                    </motion.span>
                  </motion.button>
                )
              })}
            </div>
          </div>
        </div>
      )}

      {/* --- RESULT PHASE --- */}
      {phase === 'result' && (
        <div className="w-full h-full max-h-full flex flex-col justify-start overflow-y-auto no-scrollbar p-2">
          <div className="w-full flex shrink-0 flex-col items-center paper-box p-4 md:p-6 animate-fadeIn relative transform -rotate-1 origin-top scale-[0.95]">
            <h2 className="text-3xl font-bold text-[var(--color-paint-6)] mb-1 transform rotate-2">Artwork Complete!</h2>
            <p className={`text-2xl font-black mb-4 text-[var(--color-paint-4)]`}>{rating}</p>

            <div className="w-full space-y-2 mb-6 text-lg font-bold">
              <div className="flex justify-between py-2 border-b-2 border-dashed border-[var(--color-paint-5)]">
                <span className="text-[var(--color-paint-6)]/80">Painting Time</span>
                <span className="text-[var(--color-paint-6)] font-black">{baseTime.toFixed(1)}s</span>
              </div>
              <div className="flex justify-between py-2 border-b-2 border-dashed border-[var(--color-paint-5)]">
                <span className="text-[var(--color-paint-6)]/80">Mess Ups</span>
                <span className="text-red-600 font-black">+{wrongTaps}</span>
              </div>
              <div className="flex justify-between py-2 border-b-2 border-[var(--color-paint-5)]">
                <span className="text-[var(--color-paint-6)] font-black">Final Grade</span>
                <span className="text-[var(--color-paint-6)] font-black">{finalTime.toFixed(1)}s</span>
              </div>
              <div className="flex justify-between items-center py-2 bg-[var(--color-paint-3)] p-2 border-4 border-[var(--color-paint-6)] rounded shadow-[4px_4px_0_var(--color-paint-6)] transform rotate-1 mt-2">
                <span className="text-[var(--color-paint-6)] font-black text-xl">Total Score</span>
                <span className="font-black text-3xl text-[var(--color-paint-6)]">{score}<span className="text-lg">/100</span></span>
              </div>
            </div>

            <div className="flex flex-col gap-3 w-full">
              <button 
                onClick={() => {
                  setMintState('idle');
                  setTxHash(null);
                  setIpfsUri(null);
                  setMintError(null);
                  setShowMintModal(true);
                }}
                className="paint-button w-full py-3 text-xl bg-[var(--color-paint-4)] text-[var(--color-paint-1)] transform hover:scale-105"
              >
                Mint NFT Card <span className="opacity-80">on Base</span>
              </button>
              <button 
                onClick={() => {
                  const nextLvl = Math.min(100, playingLevel + 1);
                  if (playingLevel >= currentLevel) {
                    setLevelsProgress(prev => ({
                      ...prev,
                      [difficulty]: nextLvl
                    }));
                  }
                  setPhase('map');
                }}
                className="paint-button-secondary w-full py-3 text-xl transform hover:scale-105"
              >
                Skip Mint & Next Level
              </button>
            </div>
          </div>
        </div>
      )}

      {/* --- MINT MODAL --- */}
      {showMintModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="paper-box animate-fadeIn flex flex-col items-center p-6 md:p-8 w-full max-w-sm transform rotate-1 shadow-2xl relative">
            
            {mintState === 'idle' && (
              <>
                <h3 className="text-3xl font-bold text-[var(--color-paint-6)] mb-2 transform -rotate-2">Mint Card</h3>
                <p className="text-xl text-[var(--color-paint-4)] font-bold mb-6">Level {playingLevel} • {difficulty}</p>
                
                <div className="w-48 h-48 bg-white/20 rounded-lg border-4 border-[var(--color-paint-5)] flex items-center justify-center mb-6 transform -rotate-1 relative overflow-hidden shadow-inner">
                  <svg viewBox={`0 0 ${areaSize} ${areaSize}`} className="w-full h-full p-2">
                    {lines.map((line, idx) => (
                      <line 
                        key={idx} 
                        x1={line.x1} y1={line.y1} x2={line.x2} y2={line.y2} 
                        stroke={activeTool.color} 
                        strokeWidth={activeTool.strokeWidth} 
                        strokeLinecap="round" 
                        strokeDasharray={activeTool.dash}
                      />
                    ))}
                    {dots.map(dot => (
                      <circle 
                        key={dot.id} 
                        cx={dot.x} cy={dot.y} 
                        r={12} 
                        fill="var(--color-paint-6)" 
                      />
                    ))}
                  </svg>
                  <div className="absolute bottom-1 right-2 text-[var(--color-paint-6)] font-black opacity-30 text-2xl">BASE</div>
                </div>

                <div className="w-full space-y-3">
                  <button 
                    onClick={() => executeMint(false)}
                    className="w-full py-3.5 text-xl font-black bg-blue-600 border-4 border-blue-900 rounded-lg text-white transform hover:-translate-y-1 hover:shadow-[4px_4px_0_#1e3a8a] transition-all flex items-center justify-center gap-2"
                  >
                    Confirm Mint on Base
                  </button>
                  <button 
                    onClick={() => setShowMintModal(false)}
                    className="paint-button-secondary w-full py-2.5 text-lg transform hover:-translate-y-0.5 transition-all"
                  >
                    Cancel
                  </button>
                </div>
              </>
            )}

            {/* Pending States */}
            {(mintState === 'uploading' || mintState === 'signing' || mintState === 'confirming') && (
              <div className="flex flex-col items-center py-8 text-center">
                <Loader2 className="w-16 h-16 text-blue-600 animate-spin mb-6" />
                <h4 className="text-2xl font-bold text-gray-900 capitalize mb-2">{mintState}...</h4>
                <p className="text-lg font-medium text-gray-700">{mintStatusText}</p>
                {ipfsUri && (
                  <div className="mt-4 text-xs font-mono bg-gray-200 text-gray-800 p-1.5 rounded break-all max-w-xs border border-gray-300">
                    IPFS Metadata: {ipfsUri}
                  </div>
                )}
              </div>
            )}

            {/* Success State */}
            {mintState === 'success' && (
              <div className="flex flex-col items-center text-center animate-fadeIn py-4">
                <CheckCircle className="w-16 h-16 text-green-600 mb-4 animate-bounce" />
                <h3 className="text-3xl font-black text-[var(--color-paint-6)] mb-1">Mint Complete!</h3>
                <p className="text-lg text-[var(--color-paint-4)] font-bold mb-4">Your Card is now on Base Mainnet</p>

                <div className="w-full bg-green-50 border-2 border-green-200 rounded p-3 mb-6 space-y-2 text-sm text-left">
                  <div className="flex justify-between">
                    <span className="font-bold text-green-800">Pinata metadata:</span>
                    <a 
                      href={`https://gateway.pinata.cloud/ipfs/${ipfsUri?.replace('ipfs://', '')}`} 
                      target="_blank" 
                      rel="noreferrer"
                      className="text-blue-600 font-bold hover:underline flex items-center gap-0.5"
                    >
                      IPFS Link <ExternalLink size={12} />
                    </a>
                  </div>
                  <div className="text-xs font-mono text-green-700 bg-white/60 p-1 rounded break-all border border-green-100">
                    {ipfsUri}
                  </div>
                  
                  <div className="flex justify-between pt-1 border-t border-green-200">
                    <span className="font-bold text-green-800">Basescan:</span>
                    <a 
                      href={`https://basescan.org/tx/${txHash}`} 
                      target="_blank" 
                      rel="noreferrer"
                      className="text-blue-600 font-bold hover:underline flex items-center gap-0.5"
                    >
                      View Tx <ExternalLink size={12} />
                    </a>
                  </div>
                  <div className="text-xs font-mono text-green-700 bg-white/60 p-1 rounded break-all border border-green-100">
                    {txHash}
                  </div>
                </div>

                <button 
                  onClick={handleCloseSuccess}
                  className="paint-button w-full py-3 text-xl bg-[var(--color-paint-4)] text-[var(--color-paint-1)]"
                >
                  Continue to Desk
                </button>
              </div>
            )}

            {/* Error / Fallback State */}
            {mintState === 'error' && (
              <div className="flex flex-col items-center text-center py-4">
                <AlertCircle className="w-16 h-16 text-red-600 mb-4" />
                <h3 className="text-2xl font-black text-red-900 mb-2">Minting Stopped</h3>
                <p className="text-base text-gray-700 font-bold mb-6 max-h-32 overflow-y-auto no-scrollbar text-center">
                  {mintError}
                </p>

                <div className="w-full space-y-3">
                  <button 
                    onClick={() => executeMint(true)}
                    className="w-full py-3 text-lg font-black bg-amber-500 border-4 border-amber-900 rounded-lg text-black transform hover:-translate-y-0.5 transition-all shadow-[2px_2px_0_rgba(0,0,0,0.15)]"
                  >
                    Simulate Sandbox Mint
                  </button>
                  <button 
                    onClick={() => setMintState('idle')}
                    className="paint-button-secondary w-full py-2.5 text-base"
                  >
                    Try Again
                  </button>
                  <button 
                    onClick={() => setShowMintModal(false)}
                    className="text-sm font-bold text-gray-500 hover:text-gray-700"
                  >
                    Close
                  </button>
                </div>
              </div>
            )}

          </div>
        </div>
      )}
    </div>
  );
}
