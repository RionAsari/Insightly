#!/usr/bin/env node

import { ethers } from "ethers";

const RPC = "https://dream-rpc.somnia.network";
const FACTORY_ADDRESS = "0x884648994e8f45d48505933de81d8d4235aa7917";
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
    console.log("✅ Testing SimplifiedMarketFactory (with fresh template)...");
    console.log("Factory:", FACTORY_ADDRESS);
    console.log("Wallet:", wallet.address);
    
    const factory = new ethers.Contract(FACTORY_ADDRESS, FACTORY_ABI, wallet);
    
    const impl = await factory.MARKET_IMPL();
    console.log("\n✓ Market implementation:", impl);
    
    const beforeCount = await factory.getMarketCount();
    console.log("✓ Markets before:", beforeCount.toString());
    
    console.log("\n🚀 Creating test market...");
    const question = "Will Bitcoin reach $100k by 2025?";
    
    const tx = await factory.createMarket(question);
    console.log("📝 TX hash:", tx.hash);
    
    const receipt = await tx.wait();
    console.log("✅ Market created in block", receipt.blockNumber);
    
    const afterCount = await factory.getMarketCount();
    console.log("\n✓ Markets after:", afterCount.toString());
    
    const newMarketAddr = await factory.getMarketAt(afterCount - 1n);
    console.log("✓ New market address:", newMarketAddr);
    
    console.log("\n✅✅✅ SUCCESS - FACTORY NOW WORKS! ✅✅✅\n");
    console.log("Next steps:");
    console.log("  npm run build");
    console.log("  npm run dev");
    console.log("  Visit http://localhost:3001/markets/create");
    
  } catch (error) {
    console.error("\n❌ Test failed:", error.message);
    process.exit(1);
  }
}

test();
