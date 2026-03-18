import { ethers } from "hardhat";
require("dotenv").config();

async function main() {
  console.log("🚀 Deploying MarketFactory and Marketplace contracts...\n");

  // Get deployer account
  const [deployer] = await ethers.getSigners();
  console.log(`📍 Deploying from: ${deployer.address}`);
  console.log(`💰 Account balance: ${ethers.formatEther(await deployer.provider.getBalance(deployer.address))} STT\n`);

  // Deploy Marketplace implementation first
  console.log("1️⃣  Deploying Marketplace contract...");
  const MarketplaceFactory = await ethers.getContractFactory("Marketplace");
  const marketplace = await MarketplaceFactory.deploy();
  await marketplace.waitForDeployment();
  const marketplaceAddress = await marketplace.getAddress();
  console.log(`✅ Marketplace deployed to: ${marketplaceAddress}\n`);

  // Deploy MarketFactory
  console.log("2️⃣  Deploying MarketFactory contract...");
  const FactoryFactory = await ethers.getContractFactory("MarketFactory");
  const factory = await FactoryFactory.deploy(marketplaceAddress);
  await factory.waitForDeployment();
  const factoryAddress = await factory.getAddress();
  console.log(`✅ MarketFactory deployed to: ${factoryAddress}\n`);

  // Get deployment fee config
  const feePercentage = parseInt(process.env.MARKETPLACE_FEE_PERCENTAGE || "250");
  const feeRecipient = process.env.FEE_RECIPIENT_ADDRESS || deployer.address;

  console.log("📋 Marketplace Configuration:");
  console.log(`   - Implementation: ${marketplaceAddress}`);
  console.log(`   - Factory: ${factoryAddress}`);
  console.log(`   - Fee Percentage: ${(feePercentage / 100).toFixed(2)}%`);
  console.log(`   - Fee Recipient: ${feeRecipient}\n`);

  // Test marketplace creation
  console.log("3️⃣  Creating test marketplace...");
  try {
    const tx = await factory.createMarketplace(
      "Somnia Testnet Marketplace",
      feePercentage,
      feeRecipient
    );
    const receipt = await tx.wait();
    
    const marketplaceCount = await factory.getMarketplaceCount();
    const firstMarketplace = await factory.getMarketplaceAt(0);
    
    console.log(`✅ Test marketplace created!`);
    console.log(`   - Marketplace Instance: ${firstMarketplace}`);
    console.log(`   - Total Marketplaces: ${marketplaceCount}\n`);
  } catch (error) {
    console.error("❌ Error creating test marketplace:", error);
  }

  // Save deployment info
  const deploymentInfo = {
    network: "Somnia Testnet",
    chainId: 50104,
    rpc: "https://dream-rpc.somnia.network",
    deployer: deployer.address,
    timestamp: new Date().toISOString(),
    contracts: {
      marketplace: {
        address: marketplaceAddress,
        name: "Marketplace",
        description: "Implementation contract for marketplace instances"
      },
      factory: {
        address: factoryAddress,
        name: "MarketFactory",
        description: "Factory for creating and managing marketplace instances"
      }
    },
    deployment: {
      feePercentage: feePercentage,
      feeRecipient: feeRecipient
    }
  };

  console.log("📝 Deployment Summary:");
  console.log(JSON.stringify(deploymentInfo, null, 2));

  // Save to file
  const fs = require("fs");
  fs.writeFileSync(
    "./deployments/somnia_deployment.json",
    JSON.stringify(deploymentInfo, null, 2)
  );
  console.log("\n✅ Deployment info saved to deployments/somnia_deployment.json");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
