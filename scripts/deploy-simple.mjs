import solc from "solc";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { ethers } from "ethers";
import "dotenv/config";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

async function compileContracts() {
  console.log("📖 Compiling contracts...\n");

  const marketplaceSource = fs.readFileSync(
    path.join(__dirname, "../contracts/Marketplace.sol"),
    "utf-8"
  );

  const marketFactorySource = fs.readFileSync(
    path.join(__dirname, "../contracts/MarketFactory.sol"),
    "utf-8"
  );

  const input = {
    language: "Solidity",
    sources: {
      "Marketplace.sol": { content: marketplaceSource },
      "MarketFactory.sol": { content: marketFactorySource },
    },
    settings: {
      optimizer: { enabled: true, runs: 200 },
      outputSelection: {
        "*": {
          "*": ["abi", "evm.bytecode"],
        },
      },
    },
  };

  const output = JSON.parse(solc.compile(JSON.stringify(input)));

  if (output.errors) {
    console.error("Compilation errors:");
    output.errors.forEach((error) => console.error(error.message));
    throw new Error("Compilation failed");
  }

  return {
    marketplace: output.contracts["Marketplace.sol"].Marketplace,
    marketFactory: output.contracts["MarketFactory.sol"].MarketFactory,
  };
}

async function deploy() {
  console.log("🚀 Deploying MarketFactory to Somnia Testnet...\n");

  // Get private key from .env
  const privateKeyB64 = process.env.PRIVATE_KEY;
  if (!privateKeyB64) {
    throw new Error("PRIVATE_KEY not found in .env file");
  }

  // Convert base64 private key to hex
  const privateKeyBuffer = Buffer.from(privateKeyB64, "base64");
  const privateKeyHex = "0x" + privateKeyBuffer.toString("hex");

  // Setup provider and wallet
  const rpcUrl = process.env.SOMNIA_RPC_URL || "https://dream-rpc.somnia.network";
  const provider = new ethers.JsonRpcProvider(rpcUrl);
  const wallet = new ethers.Wallet(privateKeyHex, provider);

  console.log(`📍 Deployer Address: ${wallet.address}`);

  // Get balance
  const balance = await provider.getBalance(wallet.address);
  console.log(`💰 Balance: ${ethers.formatEther(balance)} STT\n`);

  // Compile contracts
  const { marketplace: marketplaceCompiled, marketFactory: marketFactoryCompiled } =
    await compileContracts();

  const marketplaceABI = JSON.parse(marketplaceCompiled.abi);
  const marketplaceBytecode = marketplaceCompiled.evm.bytecode.object;

  const factoryABI = JSON.parse(marketFactoryCompiled.abi);
  const factoryBytecode = marketFactoryCompiled.evm.bytecode.object;

  // Deploy Marketplace
  console.log("1️⃣  Deploying Marketplace implementation...");
  const marketplaceFactory = new ethers.ContractFactory(
    marketplaceABI,
    marketplaceBytecode,
    wallet
  );

  const marketplace = await marketplaceFactory.deploy();
  await marketplace.waitForDeployment();
  const marketplaceAddress = await marketplace.getAddress();
  console.log(`✅ Marketplace: ${marketplaceAddress}\n`);

  // Deploy MarketFactory
  console.log("2️⃣  Deploying MarketFactory...");
  const factoryFactory = new ethers.ContractFactory(factoryABI, factoryBytecode, wallet);
  const factory = await factoryFactory.deploy(marketplaceAddress);
  await factory.waitForDeployment();
  const factoryAddress = await factory.getAddress();
  console.log(`✅ MarketFactory: ${factoryAddress}\n`);

  // Try to create test marketplace
  console.log("3️⃣  Creating test marketplace...");
  try {
    const feeRecipient = wallet.address;
    const tx = await factory.createMarketplace(
      "Somnia Hackaton Marketplace",
      250,
      feeRecipient
    );
    await tx.wait();

    const count = await factory.getMarketplaceCount();
    const firstMarket = await factory.getMarketplaceAt(0);

    console.log(`✅ Test marketplace created!`);
    console.log(`   Address: ${firstMarket}`);
    console.log(`   Total Marketplaces: ${count}\n`);
  } catch (error) {
    console.log("⚠️  Test marketplace creation skipped\n");
  }

  // Save deployment info
  const deploymentInfo = {
    network: "Somnia Testnet",
    chainId: 50104,
    rpc: rpcUrl,
    deployer: wallet.address,
    timestamp: new Date().toISOString(),
    contracts: {
      marketplace: {
        address: marketplaceAddress,
        name: "Marketplace",
      },
      factory: {
        address: factoryAddress,
        name: "MarketFactory",
      },
    },
  };

  console.log("📋 DEPLOYMENT SUMMARY:");
  console.log("================================");
  console.log(JSON.stringify(deploymentInfo, null, 2));
  console.log("================================\n");

  // Save to file
  const deployDir = path.join(__dirname, "../deployments");
  if (!fs.existsSync(deployDir)) {
    fs.mkdirSync(deployDir, { recursive: true });
  }

  const deploymentFile = path.join(deployDir, "somnia_deployment.json");
  fs.writeFileSync(deploymentFile, JSON.stringify(deploymentInfo, null, 2));

  console.log(`✅ Deployment info saved to: ${deploymentFile}`);
  console.log("\n🎉 Deployment complete!");
}

deploy().catch((error) => {
  console.error("\n❌ Deployment failed:");
  console.error(error.message);
  process.exit(1);
});
