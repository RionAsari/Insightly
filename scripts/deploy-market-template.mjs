#!/usr/bin/env node

import solc from "solc";
import { ethers } from "ethers";
import fs from "fs/promises";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const RPC = "https://dream-rpc.somnia.network";
const PRIVATE_KEY = "84dbbda9e74cbab6ffeb5f1685bfecc9ede33bc97cc4dae7b766920f6b239945";

const provider = new ethers.JsonRpcProvider(RPC);
const wallet = new ethers.Wallet(PRIVATE_KEY, provider);

console.log("🚀 Redeploying Fresh SimpleMarket (template only)...");
console.log("Wallet:", wallet.address);

async function deploy() {
  try {
    const simpleMarketSol = await fs.readFile(
      path.join(__dirname, "../contracts/SimpleMarket.sol"),
      "utf8"
    );

    const input = {
      language: "Solidity",
      sources: {
        "SimpleMarket.sol": { content: simpleMarketSol }
      },
      settings: {
        outputSelection: {
          "*": {
            "*": ["abi", "evm.bytecode"]
          }
        },
        optimizer: { enabled: true, runs: 200 }
      }
    };

    const output = JSON.parse(solc.compile(JSON.stringify(input)));
    
    if (output.errors?.some(e => e.severity === "error")) {
      throw new Error("Compilation failed");
    }

    const marketContract = output.contracts["SimpleMarket.sol"]["SimpleMarket"];
    const marketBytecode = "0x" + marketContract.evm.bytecode.object;
    const marketABI = marketContract.abi;

    console.log("\n📝 Deploying fresh SimpleMarket (uninitialized template)...");
    const MarketFactory = new ethers.ContractFactory(marketABI, marketBytecode, wallet);
    const market = await MarketFactory.deploy();
    await market.waitForDeployment();
    const marketAddr = await market.getAddress();
    console.log("✅ Fresh SimpleMarket deployed at:", marketAddr);
    console.log("   (Note: This is NOT initialized - it's the template for cloning)\n");
    
    return marketAddr;

  } catch (error) {
    console.error("❌ Error:", error.message);
    process.exit(1);
  }
}

deploy().then(addr => {
  console.log("📋 Next: Update SimplifiedMarketFactory to use new template:");
  console.log(`   address public constant MARKET_IMPL = ${addr};`);
  console.log("\nThen redeploy SimplifiedMarketFactory");
});
