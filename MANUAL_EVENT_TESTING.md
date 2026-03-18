# Manual Event Trigger Tests - Somnia Testnet

## Overview

This guide explains how to manually trigger and validate event emissions on the Somnia testnet. 

**Key Events to Validate:**
- `BetPlaced` - Indexed: betId, marketId, bettor
- `MarketResolved` - Indexed: marketId, outcome

---

## Prerequisites

✅ **Required:**
1. Contracts deployed to Somnia testnet
2. Account funded with test STT (~0.5+ STT for testing)
3. At least one market created
4. .env file configured with PRIVATE_KEY

**Check Deployment:**
```bash
ls deployments/somnia_deployment.json
```

If missing, deploy first:
```bash
node scripts/deploy-final.mjs
```

---

## Quick Start - Automated Validation

### Run Full Event Validation

```bash
# Run all automated tests
node scripts/validate-events.mjs
```

**What This Does:**
1. ✅ Connects to Somnia testnet
2. ✅ Verifies wallet balance
3. ✅ Triggers BetPlaced event
4. ✅ Retrieves market information
5. ✅ Triggers MarketResolved event
6. ✅ Displays transaction receipts and event logs
7. ✅ Links to Somnia Explorer for verification

**Expected Output:**
```
🧪 Somnia Testnet Event Validation
====================================

✅ Connected to: somnia (Chain ID: 50104)
📍 Wallet: 0xb159168d4fc8f9B71c1C43a6cfb9AE8f3F24ED62
💰 Balance: 2.5 STT

🔧 Manual Event Trigger Tests
=====================================

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
TEST 1: BetPlaced Event
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

📋 Triggering BetPlaced event...

  Market ID: 1
  Outcome: YES
  Amount: 0.1 STT

⏳ Transaction sent: 0x1a2b3c4d...
   Waiting for confirmation...

✅ Transaction confirmed!
   Block: 12345
   Gas Used: 85432

📨 Events Emitted: 1
   - BetPlaced
     Args: [1n, 1n, '0xb159168d4fc8f9B71c1C43a6cfb9AE8f3F24ED62', 1n, 100000000000000000n, 1678900000n]

🔍 View on Somnia Explorer:
   https://explorer.somnia.network/tx/0x1a2b3c4d...

✅ BetPlaced event validation PASSED
```

---

## Manual Testing Scenarios

### Scenario 1: Trigger BetPlaced Event Only

Create a simple script to trigger a single bet:

```javascript
// test-betplaced.mjs
import { ethers } from "ethers";
import "dotenv/config";

const provider = new ethers.JsonRpcProvider(
  process.env.SOMNIA_RPC_URL || "https://dream-rpc.somnia.network"
);
const wallet = new ethers.Wallet(
  Buffer.from(process.env.PRIVATE_KEY, "base64").toString("hex").slice(0, 66),
  provider
);

const CONTRACT_ABI = [
  "function placeBet(uint256 _marketId, uint8 _outcome) public payable returns (uint256)",
  "event BetPlaced(uint256 indexed betId, uint256 indexed marketId, address indexed bettor, uint8 outcome, uint256 amount, uint256 timestamp)"
];

const contract = new ethers.Contract(
  "DEPLOYED_CONTRACT_ADDRESS",
  CONTRACT_ABI,
  wallet
);

const tx = await contract.placeBet(1, 1, { value: ethers.parseEther("0.1") });
const receipt = await tx.wait();

console.log("✅ BetPlaced event triggered");
console.log("Transaction:", tx.hash);
console.log("Events:", receipt.logs);
```

### Scenario 2: Trigger MarketResolved Event

```javascript
// test-marketresolved.mjs
const closeTx = await contract.closeMarket(1);
await closeTx.wait();

const resolveTx = await contract.resolveMarket(1, 1); // outcome: YES
const resolveReceipt = await resolveTx.wait();

console.log("✅ MarketResolved event triggered");
console.log("Transaction:", resolveTx.hash);
```

### Scenario 3: Monitor Events in Real-Time

```javascript
// monitor-events.mjs
contract.on("BetPlaced", (betId, marketId, bettor, outcome, amount, timestamp) => {
  console.log("🎯 New BetPlaced event:");
  console.log("  betId:", betId.toString());
  console.log("  marketId:", marketId.toString());
  console.log("  bettor:", bettor);
  console.log("  outcome:", outcome === 1n ? "YES" : "NO");
  console.log("  amount:", ethers.formatEther(amount), "STT");
});

contract.on("MarketResolved", (marketId, outcome, totalYesBets, totalNoBets, resolvedAt) => {
  console.log("🏁 New MarketResolved event:");
  console.log("  marketId:", marketId.toString());
  console.log("  outcome:", outcome === 1n ? "YES" : "NO");
  console.log("  totalYesBets:", ethers.formatEther(totalYesBets), "STT");
  console.log("  totalNoBets:", ethers.formatEther(totalNoBets), "STT");
});

console.log("👂 Listening for events... (Ctrl+C to stop)");
```

---

## Verifying Events on Somnia Explorer

### View Transaction Details

1. Go to: **https://explorer.somnia.network**
2. Paste transaction hash in search bar
3. Click "Logs" tab
4. Look for your event signatures

**Event Log Structure:**

```
Topics (Event Signature + Indexed Parameters):
[0] 0x...ea1f (BetPlaced function signature)
[1] betId (indexed)
[2] marketId (indexed)
[3] bettor (indexed)

Data (Non-indexed parameters):
outcome: 1 (YES)
amount: 100000000000000000 (0.1 STT in wei)
timestamp: 1678900000
```

### Decode Event Data

**Example Raw Log:**
```
Address: 0x1234567890123456789012345678901234567890
Topics[0]: 0x...ea1f (BetPlaced signature)
Topics[1]: 1 (betId)
Topics[2]: 1 (marketId)
Topics[3]: 0xb159... (bettor)
Data: 0x0000...0100000000000000000000000000000000000000000000000001158e460913d0000...

Decoded:
  outcome: 1 (YES)
  amount: 100000000000000000 (0.1 STT)
  timestamp: 1678900000
```

---

## Expected Event Structure

### BetPlaced Event

```solidity
event BetPlaced(
  uint256 indexed betId,      // Sequential ID, increments with each bet
  uint256 indexed marketId,   // Market where bet was placed
  address indexed bettor,     // Wallet address of bettor
  uint8 outcome,              // 0 = NO, 1 = YES
  uint256 amount,             // Bet amount in wei (e.g., 0.1 STT = 100000000000000000)
  uint256 timestamp           // Block timestamp
);
```

**Test Validation:**
- ✅ betId increments correctly (1st bet = ID 1, 2nd = ID 2, etc.)
- ✅ marketId matches the target market
- ✅ bettor is the transaction sender
- ✅ outcome is 0 or 1
- ✅ amount is in wei format
- ✅ timestamp is realistic (current block time ±1s)

### MarketResolved Event

```solidity
event MarketResolved(
  uint256 indexed marketId,   // Market being resolved
  uint8 indexed outcome,      // 0 = NO, 1 = YES
  uint256 totalYesBets,       // Sum of all YES bets in wei
  uint256 totalNoBets,        // Sum of all NO bets in wei
  uint256 resolvedAt          // Block timestamp
);
```

**Test Validation:**
- ✅ marketId matches closed market
- ✅ outcome is 0 or 1
- ✅ totalYesBets + totalNoBets = total market pool
- ✅ Both totals are accurate based on prior BetPlaced events
- ✅ resolvedAt is after market closed time

---

## Checklist - Event Validation

### BetPlaced Event
- [ ] Event fires when user calls `placeBet()`
- [ ] All 3 indexed parameters appear in Topics
- [ ] betId increments correctly
- [ ] marketId matches
- [ ] bettor = transaction sender
- [ ] outcome is 0 or 1
- [ ] amount = sent value
- [ ] timestamp = block time
- [ ] Appears in transaction receipt
- [ ] Visible on Somnia Explorer

### MarketResolved Event
- [ ] Event fires when user calls `resolveMarket()`
- [ ] Both indexed parameters appear in Topics
- [ ] marketId = target market
- [ ] outcome = resolution outcome
- [ ] totalYesBets correct (sum of all YES bets)
- [ ] totalNoBets correct (sum of all NO bets)
- [ ] resolvedAt = block time
- [ ] Appears after MarketClosed event
- [ ] Appears in transaction receipt
- [ ] Visible on Somnia Explorer

---

## Troubleshooting

### "Market not found" Error
```bash
# Problem: No markets exist on testnet
# Solution:
# 1. Create a market first
# 2. Use deployment script which creates test market
# 3. Or manually call: contract.createMarket("Title", "Desc", closingTime)
```

### Events Not Appearing in Receipt
```bash
# Problem: Transaction succeeded but logs are empty
# Check:
# 1. Contract address is correct
# 2. ABI includes event definitions (matching signature)
# 3. Transaction actually called the function that emits event
```

### Insufficient Balance
```bash
# Problem: "Insufficient balance" error
# Solution: Get more test STT from faucet
# https://faucet.somnia.network
# Address: 0xb159168d4fc8f9B71c1C43a6cfb9AE8f3F24ED62
```

### Transaction Reverts
```bash
# Check contract state:
# 1. Market must be OPEN for placeBet()
# 2. Market must be CLOSED for resolveMarket()
# 3. Caller should be market creator for resolveMarket()
```

---

## Next Steps

After validating events:

1. **✅ Local Unit Tests**
   ```bash
   npx hardhat test
   ```

2. **✅ Testnet Event Validation**
   ```bash
   node scripts/validate-events.mjs
   ```

3. **🔄 Frontend Integration**
   - Monitor events from web app
   - Update UI when events fire
   - Use wagmi contract reading/writing

4. **📊 Monitoring Dashboard**
   - Track all BetPlaced events
   - Track all MarketResolved events
   - Display live market updates

---

## Quick Command Reference

```bash
# Validate all events
node scripts/validate-events.mjs

# Check deployment
cat deployments/somnia_deployment.json

# View wallet balance
node -e "import('ethers').then(e => e.getDefaultProvider('https://dream-rpc.somnia.network').getBalance('0xb159168d4fc8f9B71c1C43a6cfb9AE8f3F24ED62').then(b => console.log(e.formatEther(b))))"

# Run unit tests
npx hardhat test

# Deploy contracts
node scripts/deploy-final.mjs
```

---

**Last Updated:** March 11, 2026  
**Somnia Testnet:** Chain ID 50104, RPC: https://dream-rpc.somnia.network  
**Explorer:** https://explorer.somnia.network
