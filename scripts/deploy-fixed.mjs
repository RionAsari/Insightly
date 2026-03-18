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

console.log("🚀 Deploying Fixed Market Contracts...");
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

    // Read contract sources
    const marketplaceSol = await fs.readFile(
      path.join(__dirname, "../contracts/Marketplace.sol"),
      "utf8"
    );
    const factorySol = await fs.readFile(
      path.join(__dirname, "../contracts/MarketFactory.sol"),
      "utf8"
    );

    console.log("\n📝 Compiling Market contracts...");
    
    const input = {
      language: "Solidity",
      sources: {
        "Marketplace.sol": { content: marketplaceSol },
        "MarketFactory.sol": { content: factorySol }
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

    const marketContract = output.contracts["Marketplace.sol"]["Market"];
    const marketBytecode = "0x" + marketContract.evm.bytecode.object;
    const marketABI = marketContract.abi;

    const factoryContract = output.contracts["MarketFactory.sol"]["MarketFactory"];
    const factoryBytecode = "0x" + factoryContract.evm.bytecode.object;
    const factoryABI = factoryContract.abi;

    console.log("✅ Market compiled - bytecode:", (marketBytecode.length - 2) / 2, "bytes");
    console.log("✅ MarketFactory compiled - bytecode:", (factoryBytecode.length - 2) / 2, "bytes");

    // Deploy Market implementation
    console.log("\n🚀 Deploying Market (implementation)...");
    const MarketFactory = new ethers.ContractFactory(marketABI, marketBytecode, wallet);
    const market = await MarketFactory.deploy();
    await market.waitForDeployment();
    const marketAddr = await market.getAddress();
    console.log("✅ Market deployed at:", marketAddr);

    // Deploy MarketFactory
    console.log("\n🚀 Deploying MarketFactory...");
    const FactoryFactory = new ethers.ContractFactory(factoryABI, factoryBytecode, wallet);
    const factory = await FactoryFactory.deploy(marketAddr);
    await factory.waitForDeployment();
    const factoryAddr = await factory.getAddress();
    console.log("✅ MarketFactory deployed at:", factoryAddr);

    // Verify factory has market address
    const storedMarket = await factory.marketImpl();
    console.log("\n✓ Factory marketImpl:", storedMarket);
    console.log("✓ Matches deployment:", storedMarket.toLowerCase() === marketAddr.toLowerCase());

    // Save deployment info
    const deployment = {
      network: "Somnia Testnet",
      chainId: 50312,
      rpc: RPC,
      deployer: wallet.address,
      timestamp: new Date().toISOString(),
      contracts: {
        market: { address: marketAddr, name: "Market" },
        factory: { address: factoryAddr, name: "MarketFactory" }
      }
    };

    await fs.writeFile(
      path.join(__dirname, "../deployments/somnia_deployment.json"),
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
