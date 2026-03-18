import { createPublicClient, http } from 'viem'
import { SDK } from '@somnia-chain/streams'
import path from 'path'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

// Somnia Testnet configuration
const somniaTestnet = {
  id: 50104,
  name: 'Somnia Testnet',
  rpcUrls: {
    default: {
      http: ['https://dream-rpc.somnia.network'],
    },
  },
}

/**
 * Create public client for Streams SDK
 */
function createStreamsPublicClient() {
  return createPublicClient({
    chain: somniaTestnet,
    transport: http(),
  })
}

/**
 * Initialize Streams SDK
 */
function initializeStreamsSDK(publicClient) {
  return new SDK({
    public: publicClient,
  })
}

/**
 * Live MarketResolved Event Stream Subscriber
 * Subscribes to real-time MarketResolved events
 * Logs resolution outcomes and pool totals to console
 *
 * Usage: node scripts/subscribe-marketresolved.mjs
 */

class MarketResolvedStreamSubscriber {
  constructor(publicClient) {
    this.sdk = initializeStreamsSDK(publicClient)
    this.subscription = null
    this.eventCount = 0
    this.startTime = new Date()
  }

  /**
   * Start subscribing to MarketResolved events
   */
  async subscribe() {
    console.log('\n🏁 MarketResolved Event Stream Subscriber\n')
    console.log('=' .repeat(70) + '\n')

    try {
      console.log('📡 Connecting to Somnia event stream...')
      console.log('   Chain: Somnia Testnet (ID: 50104)')
      console.log('   RPC: https://dream-rpc.somnia.network')
      console.log('   Event: MarketResolved\n')

      const subscriptionConfig = {
        context: 'data',
        onData: (data) => {
          this.handleMarketResolvedEvent(data)
        },
        onlyPushChanges: true,
        onError: (error) => {
          console.error('\n❌ Subscription error:', error.message)
          console.error('   Attempting to reconnect...\n')
        },
      }

      this.subscription = await this.sdk.streams.subscribe(subscriptionConfig)

      console.log('✅ Connected to MarketResolved event stream')
      console.log('📊 Waiting for resolution events...\n')
      console.log('=' .repeat(70) + '\n')
    } catch (error) {
      console.error('❌ Connection failed:', error)
      throw error
    }
  }

  /**
   * Handle and display MarketResolved event
   */
  handleMarketResolvedEvent(data) {
    this.eventCount++

    const timestamp = new Date().toISOString()
    const uptime = Math.round(
      (new Date().getTime() - this.startTime.getTime()) / 1000
    )

    // Parse event data
    const marketId = data?.args?.[0] || 'N/A'
    const outcome = data?.args?.[1] === 1 ? '✅ YES' : '❌ NO'
    const totalYesBets = data?.args?.[2] || 0
    const totalNoBets = data?.args?.[3] || 0
    const resolvedAt = data?.args?.[4] || 'N/A'
    const txHash = data?.transactionHash || 'N/A'
    const blockNumber = data?.blockNumber || 'N/A'

    // Format amounts (assuming they're in wei)
    let yesBetsFormatted = 'N/A'
    let noBetsFormatted = 'N/A'
    let totalPoolFormatted = 'N/A'

    try {
      const yesBN = BigInt(totalYesBets)
      const noBN = BigInt(totalNoBets)
      yesBetsFormatted = (Number(yesBN) / 1e18).toFixed(4)
      noBetsFormatted = (Number(noBN) / 1e18).toFixed(4)
      totalPoolFormatted = (
        Number(yesBN) / 1e18 +
        Number(noBN) / 1e18
      ).toFixed(4)
    } catch (e) {
      yesBetsFormatted = String(totalYesBets)
      noBetsFormatted = String(totalNoBets)
    }

    // Calculate ratio
    let payoutRatio = 'N/A'
    try {
      const yesBN = BigInt(totalYesBets)
      const noBN = BigInt(totalNoBets)
      const total = yesBN + noBN

      if (total > 0n) {
        const winnerPool = outcome === '✅ YES' ? yesBN : noBN
        if (winnerPool > 0n) {
          payoutRatio = (Number(total) / Number(winnerPool)).toFixed(2) + 'x'
        }
      }
    } catch (e) {
      // Keep default
    }

    // Display event
    console.log(`┌─ Event #${this.eventCount} ─────────────────────────────────────────────`)
    console.log(`│ 🕐 Timestamp: ${timestamp}`)
    console.log(`│ ⏱️  Uptime: ${uptime}s`)
    console.log(`│`)
    console.log(`│ 🏁 Market Resolution:`)
    console.log(`│    marketId:      ${marketId}`)
    console.log(`│    outcome:       ${outcome}`)
    console.log(`│`)
    console.log(`│ 💰 Pool Distribution:`)
    console.log(`│    totalYes:      ${yesBetsFormatted} STT`)
    console.log(`│    totalNo:       ${noBetsFormatted} STT`)
    console.log(`│    totalPool:     ${totalPoolFormatted} STT`)
    console.log(`│    payoutRatio:   ${payoutRatio}`)
    console.log(`│`)
    console.log(`│ 🔗 Transaction:`)
    console.log(`│    hash:  ${txHash.substring(0, 20)}...${txHash.substring(txHash.length - 20)}`)
    console.log(`│    block: ${blockNumber}`)
    console.log(`│`)
    console.log(`│ 🔍 View on Explorer:`)
    console.log(`│    https://explorer.somnia.network/tx/${txHash}`)
    console.log(`└─────────────────────────────────────────────────────────────────────\n`)

    // Log summary
    console.log(`📈 Stats: ${this.eventCount} market(s) resolved in ${uptime}s\n`)
  }

  /**
   * Stop the subscription
   */
  async unsubscribe() {
    if (this.subscription) {
      await this.subscription.unsubscribe()
      console.log('\n✓ Unsubscribed from MarketResolved event stream')
    }
  }

  /**
   * Display final statistics
   */
  displayStats() {
    const uptime = Math.round(
      (new Date().getTime() - this.startTime.getTime()) / 1000
    )
    const eventsPerSecond =
      uptime > 0 ? (this.eventCount / uptime).toFixed(2) : '0'

    console.log('\n' + '='.repeat(70))
    console.log('📊 SESSION STATISTICS')
    console.log('='.repeat(70) + '\n')

    console.log(`Total Resolutions: ${this.eventCount}`)
    console.log(`Duration:          ${uptime}s`)
    console.log(`Events/second:     ${eventsPerSecond}`)
    console.log(`Start Time:        ${this.startTime.toISOString()}`)
    console.log(`End Time:          ${new Date().toISOString()}`)

    console.log('\n' + '='.repeat(70) + '\n')
  }
}

/**
 * Main function
 */
async function main() {
  const publicClient = createStreamsPublicClient()
  const subscriber = new MarketResolvedStreamSubscriber(publicClient)

  try {
    // Start subscription
    await subscriber.subscribe()

    // Handle graceful shutdown
    process.on('SIGINT', async () => {
      console.log('\n\n🛑 Shutting down subscriber...')
      await subscriber.unsubscribe()
      subscriber.displayStats()
      process.exit(0)
    })

    // Keep the process running
    await new Promise(() => {})
  } catch (error) {
    console.error('Fatal error:', error)
    process.exit(1)
  }
}

main()
