#!/usr/bin/env node

import { ethers } from "ethers";

const RPC = "https://dream-rpc.somnia.network";
const FACTORY_ADDRESS = "0xd1A22c8d9fc12a0F5D602f5E970F7332b6a0231B";
const PRIVATE_KEY = "84dbbda9e74cbab6ffeb5f1685bfecc9ede33bc97cc4dae7b766920f6b239945";

const provider = new ethers.JsonRpcProvider(RPC);
const wallet = new ethers.Wallet(PRIVATE_KEY, provider);

const FACTORY_ABI = [
  "function createMarket(string memory _question) external returns (address)",
  "function getMarketCount() external view returns (uint256)",
  "function getMarketAt(uint256 _index) external view returns (address)",
  "function MARKET_IMPL() external view returns (address)"
];

async function test() {
  try {
    console.log("🧪 Testing SimplifiedMarketFactory...");
    console.log("Factory:", FACTORY_ADDRESS);
    console.log("Wallet:", wallet.address);
    
    const factory = new ethers.Contract(FACTORY_ADDRESS, FACTORY_ABI, wallet);
    
    // Check implementation
    const impl = await factory.MARKET_IMPL();
    console.log("\n✓ Market implementation:", impl);
    
    // Get current count
    const beforeCount = await factory.getMarketCount();
    console.log("✓ Markets before:", beforeCount.toString());
    
    // Create a market
    console.log("\n🚀 Creating test market...");
    const question = "Will Bitcoin reach $100k by 2025?";
    
    const tx = await factory.createMarket(question);
    console.log("📝 TX hash:", tx.hash);
    
    const receipt = await tx.wait();
    console.log("✅ Market created in block", receipt.blockNumber);
    
    // Get new count
    const afterCount = await factory.getMarketCount();
    console.log("\n✓ Markets after:", afterCount.toString());
    
    // Get the new market address
    const newMarketAddr = await factory.getMarketAt(afterCount - 1n);
    console.log("✓ New market address:", newMarketAddr);
    
    console.log("\n✅ SUCCESS - Market creation works!");
    console.log("\nNext steps:");
    console.log("  cd somnia-app");
    console.log("  npm run dev");
    console.log("  Visit http://localhost:3001/markets");
    
  } catch (error) {
    console.error("\n❌ Test failed:", error.message);
    process.exit(1);
  }
}

test();
