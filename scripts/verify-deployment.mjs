import { ethers } from "ethers";

const RPC = "https://dream-rpc.somnia.network";
const FACTORY_ADDRESS = "0xd9145CCE52D386f254917e481eB44e9943F39138";

async function verifyDeployment() {
  const provider = new ethers.JsonRpcProvider(RPC);

  console.log("🔍 Checking contract deployment on Somnia Testnet...");
  console.log("RPC:", RPC);
  console.log("Factory Address:", FACTORY_ADDRESS);

  try {
    // Check if address has code
    const code = await provider.getCode(FACTORY_ADDRESS);
    
    if (code === "0x") {
      console.log("❌ NO CONTRACT FOUND at this address on Somnia Testnet");
      console.log("\n⚠️  The contract was likely deployed to a different network!");
      console.log("\n📋 Solution: You need to deploy to Somnia Testnet specifically");
      console.log("\nIn Remix, before deploying:");
      console.log("1. Click the network dropdown in the Deploy section");
      console.log("2. Select 'Custom - External HTTP Provider'");
      console.log("3. Enter: https://dream-rpc.somnia.network");
      console.log("4. Connect your wallet to Somnia Testnet (Chain ID: 50312)");
      console.log("5. Deploy both SimpleMarketV3 and SimpleMarketFactoryV3");
      return;
    }

    console.log("✅ Contract found at address!");
    console.log("Code length:", code.length);

    // Try to call getMarketCount
    const abi = [
      {
        inputs: [],
        name: "getMarketCount",
        outputs: [{ internalType: "uint256", name: "", type: "uint256" }],
        stateMutability: "view",
        type: "function",
      },
    ];

    const contract = new ethers.Contract(FACTORY_ADDRESS, abi, provider);
    const count = await contract.getMarketCount();
    console.log("✅ getMarketCount() returned:", count.toString());
  } catch (error) {
    console.error("❌ Error:", error.message);
  }
}

verifyDeployment();
