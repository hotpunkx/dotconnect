import React, { createContext, useContext, useState, useEffect } from 'react';
import { useLocalStorage } from '../hooks/useLocalStorage';

interface WalletContextType {
  address: string | null;
  isConnected: boolean;
  isConnecting: boolean;
  chainId: string | null;
  isBaseMainnet: boolean;
  isSandbox: boolean;
  connect: () => Promise<void>;
  disconnect: () => void;
  switchToBaseMainnet: () => Promise<boolean>;
}

const WalletContext = createContext<WalletContextType | undefined>(undefined);

const BASE_MAINNET_HEX = '0x2105'; // 8453 in decimal

export function WalletProvider({ children }: { children: React.ReactNode }) {
  const [address, setAddress] = useLocalStorage<string | null>('walletAddress', null);
  const [isConnected, setIsConnected] = useLocalStorage('walletConnected', false);
  const [isSandbox, setIsSandbox] = useLocalStorage('walletSandbox', false);
  const [chainId, setChainId] = useState<string | null>(null);
  const [isConnecting, setIsConnecting] = useState(false);

  const isBaseMainnet = chainId === BASE_MAINNET_HEX;

  const checkConnection = async () => {
    const eth = (window as any).ethereum;
    if (eth) {
      try {
        const currentChain = await eth.request({ method: 'eth_chainId' });
        setChainId(currentChain);

        const accounts = await eth.request({ method: 'eth_accounts' });
        if (accounts && accounts.length > 0) {
          setAddress(accounts[0]);
          setIsConnected(true);
          setIsSandbox(false);
        } else {
          // Detect if running inside Base App or Coinbase Wallet
          const isCoinbaseOrBase = !!(
            eth.isCoinbaseWallet || 
            eth.isCoinbaseBrowser ||
            navigator.userAgent.toLowerCase().includes('coinbase') ||
            navigator.userAgent.toLowerCase().includes('base')
          );
          
          if (isCoinbaseOrBase) {
            console.log("Base/Coinbase app detected, auto-requesting accounts...");
            const reqAccounts = await eth.request({ method: 'eth_requestAccounts' });
            if (reqAccounts && reqAccounts.length > 0) {
              setAddress(reqAccounts[0]);
              setIsConnected(true);
              setIsSandbox(false);
            }
          } else if (isConnected && !isSandbox) {
            setAddress(null);
            setIsConnected(false);
          }
        }
      } catch (err) {
        console.error("Auto-connect check failed:", err);
      }
    }
  };

  // Check connected accounts and network on startup with support for async injection
  useEffect(() => {
    if ((window as any).ethereum) {
      checkConnection();
    } else {
      // Listen for window.ethereum to be initialized by providers
      const handleInitialized = () => {
        checkConnection();
      };
      window.addEventListener('ethereum#initialized', handleInitialized, { once: true });
      
      // Fallback check after 1.2s
      const timer = setTimeout(() => {
        checkConnection();
      }, 1200);

      return () => {
        window.removeEventListener('ethereum#initialized', handleInitialized);
        clearTimeout(timer);
      };
    }
  }, []);

  // Listen to provider events
  useEffect(() => {
    const eth = (window as any).ethereum;
    if (!eth) return;

    const handleAccountsChanged = (accounts: string[]) => {
      if (accounts && accounts.length > 0) {
        setAddress(accounts[0]);
        setIsConnected(true);
        setIsSandbox(false);
      } else {
        setAddress(null);
        setIsConnected(false);
      }
    };

    const handleChainChanged = (newChainId: string) => {
      setChainId(newChainId);
    };

    eth.on('accountsChanged', handleAccountsChanged);
    eth.on('chainChanged', handleChainChanged);

    return () => {
      if (eth.removeListener) {
        eth.removeListener('accountsChanged', handleAccountsChanged);
        eth.removeListener('chainChanged', handleChainChanged);
      }
    };
  }, [isConnected, isSandbox]);

  const connect = async () => {
    setIsConnecting(true);
    const eth = (window as any).ethereum;

    if (eth) {
      try {
        const accounts = await eth.request({ method: 'eth_requestAccounts' });
        const currentChain = await eth.request({ method: 'eth_chainId' });
        
        setChainId(currentChain);
        if (accounts && accounts.length > 0) {
          setAddress(accounts[0]);
          setIsConnected(true);
          setIsSandbox(false);
        }
      } catch (err: any) {
        console.error("Wallet connection failed:", err);
        alert(err.message || "Failed to connect to wallet.");
      } finally {
        setIsConnecting(false);
      }
    } else {
      // Fall back to sandbox mode if no wallet provider is present on device
      console.log("No Ethereum provider found. Launching sandbox mode.");
      enableSandboxMode();
      setIsConnecting(false);
    }
  };

  const enableSandboxMode = () => {
    setAddress('0x8453BaseSandboxArtistAddressF3');
    setIsConnected(true);
    setIsSandbox(true);
    setChainId(BASE_MAINNET_HEX); // Simulate Base Mainnet in sandbox
  };

  const disconnect = () => {
    setAddress(null);
    setIsConnected(false);
    setIsSandbox(false);
    setChainId(null);
  };

  const switchToBaseMainnet = async (): Promise<boolean> => {
    const eth = (window as any).ethereum;
    if (!eth || isSandbox) {
      setChainId(BASE_MAINNET_HEX);
      return true;
    }

    try {
      await eth.request({
        method: 'wallet_switchEthereumChain',
        params: [{ chainId: BASE_MAINNET_HEX }],
      });
      return true;
    } catch (switchError: any) {
      if (switchError.code === 4902) {
        try {
          await eth.request({
            method: 'wallet_addEthereumChain',
            params: [
              {
                chainId: BASE_MAINNET_HEX,
                chainName: 'Base',
                nativeCurrency: { name: 'Ether', symbol: 'ETH', decimals: 18 },
                rpcUrls: ['https://mainnet.base.org'],
                blockExplorerUrls: ['https://basescan.org'],
              },
            ],
          });
          return true;
        } catch (addError) {
          console.error("Failed to add Base Mainnet:", addError);
          return false;
        }
      }
      console.error("Failed to switch to Base Mainnet:", switchError);
      return false;
    }
  };

  return (
    <WalletContext.Provider
      value={{
        address,
        isConnected,
        isConnecting,
        chainId,
        isBaseMainnet,
        isSandbox,
        connect,
        disconnect,
        switchToBaseMainnet,
      }}
    >
      {children}
    </WalletContext.Provider>
  );
}

export function useWallet() {
  const context = useContext(WalletContext);
  if (context === undefined) {
    throw new Error('useWallet must be used within a WalletProvider');
  }
  return context;
}
