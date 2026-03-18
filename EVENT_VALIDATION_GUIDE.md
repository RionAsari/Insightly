# Event Validation - Quick Start Guide

## 🎯 Overview

This guide covers three tools for validating that events emit correctly on the Somnia testnet:

1. **validate-events.mjs** - Automated trigger tests (simple)
2. **validate-events-detailed.mjs** - Comprehensive validation with checks (recommended)
3. **inspect-events.mjs** - Real-time event monitoring (interactive)

---

## ⚡ Quick Start (2 minutes)

### Prerequisites
- ✅ Contracts deployed to Somnia testnet
- ✅ Account funded with test STT (~0.5+)
- ✅ .env configured with PRIVATE_KEY

### Run Comprehensive Validation

```bash
node scripts/validate-events-detailed.mjs
```

**What happens:**
1. ✅ Checks RPC connection
2. ✅ Validates wallet setup
3. ✅ Checks event signatures in contract ABI
4. ✅ Creates test market
5. ✅ Triggers BetPlaced event
6. ✅ Triggers MarketResolved event
7. ✅ Validates all event parameters
8. ✅ Displays summary report

**Expected output:**
```
🔬 Event Validation Suite
==========================

✅ RPC Connection - Connected to Somnia (Chain 50104)
✅ Wallet Setup - 0xb159... has 2.5 STT

📋 Event Signature Validation

✅ Event: BetPlaced - BetPlaced(uint256,uint256,address,uint8,uint256,uint256)
✅ Event: MarketResolved - MarketResolved(uint256,uint8,uint256,uint256,uint256)
✅ Event: MarketClosed - MarketClosed(uint256,uint256)
✅ Event: MarketCreated - MarketCreated(uint256,string,string,uint256)

🎯 Indexed Parameters Validation

✅ BetPlaced Indexed Params - Found: [betId, marketId, bettor]
✅ MarketResolved Indexed Params - Found: [marketId, outcome]

🚀 Event Emission Validation

Creating test market...
✅ Market Created - Market #1 created
Testing BetPlaced event...
✅ BetPlaced Emitted - betId=1
✅ BetPlaced - betId is number
✅ BetPlaced - marketId matches
✅ BetPlaced - bettor is address
✅ BetPlaced - outcome is 0 or 1
✅ BetPlaced - amount matches
✅ BetPlaced - timestamp is reasonable

Testing MarketResolved event...
✅ Market Closed - Market #1 closed
✅ MarketResolved Emitted - outcome=1
✅ MarketResolved - marketId matches
✅ MarketResolved - outcome is 0 or 1
✅ MarketResolved - totalYesBets >= 0
✅ MarketResolved - totalNoBets >= 0
✅ MarketResolved - timestamp is reasonable

==================================================
📊 VALIDATION SUMMARY
==================================================

Total Tests: 30
Passed: 30
Failed: 0
Success Rate: 100%

🎉 All validation checks PASSED!

✅ Events emit correctly on Somnia testnet
✅ All indexed parameters are correct
✅ Event data is properly structured
✅ Events are logged in transaction receipts

==================================================
```

---

## 🧪 Tool Comparison

| Tool | Purpose | Use Case | Time |
|------|---------|----------|------|
| **validate-events.mjs** | Simple automated tests | Quick validation of events | 2-3 min |
| **validate-events-detailed.mjs** | Comprehensive validation with detailed checks | Full event verification (recommended) | 3-5 min |
| **inspect-events.mjs** | Interactive real-time monitoring | Monitor live events or query past events | 1-60 min |

---

## 📋 Tool Details

### 1. Automated Trigger Tests

```bash
node scripts/validate-events.mjs
```

**Tests:**
- ✅ BetPlaced event trigger
- ✅ Market info retrieval
- ✅ MarketResolved event trigger
- ✅ Transaction receipt validation
- ✅ Explorer links

**Best for:** Quick smoke tests, CI/CD pipelines

---

### 2. Detailed Validation Suite (RECOMMENDED)

```bash
node scripts/validate-events-detailed.mjs
```

**Tests:**
1. **Connection Tests** (2 checks)
   - RPC connection
   - Wallet setup & balance

2. **Event Signature Tests** (4 checks)
   - BetPlaced event signature
   - MarketResolved event signature
   - MarketClosed event signature
   - MarketCreated event signature

3. **Indexed Parameter Tests** (2 checks)
   - BetPlaced indexed params: betId, marketId, bettor
   - MarketResolved indexed params: marketId, outcome

4. **Event Emission Tests** (22 checks)
   - Market creation
   - BetPlaced event emission
   - BetPlaced parameter validation (6 checks)
   - Market closing
   - MarketResolved event emission
   - MarketResolved parameter validation (6 checks)

**Total: 30 validation checks**

**Best for:** Comprehensive event validation, debugging issues

---

### 3. Interactive Event Inspector

```bash
node scripts/inspect-events.mjs
```

**Interactive Menu:**
```
1. Monitor BetPlaced events (60s)
2. Monitor MarketResolved events (60s)
3. Monitor all events (60s)
4. Query past BetPlaced events
5. Query past MarketResolved events
6. Exit
```

**Monitoring Features:**
- Real-time event capture
- Automatic event parsing
- Parameter display
- Transaction hash logging
- Block number tracking

**Querying Features:**
- Event history search
- Block range selection
- Detailed parameter decoding
- Event count summarization

**Best for:** Real-time monitoring, debugging live events, event history analysis

---

## 🔍 Verification on Somnia Explorer

After running the validation scripts, view events:

1. **Go to:** https://explorer.somnia.network
2. **Paste:** Transaction hash from validation output
3. **Click:** "Logs" tab
4. **Verify:** Event signatures and indexed parameters

### Example Event Structure on Explorer

```
Address: 0x1234567890123456789012345678901234567890
Function: placeBet(uint256,uint8)
Logs:
  Topic 0 (Event Sig): 0x...ea1f (BetPlaced)
  Topic 1 (betId): 1
  Topic 2 (marketId): 1
  Topic 3 (bettor): 0xb159...
  Data: 
    - outcome: 1 (YES)
    - amount: 10000000000000000 (0.01 STT)
    - timestamp: 1678900000
```

---

## ⚠️ Troubleshooting

### Issue: "Deployment info not found"
```bash
# Deploy contracts first
node scripts/deploy-final.mjs
```

### Issue: "Insufficient balance"
```bash
# Get test STT from faucet
# Visit: https://faucet.somnia.network
# Address: 0xb159168d4fc8f9B71c1C43a6cfb9AE8f3F24ED62
```

### Issue: "Market not found"
```bash
# Market #1 not created yet
# Either:
# 1. Create market manually: node scripts/validate-events-detailed.mjs (does it for you)
# 2. Or use the old deployment script which auto-creates market
```

### Issue: "Transaction reverted"
```bash
# Check contract state:
# - Market must be OPEN for placeBet()
# - Market must be CLOSED for resolveMarket()
# 
# View market state:
node -e "
  import('./scripts/inspect-events.mjs').then(m => {
    // Display market info
  })
"
```

### Issue: "Events not appearing in logs"
```bash
# Verify:
# 1. Contract address correct in deployment file
# 2. ABI includes event definitions
# 3. Function was actually called
# 4. Wait for transaction confirmation (finality)
```

---

## 📊 Expected Event Data

### BetPlaced Event
```
Event: BetPlaced
Indexed Parameters:
  - betId: 1 (increments with each bet)
  - marketId: 1 (target market)
  - bettor: 0xb159... (transaction sender)

Non-Indexed Parameters:
  - outcome: 1 (0=NO, 1=YES)
  - amount: 10000000000000000 (in wei, 0.01 STT = 10^16)
  - timestamp: 1678900000 (block timestamp)
```

### MarketResolved Event
```
Event: MarketResolved
Indexed Parameters:
  - marketId: 1 (market being resolved)
  - outcome: 1 (0=NO, 1=YES)

Non-Indexed Parameters:
  - totalYesBets: 10000000000000000 (total YES bets in wei)
  - totalNoBets: 0 (total NO bets in wei)
  - resolvedAt: 1678900000 (block timestamp)
```

---

## ✅ Validation Checklist

Use this checklist to manually verify events:

### BetPlaced Event
- [ ] Event emitted when `placeBet()` called
- [ ] betId increments correctly (1, 2, 3...)
- [ ] marketId matches target market
- [ ] bettor is transaction sender address
- [ ] outcome is 0 or 1
- [ ] amount equals value sent (in wei)
- [ ] timestamp is recent (within block time)
- [ ] Event visible in transaction receipt
- [ ] Event visible on Somnia Explorer
- [ ] Indexed parameters in Topics[1-3]

### MarketResolved Event
- [ ] Event emitted when `resolveMarket()` called
- [ ] marketId matches resolved market
- [ ] outcome is 0 or 1
- [ ] totalYesBets >= 0
- [ ] totalNoBets >= 0
- [ ] totalYesBets + totalNoBets = market pool
- [ ] resolvedAt is recent (after market closed)
- [ ] Event appears after MarketClosed
- [ ] Event visible in transaction receipt
- [ ] Event visible on Somnia Explorer
- [ ] Indexed parameters in Topics[1-2]

---

## 🚀 Next Steps

### After Validation Passes

1. **Run Unit Tests** (local Hardhat)
   ```bash
   npx hardhat test
   npx hardhat test --grep "BetPlaced"
   npx hardhat test --grep "MarketResolved"
   ```

2. **Monitor Production Events**
   ```bash
   node scripts/inspect-events.mjs
   # Select option 1-3 to monitor live events
   ```

3. **Integrate with Frontend**
   - Use wagmi hooks to read/write contracts
   - Subscribe to contract events
   - Update UI in real-time on event emissions
   - Display event history/logs

4. **Build Event Dashboard**
   - Track all BetPlaced events
   - Track all MarketResolved events
   - Display live market updates
   - Show user bet history

---

## 📚 Reference

**Files Created:**
- `scripts/validate-events.mjs` - Simple automated tests
- `scripts/validate-events-detailed.mjs` - Comprehensive validation (recommended)
- `scripts/inspect-events.mjs` - Interactive event inspector
- `MANUAL_EVENT_TESTING.md` - Detailed testing guide

**Contract Events:**
- `contracts/PredictionMarket.sol` - Contains BetPlaced and MarketResolved events

**Deployment:**
- `deployments/somnia_deployment.json` - Contract addresses (auto-generated)

**Explorer:**
- https://explorer.somnia.network - View all transactions and events

---

## 💬 Questions?

**Event not emitting?**
- Check contract address is correct
- Verify account has sufficient balance
- Ensure market exists (OPEN state for placeBet)
- Verify function call is successful (no reverts)

**Can't see events on explorer?**
- Wait for transaction finality (1-2 blocks)
- Check correct transaction hash
- Verify contract address on explorer
- See "Logs" tab for event details

**Want to monitor events continuously?**
```bash
# Use the interactive inspector
node scripts/inspect-events.mjs
# Select option 1-3 to monitor for 60 seconds
```

---

**Last Updated:** March 11, 2026  
**Somnia Testnet RPC:** https://dream-rpc.somnia.network (Chain ID: 50104)  
**Somnia Explorer:** https://explorer.somnia.network  
**Somnia Faucet:** https://faucet.somnia.network
