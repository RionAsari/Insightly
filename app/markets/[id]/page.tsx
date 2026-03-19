'use client'

import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import { usePublicClient, useAccount } from 'wagmi'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { ArrowLeft, Info, TrendingUp, Users, Clock, Shield } from 'lucide-react'
import BetPanel from '@/app/components/BetPanel'
import LiveActivityFeed from '@/app/components/LiveActivityFeed'
import { OddsBar } from '@/app/components/OddsBar'
import { useMarketBetStream, useMarketResolutionStream } from '@/lib/hooks/useMarketEventStream'
import MarketABI from '@/app/abi/Market.json'
import { MARKET_FACTORY_ADDRESS } from '@/lib/contracts'

const fadeInUp = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.8, ease: [0.16, 1, 0.3, 1] as const } }
}

const staggerContainer = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.1
    }
  }
}

const staggerContainerInit = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.4
    }
  }
}

interface MarketData {
  question: string
  totalPool: bigint
  yesPool: bigint
  noPool: bigint
  isResolved: boolean
  outcome: boolean
  address: `0x${string}`
  marketId: number
}

export default function MarketDetailPage() {
  const params = useParams()
  const marketId = Number(params?.id)
  const publicClient = usePublicClient()

  const [market, setMarket] = useState<MarketData | null>(null)
  const [stakeType, setStakeType] = useState<'principal-protected' | 'full-risk'>('full-risk')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<Error | null>(null)
  const [isUpdatingOdds, setIsUpdatingOdds] = useState(false)
  const { address } = useAccount()
  const [userBetSide, setUserBetSide] = useState<'YES' | 'NO' | null>(null)
  const [userBetAmount, setUserBetAmount] = useState<string>('')

  // Subscribe to real-time bets and resolutions
  const { bets } = useMarketBetStream(marketId)
  const { latestResolution } = useMarketResolutionStream(marketId)

  useEffect(() => {
    if (!publicClient || marketId === undefined || marketId < 0) {
      setError(new Error('Invalid market ID'));
      setLoading(false)
      return
    }

    let isMounted = true;

    async function fetchMarketData() {
      try {
        setLoading(true)
        setError(null)

        // Get stake type from localStorage
        const marketStakes = JSON.parse(localStorage.getItem('marketStakes') || '{}');
        const savedStakeType = marketStakes[marketId.toString()] as 'principal-protected' | 'full-risk' || 'full-risk';
        setStakeType(savedStakeType);

        // Get market address from factory
        const marketAddress: `0x${string}` = (await publicClient.readContract({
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
        })) as `0x${string}`;

        if (!marketAddress || marketAddress === '0x0000000000000000000000000000000000000000') {
          throw new Error(`Market #${marketId} not found`);
        }

        // Read market data
        const [question, totalPool, yesPool, noPool, isResolved, outcome] = await Promise.all([
          publicClient.readContract({
            address: marketAddress,
            abi: MarketABI,
            functionName: 'question',
          }),
          publicClient.readContract({
            address: marketAddress,
            abi: MarketABI,
            functionName: 'totalPool',
          }),
          publicClient.readContract({
            address: marketAddress,
            abi: MarketABI,
            functionName: 'yesPool',
          }),
          publicClient.readContract({
            address: marketAddress,
            abi: MarketABI,
            functionName: 'noPool',
          }),
          publicClient.readContract({
            address: marketAddress,
            abi: MarketABI,
            functionName: 'resolved',
          }),
          publicClient.readContract({
            address: marketAddress,
            abi: MarketABI,
            functionName: 'outcome',
          }),
        ])

        if (!isMounted) return;

        setMarket({
          question: question as string,
          totalPool: totalPool as bigint,
          yesPool: yesPool as bigint,
          noPool: noPool as bigint,
          isResolved: isResolved as boolean,
          outcome: outcome as boolean,
          address: marketAddress,
          marketId,
        })
        setLoading(false);
      } catch (err) {
        if (!isMounted) return;
        console.error('Error fetching market:', err);
        setError(err instanceof Error ? err : new Error(String(err)))
        setLoading(false);
      }
    }

    fetchMarketData()
    
    return () => {
      isMounted = false;
    }
  }, [publicClient, marketId])

  // Fetch user's existing bet for this market
  useEffect(() => {
    if (!address || !market || !publicClient) {
      setUserBetSide(null)
      setUserBetAmount('')
      return
    }

    let isMounted = true

    async function checkUserBet() {
      if (!market) return // Additional null check
      
      try {
        const marketData = market as MarketData // Type assertion to ensure market is not null
        console.log('🔍 Checking user bet for market:', marketData.marketId, 'address:', address)
        
        // Try to get user position
        let userPos: any = null
        try {
          userPos = (await publicClient.readContract({
            address: marketData.address,
            abi: MarketABI as any,
            functionName: 'getUserPosition',
            args: [address],
          })) as any
        } catch (e) {
          console.debug('getUserPosition not available, trying alternative method...')
          // If getUserPosition doesn't exist, try the bet mappings directly
          try {
            const yesBet = (await publicClient.readContract({
              address: marketData.address,
              abi: MarketABI as any,
              functionName: 'yesBets',
              args: [address],
            })) as bigint
            
            const noBet = (await publicClient.readContract({
              address: marketData.address,
              abi: MarketABI as any,
              functionName: 'noBets',
              args: [address],
            })) as bigint

            console.log('Found bets:', { yesBet: Number(yesBet) / 1e18, noBet: Number(noBet) / 1e18 })

            if (yesBet > 0n) {
              if (isMounted) {
                setUserBetSide('YES')
                setUserBetAmount((Number(yesBet) / 1e18).toFixed(4))
              }
              return
            } else if (noBet > 0n) {
              if (isMounted) {
                setUserBetSide('NO')
                setUserBetAmount((Number(noBet) / 1e18).toFixed(4))
              }
              return
            }
          } catch (betError) {
            console.debug('Could not read bet mappings:', betError)
          }
        }

        // If getUserPosition succeeded
        if (userPos && userPos.amount > 0n) {
          const side = userPos.side === 1n || userPos.side === true ? 'YES' : 'NO'
          const amount = (Number(userPos.amount) / 1e18).toFixed(4)
          
          console.log('✅ User has existing bet:', { side, amount })
          
          if (isMounted) {
            setUserBetSide(side)
            setUserBetAmount(amount)
          }
        } else {
          console.log('✓ No existing bet found')
          if (isMounted) {
            setUserBetSide(null)
            setUserBetAmount('')
          }
        }
      } catch (err) {
        console.error('❌ Error checking user bet:', err)
        if (isMounted) {
          setUserBetSide(null)
          setUserBetAmount('')
        }
      }
    }

    checkUserBet()
    
    return () => {
      isMounted = false
    }
  }, [address, market, publicClient])

  // Handler when user places a bet
  const handleBetPlaced = () => {
    console.log('🎲 Bet placed! Refreshing market state...')

    // Refresh market data to show updated pools
    if (market && publicClient) {
      const marketData = market as MarketData // Type assertion to ensure market is not null
      (async () => {
        try {
          console.log('📊 Fetching updated pool data...')
          
          const [totalPool, yesPool, noPool, isResolved, outcome] = await Promise.all([
            publicClient.readContract({
              address: marketData.address,
              abi: MarketABI as any,
              functionName: 'totalPool',
            }),
            publicClient.readContract({
              address: marketData.address,
              abi: MarketABI as any,
              functionName: 'yesPool',
            }),
            publicClient.readContract({
              address: marketData.address,
              abi: MarketABI as any,
              functionName: 'noPool',
            }),
            publicClient.readContract({
              address: marketData.address,
              abi: MarketABI as any,
              functionName: 'resolved',
            }),
            publicClient.readContract({
              address: marketData.address,
              abi: MarketABI as any,
              functionName: 'outcome',
            }),
          ])

          console.log('✅ Pool data updated:', {
            totalPool: Number(totalPool as bigint) / 1e18,
            yesPool: Number(yesPool as bigint) / 1e18,
            noPool: Number(noPool as bigint) / 1e18,
          })

          setMarket((prev) =>
            prev
              ? {
                  ...prev,
                  totalPool: totalPool as bigint,
                  yesPool: yesPool as bigint,
                  noPool: noPool as bigint,
                  isResolved: isResolved as boolean,
                  outcome: outcome as boolean,
                }
              : null
          )
        } catch (err) {
          console.error('❌ Failed to refresh pools:', err)
        }
      })()
    }

    // Re-check user's betting status and lock the panel
    if (address && market && publicClient) {
      (async () => {
        try {
          console.log('🔒 Re-checking user position to lock betting...')
          
          // Try getUserPosition first
          let found = false
          try {
            const userPos = (await publicClient.readContract({
              address: market.address,
              abi: MarketABI as any,
              functionName: 'getUserPosition',
              args: [address],
            })) as any

            if (userPos && userPos.amount > 0n) {
              const side = userPos.side === 1n || userPos.side === true ? 'YES' : 'NO'
              const amount = (Number(userPos.amount) / 1e18).toFixed(4)
              
              console.log('🔐 Bet found! Locking panel:', { side, amount })
              
              setUserBetSide(side)
              setUserBetAmount(amount)
              found = true
            }
          } catch (e) {
            console.debug('getUserPosition failed, trying direct mappings...')
          }

          // If getUserPosition didn't work, try direct mappings
          if (!found) {
            try {
              const yesBet = (await publicClient.readContract({
                address: market.address,
                abi: MarketABI as any,
                functionName: 'yesBets',
                args: [address],
              })) as bigint

              const noBet = (await publicClient.readContract({
                address: market.address,
                abi: MarketABI as any,
                functionName: 'noBets',
                args: [address],
              })) as bigint

              if (yesBet > 0n) {
                const amount = (Number(yesBet) / 1e18).toFixed(4)
                console.log('🔐 YES bet found! Locking panel with amount:', amount)
                setUserBetSide('YES')
                setUserBetAmount(amount)
              } else if (noBet > 0n) {
                const amount = (Number(noBet) / 1e18).toFixed(4)
                console.log('🔐 NO bet found! Locking panel with amount:', amount)
                setUserBetSide('NO')
                setUserBetAmount(amount)
              }
            } catch (betErr) {
              console.error('❌ Failed to check direct bets:', betErr)
            }
          }
        } catch (err) {
          console.error('❌ Failed to check user position:', err)
        }
      })()
    }
  }
  useEffect(() => {
    if (!market || !publicClient || bets.length === 0) return

    // Show updating indicator
    setIsUpdatingOdds(true)

    async function refreshPools() {
      try {
        // Fetch updated pool data
        const [totalPool, yesPool, noPool, isResolved, outcome] = await Promise.all([
          publicClient.readContract({
            address: market!.address,
            abi: MarketABI,
            functionName: 'totalPool',
          }),
          publicClient.readContract({
            address: market!.address,
            abi: MarketABI,
            functionName: 'yesPool',
          }),
          publicClient.readContract({
            address: market!.address,
            abi: MarketABI,
            functionName: 'noPool',
          }),
          publicClient.readContract({
            address: market!.address,
            abi: MarketABI,
            functionName: 'resolved',
          }),
          publicClient.readContract({
            address: market!.address,
            abi: MarketABI,
            functionName: 'outcome',
          }),
        ])

        // Update market with new data
        setMarket((prev) =>
          prev
            ? {
                ...prev,
                totalPool: totalPool as bigint,
                yesPool: yesPool as bigint,
                noPool: noPool as bigint,
                isResolved: isResolved as boolean,
                outcome: outcome as boolean,
              }
            : null
        )
      } catch (err) {
        console.error('Failed to refresh pools:', err)
      } finally {
        setIsUpdatingOdds(false)
      }
    }

    refreshPools()
  }, [bets, market, publicClient])

  // Update when market is resolved via streams
  useEffect(() => {
    if (!market || !publicClient || !latestResolution) return

    setIsUpdatingOdds(true)

    async function handleResolution() {
      try {
        const [isResolved, outcome] = await Promise.all([
          publicClient.readContract({
            address: market!.address,
            abi: MarketABI,
            functionName: 'resolved',
          }),
          publicClient.readContract({
            address: market!.address,
            abi: MarketABI,
            functionName: 'outcome',
          }),
        ])

        setMarket((prev) =>
          prev
            ? {
                ...prev,
                isResolved: isResolved as boolean,
                outcome: outcome as boolean,
              }
            : null
        )
      } catch (err) {
        console.error('Failed to handle resolution:', err)
      } finally {
        setIsUpdatingOdds(false)
      }
    }

    handleResolution()
  }, [latestResolution, market, publicClient])

  if (loading) {
    return (
      <div className="min-h-screen bg-[#f3f4f6] flex items-center justify-center p-6">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-black mx-auto mb-4" />
          <p className="text-black font-medium">Loading market...</p>
        </div>
      </div>
    )
  }

  if (error || !market) {
    return (
      <div className="min-h-screen bg-[#f3f4f6] flex items-center justify-center p-6">
        <div className="text-center bg-white p-8 rounded-[32px] border border-gray-200">
          <p className="text-red-500 font-bold mb-2">Error loading market</p>
          <p className="text-gray-500 text-sm mb-6">{error?.message}</p>
          <Link href="/markets" className="inline-block px-6 py-2 bg-black text-[#CFFF04] rounded-xl font-bold">
            Back to Markets
          </Link>
        </div>
      </div>
    )
  }

  // Calculate odds
  const yesOdds = market.totalPool > 0n ? Number((market.yesPool * 100n) / market.totalPool) : 50
  const noOdds = 100 - yesOdds

  // Format pool amounts
  const formatAmount = (amount: bigint) => {
    const num = Number(amount) / 1e18
    return num.toFixed(2)
  }

  return (
    <div className="min-h-screen bg-[#f3f4f6] pb-24">
      {/* Header Section */}
      <div className="bg-white border-b border-gray-200 pt-24 pb-12">
        <motion.div
          className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8"
          variants={staggerContainerInit}
          initial="hidden"
          animate="visible"
        >
          <motion.div variants={fadeInUp}>
            <Link href="/markets" className="inline-flex items-center text-sm font-bold uppercase tracking-wider text-gray-400 hover:text-black transition-colors mb-8">
              <ArrowLeft size={16} className="mr-2" />
              Back to Markets
            </Link>
          </motion.div>

          <motion.div variants={fadeInUp} className="flex flex-wrap gap-3 mb-6">
            <span className={`text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-md border ${market.isResolved
              ? market.outcome === true
                ? 'bg-green-50 text-green-600 border-green-200'
                : 'bg-red-50 text-red-600 border-red-200'
              : 'bg-[#CFFF04] text-black border-[#CFFF04]'
              }`}>
              {market.isResolved ? `Resolved: ${market.outcome === true ? 'YES' : 'NO'}` : 'Active'}
            </span>
            <span className="text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-md border bg-gray-100 text-black border-gray-200 font-mono">
              Market #{market.marketId}
            </span>
          </motion.div>

          <motion.h1 variants={fadeInUp} className="text-4xl md:text-6xl font-bold text-black leading-tight mb-8">
            {market.question}
          </motion.h1>

          <motion.div variants={fadeInUp} className="border-t border-gray-100 pt-8 space-y-6">
            {/* Stats Grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              <div>
                <div className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1 flex items-center gap-1">
                  <TrendingUp size={14} /> Total Volume
                </div>
                <div className="text-2xl font-mono font-bold text-black">
                  {formatAmount(market.totalPool)} ETH
                </div>
              </div>
              <div>
                <div className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1 flex items-center gap-1">
                  <Users size={14} /> Participants
                </div>
                <div className="text-2xl font-bold text-black">
                  —
                </div>
              </div>
              <div>
                <div className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">YES Odds</div>
                <div className="text-2xl font-mono font-bold text-green-600">
                  {yesOdds.toFixed(1)}%
                </div>
              </div>
              <div>
                <div className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">NO Odds</div>
                <div className="text-2xl font-mono font-bold text-red-600">
                  {noOdds.toFixed(1)}%
                </div>
              </div>
            </div>

            {/* Odds Bar */}
            <div className="max-w-sm">
              <OddsBar yesPercent={yesOdds} noPercent={noOdds} />
            </div>
          </motion.div>
        </motion.div>
      </div>

      {/* Main Content */}
      <motion.div
        className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 mt-12 grid grid-cols-1 lg:grid-cols-12 gap-10"
        variants={staggerContainer}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: "-50px" }}
      >
        {/* Left Column: Details */}
        <motion.div variants={fadeInUp} className="lg:col-span-7 space-y-8">
          {/* Pool Information */}
          <section className="bg-white rounded-[32px] p-8 border border-gray-200 shadow-sm">
            <h3 className="text-lg font-bold text-black mb-6 flex items-center gap-2">
              <TrendingUp size={20} className="text-gray-400" />
              Pool Breakdown
            </h3>
            <div className="space-y-4">
              <div className="flex justify-between items-center py-3 border-b border-gray-100">
                <span className="text-gray-500 font-medium">Total Pool</span>
                <span className="font-mono font-bold text-black text-lg">{formatAmount(market.totalPool)} ETH</span>
              </div>
              <div className="flex justify-between items-center py-3 border-b border-gray-100">
                <span className="text-gray-500 font-medium flex items-center gap-2">
                  <span className="w-2 h-2 bg-green-500 rounded-full" /> YES Pool
                </span>
                <span className="font-mono font-bold text-green-600 text-lg">{formatAmount(market.yesPool)} ETH</span>
              </div>
              <div className="flex justify-between items-center py-3">
                <span className="text-gray-500 font-medium flex items-center gap-2">
                  <span className="w-2 h-2 bg-red-500 rounded-full" /> NO Pool
                </span>
                <span className="font-mono font-bold text-red-600 text-lg">{formatAmount(market.noPool)} ETH</span>
              </div>
            </div>
          </section>

          {/* Market Info */}
          <section className="bg-white rounded-[32px] p-8 border border-gray-200 shadow-sm">
            <h3 className="text-lg font-bold text-black mb-6 flex items-center gap-2">
              <Info size={20} className="text-gray-400" />
              Market Information
            </h3>
            <div className="space-y-4 text-sm">
              <div className="flex justify-between items-start py-3 border-b border-gray-100">
                <span className="text-gray-500 font-medium">Contract Address</span>
                <span className="font-mono text-xs bg-gray-100 text-black px-3 py-1 rounded-lg break-all text-right">
                  {market.address.slice(0, 10)}…{market.address.slice(-8)}
                </span>
              </div>
              <div className="flex justify-between items-center py-3">
                <span className="text-gray-500 font-medium">Status</span>
                <span className={`font-bold px-3 py-1 rounded-lg text-xs uppercase tracking-wider ${market.isResolved
                  ? market.outcome === true
                    ? 'bg-green-50 text-green-600'
                    : 'bg-red-50 text-red-600'
                  : 'bg-[#CFFF04]/20 text-black'
                  }`}>
                  {market.isResolved ? `Resolved: ${market.outcome === true ? 'YES' : 'NO'}` : 'Active'}
                </span>
              </div>
            </div>
          </section>

          {/* Betting Mode for This Market */}
          <section className="bg-white rounded-[32px] p-8 border border-gray-200 shadow-sm">
            <h3 className="text-lg font-bold text-black mb-6 flex items-center gap-2">
              <Shield size={20} className="text-gray-400" />
              Market Stake Type
            </h3>
            <div className={`p-6 rounded-2xl border-2 ${
              stakeType === 'principal-protected'
                ? 'bg-blue-50 border-blue-200'
                : 'bg-orange-50 border-orange-200'
            }`}>
              <div className="flex items-start gap-3">
                <div className="text-3xl">
                  {stakeType === 'principal-protected' ? '🛡️' : '⚡'}
                </div>
                <div className="flex-1">
                  <h4 className="font-bold text-black mb-2">
                    {stakeType === 'principal-protected' ? 'Principal Protected' : 'Full Capital at Risk'}
                  </h4>
                  <p className={`text-sm leading-relaxed ${
                    stakeType === 'principal-protected'
                      ? 'text-blue-800'
                      : 'text-orange-800'
                  }`}>
                    {stakeType === 'principal-protected'
                      ? 'Your principal is always returned. Only the yield is at risk. Win or lose, you get back your original stake plus/minus profits. Perfect for capital preservation.'
                      : 'Your entire stake is at risk. Lose your stake if wrong, win from the losing pool if right. Maximum potential returns.'}
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* Live Activity */}
          <section className="bg-white rounded-[32px] p-8 border border-gray-200 shadow-sm">
            <h3 className="text-lg font-bold text-black mb-6">Live Activity</h3>
            <div className="bg-gray-50 rounded-2xl p-6">
              <LiveActivityFeed marketId={market.marketId} />
            </div>
          </section>
        </motion.div>

        {/* Right Column: Betting Panel */}
        <motion.div variants={fadeInUp} className="lg:col-span-5 relative">
          <div className="sticky top-8 pb-32">
            <div className="bg-white rounded-[32px] border border-gray-200 shadow-lg overflow-hidden">
              <div className="bg-black text-white p-6 text-center">
                <div className="text-xs font-bold uppercase tracking-widest text-gray-400 mb-2 flex items-center justify-center gap-2">
                  <Clock size={14} /> Market Status
                </div>
                <div className="text-xl font-bold">
                  {market.isResolved ? (
                    <span className={market.outcome === true ? 'text-green-400' : 'text-red-400'}>
                      {market.outcome === true ? '✓ YES Won' : '✓ NO Won'}
                    </span>
                  ) : (
                    <span className="text-[#CFFF04]">Active</span>
                  )}
                </div>
              </div>

              <div className="p-8">
                {market.isResolved ? (
                  <div className="text-center py-12">
                    <div className="w-16 h-16 mx-auto mb-4 bg-gray-100 rounded-full flex items-center justify-center">
                      <span className="text-2xl">
                        {market.outcome === true ? '✓' : '✗'}
                      </span>
                    </div>
                    <p className="font-bold text-black text-lg mb-2">Market Resolved</p>
                    <p className="text-gray-500 text-sm">
                      {market.outcome === true ? 'YES' : 'NO'} was the correct outcome
                    </p>
                  </div>
                ) : userBetSide ? (
                  <div className="space-y-4 py-6">
                    <div className={`rounded-2xl p-4 border-2 ${
                      userBetSide === 'YES'
                        ? 'bg-green-50 border-green-200'
                        : 'bg-red-50 border-red-200'
                    }`}>
                      <p className={`text-xs font-semibold mb-2 ${
                        userBetSide === 'YES' ? 'text-green-600' : 'text-red-600'
                      }`}>
                        🔒 YOUR ACTIVE POSITION
                      </p>
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm font-bold text-black">{userBetAmount} STT</p>
                          <p className={`text-3xl font-bold mt-2 ${
                            userBetSide === 'YES' ? 'text-green-600' : 'text-red-600'
                          }`}>
                            {userBetSide}
                          </p>
                        </div>
                        <span className="text-4xl">
                          {userBetSide === 'YES' ? '✓' : '✗'}
                        </span>
                      </div>
                    </div>
                    <div className="bg-gray-50 rounded-2xl p-4 border border-gray-200">
                      <p className="text-xs text-gray-600 text-center leading-relaxed">
                        <strong>Betting is locked</strong> - You already have an active position on this market. 
                        You can only have one position per market. Check your dashboard to manage your positions.
                      </p>
                    </div>
                  </div>
                ) : (
                  <div>
                    <h3 className="text-lg font-bold text-black mb-6">Place Your Bet</h3>
                    <BetPanel 
                      marketId={market.marketId} 
                      marketAddress={market.address} 
                      stakeType={stakeType}
                      onBetPlaced={handleBetPlaced}
                    />
                  </div>
                )}
              </div>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </div>
  )
}
