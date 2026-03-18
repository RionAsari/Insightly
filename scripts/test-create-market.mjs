import { ethers } from "ethers";
import fs from "fs/promises";

const RPC = "https://dream-rpc.somnia.network";
const FACTORY = "0xb2F0721C8ce7c1343a27c3e03DeeE15C2dE81F66";

// Load ABIs
const marketFactoryABI = JSON.parse(await fs.readFile("./app/abi/MarketFactory.json", "utf8"));

const provider = new ethers.JsonRpcProvider(RPC);
const factory = new ethers.Contract(FACTORY, marketFactoryABI, provider);

try {
  console.log("Testing createMarket call...\n");
  
  // First, test with encoded data
  const iface = new ethers.Interface(marketFactoryABI);
  const data = iface.encodeFunctionData('createMarket', ['Will ETH exceed $5000?']);
  
  console.log("Function Signature:", iface.getFunction('createMarket')?.selector);
  console.log("Encoded Data:", data);
  console.log("Data Length:", data.length);
  console.log("Decoded Args:", iface.decodeFunctionData('createMarket', data));
  
  // Test the transaction data
  const tx = {
    to: FACTORY,
    data: data,
    value: "0"
  };
  
  console.log("\nTransaction object:", tx);
  
  // Estimate gas
  console.log("\nEstimating gas...");
  const gasEstimate = await provider.estimateGas(tx);
  console.log("Gas estimate: ", gasEstimate.toString());
  
} catch (err) {
  console.error("Error:", err.message);
  console.error("Full error:", err);
}
