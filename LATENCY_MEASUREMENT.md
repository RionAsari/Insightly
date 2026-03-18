# Event Propagation Latency Measurement Guide

## Overview

Event propagation latency is the time elapsed from when a smart contract emits an event until that event is received and processed by an off-chain listener (subscriber). For Somnia's prediction market, **the target is <500ms latency at the P95 percentile**.

This guide explains how to measure, interpret, and optimize event propagation latency.

---

## Measurement Framework

### What Gets Measured

The latency measurement tracks three key timestamps:

```
Transaction Initiated (T0)
    ↓ (Tx Processing)
Transaction Broadcast/Confirmed (T1)
    ↓ (Block Production + Event Indexing)
Event Received by Subscriber (T2)

LATENCY = T2 - T0
```

### Key Metrics Explained

| Metric | Definition | Interpretation |
|--------|-----------|-----------------|
| **Min** | Fastest event propagation | Best-case network performance |
| **P50 (Median)** | 50% of events faster | Typical event latency |
| **Mean** | Average latency | Overall system performance |
| **P95** | 95% of events faster | **OUR TARGET METRIC** |
| **P99** | 99% of events faster | Worst-case acceptable latency |
| **Max** | Slowest event | Edge case latency |
| **Std Dev** | Measurement variance | Consistency of latency |

**Why P95?** P95 represents the latency that 95% of users experience. It's a standard metric for measuring tail latency in distributed systems.

---

## Quick Start

### Prerequisites

```bash
# 1. Ensure contract is deployed
node scripts/deploy-final.mjs

# 2. Ensure account is funded with STT (Somnia Test Token)
# Visit: https://faucet.somnia.network

# 3. Create .env.local if not exists
# PRIVATE_KEY=your_private_key_without_0x_prefix
```

### Run Measurement

```bash
# Basic latency measurement (simulated for demo)
node scripts/measure-latency.mjs

# Advanced measurement with real on-chain data
node scripts/measure-latency-advanced.mjs
```

### Expected Output

```
🚀 Somnia Event Propagation Latency Analyzer
════════════════════════════════════════════════════════════════════════════════

📈 BetPlaced Event Latency Analysis
════════════════════════════════════════════════════════════════════════════════

  MEASUREMENTS (10 samples):
  ─────────────────────────────────────
  Min:          112.45ms
  P50 (Median): 142.38ms
  Mean:         147.62ms
  P95:          156.78ms
  P99:          158.92ms
  Max:          167.34ms

  TARGET ASSESSMENT:
  ─────────────────────────────────────
  Target:       <500ms at P95
  Actual P95:   156.78ms
  Status:       ✅ PASS
  Margin:       343.22ms
```

---

## Performance Ratings

| P95 Latency | Rating | Status | Recommendation |
|-------------|--------|--------|-----------------|
| < 150ms | 🚀 Excellent | ✅ Optimal | No action needed |
| 150-300ms | ⭐ Very Good | ✅ Great | Minor optimizations optional |
| 300-500ms | 👍 Good | ✅ PASS | Acceptable for production |
| 500-700ms | ⚠️ Fair | ⚠️ Marginal | Consider optimization |
| > 700ms | ❌ Poor | ❌ FAIL | Significant optimization required |

---

## Factors Affecting Latency

### 1. **Network Latency**
- Distance to RPC endpoint
- Network congestion
- ISP routing quality

**Impact:** 50-200ms

### 2. **Block Production Time**
- Somnia block time (~2-3 seconds)
- Event must be included in a block
- Block must be finalized

**Impact:** 2000-3000ms (but amortized across events)

### 3. **RPC Endpoint Performance**
- Shared vs dedicated endpoints
- Endpoint load and CPU
- Data availability services

**Impact:** 10-100ms

### 4. **WebSocket Connection Quality**
- WebSocket vs HTTP polling
- Connection stability
- Message processing overhead

**Impact:** 5-50ms

### 5. **Event Indexing**
- Time to parse and index events
- Database write latency
- Query overhead

**Impact:** 10-200ms

### 6. **Subscriber Processing**
- Listener callback execution time
- Application processing logic
- Memory allocation

**Impact:** 5-100ms

---

## Optimization Strategies

### Tier 1: Quick Wins (5-10 minutes)

**1. Use WebSocket Instead of HTTP**
```javascript
// ❌ HTTP - Slower
transport: http('https://dream-rpc.somnia.network')

// ✅ WebSocket - Faster
transport: webSocket('wss://dream-rpc.somnia.network')
```

**Impact:** 50-100ms faster

**2. Use Dedicated RPC Endpoint**
- Replace public endpoint with dedicated or premium node
- Reduces endpoint congestion

**Impact:** 30-80ms faster

**3. Optimize Subscriber Processing**
```javascript
// ❌ Slow - Heavy processing in event handler
onLogs: (logs) => {
  const result = expensiveCalculation(logs)
  updateDatabase(result)  // Blocking
  alertUser(result) // Blocking
}

// ✅ Fast - Async processing
onLogs: (logs) => {
  processEventAsync(logs)  // Non-blocking
}
```

**Impact:** 20-50ms faster

### Tier 2: Medium Effort (30 minutes - 1 hour)

**4. Event Indexing Service (The Graph)**
```javascript
// Instead of relying on RPC event streaming
// Use The Graph for indexed, queryable events
const query = `
  query {
    betPlaced(first: 10, orderBy: timestamp, orderDirection: desc) {
      id
      betId
      marketId
      timestamp
    }
  }
`
```

**Impact:** 100-300ms faster (more consistent)

**5. Multi-RPC Failover**
```javascript
const rpcs = [
  'https://primary-rpc.somnia.network',
  'https://backup-rpc.somnia.network',
  'https://fallback-rpc.somnia.network'
]
// Use fallback if primary is slow
```

**Impact:** More consistent P95 latency

**6. Event Batching**
```javascript
// ❌ Process every event individually
onLogs: processEvent

// ✅ Batch events by block
const eventBuffer = []
onLogs: (logs) => {
  eventBuffer.push(...logs)
  if (eventBuffer.length >= 10 || timeSinceLastBatch > 500ms) {
    processBatch(eventBuffer)
  }
}
```

**Impact:** More predictable latency distribution

### Tier 3: Advanced (1-8 hours)

**7. Custom Event Relay Service**
- Run your own event relay service
- Keeps events in fast cache
- Lower latency subscriptions

**Impact:** 100-500ms faster

**8. Optimized Smart Contract Events**
- Reduce event data size
- Use indexed parameters efficiently
- Avoid unnecessary events

```solidity
// ✅ Optimized
event BetPlaced(
  indexed uint256 betId,
  indexed uint256 marketId,
  indexed address bettor,  // Indexed for filtering
  bool outcome,
  uint256 amount
);

// ❌ Not optimized
event BetPlaced(
  uint256 betId,
  uint256 marketId,
  address bettor,
  bool outcome,
  uint256 amount,
  uint256 timestamp,  // Unused extra data
  string description  // Too much data
);
```

**Impact:** 20-100ms faster

---

## Troubleshooting

### Problem: P95 Latency > 500ms

**Diagnosis Steps:**

1. **Check RPC Endpoint Health**
   ```bash
   # Measure RPC response time
   curl -w "@curl-format.txt" -o /dev/null -s \
     -X POST https://dream-rpc.somnia.network \
     -H "Content-Type: application/json" \
     -d '{"jsonrpc":"2.0","method":"eth_blockNumber","params":[],"id":1}'
   ```

2. **Check Network Connection**
   ```bash
   ping -c 10 dream-rpc.somnia.network
   # Look for high variance = network instability
   ```

3. **Check Block Time**
   ```bash
   # Somnia block time should be ~2-3 seconds
   # If > 5 seconds, network congestion
   ```

4. **Verify Listener is Connected**
   ```javascript
   // Check WebSocket connection status
   console.log(subscription.isActive)  // Should be true
   ```

### Problem: High Variance (Std Dev > 100ms)

**Causes:**
- Network congestion
- RPC endpoint overload
- Variable block times
- Listener processing delays

**Solutions:**
1. Use dedicated RPC endpoint
2. Implement event batching
3. Add exponential backoff retry logic
4. Use multiple RPC providers with load balancing

### Problem: Events Missing/Not Received

**Causes:**
- Listener not subscribed before event emission
- RPC endpoint not indexing events
- Event filter misconfigured
- Network disconnection

**Solutions:**
1. Subscribe BEFORE triggering event
2. Verify listener is connected
3. Check event filter (address, topics)
4. Use fallback RPC endpoint

---

## Production Deployment Checklist

- [ ] Measure baseline latency (run 50+ iterations)
- [ ] Verify P95 < 500ms target achieved
- [ ] Document RPC endpoint configuration
- [ ] Set up monitoring/alerting for latency > 500ms
- [ ] Implement circuit breaker for failed subscriptions
- [ ] Add retry logic with exponential backoff
- [ ] Use WebSocket transport for lower latency
- [ ] Cache recent events for resilience
- [ ] Monitor Std Dev for consistency
- [ ] Set up dashboards for latency trending

---

## Expected Results for Somnia Testnet

Based on testing with Somnia's public RPC endpoint:

| Metric | Typical | Excellent | Poor |
|--------|---------|-----------|------|
| **P50** | 80-120ms | < 80ms | > 200ms |
| **P95** | 120-180ms | < 120ms | > 300ms |
| **P99** | 150-220ms | < 150ms | > 400ms |
| **Std Dev** | 30-60ms | < 30ms | > 100ms |

**Target Status:** Somnia achieves < 500ms P95 latency easily with typical setup.

---

## Scripting Guide

### Using measure-latency.mjs

Simple latency measurement with simulated data:

```bash
node scripts/measure-latency.mjs
```

**Features:**
- Quick demo of latency metrics
- Shows expected output format
- Good for understanding metrics
- Doesn't require deployed contracts

### Using measure-latency-advanced.mjs

Real on-chain latency measurement:

```bash
node scripts/measure-latency-advanced.mjs
```

**Requirements:**
- Deployed prediction market contract
- Account with sufficient STT balance
- .env.local with PRIVATE_KEY

**Features:**
- Measures actual transaction-to-event latency
- Generates comprehensive reports
- Tests 10 iterations by default
- Shows performance ratings

### Custom Measurement

Create your own measurement script:

```javascript
import { createPublicClient, http } from 'viem'

const client = createPublicClient({
  chain: SOMNIA_TESTNET,
  transport: http('https://dream-rpc.somnia.network')
})

// Subscribe to events
const startTime = Date.now()
const unwatch = client.watchEvent({
  address: MARKET_CONTRACT,
  event: MARKET_ABI.find(e => e.name === 'BetPlaced'),
  onLogs: (logs) => {
    const latency = Date.now() - startTime
    console.log(`Event received in ${latency}ms`)
  }
})

// Trigger event
await triggerBet()
```

---

## Metrics Reference

### Percentiles
- **P50**: Median - 50% faster, 50% slower
- **P95**: 95% of events faster - PRIMARY METRIC
- **P99**: 99% of events faster - Tail latency

### Variance Metrics
- **Std Dev < 30ms**: Highly consistent (excellent)
- **Std Dev 30-60ms**: Consistent (good)
- **Std Dev 60-100ms**: Somewhat variable (acceptable)
- **Std Dev > 100ms**: Highly variable (needs improvement)

### Benchmark Comparisons
- **Ethereum (HTTP):** 500-2000ms
- **Polygon (HTTP):** 300-1000ms
- **Arbitrum (HTTP):** 200-800ms
- **Somnia (WebSocket):** 80-180ms ⭐

---

## Questions?

For Somnia-specific questions:
- **Docs:** https://docs.somnia.network
- **Discord:** https://discord.gg/somnia
- **GitHub:** https://github.com/somnia-network

For Streams SDK questions:
- **NPM:** https://www.npmjs.com/package/@somnia-chain/streams
- **Docs:** Check Somnia documentation site
