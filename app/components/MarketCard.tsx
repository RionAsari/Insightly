'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'

export interface Market {
  id: number
  question: string
  yesOdds: number // 0-100 probability
  noOdds: number // 0-100 probability
  liquidity: {
    total: number // STT
    volume24h: number // STT
  }
  resolvedAt?: string
  status: 'active' | 'resolved' | 'paused'
  category?: string
  createdAt: string
  marketOpenTime?: number    // Unix timestamp
  marketCloseTime?: number   // Unix timestamp
}

interface MarketCardProps {
  market: Market
  onClick?: (marketId: number) => void
  showDetails?: boolean
}

export function MarketCard({ market, onClick, showDetails = false }: MarketCardProps) {
  const [isHovered, setIsHovered] = useState(false)
  const [timeLeft, setTimeLeft] = useState<string>('')
  const [isMarketOpen, setIsMarketOpen] = useState(true)
  
  // Calculate bar widths
  const yesWidth = market.yesOdds
  const noWidth = market.noOdds

  // Format liquidity amounts
  const formatLiquidity = (amount: number) => {
    if (amount >= 1000000) return `${(amount / 1000000).toFixed(1)}M`
    if (amount >= 1000) return `${(amount / 1000).toFixed(1)}K`
    return amount.toFixed(0)
  }

  // Format date
  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
  }

  // Format timestamp to readable time
  const formatTime = (timestamp: number) => {
    const date = new Date(timestamp * 1000)
    return date.toLocaleString('en-US', { 
      month: 'short', 
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    })
  }

  // Calculate countdown
  useEffect(() => {
    const calculateTimeLeft = () => {
      const now = Math.floor(Date.now() / 1000)
      
      if (!market.marketOpenTime || !market.marketCloseTime) {
        setTimeLeft('')
        setIsMarketOpen(true)
        return
      }

      // Check if market is currently open
      const open = now >= market.marketOpenTime && now < market.marketCloseTime
      setIsMarketOpen(open)

      let target = market.marketCloseTime
      if (now < market.marketOpenTime) {
        target = market.marketOpenTime
      }

      const diff = target - now
      
      if (diff <= 0) {
        setTimeLeft('Closed')
        return
      }

      const days = Math.floor(diff / 86400)
      const hours = Math.floor((diff % 86400) / 3600)
      const minutes = Math.floor((diff % 3600) / 60)

      if (days > 0) {
        setTimeLeft(`${days}d ${hours}h`)
      } else if (hours > 0) {
        setTimeLeft(`${hours}h ${minutes}m`)
      } else {
        setTimeLeft(`${minutes}m`)
      }
    }

    calculateTimeLeft()
    const interval = setInterval(calculateTimeLeft, 30000) // Update every 30 seconds

    return () => clearInterval(interval)
  }, [market.marketOpenTime, market.marketCloseTime])

  // Get status badge color
  const getStatusColor = () => {
    switch (market.status) {
      case 'active':
        return isMarketOpen 
          ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
          : 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200'
      case 'resolved':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200'
      case 'paused':
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200'
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200'
    }
  }

  const getStatusText = () => {
    if (market.status === 'resolved') return 'Resolved'
    if (!isMarketOpen && market.marketOpenTime && market.marketCloseTime) {
      const now = Math.floor(Date.now() / 1000)
      return now < market.marketOpenTime ? 'Coming Soon' : 'Closed'
    }
    return market.status === 'active' ? 'Open' : market.status
  }

  return (
    <div
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onClick={() => onClick?.(market.id)}
      className={`bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg p-5 transition-all duration-200 ${
        onClick ? 'cursor-pointer hover:shadow-lg hover:border-blue-300 dark:hover:border-blue-700' : ''
      } ${isHovered ? 'shadow-lg' : 'shadow'}`}
    >
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1">
          <h3 className="text-base font-semibold text-gray-900 dark:text-white line-clamp-2 mb-2">
            {market.question}
          </h3>
          <div className="flex items-center gap-2 flex-wrap">
            <span className={`inline-block px-2.5 py-1 rounded-full text-xs font-medium ${getStatusColor()}`}>
              {getStatusText()}
            </span>
            {market.category && (
              <span className="text-xs text-gray-500 dark:text-gray-400 bg-gray-100 dark:bg-gray-800 px-2.5 py-1 rounded">
                {market.category}
              </span>
            )}
            {timeLeft && (
              <span className="text-xs text-gray-600 dark:text-gray-300 bg-gray-50 dark:bg-gray-800 px-2.5 py-1 rounded font-medium">
                ⏱️ {timeLeft}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Probability Bars */}
      <div className="mb-5">
        <div className="mb-3 space-y-3">
          {/* YES Bar */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                YES
              </span>
              <span className="text-sm font-bold text-green-600 dark:text-green-400">
                {market.yesOdds}%
              </span>
            </div>
            <div className="w-full h-2.5 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-green-400 to-green-600 rounded-full transition-all duration-300"
                style={{ width: `${yesWidth}%` }}
              />
            </div>
          </div>

          {/* NO Bar */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                NO
              </span>
              <span className="text-sm font-bold text-red-600 dark:text-red-400">
                {market.noOdds}%
              </span>
            </div>
            <div className="w-full h-2.5 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-red-400 to-red-600 rounded-full transition-all duration-300"
                style={{ width: `${noWidth}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Market Times */}
      {market.marketOpenTime && market.marketCloseTime && (
        <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-100 dark:border-blue-800 rounded-lg p-3 mb-5">
          <div className="text-xs space-y-1">
            <div className="flex justify-between">
              <span className="text-gray-600 dark:text-gray-300">Opens:</span>
              <span className="text-gray-900 dark:text-white font-medium">{formatTime(market.marketOpenTime)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600 dark:text-gray-300">Closes:</span>
              <span className="text-gray-900 dark:text-white font-medium">{formatTime(market.marketCloseTime)}</span>
            </div>
          </div>
        </div>
      )}

      {/* Liquidity & Stats */}
      <div className="border-t border-gray-200 dark:border-gray-700 pt-3">
        <div className="grid grid-cols-2 gap-3 text-sm">
          {/* Total Liquidity */}
          <div>
            <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">
              💧 Liquidity
            </p>
            <p className="font-semibold text-gray-900 dark:text-white">
              {formatLiquidity(market.liquidity.total)} STT
            </p>
          </div>

          {/* 24h Volume */}
          <div>
            <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">
              📊 24h Volume
            </p>
            <p className="font-semibold text-gray-900 dark:text-white">
              {formatLiquidity(market.liquidity.volume24h)} STT
            </p>
          </div>
        </div>
      </div>

      {/* Created Date */}
      <div className="mt-3 pt-3 border-t border-gray-200 dark:border-gray-700">
        <p className="text-xs text-gray-500 dark:text-gray-400">
          Created {formatDate(market.createdAt)}
          {market.status === 'resolved' && market.resolvedAt && (
            <> • Resolved {formatDate(market.resolvedAt)}</>
          )}
        </p>
      </div>

      {/* Action Button */}
      {showDetails && market.status === 'active' && (
        <button className="w-full mt-4 px-4 py-2 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-lg font-medium hover:from-blue-600 hover:to-blue-700 transition-all duration-200 hover:shadow-md">
          Place Bet →
        </button>
      )}
    </div>
  )
}

/**
 * Grid component for displaying multiple market cards
 */
interface MarketGridProps {
  markets: Market[]
  onMarketClick?: (marketId: number) => void
  loading?: boolean
  emptyMessage?: string
}

export function MarketGrid({
  markets,
  onMarketClick,
  loading = false,
  emptyMessage = 'No markets available',
}: MarketGridProps) {
  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {[...Array(6)].map((_, i) => (
          <div
            key={i}
            className="bg-gray-200 dark:bg-gray-800 animate-pulse rounded-lg h-64"
          />
        ))}
      </div>
    )
  }

  if (!markets || markets.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500 dark:text-gray-400 text-lg">{emptyMessage}</p>
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {markets.map((market) => (
        <MarketCard
          key={market.id}
          market={market}
          onClick={onMarketClick}
          showDetails
        />
      ))}
    </div>
  )
}
