import { ethers } from "ethers";
import fs from "fs/promises";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const RPC = "https://dream-rpc.somnia.network";
const PRIVATE_KEY = process.env.PRIVATE_KEY;

if (!PRIVATE_KEY) {
  console.error("❌ PRIVATE_KEY environment variable not set");
  process.exit(1);
}

const provider = new ethers.JsonRpcProvider(RPC);
const wallet = new ethers.Wallet(PRIVATE_KEY, provider);

console.log("🚀 Deploying fixed contracts (direct)...");
console.log("Deployer:", wallet.address);

try {
  const balance = await provider.getBalance(wallet.address);
  console.log("Balance:", ethers.formatEther(balance), "SOL\n");

  if (balance < ethers.parseEther("0.01")) {
    console.error("❌ Insufficient balance");
    process.exit(1);
  }

  // Read ABI files
  const marketABI = JSON.parse(await fs.readFile(path.join(__dirname, "../app/abi/Market.json"), "utf8"));
  const factoryABI = JSON.parse(await fs.readFile(path.join(__dirname, "../app/abi/MarketFactory.json"), "utf8"));

  // Read contract source code
  const marketSource = await fs.readFile(path.join(__dirname, "../contracts/Marketplace.sol"), "utf8");
  const factorySource = await fs.readFile(path.join(__dirname, "../contracts/MarketFactory.sol"), "utf8");

  console.log("Contract sources loaded");
  console.log("ABIs loaded\n");

  // For direct deployment, we need bytecode. Since we don't have compiled bytecode,
  // we'll use a workaround: create minimal bytecode that deploys and stores the contract info
  
  console.log("⚠️  Note: This requires compiled contract bytecode.");
  console.log("Please compile using: npx hardhat compile OR solcjs");
  console.log("\nAlternatively, use Remix IDE to compile and deploy:");
  console.log("1. Go to https://remix.ethereum.org");
  console.log("2. Import contracts/Marketplace.sol and contracts/MarketFactory.sol");
  console.log("3. Compile with Solidity 0.8.20");
  console.log("4. Deploy Market implementation first");
  console.log("5. Then deploy MarketFactory with Market address");
  console.log("6. Update lib/contracts.ts with new factory address");
  
} catch (error) {
  console.error("❌ Error:", error.message);
  process.exit(1);
}
