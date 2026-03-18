#!/usr/bin/env node

import solc from "solc";
import { ethers } from "ethers";
import fs from "fs/promises";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const RPC = "https://dream-rpc.somnia.network";
const PRIVATE_KEY = "84dbbda9e74cbab6ffeb5f1685bfecc9ede33bc97cc4dae7b766920f6b239945";
const SIMPLE_MARKET = "0x9F5E7DDc43e37b06415906b98003339C8BaA0730";

const provider = new ethers.JsonRpcProvider(RPC);
const wallet = new ethers.Wallet(PRIVATE_KEY, provider);

console.log("🚀 Deploying SimplifiedMarketFactory...");
console.log("Compiler:", solc.version());
console.log("Wallet:", wallet.address);
console.log("SimpleMarket impl:", SIMPLE_MARKET);
console.log("Network: Somnia (50312)\n");

async function deploy() {
  try {
    // Check balance
    const balance = await provider.getBalance(wallet.address);
    console.log("Balance:", ethers.formatEther(balance), "SOL");
    
    if (balance < ethers.parseEther("0.01")) {
      throw new Error("Insufficient balance");
    }

    // Read contract source
    const factorySol = await fs.readFile(
      path.join(__dirname, "../contracts/SimplifiedMarketFactory.sol"),
      "utf8"
    );

    console.log("\n📝 Compiling SimplifiedMarketFactory...");
    
    const input = {
      language: "Solidity",
      sources: {
        "SimplifiedMarketFactory.sol": { content: factorySol }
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

    const factoryContract = output.contracts["SimplifiedMarketFactory.sol"]["SimplifiedMarketFactory"];
    const factoryBytecode = "0x" + factoryContract.evm.bytecode.object;
    const factoryABI = factoryContract.abi;

    console.log("✅ SimplifiedMarketFactory compiled - bytecode:", (factoryBytecode.length - 2) / 2, "bytes");

    // Deploy MarketFactory
    console.log("\n🚀 Deploying SimplifiedMarketFactory...");
    const FactoryFactory = new ethers.ContractFactory(factoryABI, factoryBytecode, wallet);
    const factory = await FactoryFactory.deploy();
    await factory.waitForDeployment();
    const factoryAddr = await factory.getAddress();
    console.log("✅ SimplifiedMarketFactory deployed at:", factoryAddr);

    // Verify market implementation is set
    const marketImpl = await factory.MARKET_IMPL();
    console.log("\n✓ Market implementation:", marketImpl);
    console.log("✓ Matches:", marketImpl.toLowerCase() === SIMPLE_MARKET.toLowerCase());

    // Save deployment info
    const deployment = {
      network: "Somnia Testnet",
      chainId: 50312,
      rpc: RPC,
      deployer: wallet.address,
      timestamp: new Date().toISOString(),
      contracts: {
        market: { address: SIMPLE_MARKET, name: "SimpleMarket" },
        factory: { address: factoryAddr, name: "SimplifiedMarketFactory" }
      }
    };

    await fs.writeFile(
      path.join(__dirname, "../deployments/somnia_deployment.json"),
      JSON.stringify(deployment, null, 2)
    );

    console.log("\n✅ DEPLOYMENT SUCCESSFUL!\n");
    console.log("📋 Next step - Update lib/contracts.ts:\n");
    console.log(`export const MARKET_FACTORY_ADDRESS = '${factoryAddr}' as const;`);
    console.log("\nThen run:");
    console.log("  npm run build");
    console.log("  npm run dev");

    return { marketImpl: SIMPLE_MARKET, factoryAddr };

  } catch (error) {
    console.error("\n❌ Deployment failed:", error.message);
    process.exit(1);
  }
}

deploy();
