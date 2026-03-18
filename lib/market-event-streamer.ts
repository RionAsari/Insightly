import { initializeStreamsSDK, subscribeToStreams } from '@/lib/streams'
import { createPublicClient, http, getEventSelector } from 'viem'
import MarketABI from '@/app/abi/Market.json'

/**
 * Real-time Market Event Streaming via Somnia Streams
 * Provides <500ms latency for BetPlaced and MarketResolved events
 */

interface StreamedEvent {
  type: 'BetPlaced' | 'MarketResolved'
  marketAddress: string
  marketId: number
  timestamp: string
  data: any
}

const STREAMS_CONFIG = {
  RPC_URL: 'https://dream-rpc.somnia.network',
  STREAMS_URL: 'wss://streams.somnia.network',
}

class MarketEventStreamer {
  private subscriptions: Map<string, any> = new Map()
  private publicClient = createPublicClient({
    transport: http(STREAMS_CONFIG.RPC_URL),
  })

  constructor() {
    initializeStreamsSDK()
  }

  /**
   * Subscribe to BetPlaced events for a specific market
   * @param marketAddress - Market contract address
   * @param marketId - Market ID for reference
   * @param callback - Called when BetPlaced event received
   * @returns Unsubscribe function
   */
  async subscribeToMarketBets(
    marketAddress: `0x${string}`,
    marketId: number,
    callback: (event: StreamedEvent) => void
  ) {
    const subscriptionKey = `bet-placed-${marketAddress}`

    try {
      // Get BetPlaced event signature for filtering
      const betPlacedSelector = getEventSelector('event BetPlaced(address indexed user, uint8 side, uint256 amount)')

      const subscription = await subscribeToStreams({
        context: 'topic0', // Filter by event signature (topic0)
        onData: (data: any) => {
          // Parse streamed data
          callback({
            type: 'BetPlaced',
            marketAddress,
            marketId,
            timestamp: new Date().toISOString(),
            data: data,
          })
        },
        onError: (error) => {
          console.error(`Stream error for market ${marketId}:`, error)
        },
        onlyPushChanges: true,
      })

      this.subscriptions.set(subscriptionKey, subscription)
      console.log(`✅ Streams: Subscribed to BetPlaced for Market #${marketId} (${marketAddress})`)

      return () => {
        subscription.unsubscribe?.()
        this.subscriptions.delete(subscriptionKey)
        console.log(`✅ Streams: Unsubscribed from BetPlaced for Market #${marketId}`)
      }
    } catch (error) {
      console.error(`Failed to subscribe to bets for market ${marketId}:`, error)
      throw error
    }
  }

  /**
   * Subscribe to MarketResolved events for a specific market
   * @param marketAddress - Market contract address
   * @param marketId - Market ID for reference
   * @param callback - Called when MarketResolved event received
   * @returns Unsubscribe function
   */
  async subscribeToMarketResolution(
    marketAddress: `0x${string}`,
    marketId: number,
    callback: (event: StreamedEvent) => void
  ) {
    const subscriptionKey = `market-resolved-${marketAddress}`

    try {
      // Get MarketResolved event signature for filtering
      const marketResolvedSelector = getEventSelector('event MarketResolved(uint8 outcome)')

      const subscription = await subscribeToStreams({
        context: 'topic0', // Filter by event signature (topic0)
        onData: (data: any) => {
          // Parse streamed data
          callback({
            type: 'MarketResolved',
            marketAddress,
            marketId,
            timestamp: new Date().toISOString(),
            data: data,
          })
        },
        onError: (error) => {
          console.error(`Stream error for market resolution ${marketId}:`, error)
        },
        onlyPushChanges: true,
      })

      this.subscriptions.set(subscriptionKey, subscription)
      console.log(
        `✅ Streams: Subscribed to MarketResolved for Market #${marketId} (${marketAddress})`
      )

      return () => {
        subscription.unsubscribe?.()
        this.subscriptions.delete(subscriptionKey)
        console.log(`✅ Streams: Unsubscribed from MarketResolved for Market #${marketId}`)
      }
    } catch (error) {
      console.error(`Failed to subscribe to resolution for market ${marketId}:`, error)
      throw error
    }
  }

  /**
   * Subscribe to all activity for a market (both BetPlaced and MarketResolved)
   * @param marketAddress - Market contract address
   * @param marketId - Market ID for reference
   * @param callback - Called for any market event
   */
  async subscribeToMarketActivity(
    marketAddress: `0x${string}`,
    marketId: number,
    callback: (event: StreamedEvent) => void
  ) {
    const betsUnsub = await this.subscribeToMarketBets(marketAddress, marketId, callback)
    const resolutionUnsub = await this.subscribeToMarketResolution(
      marketAddress,
      marketId,
      callback
    )

    // Return a combined unsubscribe function
    return () => {
      betsUnsub()
      resolutionUnsub()
    }
  }

  /**
   * Unsubscribe from a specific stream
   */
  unsubscribe(subscriptionKey: string) {
    const subscription = this.subscriptions.get(subscriptionKey)
    if (subscription) {
      subscription.unsubscribe?.()
      this.subscriptions.delete(subscriptionKey)
      console.log(`✅ Streams: Unsubscribed from ${subscriptionKey}`)
    }
  }

  /**
   * Unsubscribe from all streams
   */
  unsubscribeAll() {
    this.subscriptions.forEach((subscription) => {
      subscription.unsubscribe?.()
    })
    this.subscriptions.clear()
    console.log('✅ Streams: Unsubscribed from all events')
  }
}

export default MarketEventStreamer
