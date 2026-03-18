import { ethers } from "ethers";
import fs from "fs/promises";

const RPC = "https://dream-rpc.somnia.network";
const PRIVATE_KEY = process.env.PRIVATE_KEY;

if (!PRIVATE_KEY) {
  console.error("❌ PRIVATE_KEY environment variable not set");
  console.log("Please set: $env:PRIVATE_KEY='your-private-key'");
  process.exit(1);
}

const provider = new ethers.JsonRpcProvider(RPC);
const wallet = new ethers.Wallet(PRIVATE_KEY, provider);

console.log("🚀 Redeploying fixed contracts...");
console.log("Deployer:", wallet.address);
console.log("Network: Somnia Testnet (50312)\n");

try {
  // Check balance
  const balance = await provider.getBalance(wallet.address);
  console.log("Balance:", ethers.formatEther(balance), "SOL");
  
  if (balance < ethers.parseEther("0.01")) {
    console.error("❌ Insufficient balance for deployment");
    process.exit(1);
  }

  // Read solidity files
  const marketSol = await fs.readFile("./contracts/Marketplace.sol", "utf8");
  const factorySol = await fs.readFile("./contracts/MarketFactory.sol", "utf8");

  console.log("Building contracts...");
  
  // Skip hardhat compilation - use existing artifacts from npm run build

  // Check if artifacts exist
  const artifactPath = "./artifacts/contracts/Marketplace.sol/Market.json";
  try {
    const artifact = JSON.parse(await fs.readFile(artifactPath, "utf8"));
    console.log("✅ Market artifact found");

    // Try to deploy
    console.log("\n📦 Deploying Market implementation...");
    const Market = new ethers.ContractFactory(
      artifact.abi,
      artifact.bytecode,
      wallet
    );
    const market = await Market.deploy();
    await market.waitForDeployment();
    const marketAddr = await market.getAddress();
    console.log("✅ Market deployed at:", marketAddr);

    // Deploy Factory
    const factoryArtifact = JSON.parse(
      await fs.readFile("./artifacts/contracts/MarketFactory.sol/MarketFactory.json", "utf8")
    );
    console.log("\n🏭 Deploying MarketFactory...");
    const Factory = new ethers.ContractFactory(
      factoryArtifact.abi,
      factoryArtifact.bytecode,
      wallet
    );
    const factory = await Factory.deploy(marketAddr);
    await factory.waitForDeployment();
    const factoryAddr = await factory.getAddress();
    console.log("✅ MarketFactory deployed at:", factoryAddr);

    // Save deployment
    const deployment = {
      network: "Somnia Testnet",
      chainId: 50312,
      rpc: RPC,
      deployer: wallet.address,
      timestamp: new Date().toISOString(),
      contracts: {
        marketplace: { address: marketAddr, name: "Market" },
        factory: { address: factoryAddr, name: "MarketFactory" }
      }
    };

    await fs.writeFile(
      "./deployments/somnia_deployment.json",
      JSON.stringify(deployment, null, 2)
    );

    console.log("\n✅ Deployment successful!");
    console.log("\n📋 Update lib/contracts.ts:");
    console.log(`export const MARKET_FACTORY_ADDRESS = '${factoryAddr}' as const;`);
    
  } catch (e) {
    console.error("❌ Error:", e.message);
    console.log("\nFallback: Artifacts not found. Run 'npm run build' or 'hardhat compile' first.");
    process.exit(1);
  }

} catch (error) {
  console.error("❌ Deployment failed:", error);
  process.exit(1);
}
