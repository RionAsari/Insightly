import { ethers } from "ethers";
import fs from "fs/promises";

const RPC = "https://dream-rpc.somnia.network";
const PRIVATE_KEY = process.env.PRIVATE_KEY;

if (!PRIVATE_KEY) {
  console.error("❌ PRIVATE_KEY not set in environment variables");
  process.exit(1);
}

const provider = new ethers.JsonRpcProvider(RPC);
const wallet = new ethers.Wallet(PRIVATE_KEY, provider);

console.log("🚀 Deploying simplified contracts...");
console.log("Deployer:", wallet.address);

try {
  // Deploy Market implementation
  console.log("\n📦 Deploying Market...");
  const marketCode = await fs.readFile("./contracts/MarketSimple.sol", "utf8");
  console.log("Market code found, compiling...");
  
  const marketFactory = await ethers.ContractFactory.fromSolidity(
    JSON.parse(await fs.readFile("./artifacts/contracts/MarketSimple.sol/Market.json", "utf8")),
    wallet
  );
  const market = await marketFactory.deploy("Test Question", wallet.address);
  await market.waitForDeployment();
  console.log("✅ Market deployed at:", await market.getAddress());
  
  // Deploy Factory
  console.log("\n🏭 Deploying MarketFactory...");
  const factoryFactory = await ethers.ContractFactory.fromSolidity(
    JSON.parse(await fs.readFile("./artifacts/contracts/MarketFactorySimple.sol/MarketFactorySimple.json", "utf8")),
    wallet
  );
  const factory = await factoryFactory.deploy();
  await factory.waitForDeployment();
  const factoryAddr = await factory.getAddress();
  console.log("✅ MarketFactory deployed at:", factoryAddr);
  
  // Save deployment info
  const deployment = {
    network: "Somnia Testnet",
    chainId: 50312,
    rpc: RPC,
    deployer: wallet.address,
    timestamp: new Date().toISOString(),
    contracts: {
      market: {
        address: await market.getAddress(),
        name: "Market"
      },
      factory: {
        address: factoryAddr,
        name: "MarketFactory"
      }
    }
  };
  
  await fs.writeFile(
    "./deployments/somnia_deployment_simple.json",
    JSON.stringify(deployment, null, 2)
  );
  
  console.log("\n✅ Deployment successful!");
  console.log("Factory Address:", factoryAddr);
  console.log("Update MARKET_FACTORY_ADDRESS in lib/contracts.ts to:", factoryAddr);
  
} catch (error) {
  console.error("❌ Deployment failed:", error);
  process.exit(1);
}
