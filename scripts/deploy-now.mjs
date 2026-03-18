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

console.log("🚀 Deploying SimpleMarket contracts...");
console.log("Compiler:", solc.version());
console.log("Wallet:", wallet.address);
console.log("Network: Somnia (50312)\n");

async function deploy() {
  try {
    // Check balance
    const balance = await provider.getBalance(wallet.address);
    console.log("Balance:", ethers.formatEther(balance), "SOL");
    
    if (balance < ethers.parseEther("0.05")) {
      throw new Error("Insufficient balance (need 0.05 SOL)");
    }

    // Read contract source
    const simpleMarketSol = await fs.readFile(
      path.join(__dirname, "../contracts/SimpleMarket.sol"),
      "utf8"
    );
    const simpleFactorySol = await fs.readFile(
      path.join(__dirname, "../contracts/SimpleMarketFactory.sol"),
      "utf8"
    );

    console.log("\n📝 Compiling SimpleMarket.sol...");
    
    // Compile SimpleMarket
    const marketInput = {
      language: "Solidity",
      sources: {
        "SimpleMarket.sol": { content: simpleMarketSol }
      },
      settings: {
        outputSelection: {
          "*": {
            "*": ["abi", "evm.bytecode", "metadata"]
          }
        },
        optimizer: { enabled: true, runs: 200 }
      }
    };

    const marketOutput = JSON.parse(solc.compile(JSON.stringify(marketInput)));
    
    if (marketOutput.errors) {
      const errors = marketOutput.errors.filter(e => e.severity === "error");
      if (errors.length) {
        throw new Error(`Compilation errors:\n${errors.map(e => e.message).join("\n")}`);
      }
    }

    const marketContract = marketOutput.contracts["SimpleMarket.sol"]["SimpleMarket"];
    const marketBytecode = "0x" + marketContract.evm.bytecode.object;
    const marketABI = marketContract.abi;

    console.log("✅ SimpleMarket compiled");
    console.log("   Bytecode size:", (marketBytecode.length - 2) / 2, "bytes");

    // Deploy SimpleMarket
    console.log("\n🚀 Deploying SimpleMarket...");
    const MarketFactory = new ethers.ContractFactory(marketABI, marketBytecode, wallet);
    const market = await MarketFactory.deploy();
    await market.waitForDeployment();
    const marketAddr = await market.getAddress();
    console.log("✅ SimpleMarket deployed at:", marketAddr);

    // Compile SimpleMarketFactory
    console.log("\n📝 Compiling SimpleMarketFactory.sol...");
    
    const factoryInput = {
      language: "Solidity",
      sources: {
        "SimpleMarketFactory.sol": { content: simpleFactorySol },
        "SimpleMarket.sol": { content: simpleMarketSol }
      },
      settings: {
        outputSelection: {
          "*": {
            "*": ["abi", "evm.bytecode", "metadata"]
          }
        },
        optimizer: { enabled: true, runs: 200 }
      }
    };

    const factoryOutput = JSON.parse(solc.compile(JSON.stringify(factoryInput)));
    
    if (factoryOutput.errors) {
      const errors = factoryOutput.errors.filter(e => e.severity === "error");
      if (errors.length) {
        console.error("Compilation errors:", errors);
      }
    }

    const factoryContract = factoryOutput.contracts["SimpleMarketFactory.sol"]["SimpleMarketFactory"];
    const factoryBytecode = "0x" + factoryContract.evm.bytecode.object;
    const factoryABI = factoryContract.abi;

    console.log("✅ SimpleMarketFactory compiled");
    console.log("   Bytecode size:", (factoryBytecode.length - 2) / 2, "bytes");

    // Deploy SimpleMarketFactory
    console.log("\n🚀 Deploying SimpleMarketFactory...");
    const FactoryFactory = new ethers.ContractFactory(factoryABI, factoryBytecode, wallet);
    const factory = await FactoryFactory.deploy();
    await factory.waitForDeployment();
    const factoryAddr = await factory.getAddress();
    console.log("✅ SimpleMarketFactory deployed at:", factoryAddr);

    // Save deployment info
    const deployment = {
      network: "Somnia Testnet",
      chainId: 50312,
      rpc: RPC,
      deployer: wallet.address,
      timestamp: new Date().toISOString(),
      contracts: {
        market: { address: marketAddr, name: "SimpleMarket" },
        factory: { address: factoryAddr, name: "SimpleMarketFactory" }
      }
    };

    await fs.writeFile(
      path.join(__dirname, "../deployments/somnia_deployment_simple.json"),
      JSON.stringify(deployment, null, 2)
    );

    console.log("\n✅ DEPLOYMENT SUCCESSFUL!\n");
    console.log("📋 Update lib/contracts.ts:\n");
    console.log(`export const MARKET_FACTORY_ADDRESS = '${factoryAddr}' as const;`);
    console.log("\nThen run:");
    console.log("  npm run build");
    console.log("  npm run dev");

    return { marketAddr, factoryAddr };

  } catch (error) {
    console.error("\n❌ Deployment failed:", error.message);
    process.exit(1);
  }
}

deploy();
