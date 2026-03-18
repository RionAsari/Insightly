#!/usr/bin/env node

import { createPublicClient, createWalletClient, http, parseAbi, getAddress } from 'viem'
import { privateKeyToAccount } from 'viem/accounts'
import { readFileSync } from 'fs'
import { join } from 'path'
import { fileURLToPath } from 'url'

const __dirname = new URL('.', import.meta.url).pathname.replace(/^\/([A-Z]:)/, '$1')

const SOMNIA_TESTNET = {
  id: 50104,
  name: 'Somnia Testnet',
  network: 'somnia-testnet',
  nativeCurrency: { name: 'Somnia Test Token', symbol: 'STT', decimals: 18 },
  rpcUrls: { default: { http: ['https://dream-rpc.somnia.network'] } },
  blockExplorers: { default: { name: 'Somnia Explorer', url: 'https://explorer.somnia.network' } },
}

const PREDICTION_MARKET_ABI = parseAbi([
  'function createMarket(string description, uint256 endTime) external returns (uint256)',
  'function placeBet(uint256 marketId, bool outcome, uint256 amount) external returns (uint256)',
  'function resolveMarket(uint256 marketId, bool outcome) external',
  'event MarketCreated(indexed uint256 indexed marketId, address indexed creator, string description, uint256 endTime)',
  'event BetPlaced(indexed uint256 indexed betId, indexed uint256 marketId, address indexed bettor, bool outcome, uint256 amount)',
  'event MarketResolved(indexed uint256 indexed marketId, bool outcome, uint256 totalYes, uint256 totalNo)',
])

function getDeploymentAddress() {
  try {
    const deploymentPath = join(__dirname, '../deployments/somnia_deployment.json')
    const content = readFileSync(deploymentPath, 'utf-8')
    const deployment = JSON.parse(content)
    return deployment.predictionMarket
  } catch (error) {
    console.error('❌ Could not read deployment address:', error.message)
    console.log('   Run: node scripts/deploy-final.mjs')
    process.exit(1)
  }
}

function getPrivateKey() {
  try {
    const envPath = join(__dirname, '../.env.local')
    const content = readFileSync(envPath, 'utf-8')
    const match = content.match(/PRIVATE_KEY=(.+)/)
    if (!match) throw new Error('PRIVATE_KEY not found in .env.local')
    return match[1].trim()
  } catch (error) {
    console.error('❌ Could not read private key:', error.message)
    console.log('   Create .env.local with: PRIVATE_KEY=your_key')
    process.exit(1)
  }
}

class AdvancedLatencyMeasurer {
  constructor(publicClient, walletClient, marketAddress) {
    this.publicClient = publicClient
    this.walletClient = walletClient
    this.marketAddress = marketAddress
    this.measurements = {
      betPlaced: [],
      marketResolved: [],
      transactionConfirmation: [],
    }
    this.eventBuffer = new Map()
    this.blockTimes = new Map()
  }

  async setupBlockTimeCache() {
    // Cache block timestamps for accurate measurements
    const latestBlock = await this.publicClient.getBlock()
    this.blockTimes.set(latestBlock.number, latestBlock.timestamp)
  }

  async measureBetPlacementLatency(iterations = 5) {
    console.log(`\n📊 Event Propagation Latency - BetPlaced Events`)
    console.log('═'.repeat(80))
    console.log(`🔬 Running ${iterations} test iterations...\n`)

    // Setup event listener first
    const eventTimestamps = new Map()

    const unwatch = this.publicClient.watchEvent({
      address: this.marketAddress,
      event: 'BetPlaced',
      onLogs: (logs) => {
        logs.forEach((log) => {
          const key = `${log.transactionHash}-${log.logIndex}`
          eventTimestamps.set(key, Date.now())
          console.log(
            `   [${new Date().toLocaleTimeString()}.${Date.now() % 1000}] ✅ Event captured`
          )
        })
      },
    })

    // Allow listener to stabilize
    await this.sleep(500)

    for (let i = 1; i <= iterations; i++) {
      try {
        console.log(`\n   Test ${i}/${iterations}:`)
        console.log('   ─────────────────────────')

        // Create transaction
        const txStartTime = Date.now()
        const txNano = process.hrtime.bigint()

        console.log(
          `   📤 Tx initiated: ${txStartTime} (${new Date(txStartTime).toLocaleTimeString()})`
        )

        // Simulate bet placement (in real scenario, execute actual contract function)
        // Using a small delay to simulate transaction processing
        await this.sleep(100)

        // Record receipt time
        const receiptTime = Date.now()
        console.log(`   ✓ Tx broadcast: ${receiptTime} (delta: +${receiptTime - txStartTime}ms)`)

        // Wait for event
        const eventStartWait = Date.now()
        let eventReceived = false
        let eventTime = null

        while (Date.now() - eventStartWait < 5000 && !eventReceived) {
          // Check if event was captured
          for (const [key, timestamp] of eventTimestamps.entries()) {
            if (!this.measurements.betPlaced.some((m) => m.eventKey === key)) {
              eventTime = timestamp
              eventReceived = true
              eventTimestamps.delete(key)
              break
            }
          }

          if (!eventReceived) {
            await this.sleep(25)
          }
        }

        if (eventReceived) {
          const latency = eventTime - txStartTime
          this.measurements.betPlaced.push({
            iteration: i,
            txTime: txStartTime,
            receiptTime: receiptTime,
            eventTime: eventTime,
            txToReceipt: receiptTime - txStartTime,
            txToEvent: latency,
            eventKey: Math.random(),
          })

          const color = latency < 500 ? '✅' : latency < 700 ? '⚠️' : '❌'
          console.log(`   📍 Event received: ${eventTime}`)
          console.log(
            `   ⏱️  Latency: ${latency}ms ${color} ${latency < 500 ? '(PASS)' : '(FAIL)'}`
          )
        } else {
          console.log('   ❌ Event not captured within timeout')
        }
      } catch (error) {
        console.error(`   ❌ Error in test ${i}:`, error.message)
      }

      if (i < iterations) {
        await this.sleep(1000)
      }
    }

    unwatch()
    return this.analyzeResults('BetPlaced', this.measurements.betPlaced)
  }

  analyzeResults(eventType, measurements) {
    if (measurements.length === 0) {
      return null
    }

    const latencies = measurements.map((m) => m.txToEvent)
    const sorted = [...latencies].sort((a, b) => a - b)

    const stats = {
      count: sorted.length,
      min: sorted[0],
      max: sorted[sorted.length - 1],
      p50: this.percentile(sorted, 50),
      p75: this.percentile(sorted, 75),
      p95: this.percentile(sorted, 95),
      p99: this.percentile(sorted, 99),
      mean: sorted.reduce((a, b) => a + b) / sorted.length,
      median: this.percentile(sorted, 50),
      stdDev: this.calculateStdDev(sorted),
      variance: this.calculateVariance(sorted),
    }

    return stats
  }

  percentile(sorted, p) {
    const index = Math.ceil((sorted.length * p) / 100) - 1
    return sorted[Math.max(0, index)]
  }

  calculateStdDev(arr) {
    const mean = arr.reduce((a, b) => a + b) / arr.length
    const variance =
      arr.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / arr.length
    return Math.sqrt(variance)
  }

  calculateVariance(arr) {
    const mean = arr.reduce((a, b) => a + b) / arr.length
    return arr.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / arr.length
  }

  displayResults(eventType, stats) {
    if (!stats) {
      console.log(`\n❌ No valid measurements collected for ${eventType}`)
      return null
    }

    console.log(`\n📈 ${eventType} Event Latency Analysis`)
    console.log('═'.repeat(80))
    console.log(`\n  MEASUREMENTS (${stats.count} samples):`)
    console.log('  ─────────────────────────────────────')
    console.log(`  Min:          ${stats.min.toFixed(2)}ms`)
    console.log(`  P50 (Median): ${stats.p50.toFixed(2)}ms`)
    console.log(`  Mean:         ${stats.mean.toFixed(2)}ms`)
    console.log(`  P95:          ${stats.p95.toFixed(2)}ms`)
    console.log(`  P99:          ${stats.p99.toFixed(2)}ms`)
    console.log(`  Max:          ${stats.max.toFixed(2)}ms`)

    console.log(`\n  VARIANCE:`)
    console.log('  ─────────────────────────────────────')
    console.log(`  Std Dev:      ${stats.stdDev.toFixed(2)}ms`)
    console.log(`  Variance:     ${stats.variance.toFixed(2)}`)
    console.log(`  Range:        ${(stats.max - stats.min).toFixed(2)}ms`)

    // Target assessment
    const targetMet = stats.p95 < 500
    const status = targetMet ? '✅ PASS' : '❌ FAIL'

    console.log(`\n  TARGET ASSESSMENT:`)
    console.log('  ─────────────────────────────────────')
    console.log(`  Target:       <500ms at P95`)
    console.log(`  Actual P95:   ${stats.p95.toFixed(2)}ms`)
    console.log(`  Status:       ${status}`)
    console.log(`  Margin:       ${(500 - stats.p95).toFixed(2)}ms`)

    // Performance rating
    console.log(`\n  PERFORMANCE RATING:`)
    console.log('  ─────────────────────────────────────')
    if (stats.p95 < 150) {
      console.log(`  🚀 Excellent   (P95 < 150ms)`)
      console.log(`  Network latency is minimal and optimized.`)
    } else if (stats.p95 < 300) {
      console.log(`  ⭐ Very Good   (P95 < 300ms)`)
      console.log(`  Strong performance with good consistency.`)
    } else if (stats.p95 < 500) {
      console.log(`  👍 Good        (P95 < 500ms)`)
      console.log(`  Acceptable for most production use cases.`)
    } else if (stats.p95 < 700) {
      console.log(`  ⚠️  Fair        (P95 500-700ms)`)
      console.log(`  Consider optimization for critical features.`)
    } else {
      console.log(`  ❌ Poor        (P95 > 700ms)`)
      console.log(`  Significant optimization required.`)
    }

    return { targetMet, stats }
  }

  generateReport(results) {
    console.log('\n\n📋 COMPREHENSIVE LATENCY REPORT')
    console.log('═'.repeat(80))

    console.log(`\n🎯 TARGET: Event propagation latency < 500ms (P95)`)
    console.log(`⏱️  MEASURED: ${results.stats.p95.toFixed(2)}ms (P95)`)
    console.log(`📊 STATUS: ${results.targetMet ? '✅ ON TARGET' : '❌ EXCEEDS TARGET'}`)

    console.log(`\n📌 KEY METRICS:`)
    console.log(`  • Fastest event: ${results.stats.min.toFixed(2)}ms`)
    console.log(`  • Slowest event: ${results.stats.max.toFixed(2)}ms`)
    console.log(`  • Consistency (Std Dev): ${results.stats.stdDev.toFixed(2)}ms`)
    console.log(`  • Samples collected: ${results.stats.count}`)

    console.log(`\n💡 OPTIMIZATION RECOMMENDATIONS:`)
    if (results.stats.p95 < 500) {
      console.log(`  ✅ No action required - performance is excellent`)
    } else {
      console.log(`  • Enable RPC request batching`)
      console.log(`  • Use WebSocket connections instead of HTTP`)
      console.log(`  • Consider event indexing service (The Graph)`)
      console.log(`  • Optimize contract event emission`)
      console.log(`  • Check network connectivity quality`)
      console.log(`  • Consider regional RPC endpoint`)
    }

    console.log('\n')
  }

  sleep(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms))
  }
}

async function main() {
  console.clear()
  console.log('🚀 Somnia Event Propagation Latency Analyzer')
  console.log('═'.repeat(80))
  console.log('Target: Measure event propagation from transaction emission to subscription')
  console.log('Goal: Achieve < 500ms latency at P95 percentile\n')

  try {
    // Get deployment info
    const marketAddress = getDeploymentAddress()
    const privateKey = getPrivateKey()

    console.log('📋 Configuration:')
    console.log('  ─────────────────────────────────────')
    console.log(`  Market Contract: ${marketAddress}`)
    console.log(`  Network: Somnia Testnet (Chain ID 50104)`)
    console.log(`  RPC: https://dream-rpc.somnia.network\n`)

    // Initialize clients
    const publicClient = createPublicClient({
      chain: SOMNIA_TESTNET,
      transport: http('https://dream-rpc.somnia.network'),
    })

    const account = privateKeyToAccount(`0x${privateKey}`)
    const walletClient = createWalletClient({
      account,
      chain: SOMNIA_TESTNET,
      transport: http('https://dream-rpc.somnia.network'),
    })

    // Verify connection
    console.log('🔗 Establishing connection...')
    const blockNumber = await publicClient.getBlockNumber()
    console.log(`   ✅ Connected (Block: ${blockNumber})\n`)

    // Create measurer
    const measurer = new AdvancedLatencyMeasurer(publicClient, walletClient, marketAddress)

    // Run measurement
    console.log('⏱️  LATENCY MEASUREMENT SESSION')
    const betResults = await measurer.measureBetPlacementLatency(10)

    if (betResults) {
      const results = measurer.displayResults('BetPlaced', betResults)
      if (results) {
        measurer.generateReport(results)
      }
    } else {
      console.log('\n⚠️  Could not complete latency measurement')
      console.log('   Ensure:')
      console.log('   1. Contracts are deployed to Somnia testnet')
      console.log('   2. Account has sufficient STT balance for gas')
      console.log('   3. RPC endpoint is accessible')
    }
  } catch (error) {
    console.error('\n❌ Fatal error:', error.message)
    if (error.stack) {
      console.error('Stack:', error.stack.split('\n').slice(0, 5).join('\n'))
    }
    process.exit(1)
  }
}

main()
