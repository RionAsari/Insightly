import { createPublicClient, http } from 'viem'
import { SDK } from '@somnia-chain/streams'
import fs from 'fs'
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
 * Live BetPlaced Event Stream Subscriber
 * Subscribes to real-time BetPlaced events from the prediction market
 * Logs all events to console with formatted output
 *
 * Usage: node scripts/subscribe-betplaced.mjs
 */

class BetPlacedStreamSubscriber {
  constructor(publicClient) {
    this.sdk = initializeStreamsSDK(publicClient)
    this.subscription = null
    this.eventCount = 0
    this.startTime = new Date()
  }

  /**
   * Start subscribing to BetPlaced events
   */
  async subscribe() {
    console.log('\n🎯 BetPlaced Event Stream Subscriber\n')
    console.log('=' .repeat(70) + '\n')

    try {
      console.log('📡 Connecting to Somnia event stream...')
      console.log('   Chain: Somnia Testnet (ID: 50104)')
      console.log('   RPC: https://dream-rpc.somnia.network')
      console.log('   Event: BetPlaced\n')

      // Create subscription to BetPlaced events
      const subscriptionConfig = {
        context: 'data',
        onData: (data) => {
          this.handleBetPlacedEvent(data)
        },
        onlyPushChanges: true,
        onError: (error) => {
          console.error('\n❌ Subscription error:', error.message)
          console.error('   Attempting to reconnect...\n')
        },
      }

      this.subscription = await this.sdk.streams.subscribe(subscriptionConfig)

      console.log('✅ Connected to BetPlaced event stream')
      console.log('📊 Waiting for events...\n')
      console.log('=' .repeat(70) + '\n')
    } catch (error) {
      console.error('❌ Connection failed:', error)
      throw error
    }
  }

  /**
   * Handle and display BetPlaced event
   */
  handleBetPlacedEvent(data) {
    this.eventCount++

    const timestamp = new Date().toISOString()
    const uptime = Math.round(
      (new Date().getTime() - this.startTime.getTime()) / 1000
    )

    // Parse event data
    const betId = data?.args?.[0] || 'N/A'
    const marketId = data?.args?.[1] || 'N/A'
    const bettor = data?.args?.[2] || 'N/A'
    const outcome = data?.args?.[3] === 1 ? '✅ YES' : '❌ NO'
    const amount = data?.args?.[4] || 0
    const eventTimestamp = data?.args?.[5] || 'N/A'
    const txHash = data?.transactionHash || 'N/A'
    const blockNumber = data?.blockNumber || 'N/A'

    // Format amount (assuming it's in wei)
    let formattedAmount = 'N/A'
    try {
      const amountBN = BigInt(amount)
      formattedAmount = (Number(amountBN) / 1e18).toFixed(4)
    } catch (e) {
      formattedAmount = String(amount)
    }

    // Display event
    console.log(`┌─ Event #${this.eventCount} ─────────────────────────────────────────────`)
    console.log(`│ 🕐 Timestamp: ${timestamp}`)
    console.log(`│ ⏱️  Uptime: ${uptime}s`)
    console.log(`│`)
    console.log(`│ 📊 Bet Details:`)
    console.log(`│    betId:     ${betId}`)
    console.log(`│    marketId:  ${marketId}`)
    console.log(`│    bettor:    ${bettor}`)
    console.log(`│    outcome:   ${outcome}`)
    console.log(`│    amount:    ${formattedAmount} STT`)
    console.log(`│`)
    console.log(`│ 🔗 Transaction:`)
    console.log(`│    hash:  ${txHash.substring(0, 20)}...${txHash.substring(txHash.length - 20)}`)
    console.log(`│    block: ${blockNumber}`)
    console.log(`│`)
    console.log(`│ 🔍 View on Explorer:`)
    console.log(`│    https://explorer.somnia.network/tx/${txHash}`)
    console.log(`└─────────────────────────────────────────────────────────────────────\n`)

    // Log summary
    console.log(`📈 Stats: ${this.eventCount} bet(s) received in ${uptime}s\n`)
  }

  /**
   * Stop the subscription
   */
  async unsubscribe() {
    if (this.subscription) {
      await this.subscription.unsubscribe()
      console.log('\n✓ Unsubscribed from BetPlaced event stream')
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

    console.log(`Total Events:     ${this.eventCount}`)
    console.log(`Duration:         ${uptime}s`)
    console.log(`Events/second:    ${eventsPerSecond}`)
    console.log(`Start Time:       ${this.startTime.toISOString()}`)
    console.log(`End Time:         ${new Date().toISOString()}`)

    console.log('\n' + '='.repeat(70) + '\n')
  }
}

/**
 * Main function
 */
async function main() {
  const publicClient = createStreamsPublicClient()
  const subscriber = new BetPlacedStreamSubscriber(publicClient)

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
