import { ethers } from 'ethers'
import { createStreamsPublicClient, initializeStreamsSDK } from '../lib/streams'

/**
 * Advanced Integration Example:
 * Monitor BetPlaced & MarketResolved events and stream them in real-time
 *
 * Usage:
 *   npx tsx scripts/stream-market-events.ts
 */

class PredictionMarketStreamViewer {
  private sdk: any
  private publicClient: any
  private contractAddress: string
  private activeSubscriptions: Map<string, any> = new Map()

  constructor(contractAddress: string, publicClient: any) {
    this.contractAddress = contractAddress
    this.publicClient = publicClient
    this.sdk = initializeStreamsSDK(publicClient)
  }

  /**
   * Stream BetPlaced events for a specific market
   * Shows all bets placed with details
   */
  async streamMarketBets(marketId: number): Promise<() => void> {
    const subscriptionId = `bets-market-${marketId}`

    try {
      console.log(`\n📊 Streaming BetPlaced events for Market #${marketId}...`)
      console.log(
        `   Watching for: betId, outcome, amount, timestamp\n`
      )

      // Create a subscription
      // Note: Actual implementation depends on SDK's specific API
      // This shows the expected pattern
      const subscription = await this.sdk.streams.subscribe({
        context: 'data',
        onData: (data: any) => {
          const event = {
            betId: data.args?.[0] || 'N/A',
            marketId: data.args?.[1] || 'N/A',
            bettor: data.args?.[2] || 'N/A',
            outcome: data.args?.[3] === 1 ? 'YES' : 'NO',
            amount: ethers.formatEther(data.args?.[4] || 0),
            timestamp: new Date().toISOString(),
            txHash: data.transactionHash,
          }

          console.log('🎯 BetPlaced Event:')
          console.log(`   betId:     ${event.betId}`)
          console.log(`   outcome:   ${event.outcome}`)
          console.log(`   amount:    ${event.amount} STT`)
          console.log(`   timestamp: ${event.timestamp}`)
          console.log(`   tx:        ${event.txHash}\n`)
        },
        onError: (error: Error) => {
          console.error(`   ❌ Stream error: ${error.message}`)
        },
      })

      this.activeSubscriptions.set(subscriptionId, subscription)

      // Return unsubscribe function
      return () => {
        subscription.unsubscribe()
        this.activeSubscriptions.delete(subscriptionId)
        console.log(`   ✓ Unsubscribed from market ${marketId} bets`)
      }
    } catch (error) {
      console.error(`Failed to stream market bets: ${error}`)
      throw error
    }
  }

  /**
   * Stream MarketResolved events for a specific market
   * Shows resolution outcome and final pool totals
   */
  async streamMarketResolutions(marketId: number): Promise<() => void> {
    const subscriptionId = `resolved-market-${marketId}`

    try {
      console.log(`\n📊 Streaming MarketResolved events for Market #${marketId}...`)
      console.log(`   Watching for: outcome, totalYesBets, totalNoBets\n`)

      const subscription = await this.sdk.streams.subscribe({
        context: 'data',
        onData: (data: any) => {
          const event = {
            marketId: data.args?.[0] || 'N/A',
            outcome: data.args?.[1] === 1 ? 'YES' : 'NO',
            totalYesBets: ethers.formatEther(data.args?.[2] || 0),
            totalNoBets: ethers.formatEther(data.args?.[3] || 0),
            resolvedAt: new Date().toISOString(),
            txHash: data.transactionHash,
          }

          const totalPool =
            parseFloat(event.totalYesBets) + parseFloat(event.totalNoBets)

          console.log('🏁 MarketResolved Event:')
          console.log(`   marketId:     ${event.marketId}`)
          console.log(`   outcome:      ${event.outcome}`)
          console.log(`   totalYesBets: ${event.totalYesBets} STT`)
          console.log(`   totalNoBets:  ${event.totalNoBets} STT`)
          console.log(`   totalPool:    ${totalPool.toFixed(4)} STT`)
          console.log(`   timestamp:    ${event.resolvedAt}`)
          console.log(`   tx:           ${event.txHash}\n`)

          // Calculate winning ratio
          const winnerPoolSize =
            event.outcome === 'YES' ?
              event.totalYesBets
              : event.totalNoBets
          const loserPoolSize =
            event.outcome === 'YES' ?
              event.totalNoBets
              : event.totalYesBets

          if (parseFloat(winnerPoolSize) > 0) {
            const ratio = totalPool / parseFloat(winnerPoolSize)
            console.log(`   📈 Winners get ${ratio.toFixed(2)}x payout`)
            console.log()
          }
        },
        onError: (error: Error) => {
          console.error(`   ❌ Stream error: ${error.message}`)
        },
      })

      this.activeSubscriptions.set(subscriptionId, subscription)

      return () => {
        subscription.unsubscribe()
        this.activeSubscriptions.delete(subscriptionId)
        console.log(`   ✓ Unsubscribed from market ${marketId} resolutions`)
      }
    } catch (error) {
      console.error(`Failed to stream market resolutions: ${error}`)
      throw error
    }
  }

  /**
   * Stream all events across all markets
   * Global market activity viewer
   */
  async streamAllMarketActivity(): Promise<() => void> {
    const subscriptionId = 'all-market-events'

    try {
      console.log('\n📊 Streaming ALL market events...\n')

      const subscription = await this.sdk.streams.subscribe({
        context: 'data',
        onData: (data: any) => {
          const timestamp = new Date().toISOString()
          const eventName = data.event || 'Unknown'

          console.log(`[${timestamp}] 📨 ${eventName}`)
          console.log(`   Args: ${JSON.stringify(data.args).substring(0, 80)}...\n`)
        },
        onError: (error: Error) => {
          console.error(`   ❌ Stream error: ${error.message}`)
        },
      })

      this.activeSubscriptions.set(subscriptionId, subscription)

      return () => {
        subscription.unsubscribe()
        this.activeSubscriptions.delete(subscriptionId)
        console.log(`   ✓ Unsubscribed from all market events`)
      }
    } catch (error) {
      console.error(`Failed to stream all market activity: ${error}`)
      throw error
    }
  }

  /**
   * Stop all active subscriptions
   */
  stopAll() {
    console.log(`\n🛑 Stopping ${this.activeSubscriptions.size} active streams...\n`)

    this.activeSubscriptions.forEach((subscription, id) => {
      try {
        subscription.unsubscribe()
        console.log(`   ✓ Stopped: ${id}`)
      } catch (error) {
        console.error(`   ✗ Error stopping ${id}: ${error}`)
      }
    })

    this.activeSubscriptions.clear()
  }

  /**
   * Display active subscriptions
   */
  displayActiveStreams() {
    console.log(`\n📡 Active Streams: ${this.activeSubscriptions.size}\n`)

    if (this.activeSubscriptions.size === 0) {
      console.log('   (none)')
      return
    }

    this.activeSubscriptions.forEach((_, id) => {
      console.log(`   ✓ ${id}`)
    })
    console.log()
  }
}

/**
 * Example usage
 */
async function runExample() {
  console.log('🚀 Prediction Market Event Streaming Example\n')
  console.log('=' .repeat(60) + '\n')

  // Setup
  const publicClient = createStreamsPublicClient()

  // Use deployed contract address from deployment file
  // For testing, using placeholder
  const contractAddress = '0x1234567890123456789012345678901234567890'

  const viewer = new PredictionMarketStreamViewer(contractAddress, publicClient)

  try {
    // Stream multiple data sources
    console.log('Starting streams...\n')

    // Stream bets for market 1
    const unsubscribeBets = await viewer.streamMarketBets(1)

    // Stream resolutions for market 1
    const unsubscribeResolutions = await viewer.streamMarketResolutions(1)

    // Display active streams
    viewer.displayActiveStreams()

    // Keep running
    console.log('\n📡 Listening for events...')
    console.log('   Press Ctrl+C to stop\n')

    // Setup graceful shutdown
    process.on('SIGINT', () => {
      console.log('\n\n🛑 Shutting down...\n')
      viewer.stopAll()
      process.exit(0)
    })
  } catch (error) {
    console.error('Error:', error)
    viewer.stopAll()
    process.exit(1)
  }
}

// Run example
runExample().catch(console.error)
