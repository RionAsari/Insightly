'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Search, TrendingUp, Shield, Calendar, CreditCard, HelpCircle, Plus, Zap } from 'lucide-react'
import { motion } from 'framer-motion'
import { OddsBar } from '../components/OddsBar'
import { ButtonSecondary } from '../components/Button'
import { useMarketsFetcher, type Market } from '@/lib/hooks/useMarketsFetcher'
import { useRealtimeMarketVolume } from '@/lib/hooks/useRealtimeMarketVolume'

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
      staggerChildren: 0.15,
      delayChildren: 0.4
    }
  }
}

export default function MarketsPage() {
  const { markets, loading, error } = useMarketsFetcher()
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('All Markets')
  const { volumeUpdates, getMarketWithRealtimeVolume } = useRealtimeMarketVolume(markets)
  
  // Sort and filter markets by liquidity/activity
  const sortedMarkets = [...markets].sort((a, b) => {
    // Active markets first, then by liquidity
    const statusA = a.status === 'active' ? 0 : 1
    const statusB = b.status === 'active' ? 0 : 1
    if (statusA !== statusB) return statusA - statusB
    return b.liquidity.total - a.liquidity.total
  })

  const formatNumber = (num: number): string => {
    if (num >= 1e9) return (num / 1e9).toFixed(2) + 'B'
    if (num >= 1e6) return (num / 1e6).toFixed(2) + 'M'
    if (num >= 1e3) return (num / 1e3).toFixed(2) + 'K'
    return num.toFixed(0)
  }

  const getMarketStatusLabel = (market: Market): string => {
    return market.status === 'active' ? 'Active' : 'Resolved'
  }

  const filteredMarkets = sortedMarkets.filter(m => {
    const categoryMatch = selectedCategory === 'All Markets' || m.category === selectedCategory
    if (!categoryMatch) return false
    
    if (!searchQuery) return true
    const query = searchQuery.toLowerCase()
    return (m.question || '').toLowerCase().includes(query)
  })

  return (
    <div style={{ backgroundColor: 'var(--color-background-light)' }}>
      {/* Hero Section with Beige Background */}
      <div style={{ backgroundColor: '#EBE8D8', paddingBottom: '60px', paddingTop: '120px' }}>
        <motion.div
          className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 md:pt-20"
          variants={staggerContainerInit}
          initial="hidden"
          animate="visible"
        >
          <motion.h1 
            variants={fadeInUp} 
            className="display-font text-6xl md:text-8xl lg:text-[120px] leading-none text-black mb-6 tracking-tight uppercase" 
            style={{ transform: 'scaleY(1.1)', transformOrigin: 'left' }}
          >
            Prediction Markets
          </motion.h1>
          <motion.div variants={fadeInUp} className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
            <p className="text-black text-lg max-w-xl font-medium">
              Trade on real-world events with confidence. Fast, secure, and transparent prediction markets on Somnia.
            </p>
            <div className="flex gap-3 items-center w-full md:w-auto">
              <Link
                href="/markets/create"
                className="relative overflow-hidden group flex items-center justify-center gap-2 bg-black text-[#CFFF04] font-bold px-8 py-4 text-sm tracking-widest uppercase transition-colors duration-500 hover:text-black rounded-none whitespace-nowrap shadow-lg w-full md:w-auto"
              >
                <span className="absolute top-full left-0 w-[250%] aspect-square -translate-x-1/2 -translate-y-1/2 bg-[#CFFF04] rounded-full scale-0 transition-transform duration-500 ease-out group-hover:scale-100"></span>
                <span className="relative z-10 flex items-center gap-2"><Plus size={16} /> Create Market</span>
              </Link>
            </div>
          </motion.div>
        </motion.div>
      </div>

      {/* Featured & Popular Section */}
      <div className="bg-white py-16">
        <motion.div
          className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"
          variants={staggerContainer}
          initial="hidden"
          animate="visible"
        >
          {(() => {
            // Get first 3 markets (any status) for sidebar, but ensure featured has data
            const allMarkets = sortedMarkets.slice(0, 3)
            const activeMarkets = sortedMarkets.filter(m => m.status === 'active').slice(0, 3)
            // Use active markets if available, otherwise use all markets
            const displayMarkets = activeMarkets.length > 0 ? activeMarkets : allMarkets
            const featuredMarket = displayMarkets[0]
            
            return (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
                {/* Featured Market */}
                <div className="lg:col-span-8">
                  {featuredMarket?.question && featuredMarket ? (() => {
                    const market = featuredMarket
                    const yesPct = Math.round(market.yesOdds)
                    const noPct = Math.round(market.noOdds)
                    const volumeStr = formatNumber(market.liquidity.total)

                    return (
                      <motion.div variants={fadeInUp} className="h-full">
                        <Link href={`/markets/${market.id}`} className="block group h-full">
                          <div className="p-8 rounded-[32px] bg-white border border-gray-200 hover:border-black transition-all duration-300 shadow-sm hover:shadow-2xl hover:-translate-y-1 relative h-full flex flex-col justify-between min-h-[400px]">

                            {/* Top Meta Area */}
                            <div className="flex justify-between items-start mb-8">
                              <div className="flex flex-col gap-2">
                                {/* Status Badge */}
                                <span className={`text-[12px] w-fit font-bold uppercase tracking-wider px-3 py-1 rounded-md shadow-sm border ${
                                  market.status === 'active' 
                                    ? 'bg-[#CFFF04] text-black border-[#CFFF04]'
                                    : 'bg-gray-100 text-gray-500 border-gray-200'
                                }`}>
                                  {getMarketStatusLabel(market)}
                                </span>
                              </div>
                            </div>

                            {/* Question Area */}
                            <div className="flex-1 flex flex-col justify-center mb-8">
                              <h3 className="text-4xl md:text-5xl font-bold text-black leading-tight group-hover:text-gray-600 transition-colors">
                                {market.question}
                              </h3>
                            </div>

                            {/* Bottom Data Area */}
                            <div className="mt-auto space-y-6 pt-6 border-t border-gray-100">

                              {/* Pool Volume */}
                              <div className="flex justify-between items-center">
                                <span className="text-xs font-bold text-gray-400 uppercase tracking-widest">Total Volume</span>
                                <span className="text-black font-mono font-bold text-lg bg-gray-50 px-4 py-2 rounded-xl border border-gray-100">{volumeStr}</span>
                              </div>

                              {/* Odds Bar */}
                              <OddsBar yesPercent={yesPct} noPercent={noPct} />

                              <div className="pt-2">
                                <ButtonSecondary className="w-full text-sm font-bold uppercase tracking-wider !py-3">
                                  Enter Market
                                </ButtonSecondary>
                              </div>

                            </div>
                          </div>
                        </Link>
                      </motion.div>
                    )
                  })() : loading ? (
                    <div className="p-8 rounded-[32px] bg-gray-50 border border-gray-200 flex items-center justify-center h-full min-h-[400px]">
                      <div className="w-8 h-8 border-4 border-black border-t-transparent rounded-full animate-spin" />
                    </div>
                  ) : (
                    <Link href="/markets/create" className="block h-full">
                      <div className="p-8 rounded-[32px] bg-black border-2 border-dashed border-gray-700 flex flex-col items-center justify-center h-full min-h-[400px] hover:border-[#CFFF04] transition-all group cursor-pointer">
                        <div className="w-16 h-16 bg-[#CFFF04]/10 rounded-full flex items-center justify-center mb-6 group-hover:bg-[#CFFF04]/20 transition-all">
                          <Plus size={28} className="text-[#CFFF04]" />
                        </div>
                        <h3 className="text-2xl font-bold text-white mb-2">Create the First Market</h3>
                        <p className="text-gray-400 font-medium text-center">No markets deployed yet. Be the first to launch a market.</p>
                      </div>
                    </Link>
                  )}
                </div>

                {/* Popular Markets List */}
                <div className="lg:col-span-4 flex flex-col">
                  <div className="flex items-center gap-3 mb-8">
                    <motion.h2 variants={fadeInUp} className="display-font text-5xl text-black uppercase tracking-tight">Most Popular</motion.h2>
                    <motion.div variants={fadeInUp} className="text-[12px] font-bold text-gray-400 uppercase tracking-widest bg-gray-100 px-3 py-1 rounded-md border border-gray-200">By Volume</motion.div>
                  </div>
                  <motion.div variants={staggerContainer} initial="hidden" animate="visible" className="space-y-4 flex-1 flex flex-col justify-start">
                    {displayMarkets.length === 0 && (
                      <motion.div variants={fadeInUp} className="p-4 rounded-[16px] bg-gray-50 border border-gray-100 h-24 flex items-center justify-center text-gray-400 text-sm">
                        {loading ? 'Loading...' : 'No markets available'}
                      </motion.div>
                    )}
                    {displayMarkets.slice(1).map((market, rankIndex) => {
                      const marketWithRealtimeVolume = getMarketWithRealtimeVolume(market)
                      const yesPct = Math.round(marketWithRealtimeVolume.yesOdds)
                      const noPct = Math.round(marketWithRealtimeVolume.noOdds)
                      const volumeStr = formatNumber(marketWithRealtimeVolume.liquidity.total)
                      const rank = rankIndex + 2
                      const isUpdating = volumeUpdates.has(market.id)

                      return (
                        <motion.div variants={fadeInUp} key={market.id}>
                          <Link href={`/markets/${market.id}`} className="block group">
                            <div className="p-4 rounded-[16px] bg-white border border-gray-200 hover:border-black transition-all duration-300 shadow-sm hover:shadow-md flex flex-col gap-3 relative overflow-hidden">
                              {/* Ranking Badge */}
                              <div className="absolute top-2 right-2 w-7 h-7 bg-gradient-to-br from-[#CFFF04] to-yellow-300 rounded-full flex items-center justify-center text-[11px] font-black text-black shadow-lg z-10">
                                #{rank}
                              </div>

                              <div className="flex justify-between items-start gap-4 pr-8">
                                <h4 className="font-bold text-black text-[14px] leading-snug group-hover:text-gray-600 transition-colors flex-1 line-clamp-2">
                                  {market.question}
                                </h4>
                                <div className="text-right shrink-0">
                                  <span className={`text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md border ${
                                    market.status === 'active'
                                      ? 'bg-[#CFFF04] text-black border-[#CFFF04]'
                                      : 'bg-gray-100 text-gray-500 border-gray-200'
                                  }`}>
                                    {getMarketStatusLabel(market)}
                                  </span>
                                </div>
                              </div>

                              <div className="flex justify-between items-end border-t border-gray-100 pt-3">
                                <div className="w-1/2">
                                  <OddsBar yesPercent={yesPct} noPercent={noPct} className="space-y-1.5 [&_div:first-child]:text-[10px] [&_div:first-child]:!font-bold [&_div:first-child]:!uppercase [&_div:first-child]:!tracking-wider [&_div:last-child]:h-2 [&_span]:!text-[10px] [&_span]:!leading-none" />
                                </div>

                                <div className="text-right">
                                  <div className="text-[9px] font-bold text-gray-400 uppercase tracking-widest mb-0.5 flex items-center justify-end gap-1">
                                    📊 Volume
                                    {isUpdating && (
                                      <motion.div
                                        animate={{ scale: [1, 1.2, 1], opacity: [0.5, 1, 0.5] }}
                                        transition={{ duration: 0.6, repeat: Infinity }}
                                        className="text-yellow-500"
                                      >
                                        <Zap size={12} />
                                      </motion.div>
                                    )}
                                  </div>
                                  <motion.div 
                                    className="text-black font-mono font-bold text-[12px] bg-gradient-to-r from-[#CFFF04]/10 to-transparent px-2 py-1 rounded"
                                    key={volumeStr}
                                    animate={isUpdating ? { scale: [1, 1.05, 1] } : {}}
                                    transition={{ duration: 0.3 }}
                                  >
                                    {volumeStr}
                                  </motion.div>
                                </div>
                              </div>

                              <div className="pt-1">
                                <ButtonSecondary className="w-full text-[10px] font-bold uppercase tracking-wider !px-2 !py-2">
                                  Enter Market
                                </ButtonSecondary>
                              </div>

                            </div>
                          </Link>
                        </motion.div>
                      )
                    })}
                  </motion.div>
                </div>
              </div>
            )
          })()}
        </motion.div>
      </div>

      {/* Categories Section */}
      <div className="bg-[#f3f4f6] py-20 text-center">
        <motion.div
          className="max-w-4xl mx-auto px-4"
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-50px" }}
        >
          <motion.h2 variants={fadeInUp} className="display-font text-[40px] text-black mb-12 uppercase tracking-tight">Explore by Category</motion.h2>
          <div className="flex flex-wrap justify-center gap-8 md:gap-16">
            {[
              { icon: TrendingUp, label: 'Crypto' },
              { icon: Shield, label: 'Politics' },
              { icon: Calendar, label: 'Events' },
              { icon: CreditCard, label: 'Economics' },
              { icon: HelpCircle, label: 'Sports' }
            ].map((cat, i) => (
              <div key={i} className="flex flex-col items-center gap-3 cursor-pointer group">
                <div className="w-[52px] h-[52px] rounded-full border border-gray-300 flex items-center justify-center group-hover:border-black transition-colors text-black bg-white">
                  <cat.icon size={20} strokeWidth={1.5} />
                </div>
                <span className="text-[11px] font-semibold tracking-wide text-black uppercase">{cat.label}</span>
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Explore Markets Grid */}
      <div className="bg-white py-20">
        <motion.div
          className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-50px" }}
        >
          <div className="flex flex-col lg:flex-row justify-between items-start lg:items-end gap-4 mb-10 border-b border-gray-200 pb-4">
            <motion.h2 variants={fadeInUp} className="display-font text-[40px] text-black uppercase tracking-tight m-0">Explore Markets</motion.h2>
            <motion.div variants={fadeInUp} className="flex flex-col sm:flex-row items-center gap-3 w-full lg:w-auto mb-2">
              <div className="relative flex items-center w-full sm:w-[280px]">
                <Search className="absolute left-3 text-gray-500" size={16} />
                <input
                  type="text"
                  placeholder="Search markets..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full py-2 pl-10 pr-4 bg-white border border-gray-300 text-black text-sm focus:outline-none focus:border-black placeholder-gray-500 font-medium rounded-sm shadow-sm"
                />
              </div>
              <div className="relative w-full sm:w-auto mt-2 sm:mt-0 shadow-sm">
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="appearance-none w-full bg-white border border-gray-300 text-black py-2 pl-4 pr-10 text-sm focus:outline-none focus:border-black min-w-[140px] font-medium rounded-sm cursor-pointer"
                >
                  <option>All Markets</option>
                  <option>Crypto</option>
                  <option>Politics</option>
                  <option>Events</option>
                  <option>Economics</option>
                  <option>Sports</option>
                </select>
                <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-500">
                  <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z" /></svg>
                </div>
              </div>
            </motion.div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-12 mt-8">
            {loading && markets.length === 0 && (
              <motion.div variants={fadeInUp} className="col-span-1 md:col-span-2 lg:col-span-3 py-12 text-center text-gray-500">
                <div className="w-8 h-8 border-4 border-black border-t-transparent rounded-full animate-spin mx-auto mb-4" />
                Loading markets...
              </motion.div>
            )}
            {filteredMarkets.length === 0 && !loading && (
              <motion.div variants={fadeInUp} className="col-span-1 md:col-span-2 lg:col-span-3 block">
                <Link href="/markets/create">
                  <div className="py-16 px-8 rounded-[24px] bg-black border-2 border-dashed border-gray-700 flex flex-col items-center justify-center hover:border-[#CFFF04] transition-all cursor-pointer group">
                    <div className="w-14 h-14 bg-[#CFFF04]/10 rounded-full flex items-center justify-center mb-5 group-hover:bg-[#CFFF04]/20 transition-all">
                      <Plus size={24} className="text-[#CFFF04]" />
                    </div>
                    <h3 className="text-xl font-bold text-white mb-2">No Markets Found</h3>
                    <p className="text-gray-400 text-sm font-medium">Click here to create the first market.</p>
                  </div>
                </Link>
              </motion.div>
            )}
            {filteredMarkets.map((market) => {
              const marketWithRealtimeVolume = getMarketWithRealtimeVolume(market)
              const yesPct = Math.round(marketWithRealtimeVolume.yesOdds)
              const noPct = Math.round(marketWithRealtimeVolume.noOdds)
              const volumeStr = formatNumber(marketWithRealtimeVolume.liquidity.total)
              const isUpdating = volumeUpdates.has(market.id)

              return (
                <motion.div variants={fadeInUp} key={market.id}>
                  <Link href={`/markets/${market.id}`} className="block group">
                    <div className="p-5 rounded-[24px] bg-white border border-gray-200 hover:border-black transition-all duration-300 shadow-sm hover:shadow-xl hover:-translate-y-1 relative h-full flex flex-col justify-between">

                      {/* Top Meta Area */}
                      <div className="flex justify-between items-start mb-6">
                        <div className="flex flex-col gap-1">
                          {/* Status Badge */}
                          <span className={`text-[10px] w-fit font-bold uppercase tracking-wider px-2 py-0.5 rounded-md shadow-sm border ${
                            market.status === 'active'
                              ? 'bg-[#CFFF04] text-black border-[#CFFF04]'
                              : 'bg-gray-100 text-gray-500 border-gray-200'
                          }`}>
                            {getMarketStatusLabel(market)}
                          </span>
                        </div>
                      </div>

                      {/* Question Area */}
                      <div className="flex-1 mb-6">
                        <h3 className="text-xl font-bold text-black leading-snug group-hover:text-gray-600 transition-colors line-clamp-3 min-h-[60px] flex items-center">
                          {market.question || (<span className="text-gray-400">Market Question</span>)}
                        </h3>
                      </div>

                      {/* Bottom Data Area */}
                      <div className="mt-auto space-y-4 pt-4 border-t border-gray-100">

                        {/* Pool Volume */}
                        <div className="flex justify-between items-center">
                          <span className="text-[11px] font-bold text-gray-400 uppercase tracking-widest flex items-center gap-1">
                            Total Volume
                            {isUpdating && (
                              <motion.div
                                animate={{ scale: [1, 1.2, 1], opacity: [0.5, 1, 0.5] }}
                                transition={{ duration: 0.6, repeat: Infinity }}
                                className="text-yellow-500"
                              >
                                <Zap size={10} />
                              </motion.div>
                            )}
                          </span>
                          <motion.span 
                            className="text-black font-mono font-bold text-sm bg-gray-50 px-2 py-1 rounded-md border border-gray-100"
                            key={volumeStr}
                            animate={isUpdating ? { scale: [1, 1.05, 1] } : {}}
                            transition={{ duration: 0.3 }}
                          >
                            {volumeStr}
                          </motion.span>
                        </div>

                        {/* Odds Bar */}
                        <OddsBar yesPercent={yesPct} noPercent={noPct} className="space-y-2 [&_div:first-child]:text-[11px] [&_div:last-child]:h-3" />

                        <div className="pt-2">
                          <ButtonSecondary className="w-full text-[11px] font-bold uppercase tracking-wider !py-2.5">
                            Enter Market
                          </ButtonSecondary>
                        </div>

                      </div>
                    </div>
                  </Link>
                </motion.div>
              )
            })}
          </div>
        </motion.div>
      </div>

    </div>
  )
}
