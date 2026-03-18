import { useMarketEventStream } from '@/lib/hooks/useMarketEventStream'
import { useEffect, useMemo, useState } from 'react'
import { MarketCard, Market } from '../components/MarketCard'

// Example: Replace with actual contract address for a real market
const MARKET_CONTRACT_ADDRESS = process.env.NEXT_PUBLIC_MARKET_CONTRACT || '0x0000000000000000000000000000000000000000'

export default function LiveMarketCard({ market }: { market: Market }) {
  // Use the event stream hook for this market
  const { events, isLoading, error } = useMarketEventStream(
    market.id, // You may want to use contract address instead
    ['BetPlaced', 'MarketResolved']
  )

  // Compute live odds from events
  const [yesPool, setYesPool] = useState(market.yesOdds)
  const [noPool, setNoPool] = useState(market.noOdds)

  useEffect(() => {
    let yes = 0
    let no = 0
    events.forEach((e) => {
      if (e.type === 'BetPlaced') {
        if (e.data.side) yes += Number(e.data.amount)
        else no += Number(e.data.amount)
      }
    })
    if (yes + no > 0) {
      setYesPool(Math.round((yes / (yes + no)) * 100))
      setNoPool(Math.round((no / (yes + no)) * 100))
    }
  }, [events])

  // Show loading or error
  if (isLoading) return <div>Loading market data...</div>
  if (error) return <div className="text-red-500">Error: {error.message}</div>

  // Render MarketCard with live odds
  return <MarketCard market={{ ...market, yesOdds: yesPool, noOdds: noPool }} />
}
