#!/usr/bin/env node

import { ethers } from "ethers";

const RPC = "https://dream-rpc.somnia.network";
const FACTORY_ADDRESS = "0x8D9f76Efe03909B7E1cBA34B528D48c2505fF028";

const provider = new ethers.JsonRpcProvider(RPC);

const FACTORY_ABI = [
  "function getMarketCount() external view returns (uint256)",
  "function getMarketAt(uint256 _index) external view returns (address)"
];

async function test() {
  try {
    console.log("🔍 Inspecting factory state...");
    const factory = new ethers.Contract(FACTORY_ADDRESS, FACTORY_ABI, provider);
    
    const count = await factory.getMarketCount();
    console.log("Market count:", count.toString());
    
    console.log("\n📋 Markets in factory:");
    for (let i = 0; i < Number(count); i++) {
      try {
        const market = await factory.getMarketAt(i);
        console.log(`  [${i}] ${market}`);
      } catch (e) {
        console.log(`  [${i}] ❌ ERROR:`, e.message.substring(0, 80));
      }
    }
    
  } catch (error) {
    console.error("\n❌ Error:", error.message);
  }
}

test();
