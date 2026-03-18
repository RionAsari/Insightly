import { ethers } from "ethers";
import "dotenv/config";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import readline from "readline";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const CONTRACT_ABI = [
  "event BetPlaced(uint256 indexed betId, uint256 indexed marketId, address indexed bettor, uint8 outcome, uint256 amount, uint256 timestamp)",
  "event MarketResolved(uint256 indexed marketId, uint8 indexed outcome, uint256 totalYesBets, uint256 totalNoBets, uint256 resolvedAt)",
  "event MarketClosed(uint256 indexed marketId, uint256 closedAt)",
  "event MarketCreated(uint256 indexed marketId, string title, string description, uint256 createdAt)",
];

async function loadDeploymentInfo() {
  try {
    const deploymentPath = path.join(
      __dirname,
      "../deployments/somnia_deployment.json"
    );
    const data = fs.readFileSync(deploymentPath, "utf-8");
    return JSON.parse(data);
  } catch (error) {
    console.error(
      "❌ Deployment info not found. Deploy contracts first with: node scripts/deploy-final.mjs"
    );
    process.exit(1);
  }
}

async function setupProvider() {
  const rpcUrl =
    process.env.SOMNIA_RPC_URL || "https://dream-rpc.somnia.network";
  const provider = new ethers.JsonRpcProvider(rpcUrl);

  try {
    const network = await provider.getNetwork();
    console.log(`✅ Connected to: ${network.name} (Chain ID: ${network.chainId})`);
    return provider;
  } catch (error) {
    console.error("❌ Failed to connect to RPC");
    process.exit(1);
  }
}

function createReadlineInterface() {
  return readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });
}

async function promptUser(question) {
  return new Promise((resolve) => {
    const rl = createReadlineInterface();
    rl.question(question, (answer) => {
      rl.close();
      resolve(answer);
    });
  });
}

async function monitorBetPlacedEvents(contract, duration = 60000) {
  console.log(`\n📡 Monitoring BetPlaced events for ${duration / 1000} seconds...\n`);

  let eventCount = 0;
  const events = [];

  return new Promise((resolve) => {
    const handler = (
      betId,
      marketId,
      bettor,
      outcome,
      amount,
      timestamp,
      log
    ) => {
      eventCount++;
      const eventData = {
        betId: betId.toString(),
        marketId: marketId.toString(),
        bettor,
        outcome: outcome === 1n ? "YES" : "NO",
        amount: ethers.formatEther(amount),
        timestamp: new Date(Number(timestamp) * 1000).toISOString(),
        blockNumber: log.blockNumber,
        txHash: log.transactionHash,
      };

      events.push(eventData);

      console.log(`\n✅ Event #${eventCount}: BetPlaced`);
      console.log(`   betId: ${eventData.betId}`);
      console.log(`   marketId: ${eventData.marketId}`);
      console.log(`   bettor: ${eventData.bettor}`);
      console.log(`   outcome: ${eventData.outcome}`);
      console.log(`   amount: ${eventData.amount} STT`);
      console.log(`   tx: ${eventData.txHash}`);
    };

    contract.on("BetPlaced", handler);

    setTimeout(() => {
      contract.removeListener("BetPlaced", handler);
      console.log(`\n📊 BetPlaced monitoring complete. Total events: ${eventCount}`);
      resolve(events);
    }, duration);
  });
}

async function monitorMarketResolvedEvents(contract, duration = 60000) {
  console.log(
    `\n📡 Monitoring MarketResolved events for ${duration / 1000} seconds...\n`
  );

  let eventCount = 0;
  const events = [];

  return new Promise((resolve) => {
    const handler = (
      marketId,
      outcome,
      totalYesBets,
      totalNoBets,
      resolvedAt,
      log
    ) => {
      eventCount++;
      const eventData = {
        marketId: marketId.toString(),
        outcome: outcome === 1n ? "YES" : "NO",
        totalYesBets: ethers.formatEther(totalYesBets),
        totalNoBets: ethers.formatEther(totalNoBets),
        totalPool: ethers.formatEther(totalYesBets + totalNoBets),
        resolvedAt: new Date(Number(resolvedAt) * 1000).toISOString(),
        blockNumber: log.blockNumber,
        txHash: log.transactionHash,
      };

      events.push(eventData);

      console.log(`\n✅ Event #${eventCount}: MarketResolved`);
      console.log(`   marketId: ${eventData.marketId}`);
      console.log(`   outcome: ${eventData.outcome}`);
      console.log(`   totalYesBets: ${eventData.totalYesBets} STT`);
      console.log(`   totalNoBets: ${eventData.totalNoBets} STT`);
      console.log(`   totalPool: ${eventData.totalPool} STT`);
      console.log(`   tx: ${eventData.txHash}`);
    };

    contract.on("MarketResolved", handler);

    setTimeout(() => {
      contract.removeListener("MarketResolved", handler);
      console.log(
        `\n📊 MarketResolved monitoring complete. Total events: ${eventCount}`
      );
      resolve(events);
    }, duration);
  });
}

async function monitorAllEvents(contract, duration = 60000) {
  console.log(`\n📡 Monitoring ALL events for ${duration / 1000} seconds...\n`);

  let eventCount = 0;
  const events = [];

  return new Promise((resolve) => {
    const handler = (
      eventName,
      ...args
    ) => {
      const log = args[args.length - 1];
      eventCount++;

      console.log(`\n✅ Event #${eventCount}: ${args[0]?.fragment?.name || eventName}`);
      console.log(`   Block: ${log.blockNumber}`);
      console.log(`   TX: ${log.transactionHash}`);

      events.push({
        event: eventName,
        args: args.slice(0, -1),
        blockNumber: log.blockNumber,
        txHash: log.transactionHash,
      });
    };

    contract.on("*", handler);

    setTimeout(() => {
      contract.removeAllListeners();
      console.log(
        `\n📊 Event monitoring complete. Total events: ${eventCount}`
      );
      resolve(events);
    }, duration);
  });
}

async function queryPastEvents(contract, eventName, fromBlock, toBlock) {
  console.log(
    `\n🔍 Querying ${eventName} events from block ${fromBlock} to ${toBlock}...\n`
  );

  try {
    const logs = await contract.queryFilter(eventName, fromBlock, toBlock);

    if (logs.length === 0) {
      console.log("❌ No events found in this range");
      return;
    }

    console.log(`✅ Found ${logs.length} ${eventName} event(s)\n`);

    logs.forEach((log, index) => {
      console.log(`Event #${index + 1}:`);
      console.log(`  Block: ${log.blockNumber}`);
      console.log(`  TX: ${log.transactionHash}`);
      console.log(`  Index: ${log.index}`);

      if (eventName === "BetPlaced" && log.args) {
        console.log(`  betId: ${log.args[0]}`);
        console.log(`  marketId: ${log.args[1]}`);
        console.log(`  bettor: ${log.args[2]}`);
        console.log(`  outcome: ${log.args[3] === 1n ? "YES" : "NO"}`);
        console.log(`  amount: ${ethers.formatEther(log.args[4])} STT`);
      } else if (eventName === "MarketResolved" && log.args) {
        console.log(`  marketId: ${log.args[0]}`);
        console.log(`  outcome: ${log.args[1] === 1n ? "YES" : "NO"}`);
        console.log(`  totalYesBets: ${ethers.formatEther(log.args[2])} STT`);
        console.log(`  totalNoBets: ${ethers.formatEther(log.args[3])} STT`);
      }
      console.log();
    });
  } catch (error) {
    console.error(`❌ Error querying events: ${error.message}`);
  }
}

async function showMenu() {
  console.log("\n=== Event Inspection & Monitoring ===\n");
  console.log("1. Monitor BetPlaced events (60s)");
  console.log("2. Monitor MarketResolved events (60s)");
  console.log("3. Monitor all events (60s)");
  console.log("4. Query past BetPlaced events");
  console.log("5. Query past MarketResolved events");
  console.log("6. Exit");
  console.log();

  const choice = await promptUser("Select option (1-6): ");
  return choice.trim();
}

async function main() {
  console.log("🔎 Event Inspector - Somnia Testnet\n");
  console.log("====================================\n");

  // Load deployment
  const deployment = await loadDeploymentInfo();
  const contractAddress = deployment.contracts.factory.address;

  console.log(`📌 Monitoring Contract: ${contractAddress}\n`);

  // Setup
  const provider = await setupProvider();
  const contract = new ethers.Contract(
    contractAddress,
    CONTRACT_ABI,
    provider
  );

  // Interactive menu
  let isRunning = true;

  while (isRunning) {
    const choice = await showMenu();

    switch (choice) {
      case "1":
        await monitorBetPlacedEvents(contract, 60000);
        break;

      case "2":
        await monitorMarketResolvedEvents(contract, 60000);
        break;

      case "3":
        await monitorAllEvents(contract, 60000);
        break;

      case "4": {
        const fromBlock = await promptUser("From block: ");
        const toBlock = await promptUser("To block: ");
        await queryPastEvents(
          contract,
          "BetPlaced",
          Number(fromBlock),
          Number(toBlock)
        );
        break;
      }

      case "5": {
        const fromBlock = await promptUser("From block: ");
        const toBlock = await promptUser("To block: ");
        await queryPastEvents(
          contract,
          "MarketResolved",
          Number(fromBlock),
          Number(toBlock)
        );
        break;
      }

      case "6":
        console.log("\n👋 Goodbye!\n");
        isRunning = false;
        break;

      default:
        console.log("❌ Invalid option");
    }
  }
}

main();
