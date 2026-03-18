import { ethers } from "ethers";
import fs from "fs/promises";

const RPC = "https://dream-rpc.somnia.network";
const FACTORY = "0xb2F0721C8ce7c1343a27c3e03DeeE15C2dE81F66";
const USER = "0x4793c15C9e93708D022994Af96d08bEED0896540";

const marketFactoryABI = JSON.parse(await fs.readFile("./app/abi/MarketFactory.json", "utf8"));

const provider = new ethers.JsonRpcProvider(RPC);

try {
  console.log("Debugging transaction issue...\n");
  
  // Check user balance
  const balance = await provider.getBalance(USER);
  console.log("User balance:", ethers.formatEther(balance), "SOL");
  
  if (balance === BigInt(0)) {
    console.log("❌ ISSUE: User has zero balance!");
  } else {
    console.log("✅ User has balance");
  }
  
  // Check factory code
  const factoryCode = await provider.getCode(FACTORY);
  console.log("\nFactory deployed:", factoryCode.length > 2);
  
  // Try encoding the function call
  const iface = new ethers.Interface(marketFactoryABI);
  const data = iface.encodeFunctionData('createMarket', ['will wowo get elected again in 2030?']);
  
  console.log("\nEncoded call looks valid");
  console.log("Function signature:", iface.getFunction('createMarket')?.selector);
  
  // Prepare transaction for estimation
  const tx = {
    to: FACTORY,
    from: USER,
    data: data,
    value: "0"
  };
  
  console.log("\nTrying to estimate gas...");
  const gasEstimate = await provider.estimateGas(tx);
  console.log("Gas estimate:", gasEstimate.toString());
  console.log("✅ Transaction would succeed!");
  
} catch (err) {
  console.error("\n❌ Error:", err.message);
  if (err.code === 'INSUFFICIENT_FUNDS') {
    console.error("Reason: User doesn't have enough ETH for gas");
  } else if (err.reason) {
    console.error("Revert reason:", err.reason);
  }
}
