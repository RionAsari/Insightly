import { ethers } from "ethers";
import fs from "fs/promises";

const RPC = "https://dream-rpc.somnia.network";
const FACTORY = "0xb2F0721C8ce7c1343a27c3e03DeeE15C2dE81F66";
const MARKET_IMPL = "0xB66947C2AF372c93DE46E33C58Ffea60A100C0bb";

const provider = new ethers.JsonRpcProvider(RPC);

// Load ABIs
const marketFactoryABI = JSON.parse(await fs.readFile("./app/abi/MarketFactory.json", "utf8"));
const marketABI = JSON.parse(await fs.readFile("./app/abi/Market.json", "utf8"));

const factory = new ethers.Contract(FACTORY, marketFactoryABI, provider);

try {
  console.log("Checking MarketFactory setup...\n");
  
  // Check implementation address
  const impl = await factory.marketImplementation();
  console.log("Factory Implementation Address:", impl);
  console.log("Expected Market Address:", MARKET_IMPL);
  console.log("Match:", impl.toLowerCase() === MARKET_IMPL.toLowerCase());
  
  // Check if Market exists at that address
  const code = await provider.getCode(MARKET_IMPL);
  console.log("\nMarket Implementation Code Length:", code.length);
  console.log("Has code:", code.length > 2);
  
  // Try to read Market state
  if (code.length > 2) {
    const market = new ethers.Contract(MARKET_IMPL, marketABI, provider);
    console.log("\n✅ Market implementation contract exists");
  } else {
    console.log("\n❌ Market implementation NOT deployed");
  }
  
  // Check market count
  const count = await factory.getMarketCount();
  console.log("\nTotal markets created:", count.toString());
  
} catch (err) {
  console.error("Error:", err.message);
}
