import hre from "hardhat";

async function main() {
  console.log("Deploying DotConnectNFT smart contract on Base Mainnet...");

  const DotConnectNFT = await hre.ethers.getContractFactory("DotConnectNFT");
  const contract = await DotConnectNFT.deploy();

  await contract.waitForDeployment();

  const address = await contract.getAddress();
  console.log("DotConnectNFT deployed successfully!");
  console.log("Contract Address:", address);
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });

