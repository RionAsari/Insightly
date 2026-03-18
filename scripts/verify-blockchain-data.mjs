#!/usr/bin/env node

import { ethers } from "ethers";

const RPC = "https://dream-rpc.somnia.network";
const FACTORY_ADDRESS = "0x8D9f76Efe03909B7E1cBA34B528D48c2505fF028";

const provider = new ethers.JsonRpcProvider(RPC);

const MARKET_ABI = [
  "function question() external view returns (string memory)"
];

const FACTORY_ABI = [
  "function getMarketAt(uint256 _index) external view returns (address)"
];

async function test() {
  try {
    const factory = new ethers.Contract(FACTORY_ADDRESS, FACTORY_ABI, provider);
    
    console.log("📍 Fetching market 0 from blockchain...\n");
    
    const marketAddr = await factory.getMarketAt(0);
    console.log("Market address:", marketAddr);
    
    const market = new ethers.Contract(marketAddr, MARKET_ABI, provider);
    const question = await market.question();
    console.log("Question:", question);
    
    console.log("\n✅ This is real blockchain data, NOT hardcoded!");
    
  } catch (error) {
    console.error("Error:", error.message);
  }
}

test();
