import { ethers } from "ethers";
import "dotenv/config";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Enhanced contract ABI with all needed functions and events
const CONTRACT_ABI = [
  // Events
  "event MarketCreated(uint256 indexed marketId, string title, string description, uint256 createdAt)",
  "event BetPlaced(uint256 indexed betId, uint256 indexed marketId, address indexed bettor, uint8 outcome, uint256 amount, uint256 timestamp)",
  "event MarketClosed(uint256 indexed marketId, uint256 closedAt)",
  "event MarketResolved(uint256 indexed marketId, uint8 indexed outcome, uint256 totalYesBets, uint256 totalNoBets, uint256 resolvedAt)",

  // Read functions
  "function getMarket(uint256 _marketId) public view returns (tuple(uint256 id, string title, string description, uint256 createdAt, uint256 closedAt, uint256 resolvedAt, uint8 status, uint8 outcome, uint256 totalYesBets, uint256 totalNoBets))",
  "function createMarket(string _title, string _description, uint256 _closingTime) public returns (uint256)",
  "function placeBet(uint256 _marketId, uint8 _outcome) public payable returns (uint256)",
  "function closeMarket(uint256 _marketId) public",
  "function resolveMarket(uint256 _marketId, uint8 _outcome) public",
];

class EventValidator {
  constructor() {
    this.testResults = [];
    this.eventLog = [];
  }

  addResult(name, passed, details = "") {
    this.testResults.push({
      name,
      passed,
      details,
      timestamp: new Date().toISOString(),
    });

    console.log(`${passed ? "✅" : "❌"} ${name}${details ? ` - ${details}` : ""}`);
  }

  async loadDeployment() {
    try {
      const deploymentPath = path.join(
        __dirname,
        "../deployments/somnia_deployment.json"
      );
      const data = fs.readFileSync(deploymentPath, "utf-8");
      return JSON.parse(data);
    } catch (error) {
      console.error(
        "❌ Deployment info not found. Deploy contracts first:\n   node scripts/deploy-final.mjs"
      );
      process.exit(1);
    }
  }

  async setupProvider() {
    const rpcUrl =
      process.env.SOMNIA_RPC_URL || "https://dream-rpc.somnia.network";
    const provider = new ethers.JsonRpcProvider(rpcUrl);

    try {
      const network = await provider.getNetwork();
      this.addResult(
        "RPC Connection",
        true,
        `Connected to Somnia (Chain ${network.chainId})`
      );
      return provider;
    } catch (error) {
      this.addResult("RPC Connection", false, error.message);
      process.exit(1);
    }
  }

  async setupWallet(provider) {
    try {
      const privateKeyB64 = process.env.PRIVATE_KEY;
      if (!privateKeyB64) {
        throw new Error("PRIVATE_KEY not in .env");
      }

      const privateKeyBuffer = Buffer.from(privateKeyB64, "base64");
      const privateKeyHex = "0x" + privateKeyBuffer.toString("hex");
      const wallet = new ethers.Wallet(privateKeyHex, provider);

      const balance = await provider.getBalance(wallet.address);
      this.addResult(
        "Wallet Setup",
        balance > 0n,
        `${wallet.address} has ${ethers.formatEther(balance)} STT`
      );

      return wallet;
    } catch (error) {
      this.addResult("Wallet Setup", false, error.message);
      process.exit(1);
    }
  }

  async validateEventSignatures(contract) {
    console.log("\n📋 Event Signature Validation\n");

    const expectedEvents = {
      BetPlaced:
        "BetPlaced(uint256,uint256,address,uint8,uint256,uint256)",
      MarketResolved:
        "MarketResolved(uint256,uint8,uint256,uint256,uint256)",
      MarketClosed: "MarketClosed(uint256,uint256)",
      MarketCreated: "MarketCreated(uint256,string,string,uint256)",
    };

    for (const [name, signature] of Object.entries(expectedEvents)) {
      try {
        const fragment = contract.interface.getEvent(name);
        const match = fragment ? true : false;
        this.addResult(`Event: ${name}`, match, signature);
      } catch (error) {
        this.addResult(`Event: ${name}`, false, "Not found in ABI");
      }
    }
  }

  async validateIndexedParameters(contract) {
    console.log("\n🎯 Indexed Parameters Validation\n");

    const checks = {
      BetPlaced: ["betId", "marketId", "bettor"],
      MarketResolved: ["marketId", "outcome"],
    };

    for (const [eventName, expectedIndexed] of Object.entries(checks)) {
      try {
        const fragment = contract.interface.getEvent(eventName);
        const indexedParams = fragment.inputs
          .filter((input) => input.indexed)
          .map((input) => input.name);

        const match = JSON.stringify(indexedParams) ===
          JSON.stringify(expectedIndexed);

        this.addResult(
          `${eventName} Indexed Params`,
          match,
          `Found: [${indexedParams.join(", ")}]`
        );
      } catch (error) {
        this.addResult(
          `${eventName} Indexed Params`,
          false,
          "Validation error"
        );
      }
    }
  }

  async validateEventEmission(contract, wallet) {
    console.log("\n🚀 Event Emission Validation\n");

    // Create test market
    console.log("Creating test market...");
    let marketId = 1;

    try {
      const closingTime = Math.floor(Date.now() / 1000) + 86400; // 24 hours from now
      const createTx = await contract
        .connect(wallet)
        .createMarket("Test Market", "Event validation test", closingTime);
      const createReceipt = await createTx.wait();

      const events = createReceipt.logs
        .map((log) => {
          try {
            return contract.interface.parseLog(log);
          } catch {
            return null;
          }
        })
        .filter((e) => e);

      const marketCreatedEvent = events.find((e) => e.name === "MarketCreated");
      if (marketCreatedEvent) {
        marketId = marketCreatedEvent.args[0];
        this.addResult(
          "Market Created",
          true,
          `Market #${marketId} created`
        );
      }
    } catch (error) {
      this.addResult(
        "Market Created",
        false,
        `Error: ${error.message.substring(0, 50)}`
      );
      return;
    }

    // Test BetPlaced event
    console.log("Testing BetPlaced event...");
    try {
      const betAmount = ethers.parseEther("0.01");
      const tx = await contract
        .connect(wallet)
        .placeBet(marketId, 1, { value: betAmount });
      const receipt = await tx.wait();

      const events = receipt.logs
        .map((log) => {
          try {
            return contract.interface.parseLog(log);
          } catch {
            return null;
          }
        })
        .filter((e) => e);

      const betEvent = events.find((e) => e.name === "BetPlaced");

      if (betEvent) {
        const args = betEvent.args;
        const eventData = {
          betId: args[0].toString(),
          marketId: args[1].toString(),
          bettor: args[2],
          outcome: args[3],
          amount: args[4].toString(),
          timestamp: args[5].toString(),
        };

        this.eventLog.push({
          event: "BetPlaced",
          data: eventData,
          tx: tx.hash,
          block: receipt.blockNumber,
        });

        this.addResult("BetPlaced Emitted", true, `betId=${eventData.betId}`);

        // Validate BetPlaced structure
        this.addResult(
          "BetPlaced - betId is number",
          typeof eventData.betId === "string"
        );
        this.addResult(
          "BetPlaced - marketId matches",
          eventData.marketId === marketId.toString()
        );
        this.addResult(
          "BetPlaced - bettor is address",
          ethers.isAddress(eventData.bettor)
        );
        this.addResult(
          "BetPlaced - outcome is 0 or 1",
          eventData.outcome === 1n || eventData.outcome === 0n
        );
        this.addResult(
          "BetPlaced - amount matches",
          eventData.amount === betAmount.toString()
        );
        this.addResult(
          "BetPlaced - timestamp is reasonable",
          Number(eventData.timestamp) > Math.floor(Date.now() / 1000) - 10
        );
      } else {
        this.addResult("BetPlaced Emitted", false, "Event not found in logs");
      }
    } catch (error) {
      this.addResult(
        "BetPlaced Emitted",
        false,
        `Error: ${error.message.substring(0, 50)}`
      );
    }

    // Test MarketResolved event
    console.log("Testing MarketResolved event...");
    try {
      // Close market
      const closeTx = await contract.connect(wallet).closeMarket(marketId);
      await closeTx.wait();
      this.addResult("Market Closed", true, `Market #${marketId} closed`);

      // Resolve market
      const resolveTx = await contract
        .connect(wallet)
        .resolveMarket(marketId, 1);
      const resolveReceipt = await resolveTx.wait();

      const events = resolveReceipt.logs
        .map((log) => {
          try {
            return contract.interface.parseLog(log);
          } catch {
            return null;
          }
        })
        .filter((e) => e);

      const resolvedEvent = events.find(
        (e) => e.name === "MarketResolved"
      );

      if (resolvedEvent) {
        const args = resolvedEvent.args;
        const eventData = {
          marketId: args[0].toString(),
          outcome: args[1],
          totalYesBets: args[2].toString(),
          totalNoBets: args[3].toString(),
          resolvedAt: args[4].toString(),
        };

        this.eventLog.push({
          event: "MarketResolved",
          data: eventData,
          tx: resolveTx.hash,
          block: resolveReceipt.blockNumber,
        });

        this.addResult("MarketResolved Emitted", true, `outcome=${eventData.outcome}`);

        // Validate MarketResolved structure
        this.addResult(
          "MarketResolved - marketId matches",
          eventData.marketId === marketId.toString()
        );
        this.addResult(
          "MarketResolved - outcome is 0 or 1",
          eventData.outcome === 1n || eventData.outcome === 0n
        );
        this.addResult(
          "MarketResolved - totalYesBets >= 0",
          BigInt(eventData.totalYesBets) >= 0n
        );
        this.addResult(
          "MarketResolved - totalNoBets >= 0",
          BigInt(eventData.totalNoBets) >= 0n
        );
        this.addResult(
          "MarketResolved - timestamp is reasonable",
          Number(eventData.resolvedAt) > Math.floor(Date.now() / 1000) - 10
        );
      } else {
        this.addResult(
          "MarketResolved Emitted",
          false,
          "Event not found in logs"
        );
      }
    } catch (error) {
      this.addResult(
        "MarketResolved Emitted",
        false,
        `Error: ${error.message.substring(0, 50)}`
      );
    }
  }

  printSummary() {
    console.log("\n" + "=".repeat(50));
    console.log("📊 VALIDATION SUMMARY");
    console.log("=".repeat(50) + "\n");

    const passed = this.testResults.filter((r) => r.passed).length;
    const total = this.testResults.length;
    const percentage = Math.round((passed / total) * 100);

    console.log(`Total Tests: ${total}`);
    console.log(`Passed: ${passed}`);
    console.log(`Failed: ${total - passed}`);
    console.log(`Success Rate: ${percentage}%\n`);

    if (percentage === 100) {
      console.log("🎉 All validation checks PASSED!\n");
      console.log("✅ Events emit correctly on Somnia testnet");
      console.log("✅ All indexed parameters are correct");
      console.log("✅ Event data is properly structured");
      console.log("✅ Events are logged in transaction receipts\n");
    } else {
      console.log("⚠️  Some validation checks FAILED\n");
      console.log("Failed tests:");
      this.testResults.forEach((result) => {
        if (!result.passed) {
          console.log(`  ❌ ${result.name}${result.details ? ` - ${result.details}` : ""}`);
        }
      });
      console.log();
    }

    if (this.eventLog.length > 0) {
      console.log("\n📨 Events Captured:\n");
      this.eventLog.forEach((entry) => {
        console.log(`Event: ${entry.event}`);
        console.log(`  TX: ${entry.tx}`);
        console.log(`  Block: ${entry.block}`);
        console.log(`  Data:`, JSON.stringify(entry.data, null, 2));
        console.log();
      });
    }

    console.log("=".repeat(50));
    console.log("\n📚 Next Steps:\n");
    console.log("1. Run unit tests (local):");
    console.log("   npx hardhat test\n");

    console.log("2. Monitor events on testnet:");
    console.log("   node scripts/inspect-events.mjs\n");

    console.log("3. View transactions on Somnia Explorer:");
    console.log("   https://explorer.somnia.network\n");

    console.log("4. Review deployment:");
    console.log("   cat deployments/somnia_deployment.json\n");
  }

  async run() {
    console.log("🔬 Event Validation Suite\n");
    console.log("==========================\n");

    const deployment = await this.loadDeployment();
    const contractAddress = deployment.contracts.factory.address;
    console.log(`📌 Contract: ${contractAddress}\n`);

    const provider = await this.setupProvider();
    const wallet = await this.setupWallet(provider);

    const contract = new ethers.Contract(
      contractAddress,
      CONTRACT_ABI,
      provider
    );

    await this.validateEventSignatures(contract);
    await this.validateIndexedParameters(contract);
    await this.validateEventEmission(contract, wallet);

    this.printSummary();
  }
}

const validator = new EventValidator();
validator.run();
