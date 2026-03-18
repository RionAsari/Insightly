# Live Event Stream Subscription Scripts

Somnia Streams SDK event subscription tools for real-time monitoring of prediction market events.

## 🎯 Available Scripts

### 1. **subscribe-betplaced.mjs** - Monitor BetPlaced Events Only

Subscribe to and monitor all BetPlaced events in real-time.

**Usage:**
```bash
node scripts/subscribe-betplaced.mjs
```

**Output Example:**
```
🎯 BetPlaced Event Stream Subscriber

======================================================================

📡 Connecting to Somnia event stream...
   Chain: Somnia Testnet (ID: 50104)
   RPC: https://dream-rpc.somnia.network
   Event: BetPlaced

✅ Connected to BetPlaced event stream
📊 Waiting for events...

======================================================================

┌─ Event #1 ─────────────────────────────────────────────
│ 🕐 Timestamp: 2026-03-11T14:32:00.000Z
│ ⏱️  Uptime: 5s
│
│ 📊 Bet Details:
│    betId:     1
│    marketId:  1
│    bettor:    0xb159168d4fc8f9B71c1C43a6cfb9AE8f3F24ED62
│    outcome:   ✅ YES
│    amount:    0.1000 STT
│
│ 🔗 Transaction:
│    hash:  0x1a2b3c4d5e6f7g8h...9i0j1k2l3m4n5o6p
│    block: 12345
│
│ 🔍 View on Explorer:
│    https://explorer.somnia.network/tx/0x1a2b3c4d5e6f7g8h9i0j1k2l3m4n5o6p
└─────────────────────────────────────────────────────────

📈 Stats: 1 bet(s) received in 5s
```

**Data Captured:**
- betId (incremental bet ID)
- marketId (target market)
- bettor (wallet address)
- outcome (YES/NO)
- amount (in STT)
- transaction hash
- block number
- timestamp

---

### 2. **subscribe-marketresolved.mjs** - Monitor MarketResolved Events Only

Subscribe to and monitor all MarketResolved events in real-time.

**Usage:**
```bash
node scripts/subscribe-marketresolved.mjs
```

**Output Example:**
```
🏁 MarketResolved Event Stream Subscriber

======================================================================

┌─ Event #1 ─────────────────────────────────────────────
│ 🕐 Timestamp: 2026-03-11T14:35:00.000Z
│ ⏱️  Uptime: 60s
│
│ 🏁 Market Resolution:
│    marketId:      1
│    outcome:       ✅ YES
│
│ 💰 Pool Distribution:
│    totalYes:      0.2500 STT
│    totalNo:       0.0500 STT
│    totalPool:     0.3000 STT
│    payoutRatio:   1.20x
│
│ 🔗 Transaction:
│    hash:  0x2b3c4d5e6f7g8h9i...0j1k2l3m4n5o6p7q
│    block: 12400
└─────────────────────────────────────────────────────────

📈 Stats: 1 market(s) resolved in 60s
```

**Data Captured:**
- marketId (resolved market)
- outcome (YES/NO)
- totalYesBets (sum of YES bets)
- totalNoBets (sum of NO bets)
- payout ratio (pool / winner pool)
- transaction hash
- block number

---

### 3. **subscribe-all-events.mjs** - Multi-Event Monitor (Interactive)

Interactive menu to select and monitor multiple event types simultaneously.

**Usage:**
```bash
node scripts/subscribe-all-events.mjs
```

**Menu:**
```
📡 Event Subscription Menu

======================================================================

Select events to monitor:

1. 🎯 BetPlaced only
2. 🏁 MarketResolved only
3. 🎯 + 🏁 Both BetPlaced & MarketResolved (recommended)
4. 🎯 + 🏁 + 📭 + 🆕 All events
5. Exit

======================================================================

Enter choice (1-5):
```

**Features:**
- Monitor BetPlaced events
- Monitor MarketResolved events
- Monitor MarketClosed events
- Monitor MarketCreated events
- Live statistics (updated every 10 seconds)
- Event counting per type
- Graceful shutdown (Ctrl+C)

**Example Output (Multiple Events):**
```
======================================================================
ℹ️  Press Ctrl+C to exit

======================================================================

🎯 BetPlaced #1:
   betId: 1 | market: 1 | outcome: ✅ YES | amount: 0.1000 STT
   tx: 0x1a2b3c4d5e6f7g8h9i0j1k2l3m...

🎯 BetPlaced #2:
   betId: 2 | market: 1 | outcome: ❌ NO | amount: 0.0500 STT
   tx: 0x2b3c4d5e6f7g8h9i0j1k2l3m4n...

📊 [30s] Events received: BetPlaced: 2

🏁 MarketResolved #1:
   market: 1 | outcome: ✅ YES
   yes: 0.2500 STT | no: 0.0500 STT
   tx: 0x3c4d5e6f7g8h9i0j1k2l3m4n5o...
```

---

## 🚀 Quick Start

### Option 1: Monitor BetPlaced Events Only
```bash
node scripts/subscribe-betplaced.mjs
```

### Option 2: Monitor MarketResolved Events Only
```bash
node scripts/subscribe-marketresolved.mjs
```

### Option 3: Monitor Both (Recommended)
```bash
node scripts/subscribe-all-events.mjs
# Then select option 3
```

### Option 4: Monitor All Event Types
```bash
node scripts/subscribe-all-events.mjs
# Then select option 4
```

---

## 📋 Prerequisites

1. **Contracts Deployed**
   ```bash
   node scripts/deploy-final.mjs
   ```

2. **Account Funded** (with test STT)
   - Visit: https://faucet.somnia.network
   - Address: 0xb159168d4fc8f9B71c1C43a6cfb9AE8f3F24ED62

3. **Somnia Streams SDK Installed**
   ```bash
   npm list @somnia-chain/streams
   # Should show: @somnia-chain/streams@0.12.2
   ```

---

## 🎯 BetPlaced Event Details

```solidity
event BetPlaced(
    uint256 indexed betId,      // Incremental bet ID (1, 2, 3...)
    uint256 indexed marketId,   // Target market ID
    address indexed bettor,     // Bettor wallet address
    uint8 outcome,              // 0 = NO, 1 = YES
    uint256 amount,             // Bet amount in wei
    uint256 timestamp           // Block timestamp
)
```

**Log Display:**
```
🎯 BetPlaced #N:
   betId: 1 | market: 1 | outcome: ✅ YES | amount: 0.1000 STT
   tx: 0x...
```

---

## 🏁 MarketResolved Event Details

```solidity
event MarketResolved(
    uint256 indexed marketId,   // Resolved market ID
    uint8 indexed outcome,      // 0 = NO, 1 = YES
    uint256 totalYesBets,       // Sum of YES bets (wei)
    uint256 totalNoBets,        // Sum of NO bets (wei)
    uint256 resolvedAt          // Block timestamp
)
```

**Log Display:**
```
🏁 MarketResolved #N:
   market: 1 | outcome: ✅ YES
   yes: 0.2500 STT | no: 0.0500 STT
   tx: 0x...
```

---

## 📊 Statistics & Monitoring

All scripts provide real-time statistics:

**BetPlaced/MarketResolved Scripts:**
- Total events received
- Session duration
- Events per second
- Transaction links
- Block numbers

**All Events Script:**
- Events per type (updated every 10 seconds)
- Total events received
- Duration
- Event type breakdown

**Example Session Summary:**
```
======================================================================
📊 SESSION STATISTICS
======================================================================

Total Events:     5
Duration:         120s
Events/second:    0.04
Start Time:       2026-03-11T14:32:00.000Z
End Time:         2026-03-11T14:34:00.000Z

======================================================================
```

---

## 🛑 Stopping Monitoring

Press **Ctrl+C** to gracefully shutdown:

```
^C
🛑 Shutting down subscriber...

======================================================================
📊 SESSION STATISTICS
======================================================================

Total Events:     10
Duration:         300s
Events/second:    0.03
...

======================================================================
```

---

## 🔍 Viewing Events on Explorer

All scripts provide direct links to Somnia Explorer:

```
🔍 View on Explorer:
   https://explorer.somnia.network/tx/0x...
```

Click these links to view:
- Full transaction details
- Event logs and parameters
- Gas used
- Block information
- Transaction status

---

## 🐛 Troubleshooting

### "Connection failed" Error
```bash
# Check RPC endpoint is accessible
curl https://dream-rpc.somnia.network

# Verify Somnia is operational
# https://explorer.somnia.network
```

### "No events received"
1. Make sure contracts are deployed
2. Verify deployment file exists: `deployments/somnia_deployment.json`
3. Test event emission: `node scripts/validate-events-detailed.mjs`
4. Check network connectivity

### "ECONNREFUSED" or Timeout
```bash
# Network issue - likely RPC server
# Wait a few moments and try again
# Or check network status: https://explorer.somnia.network
```

---

## 💡 Use Cases

### Use Case 1: Monitor Activity During Market Testing
```bash
# In one terminal - subscribe to all events
node scripts/subscribe-all-events.mjs

# In another terminal - trigger test events
node scripts/manual-trigger-tests.mjs
```

### Use Case 2: Monitor Specific Market
```bash
# Open subscribe-betplaced.mjs and filter by marketId
# Edit line to filter events by specific market ID
```

### Use Case 3: Build Real-time Dashboard
```typescript
import { useMarketBetStream } from '@/lib/hooks/useMarketEventStream'

// In React component
const { bets } = useMarketBetStream(marketId)

return (
  <div>
    {bets.map(bet => <BetNotification bet={bet} />)}
  </div>
)
```

---

## 🔗 Integration Examples

### React Component (useMarketBetStream)
```typescript
const { bets, isLoading } = useMarketBetStream(1)
return <div>{bets.length} bets received</div>
```

### Node.js (MarketEventStreamer)
```typescript
const streamer = new MarketEventStreamer(publicClient)
await streamer.subscribeToMarketBets(1, callback)
```

### Direct Subscription
```typescript
const subscription = await sdk.streams.subscribe({
  onData: (data) => console.log(data)
})
```

---

## 📚 Related Files

- **Configuration:** `lib/streams.ts`
- **Classes:** `lib/market-event-streamer.ts`
- **React Hooks:** `lib/hooks/useMarketEventStream.ts`
- **Documentation:** `STREAMS_SDK_SETUP.md`
- **Event Validation:** `scripts/validate-events-detailed.mjs`

---

## 🎯 Next Steps

1. **Start Subscribing**
   ```bash
   node scripts/subscribe-all-events.mjs
   ```

2. **Trigger Test Events**
   ```bash
   node scripts/manual-trigger-tests.mjs
   ```

3. **View on Explorer**
   - Open transaction links from console output
   - Visit: https://explorer.somnia.network

4. **Integrate into Your App**
   - Use React hooks: `useMarketBetStream`
   - Or use class: `MarketEventStreamer`

---

**Last Updated:** March 11, 2026
**Somnia Testnet:** Chain ID 50104
**Streams SDK:** v0.12.2
**Status:** ✅ Active & Ready
