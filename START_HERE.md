# 🚀 Quick Start - Market Creation

## Current Status: ✅ DEPLOYMENT COMPLETE

### Factory Address
```
0x8D9f76Efe03909B7E1cBA34B528D48c2505fF028
```

### What You Can Do Now

1. **Create Markets** - Ask a question, set odds
2. **Place Bets** - YES or NO predictions  
3. **Resolve Markets** - Determine outcome
4. **Claim Winnings** - Distribute payouts

---

## Start Development Server

```bash
cd somnia-app
npm run dev
```

Server runs on: **http://localhost:3001**

---

## Create a Market (Step by Step)

### CLI Method (Fastest for Testing)

```bash
node scripts/deploy-v2.mjs
```

This will:
- Deploy SimpleMarketFactoryV2 (picks new address each time)
- Create one test market 
- Output: new factory address

### Web UI Method (Production)

1. Open http://localhost:3001
2. Connect wallet (top right)
3. Click "Markets" → "✨ Create Market"
4. Enter question: "Will Bitcoin reach $100k?"
5. Click "Create Market"
6. Confirm transaction in wallet
7. Market appears on markets page

---

## Verify It Works

### Check Markets Page
```
http://localhost:3001/markets
```

You should see:
- List of markets
- Real-time odds (via Somnia Streams)
- "✨ Create Market" button

### Check Market Details
```
http://localhost:3001/markets/[market-address]
```

You should see:
- Market question
- YES/NO odds bars
- "Place Bet" buttons
- Real-time updates (<500ms)

---

## Place a Bet

1. Navigate to a market detail page
2. Click "Bet YES" or "Bet NO"
3. Enter amount (in SOL)
4. Confirm in wallet
5. Odds update in real-time

---

## Resolve a Market

```bash
# As market creator, call:
market.resolveMarket(true)  // true = YES won, false = NO won
```

---

## Claim Winnings

```bash
# For winners, call:
market.claimWinnings()
```

---

## Troubleshooting

### "invalid transaction" error
✅ FIXED - Use factory address: `0x8D9f76Efe03909B7E1cBA34B528D48c2505fF028`

### Wallet not connected
- Refresh page
- Check browser console (F12)
- Try reconnecting wallet

### Markets not showing
- Check you're on correct network (Somnia testnet)
- Check RPC: https://dream-rpc.somnia.network

### Slow updates
- Real-time updates use Somnia Streams WebSocket
- Should be <500ms
- Check network tab in DevTools

---

## Key Files

| File | Purpose |
|------|---------|
| `somnia-app/app/markets/page.tsx` | Markets list page |
| `somnia-app/app/markets/create/page.tsx` | Market creation form |
| `somnia-app/app/markets/[id]/page.tsx` | Market details page |
| `somnia-app/lib/contracts.ts` | Factory address |
| `somnia-app/contracts/SimpleMarketV2.sol` | Smart contracts |

---

## Wallet Info

- **Address**: 0x0B69aB6Fa953Df68E3D1B91Cc4Bd812cf8c914D9
- **Balance**: Check current: ~0.66 SOL
- **Network**: Somnia (ChainID: 50312)

---

## Support

For issues, check:
1. Browser console (F12)
2. Terminal output
3. [Somnia Docs](https://somnia.network)
4. Deployment logs in `scripts/`

---

**Last Updated**: Deployment V2 Complete ✅
**Factory Status**: Active & Tested ✅
