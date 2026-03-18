'use client'

import { useEffect, useState, useCallback, useRef } from 'react'
import { usePublicClient, useAccount } from 'wagmi'
import { MARKET_FACTORY_ADDRESS } from '@/lib/contracts'
import MarketABI from '@/app/abi/Market.json'
import MarketFactoryABI from '@/app/abi/MarketFactory.json'
import { useMarketEventStream } from './useMarketEventStream'

export interface UserPosition {
  id: string
  marketId: string
  question: string
  amount: string
  side: 'YES' | 'NO'
  marketAddress: string
  status: 'active' | 'resolved' | 'claimed'
  resolvedOutcome?: 'YES' | 'NO' | null
  timestamp: number
  winnings?: string
  revealed?: boolean
  claimed?: boolean
}

interface UseUserPositionsOptions {
  pollingInterval?: number // milliseconds, default 5000
  enableLocalStorage?: boolean
}

/**
 * Hook: useUserPositions
 * 
 * Fetches real user positions from contract with automatic polling and event-driven updates.
 * No page refresh needed - automatically syncs with contract state and Somnia Streams.
 * 
 * Features:
 * - Auto-polling every N seconds
 * - Real-time event updates via Somnia Streams
 * - localStorage caching per wallet
 * - Manual refetch capability
 * - Automatic cleanup on unmount
 * 
 * @param options - Configuration options
 * @returns { positions, isLoading, error, refetch }
 */
export function useUserPositions(options: UseUserPositionsOptions = {}) {
  const {
    pollingInterval = 5000, // 5 seconds by default
    enableLocalStorage = true,
  } = options

  const { address, isConnected } = useAccount()
  const publicClient = usePublicClient()

  const [positions, setPositions] = useState<UserPosition[]>([])
  const [isInitialLoading, setIsInitialLoading] = useState(true) // Only true on first load
  const [isLoading, setIsLoading] = useState(false) // Current fetch status (not displayed)
  const [error, setError] = useState<Error | null>(null)
  const [hasLoadedOnce, setHasLoadedOnce] = useState(false) // Track if we've ever loaded successfully

  const pollingTimeoutRef = useRef<NodeJS.Timeout | null>(null)
  const isMountedRef = useRef(true)
  const lastFetchTimeRef = useRef<number>(0)

  /**
   * Fetch user positions from contract
   */
  const fetchPositions = useCallback(
    async (skipCache = false) => {
      // Early exit if not connected or missing dependencies
      if (!isConnected || !address || !publicClient) {
        setIsLoading(false)
        return
      }

      // Skip if fetching too frequently (debounce)
      const now = Date.now()
      if (!skipCache && now - lastFetchTimeRef.current < 1000) {
        setIsLoading(false)
        return
      }
      lastFetchTimeRef.current = now

      try {
        setError(null)
        setIsLoading(true)

        console.log('📊 Fetching positions for:', address)

        // Get total market count
        const marketCount = (await publicClient.readContract({
          address: MARKET_FACTORY_ADDRESS as `0x${string}`,
          abi: MarketFactoryABI as any,
          functionName: 'getMarketCount',
        })) as bigint

        console.log('📈 Total markets:', Number(marketCount))

        const userPositions: UserPosition[] = []

        // Query each market for user positions
        for (let i = 0; i < Number(marketCount); i++) {
          try {
            // Get market address from factory
            const marketAddress = (await publicClient.readContract({
              address: MARKET_FACTORY_ADDRESS as `0x${string}`,
              abi: MarketFactoryABI as any,
              functionName: 'getMarketAt',
              args: [BigInt(i)],
            })) as string

            // Get market question
            const question = (await publicClient.readContract({
              address: marketAddress as `0x${string}`,
              abi: MarketABI as any,
              functionName: 'question',
            })) as string

            // Read user's YES and NO bets directly from mappings
            const yesBetAmount = (await publicClient.readContract({
              address: marketAddress as `0x${string}`,
              abi: MarketABI as any,
              functionName: 'yesBets',
              args: [address],
            })) as bigint

            const noBetAmount = (await publicClient.readContract({
              address: marketAddress as `0x${string}`,
              abi: MarketABI as any,
              functionName: 'noBets',
              args: [address],
            })) as bigint

            // Skip if user has no position on this market
            if (yesBetAmount === 0n && noBetAmount === 0n) {
              continue
            }

            console.log(`✓ Market ${i}: YES=${yesBetAmount}, NO=${noBetAmount}`)

            // Determine which side user bet on
            const side: 'YES' | 'NO' = yesBetAmount > 0n ? 'YES' : 'NO'
            const amount = yesBetAmount > 0n ? yesBetAmount : noBetAmount

            // Get market resolved status
            const resolved = (await publicClient.readContract({
              address: marketAddress as `0x${string}`,
              abi: MarketABI as any,
              functionName: 'resolved',
            })) as boolean

            // Get market outcome if resolved
            let resolvedOutcomeStr: 'YES' | 'NO' | null = null
            if (resolved) {
              try {
                const outcome = (await publicClient.readContract({
                  address: marketAddress as `0x${string}`,
                  abi: MarketABI as any,
                  functionName: 'outcome',
                })) as boolean
                resolvedOutcomeStr = outcome ? 'YES' : 'NO'
              } catch (e) {
                console.debug(`Failed to get outcome for market ${i}:`, e)
              }
            }

            // Check if user has claimed
            let hasClaimed = false
            try {
              hasClaimed = (await publicClient.readContract({
                address: marketAddress as `0x${string}`,
                abi: MarketABI as any,
                functionName: 'claimed',
                args: [address],
              })) as boolean
            } catch (e) {
              console.debug(`Failed to check claimed status for market ${i}:`, e)
            }

            // Determine status
            let marketStatus: 'active' | 'resolved' | 'claimed' = 'active'
            if (resolved && hasClaimed) {
              marketStatus = 'claimed'
            } else if (resolved) {
              marketStatus = 'resolved'
            }

            const amountInEth = Number(amount) / 1e18

            userPositions.push({
              id: `${i}-${address}`,
              marketId: i.toString(),
              question,
              amount: amountInEth.toFixed(4),
              side,
              marketAddress,
              status: marketStatus,
              resolvedOutcome: resolvedOutcomeStr,
              timestamp: Date.now(), // Using current time since contract doesn't track it
              winnings: undefined,
              revealed: false,
              claimed: hasClaimed,
            })
          } catch (err) {
            console.warn(`Error processing market ${i}:`, err)
            // Continue to next market on error
          }
        }

        console.log(`✅ Found ${userPositions.length} positions for ${address}`)

        if (!isMountedRef.current) return

        setPositions(userPositions)
        setHasLoadedOnce(true)
        setIsInitialLoading(false) // Stop showing initial loading after first successful fetch

        // Cache to localStorage
        if (enableLocalStorage && address) {
          localStorage.setItem(
            `somnia_positions_${address.toLowerCase()}`,
            JSON.stringify(userPositions)
          )
        }
      } catch (err) {
        const error = err instanceof Error ? err : new Error('Failed to fetch positions')
        console.error('❌ Error fetching user positions:', error)
        if (isMountedRef.current) {
          setError(error)
          setIsInitialLoading(false) // Stop loading even on error
        }
      } finally {
        if (isMountedRef.current) {
          setIsLoading(false)
        }
      }
    },
    [address, isConnected, publicClient, enableLocalStorage]
  )

  /**
   * Load positions from localStorage cache
   */
  const loadFromCache = useCallback(() => {
    if (!address || !enableLocalStorage) return

    try {
      const cached = localStorage.getItem(`somnia_positions_${address.toLowerCase()}`)
      if (cached) {
        const cachedPositions = JSON.parse(cached) as UserPosition[]
        setPositions(cachedPositions)
      }
    } catch (err) {
      console.debug('Failed to load cached positions:', err)
    }
  }, [address, enableLocalStorage])

  /**
   * Setup polling interval for periodic updates
   */
  useEffect(() => {
    if (!isConnected || !address) {
      return // Don't clear positions - let them stay visible
    }

    // Reset loading flags for new wallet
    setIsInitialLoading(true)
    setHasLoadedOnce(false)

    // Load from cache immediately (shows previous data while fetching)
    loadFromCache()

    // Initial fetch
    fetchPositions(true)

    // Setup polling - only depends on pollingInterval (actual value, not function)
    pollingTimeoutRef.current = setInterval(() => {
      if (isMountedRef.current) {
        fetchPositions()
      }
    }, pollingInterval)

    return () => {
      if (pollingTimeoutRef.current) {
        clearInterval(pollingTimeoutRef.current)
        pollingTimeoutRef.current = null
      }
    }
  }, [isConnected, address, pollingInterval])

  /**
   * Listen to storage events (for cross-tab synchronization)
   */
  useEffect(() => {
    if (!address) return

    const handleStorageChange = (e: StorageEvent) => {
      if (e.key?.includes('somnia_positions_')) {
        console.log('Positions updated in another tab, reloading...')
        if (isMountedRef.current) {
          loadFromCache()
        }
      }
    }

    window.addEventListener('storage', handleStorageChange)

    return () => {
      window.removeEventListener('storage', handleStorageChange)
    }
  }, [address])

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      isMountedRef.current = false
      if (pollingTimeoutRef.current) {
        clearInterval(pollingTimeoutRef.current)
      }
    }
  }, [])

  return {
    positions,
    isLoading: isInitialLoading, // Show loading spinner only on initial load, not during polls
    error,
    refetch: (skipCache?: boolean) => fetchPositions(skipCache ?? true),
  }
}
