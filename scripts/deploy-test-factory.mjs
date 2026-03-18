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

async function deploy() {
  try {
    console.log("🚀 Deploying TestCloneFactory...");
    
    const testFactorySol = await fs.readFile(
      path.join(__dirname, "../contracts/TestCloneFactory.sol"),
      "utf8"
    );

    const input = {
      language: "Solidity",
      sources: {
        "TestCloneFactory.sol": { content: testFactorySol }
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
    
    if (output.errors) {
      const errors = output.errors.filter(e => e.severity === "error");
      if (errors.length) {
        throw new Error(`Compilation errors:\n${errors.map(e => e.message).join("\n")}`);
      }
    }

    const factoryContract = output.contracts["TestCloneFactory.sol"]["TestCloneFactory"];
    const factoryBytecode = "0x" + factoryContract.evm.bytecode.object;
    const factoryABI = factoryContract.abi;

    console.log("✅ Compiled - bytecode:", (factoryBytecode.length - 2) / 2, "bytes");

    // Deploy
    console.log("\n🚀 Deploying...");
    const FactoryFactory = new ethers.ContractFactory(factoryABI, factoryBytecode, wallet);
    const factory = await FactoryFactory.deploy();
    await factory.waitForDeployment();
    const factoryAddr = await factory.getAddress();
    console.log("✅ TestCloneFactory deployed at:", factoryAddr);
    
    // Test cloning
    console.log("\n🧪 Testing clone function...");
    const testQ = "Will Solana reach $200 by 2025?";
    const tx = await factory.testClone(testQ);
    console.log("TX hash:", tx.hash);
    
    const receipt = await tx.wait();
    console.log("✅ Clone created in block", receipt.blockNumber);
    
    // Get created market from events
    const events = receipt.logs;
    console.log("Number of logs:", events.length);
    
  } catch (error) {
    console.error("\n❌ Error:", error.message);
    process.exit(1);
  }
}

deploy();
