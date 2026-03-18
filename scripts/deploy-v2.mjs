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

console.log("🚀 Deploying SimpleMarketFactoryV2...");

async function deploy() {
  try {
    const sol = await fs.readFile(
      path.join(__dirname, "../contracts/SimpleMarketV2.sol"),
      "utf8"
    );

    const input = {
      language: "Solidity",
      sources: {
        "SimpleMarketV2.sol": { content: sol }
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

    const factoryContract = output.contracts["SimpleMarketV2.sol"]["SimpleMarketFactoryV2"];
    const factoryBytecode = "0x" + factoryContract.evm.bytecode.object;
    const factoryABI = factoryContract.abi;

    console.log("✅ Compiled - bytecode:", (factoryBytecode.length - 2) / 2, "bytes");

    console.log("\n🚀 Deploying SimpleMarketFactoryV2...");
    const FactoryFactory = new ethers.ContractFactory(factoryABI, factoryBytecode, wallet);
    const factory = await FactoryFactory.deploy();
    await factory.waitForDeployment();
    const factoryAddr = await factory.getAddress();
    console.log("✅ SimpleMarketFactoryV2 deployed at:", factoryAddr);
    
    // Test it immediately
    console.log("\n🧪 Testing factory...");
    const tx = await factory.createMarket("Will Bitcoin reach $100k?");
    const receipt = await tx.wait();
    console.log("✅ Test market created");
    
    const marketCount = await factory.getMarketCount();
    console.log("✓ Markets count:", marketCount.toString());
    
    const newMarket = await factory.getMarketAt(0);
    console.log("✓ First market:", newMarket);
    
    console.log("\n✅✅ SUCCESS!\n");
    console.log("📋 Update lib/contracts.ts:");
    console.log(`export const MARKET_FACTORY_ADDRESS = '${factoryAddr}' as const;`);
    console.log("\nThen:");
    console.log("  npm run build");
    console.log("  npm run dev");
    
    return factoryAddr;

  } catch (error) {
    console.error("❌ Error:", error.message);
    process.exit(1);
  }
}

deploy();
