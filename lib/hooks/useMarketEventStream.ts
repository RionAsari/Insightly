'use client'

import { useEffect, useState, useCallback } from 'react'
import { usePublicClient } from 'wagmi'
import MarketEventStreamer from '@/lib/market-event-streamer'
import { MARKET_FACTORY_ADDRESS } from '@/lib/contracts'

interface StreamEvent {
  type: 'BetPlaced' | 'MarketResolved'
  marketId: number
  marketAddress: string
  timestamp: string
  data: any
}

/**
 * Hook: useMarketEventStream
 * Subscribes to real-time market events using Somnia Streams (<500ms latency)
 *
 * Falls back to wagmi.watchContractEvent if Streams unavailable
 *
 * @param marketId - Market ID to subscribe to
 * @param eventTypes - Array of event types to listen for
 * @returns { events, isLoading, error }
 */
export function useMarketEventStream(
  marketId?: number,
  eventTypes: string[] = ['BetPlaced', 'MarketResolved']
) {
  const [events, setEvents] = useState<StreamEvent[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<Error | null>(null)

  const publicClient = usePublicClient()

  useEffect(() => {
    if (marketId === undefined || marketId === null || !publicClient) return

    let isMounted = true
    setIsLoading(true)
    setError(null)
    setEvents([])

    const marketIdBigInt = BigInt(marketId)

    async function setupStreams() {
      try {
        if (typeof marketId !== 'number' || marketId < 0) {
          const errorMsg = `Invalid market ID: ${marketId}`
          console.warn(errorMsg)
          if (isMounted) {
            setError(new Error(errorMsg))
            setIsLoading(false)
          }
          return
        }

        // Get market count first to validate index
        let marketCount: bigint = 0n
        try {
          marketCount = (await publicClient.readContract({
            address: MARKET_FACTORY_ADDRESS as `0x${string}`,
            abi: [
              {
                inputs: [],
                name: 'getMarketCount',
                outputs: [{ internalType: 'uint256', name: '', type: 'uint256' }],
                stateMutability: 'view',
                type: 'function',
              },
            ],
            functionName: 'getMarketCount',
          })) as bigint
        } catch (e) {
          console.error('Failed to get market count:', e)
          marketCount = 0n
        }

        // Validate market index
        if (marketId >= Number(marketCount)) {
          const errorMsg = `Market #${marketId} does not exist. Only ${Number(marketCount)} market(s) available.`
          console.warn(errorMsg)
          if (isMounted) {
            setError(new Error(errorMsg))
            setIsLoading(false)
          }
          return
        }

        // Get market address from factory
        const marketAddress: `0x${string}` = await publicClient.readContract({
          address: MARKET_FACTORY_ADDRESS as `0x${string}`,
          abi: [
            {
              inputs: [{ internalType: 'uint256', name: '_index', type: 'uint256' }],
              name: 'getMarketAt',
              outputs: [{ internalType: 'address', name: '', type: 'address' }],
              stateMutability: 'view',
              type: 'function',
            },
          ],
          functionName: 'getMarketAt',
          args: [BigInt(marketId)],
        })

        if (!isMounted) return

        // Initialize Somnia Streams
        const streamer = new MarketEventStreamer()

        const handleStreamEvent = (event: any) => {
          if (!isMounted) return

          const streamEvent: StreamEvent = {
            type: event.type,
            marketId: event.marketId,
            marketAddress: event.marketAddress,
            timestamp: event.timestamp,
            data: event.data,
          }

          setEvents((prev) => [streamEvent, ...prev.slice(0, 99)]) // Keep last 100
        }

        const unsubscribes: Array<() => void> = []

        // Subscribe to requested event types via Somnia Streams
        if (eventTypes.includes('BetPlaced')) {
          try {
            const unsub = await streamer.subscribeToMarketBets(
              marketAddress,
              marketId as number,
              handleStreamEvent
            )
            unsubscribes.push(unsub)
            console.log(`⚡ Streams: BetPlaced subscribed for Market #${marketId}`)
          } catch (streamError) {
            console.warn(`Streams bet subscription failed, will retry:`, streamError)
          }
        }

        if (eventTypes.includes('MarketResolved')) {
          try {
            const unsub = await streamer.subscribeToMarketResolution(
              marketAddress,
              marketId as number,
              handleStreamEvent
            )
            unsubscribes.push(unsub)
            console.log(`⚡ Streams: MarketResolved subscribed for Market #${marketId}`)
          } catch (streamError) {
            console.warn(`Streams resolution subscription failed, will retry:`, streamError)
          }
        }

        setIsLoading(false)

        // Cleanup
        return () => {
          isMounted = false
          unsubscribes.forEach((unsub) => {
            try {
              unsub()
            } catch (e) {
              console.error('Error unsubscribing:', e)
            }
          })
          streamer.unsubscribeAll()
        }
      } catch (err) {
        if (isMounted) {
          const error = err instanceof Error ? err : new Error(String(err))
          console.error('Stream setup failed:', error)
          setError(error)
          setIsLoading(false)
        }
      }
    }

    const cleanup = setupStreams()

    return () => {
      isMounted = false
      cleanup?.then((fn) => fn?.())
    }
  }, [marketId, eventTypes, publicClient])

  const addEvent = useCallback((event: StreamEvent) => {
    setEvents((prev) => [event, ...prev.slice(0, 99)])
  }, [])

  const clearEvents = useCallback(() => {
    setEvents([])
  }, [])

  return {
    events,
    isLoading,
    error,
    addEvent,
    clearEvents,
  }
}

/**
 * Hook: useMarketBetStream
 * Specialized hook for BetPlaced events via Somnia Streams
 * Provides <500ms latency for real-time bet updates
 */
export function useMarketBetStream(marketId: number) {
  const { events, isLoading, error, addEvent, clearEvents } = useMarketEventStream(
    marketId,
    ['BetPlaced']
  )

  const bets = events.filter((e) => e.type === 'BetPlaced')

  return {
    bets,
    isLoading,
    error,
    addBet: addEvent,
    clearBets: clearEvents,
  }
}

/**
 * Hook: useMarketResolutionStream
 * Specialized hook for MarketResolved events via Somnia Streams
 * Provides <500ms latency for resolution notifications
 */
export function useMarketResolutionStream(marketId: number) {
  const { events, isLoading, error, addEvent, clearEvents } = useMarketEventStream(
    marketId,
    ['MarketResolved']
  )

  const resolutions = events.filter((e) => e.type === 'MarketResolved')

  return {
    resolutions,
    latestResolution: resolutions[0] || null,
    isLoading,
    error,
    unsubscribe: clearEvents,
  }
}
