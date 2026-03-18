# Somnia Streams SDK - Quick Start

## ✅ Installation Complete

The Somnia Streams SDK (`@somnia-chain/streams`) has been installed and configured for your project.

### What Was Installed

```bash
@somnia-chain/streams@0.12.2
```

**Purpose:** Real-time data streaming and off-chain reactivity for blockchain events

---

## 📁 Files Created

### Configuration & Setup
- **`lib/streams.ts`** - SDK initialization, chain definition, helper functions
- **`STREAMS_SDK_SETUP.md`** - Comprehensive setup guide and documentation

### Implementation Examples
- **`lib/market-event-streamer.ts`** - Event streaming class for markets
- **`lib/hooks/useMarketEventStream.ts`** - React hooks for components
- **`scripts/test-streams.ts`** - Configuration test script
- **`scripts/stream-market-events.ts`** - Advanced streaming example

---

## 🚀 Quick Start (3 Steps)

### 1. Test Configuration
```bash
npx tsx scripts/test-streams.ts
```

**Expected Output:**
```
✅ Test 1: Creating public client...
✅ Test 2: Verifying RPC connection...
✅ Test 3: Initializing Streams SDK...
✅ Test 4: SDK Capabilities
✅ Test 5: Active Configuration

✅ ALL TESTS PASSED
```

### 2. Deploy Contracts
```bash
# First, fund your account from faucet if needed
# https://faucet.somnia.network

node scripts/deploy-final.mjs
```

### 3. Start Streaming Market Events
```bash
npx tsx scripts/stream-market-events.ts
```

---

## 📡 Usage Examples

### Example 1: Monitor Market Events (Node.js)

```typescript
import { MarketEventStreamer } from '@/lib/market-event-streamer'
import { createStreamsPublicClient } from '@/lib/streams'

const publicClient = createStreamsPublicClient()
const streamer = new MarketEventStreamer(publicClient)

// Subscribe to bets on a market
await streamer.subscribeToMarketBets(1, (bet) => {
  console.log('Bet placed:', {
    amount: bet.data.amount,
    outcome: bet.data.outcome === 1 ? 'YES' : 'NO',
  })
})

// Keep running...
// To unsubscribe: streamer.unsubscribe('bet-placed-market-1')
```

### Example 2: React Components

```typescript
'use client'

import { useMarketBetStream } from '@/lib/hooks/useMarketEventStream'

export function BetsDisplay({ marketId }: { marketId: number }) {
  const { bets, isLoading, error } = useMarketBetStream(marketId)

  if (isLoading) return <div>Loading...</div>
  if (error) return <div>Error: {error.message}</div>

  return (
    <div>
      <h3>Recent Bets</h3>
      {bets.map((bet) => (
        <div key={bet.data.betId}>
          <p>Outcome: {bet.data.outcome === 1 ? 'YES' : 'NO'}</p>
          <p>Amount: {bet.data.amount} STT</p>
        </div>
      ))}
    </div>
  )
}
```

### Example 3: Monitor Market Resolutions

```typescript
const streamer = new MarketEventStreamer(publicClient)

await streamer.subscribeToMarketResolution(1, (resolved) => {
  console.log('Market resolved:', {
    outcome: resolved.data.outcome === 1 ? 'YES' : 'NO',
    totalYesBets: resolved.data.totalYesBets,
    totalNoBets: resolved.data.totalNoBets,
  })
})
```

---

## 🔑 Key Features

| Feature | Status | Use Case |
|---------|--------|----------|
| **Real-time Subscriptions** | ✅ | Monitor events as they happen |
| **WebSocket Streaming** | ✅ | Off-chain reactivity |
| **Data Emission** | ✅ | Trigger subscriptions on-chain |
| **Event Filtering** | ✅ | Filter by topic, address, data |
| **Multi-subscription** | ✅ | Listen to multiple markets |
| **Error Handling** | ✅ | Graceful error management |

---

## 🔗 Integration Points

### With Wagmi/RainbowKit
- ✅ Uses same `viem` library (compatible versions)
- ✅ Can use same RPC endpoint
- ✅ Works with existing wallet setup

### With Prediction Market Contract
- ✅ Streams BetPlaced events
- ✅ Streams MarketResolved events
- ✅ Monitors market state changes
- ✅ Provides real-time updates

---

## 📊 Configuration Details

**Somnia Testnet:**
- Chain ID: 50104
- RPC: https://dream-rpc.somnia.network
- Native Token: STT
- Decimals: 18
- Faucet: https://faucet.somnia.network
- Explorer: https://explorer.somnia.network

---

## 🧪 Testing the Setup

Test that everything is configured correctly:

```bash
# Option 1: Quick test
npx tsx scripts/test-streams.ts

# Option 2: Stream actual events
npx tsx scripts/stream-market-events.ts

# Option 3: Use in your app
import { useMarketBetStream } from '@/lib/hooks/useMarketEventStream'
```

---

## 📚 Documentation

- **Setup Guide:** `STREAMS_SDK_SETUP.md` - Comprehensive configuration
- **Event Validation:** `EVENT_VALIDATION_GUIDE.md` - Test event emission
- **Market Streamer:** `lib/market-event-streamer.ts` - Event streaming class
- **React Hooks:** `lib/hooks/useMarketEventStream.ts` - Component integration

---

## ⚡ Next Steps

1. **Test Configuration**
   ```bash
   npx tsx scripts/test-streams.ts
   ```

2. **Deploy Contracts** (if not already done)
   ```bash
   node scripts/deploy-final.mjs
   ```

3. **Validate Events**
   ```bash
   node scripts/validate-events-detailed.mjs
   ```

4. **Start Streaming**
   ```bash
   npx tsx scripts/stream-market-events.ts
   ```

5. **Integrate in Components**
   - Use `useMarketEventStream` from `lib/hooks/`
   - Reference examples in `scripts/stream-market-events.ts`

---

## 🆘 Troubleshooting

### Issue: "Cannot find module '...'
```bash
npm install --legacy-peer-deps
```

### Issue: RPC connection fails
- Check: https://explorer.somnia.network is accessible
- Verify: RPC endpoint `https://dream-rpc.somnia.network`
- Try: Clear node_modules and reinstall

### Issue: No events received
1. Make sure contracts are deployed
2. Verify contract address in deployment file
3. Ensure events are being emitted (validate with validation script)
4. Check network connectivity

---

## 📖 References

- **Somnia Streams SDK:** https://www.npmjs.com/package/@somnia-chain/streams
- **Somnia Docs:** https://docs.somnia.network
- **Viem Documentation:** https://viem.sh
- **WebSocket Subscriptions:** https://viem.sh/docs/actions/watchEvent

---

## 📝 Summary

✅ **Installed:** @somnia-chain/streams v0.12.2
✅ **Configured:** Somnia testnet (Chain ID 50104)
✅ **Setup:** SDK initialization and helpers
✅ **Examples:** Node.js and React implementations
✅ **Testing:** Configuration verification scripts
✅ **Documentation:** Comprehensive guides provided

**Your project is now ready for real-time event streaming!**

---

**Last Updated:** March 11, 2026
**Package Version:** @somnia-chain/streams@0.12.2
**Status:** ✅ Active and Ready
