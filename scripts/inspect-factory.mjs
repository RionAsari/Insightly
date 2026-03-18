#!/usr/bin/env node

import { ethers } from "ethers";

const RPC = "https://dream-rpc.somnia.network";
const FACTORY_ADDRESS = "0xd1A22c8d9fc12a0F5D602f5E970F7332b6a0231B";

const provider = new ethers.JsonRpcProvider(RPC);

const FACTORY_ABI = [
  "function createMarket(string memory _question) external returns (address)",
  "function getMarketCount() external view returns (uint256)"
];

const MARKET_ABI = [
  "function initialize(string memory _question, address _creator) external",
  "function question() public view returns (string memory)",
  "function creator() public view returns (address)"
];

async function test() {
  try {
    console.log("🔍 Inspecting factory...");
    const factory = new ethers.Contract(FACTORY_ADDRESS, FACTORY_ABI, provider);
    const count = await factory.getMarketCount();
    console.log("Markets created:", count.toString());
    
    if (count > 0) {
      const lastMarket = await factory.getMarketAt(count - 1n);
      console.log("\nLast market:", lastMarket);
      
      const market = new ethers.Contract(lastMarket, MARKET_ABI, provider);
      try {
        const question = await market.question();
        console.log("Question:", question);
      } catch (e) {
        console.log("Can't read question:", e.message);
      }
    }
    
    console.log("\n📝 Let's trace the issue by looking at factory code...");
    console.log("Factory bytecode at 0xd1A22c8d9fc12a0F5D602f5E970F7332b6a0231B:");
    
    const code = await provider.getCode(FACTORY_ADDRESS);
    console.log("Code length:", code.length, "bytes");
    console.log("Code deployed:", code !== "0x");
    
    // Check implementation address
    const factoryWithStorageAccess = new ethers.Contract(
      FACTORY_ADDRESS,
      ["function MARKET_IMPL() external view returns (address)"],
      provider
    );
    const impl = await factoryWithStorageAccess.MARKET_IMPL();
    console.log("\nMarket implementation in factory:", impl);
    
    // Check if implementation exists and has code
    const implCode = await provider.getCode(impl);
    console.log("Implementation code length:", implCode.length, "bytes");
    console.log("Implementation deployed:", implCode !== "0x");
    
  } catch (error) {
    console.error("\n❌ Error:", error.message);
    process.exit(1);
  }
}

test();
