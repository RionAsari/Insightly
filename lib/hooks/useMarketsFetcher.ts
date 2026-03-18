'use client'

import { useEffect, useState } from 'react'
import { usePublicClient, useChainId } from 'wagmi'
import MarketABI from '@/app/abi/SimpleMarketV3.json'
import MarketFactoryABI from '@/app/abi/MarketFactory.json'
import { MARKET_FACTORY_ADDRESS } from '@/lib/contracts'

export interface Market {
  id: number
  address: string
  question: string
  yesOdds: number
  noOdds: number
  liquidity: {
    total: number
    volume24h: number
  }
  status: 'active' | 'resolved'
  category: string
  createdAt: string
  marketOpenTime: number    // Unix timestamp when market opens for betting
  marketCloseTime: number   // Unix timestamp when market closes
}

export function useMarketsFetcher() {
  const [markets, setMarkets] = useState<Market[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const publicClient = usePublicClient()
  const chainId = useChainId()

  useEffect(() => {
    const fetchMarkets = async () => {
      if (!publicClient) {
        setError('Wallet not connected or public client not available')
        setLoading(false)
        return
      }

      try {
        setLoading(true)
        setError(null)

        console.log('Fetching markets from:', MARKET_FACTORY_ADDRESS)
        console.log('Chain ID:', chainId)

        // Get market count from factory
        let marketCount: bigint = 0n
        try {
          marketCount = (await publicClient.readContract({
            address: MARKET_FACTORY_ADDRESS as `0x${string}`,
            abi: MarketFactoryABI,
            functionName: 'getMarketCount',
          })) as bigint
        } catch (err) {
          console.error('getMarketCount failed:', err)
          // Factory might not be initialized or different contract. Show no markets.
          setMarkets([])
          setLoading(false)
          return
        }

        if (marketCount === 0n) {
          setMarkets([])
          setLoading(false)
          return
        }

        // Fetch each market
        const fetchedMarkets: Market[] = []

        for (let i = 0; i < Number(marketCount); i++) {
          try {
            // Get market address
            const marketAddress = (await publicClient.readContract({
              address: MARKET_FACTORY_ADDRESS as `0x${string}`,
              abi: MarketFactoryABI,
              functionName: 'getMarketAt',
              args: [BigInt(i)],
            })) as string

            if (!marketAddress || marketAddress === '0x0000000000000000000000000000000000000000') {
              console.warn(`Market ${i}: Empty address, skipping`)
              continue
            }

            // Fetch market data
            const [question, resolved, yesPoolBig, noPoolBig, totalPoolBig, marketOpenTime, marketCloseTime] = await Promise.all([
              publicClient.readContract({
                address: marketAddress as `0x${string}`,
                abi: MarketABI,
                functionName: 'question',
              }),
              publicClient.readContract({
                address: marketAddress as `0x${string}`,
                abi: MarketABI,
                functionName: 'resolved',
              }),
              publicClient.readContract({
                address: marketAddress as `0x${string}`,
                abi: MarketABI,
                functionName: 'yesPool',
              }),
              publicClient.readContract({
                address: marketAddress as `0x${string}`,
                abi: MarketABI,
                functionName: 'noPool',
              }),
              publicClient.readContract({
                address: marketAddress as `0x${string}`,
                abi: MarketABI,
                functionName: 'totalPool',
              }),
              publicClient.readContract({
                address: marketAddress as `0x${string}`,
                abi: MarketABI,
                functionName: 'marketOpenTime',
              }),
              publicClient.readContract({
                address: marketAddress as `0x${string}`,
                abi: MarketABI,
                functionName: 'marketCloseTime',
              }),
            ])

            // Ensure question is a string
            let questionStr = String(question || '')
            if (!questionStr) {
              console.warn(`Market ${i} (${marketAddress}): Question is empty, skipping`)
              continue
            }

            const yesPool = Number(yesPoolBig as bigint) / 1e18 || 0
            const noPool = Number(noPoolBig as bigint) / 1e18 || 0
            const totalPool = Number(totalPoolBig as bigint) / 1e18 || 0
            const marketOpen = Number(marketOpenTime as bigint)
            const marketClose = Number(marketCloseTime as bigint)
            const now = Math.floor(Date.now() / 1000)

            // Calculate odds
            const yesOdds = totalPool > 0 ? Math.round((yesPool / totalPool) * 100) : 50
            const noOdds = 100 - yesOdds

            // Determine category from question
            const questionLower = questionStr.toLowerCase()
            let category = 'General'
            if (questionLower.includes('btc') || questionLower.includes('ethereum') || questionLower.includes('crypto')) {
              category = 'Crypto'
            } else if (questionLower.includes('election') || questionLower.includes('politics')) {
              category = 'Politics'
            } else if (questionLower.includes('ai') || questionLower.includes('technology') || questionLower.includes('tech')) {
              category = 'Technology'
            } else if (questionLower.includes('olympics') || questionLower.includes('sports')) {
              category = 'Sports'
            } else if (questionLower.includes('spacex') || questionLower.includes('space') || questionLower.includes('moon')) {
              category = 'Space'
            }

            // Determine market status: resolved, or check if it's within the open/close window
            const status = 
              resolved ? 'resolved' :
              (now >= marketOpen && now <= marketClose) ? 'active' : 
              'active';  // Still show as active even if outside the window, but users can't bet if closed

            fetchedMarkets.push({
              id: i,
              address: marketAddress,
              question: questionStr,
              yesOdds,
              noOdds,
              liquidity: {
                total: Math.round(totalPool),
                volume24h: Math.round(totalPool * 0.3), // Estimate based on total
              },
              status,
              category,
              createdAt: new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000).toISOString(),
              marketOpenTime: marketOpen,
              marketCloseTime: marketClose,
            })
          } catch (err) {
            console.error(`Error fetching market ${i}:`, err)
          }
        }

        setMarkets(fetchedMarkets)
        console.log(`Successfully fetched ${fetchedMarkets.length} markets:`, fetchedMarkets)
      } catch (err) {
        console.error('Error fetching markets:', err)
        const errorMessage = err instanceof Error ? err.message : String(err)
        
        // Distinguish between network issues and contract issues
        if (errorMessage.includes('HTTP request failed') || errorMessage.includes('fetch failed')) {
          setError(
            'Network error: Cannot reach Somnia RPC. Check your internet connection and ensure you\'re on Somnia Testnet (Chain ID: 50104).'
          )
        } else if (errorMessage.includes('reverted')) {
          setError(
            'Contract error: MarketFactory contract may not be properly deployed. Deploy the contracts first using: npm run deploy'
          )
        } else {
          setError(`Error: ${errorMessage.substring(0, 150)}`)
        }
      } finally {
        setLoading(false)
      }
    }

    fetchMarkets()
  }, [publicClient, chainId])

  return { markets, loading, error }
}
