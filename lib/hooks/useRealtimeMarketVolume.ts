'use client'

import { useEffect, useState, useCallback } from 'react'
import { usePublicClient } from 'wagmi'
import MarketABI from '@/app/abi/Market.json'
import { type Market } from './useMarketsFetcher'

interface VolumeUpdate {
  marketId: number
  newVolume: number
  timestamp: Date
}

/**
 * Hook: useRealtimeMarketVolume
 * Tracks real-time volume updates for markets via polling
 * Updates volume periodically as bets are placed
 */
export function useRealtimeMarketVolume(markets: Market[]) {
  const [volumeUpdates, setVolumeUpdates] = useState<Map<number, VolumeUpdate>>(new Map())
  const publicClient = usePublicClient()

  // Poll for volume updates every 2 seconds
  useEffect(() => {
    if (!publicClient || markets.length === 0) return

    let isMounted = true

    const updateVolumes = async () => {
      try {
        const updates = new Map<number, VolumeUpdate>()

        for (const market of markets) {
          try {
            // Get latest pool data
            const totalPoolBig = await publicClient.readContract({
              address: market.address as `0x${string}`,
              abi: MarketABI,
              functionName: 'totalPool',
            })

            const totalPool = Number(totalPoolBig as bigint) / 1e18 || 0
            
            updates.set(market.id, {
              marketId: market.id,
              newVolume: Math.round(totalPool),
              timestamp: new Date(),
            })
          } catch (err) {
            console.error(`Error fetching volume for market ${market.id}:`, err)
          }
        }

        if (isMounted) {
          setVolumeUpdates(updates)
        }
      } catch (err) {
        console.error('Error updating volumes:', err)
      }
    }

    // Initial update
    updateVolumes()

    // Poll every 2 seconds for volume updates
    const interval = setInterval(updateVolumes, 2000)

    return () => {
      isMounted = false
      clearInterval(interval)
    }
  }, [markets, publicClient])

  // Get updated market with real-time volume
  const getMarketWithRealtimeVolume = useCallback((market: Market): Market => {
    const update = volumeUpdates.get(market.id)
    if (update) {
      return {
        ...market,
        liquidity: {
          total: update.newVolume,
          volume24h: Math.round(update.newVolume * 0.3),
        },
      }
    }
    return market
  }, [volumeUpdates])

  return {
    volumeUpdates,
    getMarketWithRealtimeVolume,
  }
}
