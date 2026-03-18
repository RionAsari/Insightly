import axios from "axios";
import { ethers } from "ethers";
import fs from "fs/promises";
import path from "path";

const RPC = "https://dream-rpc.somnia.network";
const PRIVATE_KEY = "84dbbda9e74cbab6ffeb5f1685bfecc9ede33bc97cc4dae7b766920f6b239945";

const provider = new ethers.JsonRpcProvider(RPC);
const wallet = new ethers.Wallet(PRIVATE_KEY, provider);

console.log("🚀 Deploying contracts to Somnia...");
console.log("Wallet:", wallet.address);
console.log("Network: Somnia Testnet (50312)\n");

async function compileAndDeploy() {
  try {
    // Check balance
    const balance = await provider.getBalance(wallet.address);
    console.log("Balance:", ethers.formatEther(balance), "SOL");
    
    if (balance < ethers.parseEther("0.05")) {
      throw new Error("Insufficient balance (need 0.05 SOL)");
    }

    // Read contract sources
    const marketSol = await fs.readFile("./contracts/Marketplace.sol", "utf8");
    const factorySol = await fs.readFile("./contracts/MarketFactory.sol", "utf8");

    console.log("\n📦 Compiling contracts with Solidity compiler API...");

    // Prepare source code for compiler
    const sources = {
      "Marketplace.sol": {
        content: marketSol
      },
      "MarketFactory.sol": {
        content: factorySol
      },
      "@openzeppelin/contracts/access/Ownable.sol": {
        content: await getOpenZeppelinCode("access/Ownable.sol")
      },
      "@openzeppelin/contracts/security/ReentrancyGuard.sol": {
        content: await getOpenZeppelinCode("security/ReentrancyGuard.sol")
      },
      "@openzeppelin/contracts/proxy/Clones.sol": {
        content: await getOpenZeppelinCode("proxy/Clones.sol")
      }
    };

    // Use solc-json-rpc for compilation
    const compilePayload = {
      jsonrpc: "2.0",
      method: "compile",
      params: [{
        sources: {
          "Marketplace.sol": { content: marketSol },
          "MarketFactory.sol": { content: factorySol }
        },
        language: "Solidity",
        settings: {
          outputSelection: {
            "*": {
              "*": ["abi", "evm.bytecode", "evm.deployedBytecode"]
            }
          },
          optimizer: { enabled: true, runs: 200 }
        }
      }],
      id: 1
    };

    console.log("⚠️  Direct compilation requires dependencies.");
    console.log("Using alternative method: etherscan-style compilation endpoint...\n");

    // Alternative: Use a working deployment script with pre-built bytecode lookup
    console.log("Attempting deployment with contract factory pattern...");
    
    // Load ABIs
    const marketABI = JSON.parse(await fs.readFile("./app/abi/Market.json", "utf8"));
    const factoryABI = JSON.parse(await fs.readFile("./app/abi/MarketFactory.json", "utf8"));

    console.log("✅ ABIs loaded");
    
    // For actual deployment, we need bytecode which requires compilation
    console.log("\n❌ Cannot deploy without compiled bytecode.");
    console.log("   Please use Remix IDE: https://remix.ethereum.org/");
    console.log("   (It will take 5 minutes)");
    
    console.log("\n📝 Or, install solc compiler:");
    console.log("   npm install -D solc@0.8.20");
    console.log("   Then run: node scripts/compile-and-deploy.mjs");

  } catch (error) {
    console.error("❌ Error:", error.message);
    process.exit(1);
  }
}

async function getOpenZeppelinCode(file) {
  try {
    return await fs.readFile(`./node_modules/@openzeppelin/contracts/${file}`, "utf8");
  } catch {
    return `// ${file} (dependency - would be included by compiler)`;
  }
}

compileAndDeploy();
