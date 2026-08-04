import { expect } from "chai";
import { ethers } from "hardhat";

describe("ProofVault", () => {
  it("registers and verifies a document", async () => {
    const [owner] = await ethers.getSigners();
    const vault = await ethers.deployContract("ProofVault");
    const hash = ethers.keccak256(ethers.toUtf8Bytes("proof"));
    await expect(vault.registerDocument(hash)).to.emit(vault, "DocumentRegistered");
    expect(await vault.verifyDocument(hash)).to.eq(true);
    expect(await vault.ownerOfDocument(hash)).to.eq(owner.address);
  });
  it("rejects duplicates", async () => {
    const vault = await ethers.deployContract("ProofVault"); const hash = ethers.id("duplicate");
    await vault.registerDocument(hash);
    await expect(vault.registerDocument(hash)).to.be.revertedWithCustomError(vault, "DocumentAlreadyRegistered");
  });
});
