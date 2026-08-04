import { ethers } from "hardhat";

async function main() {
  const vault = await ethers.deployContract("ProofVault");
  await vault.waitForDeployment();
  console.log(`ProofVault deployed to: ${await vault.getAddress()}`);
}
main().catch((error) => { console.error(error); process.exitCode = 1; });
