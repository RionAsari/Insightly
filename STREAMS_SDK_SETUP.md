# Somnia Streams SDK Setup & Configuration Guide

## Overview

The **Somnia Streams SDK** (`@somnia-chain/streams`) enables real-time data streaming and off-chain reactivity for your blockchain application. It allows you to:

- 📡 Subscribe to events in real-time via WebSocket
- 🔄 Emit data and trigger subscriptions on-chain
- ⚡ Build reactive, event-driven applications
- 🎯 Monitor market activity as it happens

---

## Installation

### Step 1: Install Package

```bash
npm install @somnia-chain/streams --legacy-peer-deps
```

**Note:** The `--legacy-peer-deps` flag is used because the package has a different viem version constraint than wagmi uses in this project (viem@~2.37.8 vs viem@^2.47.1). Both versions are compatible.

### Step 2: Verify Installation

```bash
npm list @somnia-chain/streams
```

Expected output:
```
somnia-app@0.1.0 /path/to/somnia-app
└── @somnia-chain/streams@0.12.2
```

---

## Configuration

### 1. Streams SDK Configuration (`lib/streams.ts`)

Already created with:
- ✅ Somnia testnet chain definition
- ✅ Public/wallet client creation
- ✅ SDK initialization helper
- ✅ Subscription utilities
- ✅ Data emission helpers

### 2. Usage Examples

#### Option A: Node.js / Backend (Real-time Event Monitoring)

File: `lib/market-event-streamer.ts`

```typescript
import { createStreamsPublicClient, initializeStreamsSDK } from '@/lib/streams'

const publicClient = createStreamsPublicClient()
const sdk = initializeStreamsSDK(publicClient)

// Subscribe to events
const subscription = await sdk.streams.subscribe({
  context: 'data',
  onData: (data) => console.log('Received:', data),
  onlyPushChanges: true,
})

// Later: unsubscribe
subscription.unsubscribe()
```

#### Option B: React Components

File: `lib/hooks/useMarketEventStream.ts`

```typescript
'use client'

import { useMarketBetStream } from '@/lib/hooks/useMarketEventStream'

export function MarketActivityPanel({ marketId }: { marketId: number }) {
  const { bets, isLoading, error } = useMarketBetStream(marketId)

  if (isLoading) return <div>Loading...</div>
  if (error) return <div>Error: {error.message}</div>

  return (
    <div>
      <h3>Recent Bets (Market #{marketId})</h3>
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

---

## Key Concepts

### 📡 Subscriptions (Off-Chain Reactivity)

Subscribe to real-time events with automatic WebSocket handling:

```typescript
const subscription = await sdk.streams.subscribe({
  // Array of multicall3 calls (optional)
  ethCalls: [],
  
  // Filter context: 'data', 'topic0', 'address'
  context: 'data',
  
  // Callback when data received
  onData: (data: SubscriptionCallback) => {
    console.log('Event received:', data)
  },
  
  // Only push if data changed
  onlyPushChanges: true,
  
  // Error handler
  onError: (error: Error) => {
    console.error('Subscription error:', error)
  },
})

// Later: unsubscribe
subscription.unsubscribe()
```

### 📤 Data Emission (On-Chain Triggers)

Emit data on-chain to trigger subscriptions:

```typescript
// Define data to emit
const dataStreams = [
  {
    id: 'data-id-123',
    schemaId: 'schema-id-456',
    data: encodedEventData,
  },
]

// Define events to trigger
const eventStreams = [
  {
    id: 'event-id-789',
    argumentTopics: topics.slice(1),
    data: eventData,
  },
]

// Emit
await sdk.streams.setAndEmitEvents(dataStreams, eventStreams)
```

---

## Integration with Prediction Market

### Use Case 1: Monitor BetPlaced Events

```typescript
import { MarketEventStreamer } from '@/lib/market-event-streamer'
import { createStreamsPublicClient } from '@/lib/streams'

const publicClient = createStreamsPublicClient()
const streamer = new MarketEventStreamer(publicClient)

// Subscribe to bets on Market #1
await streamer.subscribeToMarketBets(1, (bet) => {
  console.log('New bet:', {
    amount: bet.data.amount,
    outcome: bet.data.outcome === 1 ? 'YES' : 'NO',
  })
})
```

### Use Case 2: Monitor MarketResolved Events

```typescript
await streamer.subscribeToMarketResolution(1, (resolved) => {
  console.log('Market resolved:', {
    outcome: resolved.data.outcome === 1 ? 'YES' : 'NO',
    totalPool: BigInt(resolved.data.totalYesBets) + 
              BigInt(resolved.data.totalNoBets),
  })
})
```

### Use Case 3: Real-time UI Updates

```typescript
// In React component
const { bets, isLoading } = useMarketBetStream(marketId)

return (
  <div>
    {bets.map((bet) => (
      <BetCard key={bet.data.betId} bet={bet} />
    ))}
  </div>
)
```

---

## Somnia Testnet Configuration

**Chain ID:** 50104
**Network Name:** Somnia Testnet
**RPC Endpoint:** https://dream-rpc.somnia.network
**Explorer:** https://explorer.somnia.network
**Native Token:** STT (Somnia Test Token)
**Decimals:** 18

---

## Advanced Features

### 1. Custom Event Filtering

```typescript
// Subscribe only to specific event types
const subscription = await sdk.streams.subscribe({
  context: 'topic0', // Filter by event signature
  onData: (data) => {
    // Only receives matching events
  },
})
```

### 2. Multicall3 Integration

```typescript
// Combine streaming with contract calls
const subscription = await sdk.streams.subscribe({
  ethCalls: [
    {
      target: contractAddress,
      callData: encodedFunctionCall,
    },
  ],
  onData: (data) => {
    // Streaming data + contract call results
  },
})
```

### 3. Error Handling

```typescript
const subscription = await sdk.streams.subscribe({
  onData: (data) => handleData(data),
  onError: (error) => {
    console.error('Stream error:', error.message)
    // Reconnect logic, alerts, etc.
  },
})
```

---

## File Structure

```
lib/
├── streams.ts                    # SDK initialization & config
├── market-event-streamer.ts     # Event streaming class
└── hooks/
    └── useMarketEventStream.ts  # React hooks
```

---

## Common Patterns

### Pattern 1: Listen to Market Events

```typescript
const streamer = new MarketEventStreamer(publicClient)

await streamer.subscribeToMarketBets(marketId, (bet) => {
  updateUI(bet)
})

// Later
streamer.unsubscribe(`bet-placed-market-${marketId}`)
```

### Pattern 2: Monitor Multiple Markets

```typescript
const streamers = new Map()

for (const marketId of [1, 2, 3]) {
  const streamer = new MarketEventStreamer(publicClient)
  await streamer.subscribeToMarketBets(marketId, handleBet)
  streamers.set(marketId, streamer)
}

// Clean up
streamers.forEach((streamer) => streamer.unsubscribeAll())
```

### Pattern 3: Combine with Contract Data

```typescript
// Get real-time events + current state
const { bets } = useMarketBetStream(marketId)
const { market } = useMarketData(marketId) // Your contract hook

return (
  <div>
    <h3>Market Status: {market.status}</h3>
    <div>Latest Bets: {bets.length}</div>
  </div>
)
```

---

## Troubleshooting

### Issue: "ERESOLVE unable to resolve dependency tree"

**Solution:** Use `--legacy-peer-deps` flag:
```bash
npm install @somnia-chain/streams --legacy-peer-deps
```

### Issue: WebSocket connection fails

**Check:**
1. RPC endpoint is correct: `https://dream-rpc.somnia.network`
2. Network connectivity is available
3. Testnet is operational: https://explorer.somnia.network
4. WSS endpoint is available (usually auto-upgraded from HTTP)

### Issue: No data received from subscription

**Check:**
1. Event ID matches actual events
2. Contract is emitting events
3. Subscription context is correct ('data', 'topic0', etc.)
4. onlyPushChanges is not filtering out needed events

---

## Related Files

- **Event Validation:** `EVENT_VALIDATION_GUIDE.md` and `MANUAL_EVENT_TESTING.md`
- **Contract Deployment:** `scripts/deploy-final.mjs`
- **Unit Tests:** `test/PredictionMarket.test.ts`
- **Wagmi Config:** `config/wagmi.ts`

---

## Next Steps

1. ✅ **Initialization Done:**
   - `@somnia-chain/streams` installed
   - Configuration created in `lib/streams.ts`
   - Example implementations provided

2. **To Use in Your App:**
   ```bash
   # Test the streamer
   npx tsx lib/market-event-streamer.ts
   
   # Or use React hooks in components
   import { useMarketBetStream } from '@/lib/hooks/useMarketEventStream'
   ```

3. **Deploy contracts first:**
   ```bash
   node scripts/deploy-final.mjs
   ```

4. **Then validate events:**
   ```bash
   node scripts/validate-events-detailed.mjs
   ```

5. **Monitor with Streams:**
   ```bash
   node -e "import { exampleMonitorMarketEvents } from '@/lib/market-event-streamer'; exampleMonitorMarketEvents()"
   ```

---

## Documentation References

- **Somnia Docs:** https://docs.somnia.network
- **Streams SDK:** https://www.npmjs.com/package/@somnia-chain/streams
- **Viem Docs:** https://viem.sh
- **WebSocket Subscriptions:** https://viem.sh/docs/actions/watchEvent

---

**Last Updated:** March 11, 2026
**Somnia Testnet:** Chain ID 50104
**Streams SDK Version:** 0.12.2
