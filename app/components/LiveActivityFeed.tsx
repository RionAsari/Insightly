import React, { useEffect, useState } from 'react'
import { useMarketBetStream } from '@/lib/hooks/useMarketEventStream'
import { Shield, TrendingUp } from 'lucide-react'

interface LiveActivityFeedProps {
  marketId: number
}

const LiveActivityFeed: React.FC<LiveActivityFeedProps> = ({ marketId }) => {
  const { bets } = useMarketBetStream(marketId)
  const [feed, setFeed] = useState<any[]>([])

  useEffect(() => {
    setFeed(bets.slice(-20).reverse()) // Show last 20 bets, newest first
  }, [bets])

  const formatAddress = (addr: string) => `${addr?.slice(0, 6)}...${addr?.slice(-4)}`
  const formatAmount = (amount: string | number) => {
    const num = typeof amount === 'string' ? parseFloat(amount) : amount
    return num.toFixed(3)
  }

  return (
    <div className="space-y-3">
      {feed.length === 0 && (
        <div className="text-center py-8">
          <p className="text-gray-400 text-sm">No bets placed yet</p>
          <p className="text-gray-500 text-xs mt-1">Be the first to predict the outcome!</p>
        </div>
      )}
      {feed.map((bet, i) => {
        const isYield = bet.mode === 1 || bet.mode === 'yield'
        const isModeStandard = !isYield

        return (
          <div key={i} className="p-4 bg-gray-50 rounded-2xl border border-gray-200 hover:border-gray-300 transition-colors">
            <div className="flex items-center justify-between gap-3">
              {/* User Address */}
              <div className="min-w-0">
                <code className="text-xs font-mono text-gray-600">
                  {formatAddress(bet.user)}
                </code>
              </div>

              {/* Bet Details */}
              <div className="flex items-center gap-2 text-sm">
                {/* Side Badge */}
                <span
                  className={`font-bold px-2 py-1 rounded-lg text-xs ${
                    bet.side
                      ? 'bg-green-100 text-green-700'
                      : 'bg-red-100 text-red-700'
                  }`}
                >
                  {bet.side ? 'YES' : 'NO'}
                </span>

                {/* Amount */}
                <span className="font-mono font-bold text-black text-xs">
                  {formatAmount(bet.amount)} ETH
                </span>

                {/* Mode Badge */}
                <div
                  className={`flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-semibold ${
                    isYield
                      ? 'bg-green-50 text-green-700 border border-green-200'
                      : 'bg-orange-50 text-orange-700 border border-orange-200'
                  }`}
                >
                  {isYield ? (
                    <>
                      <Shield size={12} />
                      Protected
                    </>
                  ) : (
                    <>
                      <TrendingUp size={12} />
                      Standard
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}

export default LiveActivityFeed

