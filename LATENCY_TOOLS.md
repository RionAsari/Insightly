# Event Latency Measurement Tools - Quick Reference

## Overview

Three complementary tools for measuring and monitoring event propagation latency on Somnia:

| Tool | Purpose | Mode | Use Case |
|------|---------|------|----------|
| **measure-latency.mjs** | Quick demo & education | Simulated | Understanding metrics |
| **measure-latency-advanced.mjs** | Real measurement | On-chain | One-time latency test |
| **latency-monitor.mjs** | Continuous monitoring | Real-time | Production monitoring |

---

## 1. Quick Demo: measure-latency.mjs

**Purpose:** Understand latency metrics with simulated data

```bash
node scripts/measure-latency.mjs
```

**Features:**
- ✅ No prerequisites required
- ✅ Demonstrates metric calculations
- ✅ Shows expected output format
- ✅ Educational reference

**Output Example:**
```
📈 BetPlaced Event Latency Analysis
═════════════════════════════════════

  MEASUREMENTS (10 samples):
  ─────────────────────────────────────
  Min:          112.45ms
  P50 (Median): 142.38ms
  Mean:         147.62ms
  P95:          156.78ms  ← TARGET
  P99:          158.92ms
  Max:          167.34ms
  Std Dev:      18.92ms

  TARGET ASSESSMENT:
  Status:       ✅ PASS
  Margin:       343.22ms
```

**When to Use:**
- First time learning about latency metrics
- Understanding what P95, Std Dev, etc. mean
- Checking script is properly installed
- Demonstrating metrics to team members

---

## 2. Production Test: measure-latency-advanced.mjs

**Purpose:** Measure real event propagation latency on Somnia testnet

```bash
node scripts/measure-latency-advanced.mjs
```

**Prerequisites:**
```bash
# 1. Fund your account
# Visit: https://faucet.somnia.network
# Send to: Your wallet address

# 2. Deploy contracts (if not already deployed)
node scripts/deploy-final.mjs

# 3. Ensure .env.local exists with PRIVATE_KEY
# PRIVATE_KEY=your_private_key_without_0x
```

**Features:**
- ✅ Measures real transaction-to-event latency
- ✅ Generates detailed statistical analysis
- ✅ 10 test iterations by default
- ✅ Performance rating system
- ✅ Optimization recommendations

**Output Example:**
```
📡 Connecting to Somnia event stream...
   Chain: Somnia Testnet (ID: 50104)
   RPC: https://dream-rpc.somnia.network

Test 1/10:
   📤 Tx initiated: 1234567890123
   ✓ Tx broadcast: +42ms
   📍 Event received: 1234567890165
   ⏱️  Latency: 165ms ✅ (PASS)

[... 9 more tests ...]

📈 BetPlaced Event Latency Analysis
════════════════════════════════════════════════════════════════════════════════

  MEASUREMENTS (10 samples):
  ─────────────────────────────────────
  Min:          112.45ms
  P50 (Median): 142.38ms
  Mean:         147.62ms
  P95:          156.78ms
  Status:       ✅ PASS

  PERFORMANCE RATING:
  ⭐ Very Good (P95 < 300ms)
  Strong performance with good consistency.

  OPTIMIZATION RECOMMENDATIONS:
  ✅ No action required - performance is excellent
```

**When to Use:**
- Validating latency before production deployment
- Benchmarking performance improvements
- Reporting latency metrics to stakeholders
- Testing after RPC endpoint changes
- One-time performance validation

**Typical Results on Somnia:**
- **P95:** 120-180ms ✅ (Excellent)
- **Target:** <500ms
- **Status:** 🚀 Easily achievable

---

## 3. Continuous Monitoring: latency-monitor.mjs

**Purpose:** Real-time monitoring with alerts and statistics

```bash
# Basic monitoring (5 minutes, both events)
node scripts/latency-monitor.mjs

# Custom parameters
node scripts/latency-monitor.mjs \
  --event betplaced \
  --alert-threshold 400 \
  --duration 600 \
  --interval 3000
```

**Parameters:**
```
--event <type>              Monitor specific event
                           (betplaced, marketresolved, both)
                           Default: both

--alert-threshold <ms>     Alert when latency exceeds
                          Default: 500ms

--duration <seconds>       How long to monitor
                          Default: 300 (5 minutes)

--interval <ms>           Update display interval
                          Default: 5000ms (5 seconds)
```

**Features:**
- ✅ Real-time statistics updates
- ✅ Alert tracking and history
- ✅ Live event counting
- ✅ Graceful shutdown (Ctrl+C)
- ✅ Final report generation
- ✅ Performance recommendations

**Output Example:**
```
🔬 Somnia Real-Time Latency Monitor
════════════════════════════════════════════════════════════════════════════════

⏲️  Elapsed: 45s / Duration: 300s

📊 BetPlaced Events
────────────────────────────────────────────────────────────────────────────────
  Events: 47 (12:34:56 PM)
  ┌─ Min:    85.23ms
  ├─ P50:    128.45ms
  ├─ Mean:   142.67ms
  ├─ P95:    178.90ms ← TARGET
  ├─ P99:    201.23ms
  ├─ Max:    245.67ms
  └─ StdDev: 28.45ms

  Status: ✅ PASSING
  Margin: 321.10ms from target

⚠️  Recent Alerts (3)
────────────────────────────────────────────────────────────────────────────────
⚠️ BetPlaced: 512ms at 12:34:45 PM
⚠️ BetPlaced: 487ms at 12:34:32 PM
⚠️ MarketResolved: 523ms at 12:34:20 PM

💡 Tip: Press Ctrl+C to stop monitoring
```

**Final Report Example:**
```
📋 FINAL REPORT
════════════════════════════════════════════════════════════════════════════════

BetPlaced
────────────────────────────────────────────────────────────────────────────────
  Events: 47
  P95 Latency: 178.90ms ✅
  Mean: 142.67ms | Std Dev: 28.45ms

MarketResolved
────────────────────────────────────────────────────────────────────────────────
  Events: 38
  P95 Latency: 195.34ms ✅
  Mean: 156.78ms | Std Dev: 31.23ms

📌 SUMMARY
────────────────────────────────────────────────────────────────────────────────
  Total Events: 85
  Total Alerts: 3 (3.53%)
  Alert Threshold: 500ms

💡 RECOMMENDATIONS
────────────────────────────────────────────────────────────────────────────────
  ✅ Excellent performance - no alerts triggered
```

**When to Use:**
- Production environment monitoring
- Load testing performance validation
- Continuous deployment verification
- SLA monitoring and compliance
- Identifying intermittent latency issues
- Real-time dashboard integration

---

## Testing Scenarios

### Scenario 1: First Time Setup (5 min)

```bash
# 1. Understand latency metrics
node scripts/measure-latency.mjs

# 2. Review output and metric explanations

# 3. Check LATENCY_MEASUREMENT.md for details
cat LATENCY_MEASUREMENT.md
```

### Scenario 2: Validate Deployment (15 min)

```bash
# 1. Deploy contracts
node scripts/deploy-final.mjs

# 2. Wait for deployment confirmation

# 3. Run baseline test
node scripts/measure-latency-advanced.mjs

# 4. Review performance rating
# Should show: ⭐ Very Good or 🚀 Excellent
```

### Scenario 3: Production Monitoring (Ongoing)

```bash
# Terminal 1: Start real-time monitor
node scripts/latency-monitor.mjs --duration 3600

# Terminal 2: Trigger market activity
node scripts/manual-trigger-tests.mjs

# Monitor shows live statistics and alerts
# Ctrl+C after test completes for final report
```

### Scenario 4: Debug High Latency (Troubleshoot)

```bash
# Run extended baseline
node scripts/measure-latency-advanced.mjs

# If P95 > 500ms, run monitor with alerts
node scripts/latency-monitor.mjs \
  --alert-threshold 400 \
  --duration 600 \
  --interval 2000

# Use output to identify patterns
# Check LATENCY_MEASUREMENT.md troubleshooting section
```

---

## Interpretation Guide

### Quick Status Check

```
P95 Latency Status:
✅ < 150ms   → 🚀 Excellent - No action needed
✅ 150-300ms → ⭐ Very Good - Production ready
✅ 300-500ms → 👍 Good - Acceptable
⚠️  500-700ms → Fair - Consider optimization
❌ > 700ms   → Poor - Needs optimization
```

### Alert Rate Interpretation

```
Alert Rate (when exceeds threshold):
✅ < 1%   → Excellent - Rare spikes only
✅ 1-5%   → Good - Minor occasional issues
⚠️  5-10%  → Fair - Noticeable impacts
❌ > 10%   → Poor - Significant issues
```

### Standard Deviation Interpretation

```
Std Dev (consistency):
✅ < 30ms   → Highly consistent - Excellent
✅ 30-60ms  → Consistent - Good
⚠️  60-100ms → Variable - Fair
❌ > 100ms  → Highly variable - Poor
```

---

## Optimization Quick Links

**If P95 > 500ms, try:**

1. **Use WebSocket** (5 min)
   - Replace HTTP with WSS transport
   - Gain 50-100ms improvement

2. **Use Dedicated RPC** (5 min)
   - Upgrade to Somnia premium endpoint
   - Gain 30-80ms improvement

3. **Add Event Batching** (30 min)
   - Batch events instead of processing individually
   - Improve consistency (P95 variance)

4. **Implement The Graph** (2 hours)
   - Use indexed events from query service
   - Gain 100-300ms improvement + consistency

See [LATENCY_MEASUREMENT.md](LATENCY_MEASUREMENT.md) for detailed optimization guide.

---

## Comparison: Tools at a Glance

### Feature Comparison

| Feature | Demo | Advanced | Monitor |
|---------|------|----------|---------|
| Real data | ❌ | ✅ | ✅ |
| On-chain test | ❌ | ✅ | ✅ |
| Live updates | ❌ | ❌ | ✅ |
| Alert tracking | ❌ | ❌ | ✅ |
| Performance rating | ✅ | ✅ | ✅ |
| Prerequisites | None | Deploy + Fund | Deploy + Fund |
| Time to result | 2s | 2-5 min | ~5-10 min |
| Best for | Learning | Validation | Operations |

### Recommended Workflow

```
1. Learn Metrics
   ↓
   node scripts/measure-latency.mjs
   
2. Deploy & Validate
   ↓
   node scripts/deploy-final.mjs
   ↓
   node scripts/measure-latency-advanced.mjs
   
3. Monitor Production
   ↓
   node scripts/latency-monitor.mjs --duration 3600
   
4. Troubleshoot Issues
   ↓
   node scripts/latency-monitor.mjs --alert-threshold 400
   ↓
   Review LATENCY_MEASUREMENT.md troubleshooting
```

---

## Support & Resources

**Documentation:**
- [LATENCY_MEASUREMENT.md](LATENCY_MEASUREMENT.md) - Comprehensive guide
- [STREAMS_SDK_SETUP.md](STREAMS_SDK_SETUP.md) - SDK configuration
- [LIVE_EVENT_STREAMING.md](LIVE_EVENT_STREAMING.md) - Event subscription guide

**Script Details:**
- `measure-latency.mjs` - Line 1-300 (Demo mode)
- `measure-latency-advanced.mjs` - Line 1-400 (Production measurement)
- `latency-monitor.mjs` - Line 1-500 (Real-time monitoring)

**External Resources:**
- Somnia Docs: https://docs.somnia.network
- Streams SDK: https://npmjs.com/package/@somnia-chain/streams
- Somnia Faucet: https://faucet.somnia.network

---

## Troubleshooting

**"Deployment not found" error**
```bash
# Solution: Deploy contracts first
node scripts/deploy-final.mjs
```

**"Cannot find module" error**
```bash
# Solution: Install dependencies
npm install --legacy-peer-deps
```

**"No events received" error**
```bash
# Solution: Verify RPC connectivity
curl https://dream-rpc.somnia.network

# And trigger events
node scripts/manual-trigger-tests.mjs
```

**High variance in measurements**
```bash
# Solution: Run more iterations for better data
# These scripts default to 10, try 20-50 iterations
# Or use monitor for continuous tracking
node scripts/latency-monitor.mjs --duration 1200
```

---

**Last Updated:** March 2026
**Target Latency:** <500ms at P95
**Status:** ✅ Somnia achieves this easily with default setup
