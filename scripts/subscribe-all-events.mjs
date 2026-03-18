import { createPublicClient, http } from 'viem'
import { SDK } from '@somnia-chain/streams'
import readline from 'readline'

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
 * Multi-Event Stream Subscriber
 * Subscribe to multiple prediction market events in real-time
 * Supports: BetPlaced, MarketResolved, MarketClosed, MarketCreated
 *
 * Usage: node scripts/subscribe-all-events.mjs
 */

class MultiEventSubscriber {
  constructor(publicClient) {
    this.sdk = initializeStreamsSDK(publicClient)
    this.subscriptions = new Map()
    this.eventCounts = new Map()
    this.startTime = new Date()
    this.rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout,
    })
  }

  /**
   * Display menu and get user selection
   */
  async showMenu() {
    return new Promise((resolve) => {
      console.log('\n📡 Event Subscription Menu\n')
      console.log('='.repeat(70) + '\n')
      console.log('Select events to monitor:\n')
      console.log('1. 🎯 BetPlaced only')
      console.log('2. 🏁 MarketResolved only')
      console.log('3. 🎯 + 🏁 Both BetPlaced & MarketResolved (recommended)')
      console.log('4. 🎯 + 🏁 + 📭 + 🆕 All events')
      console.log('5. Exit')
      console.log('\n' + '='.repeat(70) + '\n')

      this.rl.question('Enter choice (1-5): ', (answer) => {
        resolve(answer.trim())
      })
    })
  }

  /**
   * Subscribe to BetPlaced events
   */
  private async subscribeToBetPlaced() {
    return this.subscribeToEvent('BetPlaced', (data) => {
      const betId = data?.args?.[0] || 'N/A'
      const marketId = data?.args?.[1] || 'N/A'
      const outcome = data?.args?.[3] === 1 ? '✅ YES' : '❌ NO'
      const amount = this.formatAmount(data?.args?.[4])

      console.log(`\n🎯 BetPlaced #${this.eventCounts.get('BetPlaced') || 0}:`)
      console.log(`   betId: ${betId} | market: ${marketId} | outcome: ${outcome} | amount: ${amount} STT`)
      console.log(`   tx: ${data?.transactionHash?.substring(0, 40)}...\n`)
    })
  }

  /**
   * Subscribe to MarketResolved events
   */
  private async subscribeToMarketResolved() {
    return this.subscribeToEvent('MarketResolved', (data) => {
      const marketId = data?.args?.[0] || 'N/A'
      const outcome = data?.args?.[1] === 1 ? '✅ YES' : '❌ NO'
      const yesBets = this.formatAmount(data?.args?.[2])
      const noBets = this.formatAmount(data?.args?.[3])

      console.log(`\n🏁 MarketResolved #${this.eventCounts.get('MarketResolved') || 0}:`)
      console.log(`   market: ${marketId} | outcome: ${outcome}`)
      console.log(`   yes: ${yesBets} STT | no: ${noBets} STT`)
      console.log(`   tx: ${data?.transactionHash?.substring(0, 40)}...\n`)
    })
  }

  /**
   * Subscribe to MarketClosed events
   */
  private async subscribeToMarketClosed() {
    return this.subscribeToEvent('MarketClosed', (data) => {
      const marketId = data?.args?.[0] || 'N/A'

      console.log(`\n📭 MarketClosed #${this.eventCounts.get('MarketClosed') || 0}:`)
      console.log(`   market: ${marketId}`)
      console.log(`   tx: ${data?.transactionHash?.substring(0, 40)}...\n`)
    })
  }

  /**
   * Subscribe to MarketCreated events
   */
  private async subscribeToMarketCreated() {
    return this.subscribeToEvent('MarketCreated', (data) => {
      const marketId = data?.args?.[0] || 'N/A'
      const title = data?.args?.[1] || 'N/A'

      console.log(`\n🆕 MarketCreated #${this.eventCounts.get('MarketCreated') || 0}:`)
      console.log(`   market: ${marketId} | title: ${title}`)
      console.log(`   tx: ${data?.transactionHash?.substring(0, 40)}...\n`)
    })
  }

  /**
   * Generic subscription handler
   */
  async subscribeToEvent(
    eventName,
    handler
  ) {
    try {
      this.eventCounts.set(eventName, 0)

      const subscriptionConfig = {
        context: 'data',
        onData: (data: any) => {
          const count = (this.eventCounts.get(eventName) || 0) + 1
          this.eventCounts.set(eventName, count)
          handler(data)
        },
        onlyPushChanges: true,
        onError: (error: Error) => {
          console.error(`\n❌ ${eventName} stream error: ${error.message}`)
        },
      }

      const subscription = await this.sdk.streams.subscribe(subscriptionConfig)
      this.subscriptions.set(eventName, subscription)

      return true
    } catch (error) {
      console.error(`❌ Failed to subscribe to ${eventName}:`, error)
      return false
    }
  }

  /**
   * Format wei amount to human readable
   */
  formatAmount(amount) {
    try {
      const bn = BigInt(amount || 0)
      return (Number(bn) / 1e18).toFixed(4)
    } catch {
      return String(amount || 'N/A')
    }
  }

  /**
   * Start monitoring with selected events
   */
  async monitorEvents(selectedEvents) {
    console.log('\n' + '='.repeat(70))
    console.log('✅ Stream Active')
    console.log('='.repeat(70) + '\n')

    console.log('📡 Subscribing to events...\n')

    const subscriptions: Promise<void>[] = []

    if (selectedEvents.includes('BetPlaced')) {
      console.log('  ✓ BetPlaced')
      subscriptions.push(this.subscribeToBetPlaced())
    }

    if (selectedEvents.includes('MarketResolved')) {
      console.log('  ✓ MarketResolved')
      subscriptions.push(this.subscribeToMarketResolved())
    }

    if (selectedEvents.includes('MarketClosed')) {
      console.log('  ✓ MarketClosed')
      subscriptions.push(this.subscribeToMarketClosed())
    }

    if (selectedEvents.includes('MarketCreated')) {
      console.log('  ✓ MarketCreated')
      subscriptions.push(this.subscribeToMarketCreated())
    }

    await Promise.all(subscriptions)

    console.log('\n' + '='.repeat(70))
    console.log('ℹ️  Press Ctrl+C to exit\n')
    console.log('='.repeat(70) + '\n')

    // Display stats periodically
    const statsInterval = setInterval(() => {
      const uptime = Math.round(
        (new Date().getTime() - this.startTime.getTime()) / 1000
      )
      let stats = `\n📊 [${uptime}s] Events received: `
      const counts: string[] = []

      this.eventCounts.forEach((count, event) => {
        if (count > 0) {
          counts.push(`${event}: ${count}`)
        }
      })

      if (counts.length > 0) {
        stats += counts.join(' | ')
      } else {
        stats += 'waiting...'
      }

      console.log(stats)
    }, 10000) // Every 10 seconds

    // Handle shutdown
    process.on('SIGINT', () => {
      clearInterval(statsInterval)
      this.shutdown()
    })
  }

  /**
   * Shutdown and cleanup
   */
  shutdown() {
    console.log('\n\n🛑 Shutting down...\n')

    this.subscriptions.forEach(async (subscription, eventName) => {
      try {
        await subscription.unsubscribe()
        console.log(`  ✓ Unsubscribed from ${eventName}`)
      } catch (error) {
        console.error(`  ✗ Error unsubscribing from ${eventName}`)
      }
    })

    const uptime = Math.round(
      (new Date().getTime() - this.startTime.getTime()) / 1000
    )

    console.log('\n' + '='.repeat(70))
    console.log('📊 SESSION SUMMARY')
    console.log('='.repeat(70) + '\n')

    let totalEvents = 0
    this.eventCounts.forEach((count) => {
      totalEvents += count
    })

    console.log(`Duration:        ${uptime}s`)
    console.log(`Total Events:    ${totalEvents}`)
    console.log(`Events/second:   ${uptime > 0 ? (totalEvents / uptime).toFixed(2) : '0'}`)

    if (this.eventCounts.size > 0) {
      console.log('\nEvents by type:')
      this.eventCounts.forEach((count, event) => {
        console.log(`  ${event}: ${count}`)
      })
    }

    console.log('\n' + '='.repeat(70) + '\n')

    this.rl.close()
    process.exit(0)
  }
}

/**
 * Main function
 */
async function main() {
  console.log('\n' + '='.repeat(70))
  console.log('🎯 Somnia Prediction Market Event Stream Monitor')
  console.log('='.repeat(70))

  const publicClient = createStreamsPublicClient()
  const subscriber = new MultiEventSubscriber(publicClient)

  try {
    const choice = await subscriber.showMenu()

    let selectedEvents: string[] = []

    switch (choice) {
      case '1':
        selectedEvents = ['BetPlaced']
        break
      case '2':
        selectedEvents = ['MarketResolved']
        break
      case '3':
        selectedEvents = ['BetPlaced', 'MarketResolved']
        break
      case '4':
        selectedEvents = [
          'BetPlaced',
          'MarketResolved',
          'MarketClosed',
          'MarketCreated',
        ]
        break
      case '5':
        console.log('\n👋 Goodbye!\n')
        process.exit(0)
      default:
        console.log('\n❌ Invalid choice\n')
        process.exit(1)
    }

    await subscriber.monitorEvents(selectedEvents)
  } catch (error) {
    console.error('Fatal error:', error)
    process.exit(1)
  }
}

main()
