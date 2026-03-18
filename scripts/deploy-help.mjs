#!/usr/bin/env node

// Quick deployment without hardhat - using pre-compiled bytecode

import { ethers } from "ethers";
import fs from "fs/promises";

const RPC = "https://dream-rpc.somnia.network";
const PRIVATE_KEY = process.env.PRIVATE_KEY || "84dbbda9e74cbab6ffeb5f1685bfecc9ede33bc97cc4dae7b766920f6b239945";

const provider = new ethers.JsonRpcProvider(RPC);
const wallet = new ethers.Wallet(PRIVATE_KEY, provider);

console.log("🚀 Attempting alternative deployment...\n");
console.log("Wallet:", wallet.address);

try {
  const balance = await provider.getBalance(wallet.address);
  console.log("Balance:", ethers.formatEther(balance), "SOL\n");

  if (balance < ethers.parseEther("0.01")) {
    throw new Error("Insufficient balance for deployment");
  }

  // Load existing ABIs
  const marketABI = JSON.parse(await fs.readFile("./app/abi/Market.json", "utf8"));
  const factoryABI = JSON.parse(await fs.readFile("./app/abi/MarketFactory.json", "utf8"));

  console.log("📋 Available deployment options:");
  console.log("\n1️⃣  Use Remix IDE (Recommended for hackathon):");
  console.log("   - Go to https://remix.ethereum.org/");
  console.log("   - Copy contracts/Marketplace.sol and contracts/MarketFactory.sol into Remix");
  console.log("   - Set compiler to 0.8.20");
  console.log("   - Compile both contracts");
  console.log("   - Deploy Market first, get its address (e.g., 0xXXX)");
  console.log("   - Deploy MarketFactory with that address as constructor param");
  console.log("   - Copy new MarketFactory address");
  console.log("   - Update lib/contracts.ts with new factory address");
  console.log("   - Run: npm run build && npm run dev");

  console.log("\n2️⃣  Install Hardhat properly:");
  console.log("   npm install --save-dev hardhat @nomicfoundation/hardhat-toolbox");
  console.log("   npx hardhat compile");
  console.log("   npx hardhat run scripts/redeploy-fixed.mjs --network somnia");

  console.log("\n3️⃣  Use etherscan-like GUI:");
  console.log("   Use Somnia Chain Explorer and deploy via web interface");

  console.log("\n📝 Current contract addresses (if still using old factory):");
  try {
    const deployment = JSON.parse(await fs.readFile("./deployments/somnia_deployment.json", "utf8"));
    console.log("   MarketFactory:", deployment.contracts.factory.address);
  } catch (e) {
    console.log("   (No previous deployment found)");
  }

} catch (error) {
  console.error("❌ Error:", error.message);
  process.exit(1);
}
