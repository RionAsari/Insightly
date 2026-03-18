import { Market } from './MarketCard'
import LiveMarketCard from './LiveMarketCard'

// Export Market type
export type { Market }

interface MarketGridProps {
  markets: Market[]
  onMarketClick?: (marketId: number) => void
  loading?: boolean
}

export function MarketGrid({ markets, onMarketClick, loading }: MarketGridProps) {
  if (loading) return <div>Loading markets...</div>
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
      {markets.map((market) => (
        <div key={market.id} onClick={() => onMarketClick?.(market.id)}>
          <LiveMarketCard market={market} />
        </div>
      ))}
    </div>
  )
}
