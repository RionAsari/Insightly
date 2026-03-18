# Market Card Component Guide

## Overview

The `MarketCard` component displays prediction market information with:
- ❓ Market question
- 📊 YES/NO probability bars (with percentages)
- 💧 Liquidity pool information
- 📈 24-hour trading volume
- 🏷️ Status badges and categories

## Components

### 1. MarketCard (Single)

Display a single market card.

```tsx
import { MarketCard, type Market } from '@/app/components/MarketCard'

const market: Market = {
  id: 1,
  question: 'Will BTC hit $100K by end of 2026?',
  yesOdds: 72,
  noOdds: 28,
  liquidity: {
    total: 250000,
    volume24h: 45000,
  },
  status: 'active',
  category: 'Crypto',
  createdAt: '2026-03-01T00:00:00.000Z',
}

export default function Page() {
  return (
    <MarketCard 
      market={market}
      onClick={(id) => console.log(`Clicked market ${id}`)}
      showDetails={true}
    />
  )
}
```

### 2. MarketGrid (Multiple)

Display multiple markets in a responsive grid.

```tsx
import { MarketGrid } from '@/app/components/MarketCard'

const markets = [/* array of Markets */]

export default function Page() {
  return (
    <MarketGrid 
      markets={markets}
      onMarketClick={(id) => navigate(`/market/${id}`)}
      loading={false}
      emptyMessage="No markets found"
    />
  )
}
```

## Market Interface

```typescript
interface Market {
  id: number
  question: string // Market question (e.g., "Will Bitcoin hit $100K?")
  yesOdds: number // 0-100, probability of YES outcome
  noOdds: number // 0-100, probability of NO outcome
  liquidity: {
    total: number // Total liquidity in STT
    volume24h: number // 24-hour trading volume in STT
  }
  resolvedAt?: string // Optional: when market resolved (ISO date)
  status: 'active' | 'resolved' | 'paused' // Market status
  category?: string // Optional: market category (e.g., "Crypto", "Sports")
  createdAt: string // Market creation date (ISO format)
}
```

## Props

### MarketCard Props

| Prop | Type | Required | Description |
|------|------|----------|-------------|
| `market` | `Market` | ✓ | Market data object |
| `onClick` | `(id: number) => void` | | Click handler (makes card clickable) |
| `showDetails` | `boolean` | | Show "Place Bet" button (default: false) |

### MarketGrid Props

| Prop | Type | Required | Description |
|------|------|----------|-------------|
| `markets` | `Market[]` | ✓ | Array of market objects |
| `onMarketClick` | `(id: number) => void` | | Click handler for cards |
| `loading` | `boolean` | | Show skeleton loader (default: false) |
| `emptyMessage` | `string` | | Message when no markets (default: "No markets available") |

## Features

### Probability Bars

- Visual YES/NO bars with gradient colors
- Green for YES, Red for NO
- Responsive width based on probability percentage
- Smooth animations on interaction

### Liquidity Display

Shows:
- 💧 Total liquidity in the pool
- 📊 24-hour trading volume
- Auto-formatted numbers (e.g., 250K, 1.5M)

### Status Badges

- 🟢 **Active** - Market is open for trading
- 🔵 **Resolved** - Market has resolved
- 🟡 **Paused** - Market is temporarily paused

### Responsive Design

- ✓ Mobile-first layout
- ✓ Dark mode support
- ✓ Tablet and desktop optimized
- ✓ Grid layout: 1 col on mobile, 2 on tablet, 3 on desktop

## Usage Examples

### Example 1: Simple Market List

```tsx
'use client'

import { useState, useEffect } from 'react'
import { MarketGrid, type Market } from '@/app/components/MarketCard'

export default function MarketsPage() {
  const [markets, setMarkets] = useState<Market[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Fetch markets from your API
    fetch('/api/markets')
      .then(res => res.json())
      .then(data => {
        setMarkets(data)
        setLoading(false)
      })
  }, [])

  return (
    <div className="p-8">
      <h1 className="text-4xl font-bold mb-8">Markets</h1>
      <MarketGrid 
        markets={markets}
        loading={loading}
        onMarketClick={(id) => {
          // Navigate to market detail page
          window.location.href = `/market/${id}`
        }}
      />
    </div>
  )
}
```

### Example 2: Featured Markets

```tsx
'use client'

import { MarketCard, type Market } from '@/app/components/MarketCard'

const FEATURED_MARKETS: Market[] = [
  // Your featured markets...
]

export default function FeaturedSection() {
  return (
    <div className="space-y-4">
      {FEATURED_MARKETS.map(market => (
        <MarketCard 
          key={market.id} 
          market={market}
          onClick={(id) => console.log(`Viewing market ${id}`)}
          showDetails
        />
      ))}
    </div>
  )
}
```

### Example 3: Market Detail Page

```tsx
'use client'

import { MarketCard, type Market } from '@/app/components/MarketCard'
import { useWalletStatus } from '@/lib/hooks/useWallet'

interface PageProps {
  params: { id: string }
}

export default function MarketPage({ params }: PageProps) {
  const { isConnected, isSomniaChain } = useWalletStatus()
  
  const market: Market = {
    // Fetch based on params.id
    id: parseInt(params.id),
    question: 'Will Ethereum hit $10K by 2026?',
    yesOdds: 82,
    noOdds: 18,
    liquidity: { total: 380000, volume24h: 95000 },
    status: 'active',
    category: 'Crypto',
    createdAt: '2026-02-25T00:00:00.000Z',
  }

  return (
    <div className="max-w-2xl mx-auto p-8">
      <MarketCard market={market} showDetails />
      
      {!isConnected ? (
        <p className="mt-6 text-center">Connect wallet to place bets</p>
      ) : !isSomniaChain ? (
        <p className="mt-6 text-center">Switch to Somnia network</p>
      ) : (
        <div className="mt-6 grid grid-cols-2 gap-4">
          <button className="px-6 py-3 bg-green-500 text-white rounded-lg font-bold">
            Place YES Bet
          </button>
          <button className="px-6 py-3 bg-red-500 text-white rounded-lg font-bold">
            Place NO Bet
          </button>
        </div>
      )}
    </div>
  )
}
```

## Styling

The component uses Tailwind CSS with:
- Dark mode support (dark:)
- Gradient backgrounds for bars
- Smooth transitions and hover effects
- Responsive padding and spacing

To customize colors, edit the className values in the component:
- YES bar: `from-green-400 to-green-600`
- NO bar: `from-red-400 to-red-600`
- Active badge: `bg-green-100 text-green-800`

## Integration with Wallets

Combine with wallet hooks for full functionality:

```tsx
'use client'

import { MarketCard } from '@/app/components/MarketCard'
import { useWalletStatus, useWalletBalance } from '@/lib/hooks/useWallet'

export function MarketWithWallet({ market }) {
  const { isConnected, address } = useWalletStatus()
  const { formatted: balance } = useWalletBalance()

  const handlePlaceBet = async (outcome: 'yes' | 'no', amount: number) => {
    if (!isConnected) {
      alert('Please connect wallet first')
      return
    }
    
    if (parseFloat(balance || '0') < amount) {
      alert('Insufficient balance')
      return
    }

    // Execute bet transaction
    console.log(`Betting ${amount} STT on ${outcome}`)
  }

  return (
    <MarketCard 
      market={market}
      showDetails={isConnected}
      onClick={() => {
        // Handle bet placement
      }}
    />
  )
}
```

## Common Use Cases

### 1. Homepage Featured Markets
- Show top 3 markets by liquidity
- No click handlers
- Minimal layout

### 2. Markets Landing Page
- Full grid of all markets
- Sort by liquidity, volume, newest
- Click navigates to detail page

### 3. Category Page (e.g., /crypto)
- Filter markets by category
- Show relevant markets
- Link to detail pages

### 4. Portfolio Page
- Show user's active bets
- Highlight market changes
- P&L tracking

### 5. Market Detail Page
- Single large market card
- Full bet placement UI below
- Related markets in sidebar

## Performance Notes

- ✓ Component is lightweight (~4KB minified)
- ✓ Supports rendering 100+ cards without lag
- ✓ Uses native CSS for animations (no JS overhead)
- ✓ Lazy loading compatible for images/data

## Troubleshooting

**Q: Bars don't show correct width**
- A: Ensure `yesOdds + noOdds = 100` or adjust individually

**Q: Dark mode not working**
- A: Add `dark:` to parent element or ensure Tailwind dark mode is enabled

**Q: Click handler not firing**
- A: Ensure `onClick` prop is passed and component is not wrapped in disabled element

**Q: Liquidity not formatted correctly**
- A: Check that `liquidity.total` and `liquidity.volume24h` are numbers in STT

## Next Steps

1. **API Integration**: Connect to real market data API
2. **Real-time Updates**: Use WebSocket for live probability/volume updates
3. **User Bets**: Show user's active positions on markets
4. **Market Creation**: Add form to create new markets
5. **Settlement**: Display resolved market outcomes
