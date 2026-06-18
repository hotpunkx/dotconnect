// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "@openzeppelin/contracts/token/ERC721/extensions/ERC721URIStorage.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

contract DotConnectNFT is ERC721URIStorage, Ownable {
    uint256 private _nextTokenId;

    event NFTMinted(address indexed recipient, uint256 indexed tokenId, string tokenURI);

    constructor() ERC721("DotConnect Artwork", "DOTART") Ownable(msg.sender) {}

    /**
     * @dev Mints a new DotConnect completion card NFT.
     * @param recipient The wallet address of the player.
     * @param tokenURI The Pinata IPFS metadata URL.
     */
    function mintNFT(address recipient, string memory tokenURI) public returns (uint256) {
        uint256 tokenId = _nextTokenId;
        _nextTokenId++;

        _safeMint(recipient, tokenId);
        _setTokenURI(tokenId, tokenURI);

        emit NFTMinted(recipient, tokenId, tokenURI);

        return tokenId;
    }

    function totalMinted() public view returns (uint256) {
        return _nextTokenId;
    }
}
