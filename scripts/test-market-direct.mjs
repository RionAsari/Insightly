#!/usr/bin/env node

import { ethers } from "ethers";

const RPC = "https://dream-rpc.somnia.network";
const MARKET_ADDRESS = "0x9F5E7DDc43e37b06415906b98003339C8BaA0730";
const PRIVATE_KEY = "84dbbda9e74cbab6ffeb5f1685bfecc9ede33bc97cc4dae7b766920f6b239945";

const provider = new ethers.JsonRpcProvider(RPC);
const wallet = new ethers.Wallet(PRIVATE_KEY, provider);

const MARKET_ABI = [
  "function initialize(string memory _question, address _creator) external",
  "function question() public view returns (string memory)",
  "function creator() public view returns (address)",
  "function initialized() public view returns (bool)"
];

async function test() {
  try {
    console.log("🧪 Testing SimpleMarket directly...");
    console.log("Market:", MARKET_ADDRESS);
    
    const market = new ethers.Contract(MARKET_ADDRESS, MARKET_ABI, wallet);
    
    // Try to read state
    try {
      const q = await market.question();
      console.log("Question:", q || "(empty)");
    } catch (e) {
      console.log("Error reading question:", e.message.substring(0, 100));
    }
    
    // Try to initialize
    console.log("\n🚀 Attempting to initialize...");
    const tx = await market.initialize("Test question", wallet.address);
    console.log("TX hash:", tx.hash);
    
    const receipt = await tx.wait();
    console.log("✅ Initialized successfully in block", receipt.blockNumber);
    
    const question = await market.question();
    console.log("Question now:", question);
    
  } catch (error) {
    console.error("\n❌ Error:", error.message);
    // Print the actual error details
    if (error.data) console.error("Error data:", error.data);
  }
}

test();
