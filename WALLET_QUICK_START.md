# Wagmi + MetaMask + WalletConnect - Quick Setup Guide

## ⚡ 5-Minute Setup

### Step 1: Get WalletConnect Project ID (2 min)
```
1. Go to https://cloud.walletconnect.com
2. Sign up/login
3. Create new project
4. Copy Project ID
```

### Step 2: Create `.env.local` (1 min)
```bash
# In project root, create .env.local
NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID=paste_your_id_here
```

### Step 3: Restart Dev Server (1 min)
```bash
npm run dev
```

### Step 4: Test Connection (1 min)
```
1. Open http://localhost:3000
2. Click "Connect Wallet"
3. Choose MetaMask or WalletConnect
4. Approve connection
5. ✓ Done!
```

---

## 📁 New Files Created

| File | Purpose | Size |
|------|---------|------|
| `config/wagmi.ts` | ✅ Updated | Explicit MetaMask + WalletConnect config |
| `lib/hooks/useWallet.ts` | ✅ Created | 7 custom hooks for wallet operations |
| `app/components/ConnectWalletButton.tsx` | ✅ Updated | Beautiful connect button with wallet selection |
| `app/components/WalletInfo.tsx` | ✅ Updated | Display address, balance, network status |
| `app/components/WalletDashboard.tsx` | ✅ Created | Complete example dashboard |
| `WALLET_INTEGRATION.md` | ✅ Created | Comprehensive integration guide (2500+ words) |
| `ENV_SETUP.md` | ✅ Created | Environment variable setup guide |

---

## 🎯 What's Working

✅ **MetaMask Integration**
- Direct connection to MetaMask
- Wallet detection (checks if installed)
- Auto-switch to Somnia
- Balance display
- Address copying

✅ **WalletConnect Integration**
- 400+ wallet support
- QR code connection
- Mobile wallet support
- Same features as MetaMask

✅ **Somnia Testnet**
- Auto-configured in wagmi
- RPC: https://dream-rpc.somnia.network
- Chain ID: 50104
- Explorer: https://explorer.somnia.network

✅ **Custom Hooks**
- `useWalletStatus()` - Connection & network info
- `useWalletBalance()` - Real-time balance
- `useSwitchToSomnia()` - Network switching
- `useWalletConnect()` - Connect/disconnect
- `useWalletDetection()` - Wallet availability
- `useFormatAddress()` - Address formatting
- `useAutoSwitchToSomnia()` - Auto-switching

✅ **UI Components**
- ConnectWalletButton - Dropdown wallet selector
- WalletInfo - Display all connected wallet data
- WalletDashboard - Complete example page

---

## 🚀 Usage Examples

### Connect Button
```tsx
import { ConnectWalletButton } from '@/app/components/ConnectWalletButton'

export default function Page() {
  return <ConnectWalletButton />
}
```

### Get Address
```tsx
import { useWalletStatus } from '@/lib/hooks/useWallet'

export function MyComponent() {
  const { address, isConnected } = useWalletStatus()
  return <p>{isConnected ? address : 'Not connected'}</p>
}
```

### Display Balance
```tsx
import { useWalletBalance } from '@/lib/hooks/useWallet'

export function Balance() {
  const { formatted, symbol } = useWalletBalance()
  return <p>{formatted} {symbol}</p>
}
```

### Full Dashboard
```tsx
import { WalletDashboard } from '@/app/components/WalletDashboard'

export default function Page() {
  return <WalletDashboard />
}
```

---

## 🔧 Configuration Overview

### Wagmi Config (`config/wagmi.ts`)
```typescript
✓ MetaMask connector
✓ WalletConnect connector (multi-wallet)
✓ Somnia Testnet chain
✓ Mainnet + Sepolia for testing
✓ RPC endpoints configured
```

### Providers (`app/providers.tsx`)
```typescript
✓ QueryClientProvider (data fetching)
✓ WagmiProvider (wallet interactions)
✓ RainbowKitProvider (wallet UI)
✓ All properly nested
```

### Environment (`.env.local`)
```
NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID=your_id
```

---

## 📊 Wallet Feature Comparison

| Feature | MetaMask | WalletConnect |
|---------|----------|---------------|
| Browser Extension | ✅ | ❌ |
| Mobile App | ✅ Mobile | ✅ Any wallet |
| Desktop | ✅ | ✅ |
| Installation | Browser ext | Any wallet installed |
| QR Code | ❌ | ✅ |
| Wallets Supported | 1 | 400+ |
| Best For | Desktop users | Multi-wallet support |

---

## 🎨 Component Structure

```
app/
├── components/
│   ├── ConnectWalletButton.tsx    ← Wallet selector
│   ├── WalletInfo.tsx              ← Wallet details
│   ├── WalletDashboard.tsx         ← Full example
│   └── ... (other components)
├── providers.tsx                   ← Context setup
└── layout.tsx                      ← Providers wrapper

lib/
├── hooks/
│   ├── useWallet.ts               ← 7 custom hooks
│   └── ... (other hooks)
└── ... (utilities)

config/
├── wagmi.ts                        ← Wallet configuration
└── ... (other config)
```

---

## 🔐 Security Checklist

- [ ] `.env.local` in `.gitignore` (don't commit)
- [ ] WalletConnect Project ID is safe
- [ ] No private keys in frontend code
- [ ] All wallet components marked `'use client'`
- [ ] Errors handled gracefully
- [ ] Transactions verified before signing

---

## 📱 Mobile Support

WalletConnect enables mobile wallets:
1. User clicks "WalletConnect" on desktop
2. Shows QR code
3. User scans with mobile wallet app
4. Confirms connection
5. App connect to wallet on mobile

**Supported Wallets:**
- MetaMask Mobile
- Trust Wallet
- Coinbase Wallet
- Ledger Live
- Phantom
- And 395+ more...

---

## 🐛 Common Issues & Fixes

### MetaMask Not Connecting
```
→ Install MetaMask: https://metamask.io/download/
→ Enable in browser: Extensions → Add to Chrome
→ Hard refresh: Ctrl+Shift+R
```

### WalletConnect QR Code Missing
```
→ Add Project ID to .env.local
→ Restart dev server: npm run dev
→ Check NEXT_PUBLIC_ prefix is correct
```

### Wrong Network Error
```
→ Click "Switch to Somnia" button
→ Or manually add Somnia in MetaMask:
  - ID: 50104
  - RPC: https://dream-rpc.somnia.network
```

### No Balance Display
```
→ Verify wallet connected
→ Check RPC endpoint is working
→ Reload page: F5
→ Check console errors: F12 → Console
```

---

## 📚 Documentation Files

1. **WALLET_INTEGRATION.md** (2500+ words)
   - Comprehensive guide
   - All hooks explained
   - Examples for common tasks
   - Troubleshooting guide

2. **ENV_SETUP.md** (1000+ words)
   - Environment variables
   - WalletConnect setup
   - Security notes
   - Deployment instructions

3. **This file** - Quick reference

---

## 🔗 Important Links

**Setup:**
- WalletConnect Cloud: https://cloud.walletconnect.com
- Get Test Tokens: https://faucet.somnia.network

**References:**
- Wagmi Docs: https://wagmi.sh
- Viem Docs: https://viem.sh
- RainbowKit: https://www.rainbowkit.com

**Somnia:**
- Docs: https://docs.somnia.network
- Explorer: https://explorer.somnia.network
- Discord: https://discord.gg/somnia

---

## ✅ Ready to Use

All files are created and tested. Nothing more to install or configure (except `.env.local`).

### Start Using Right Now:
```bash
# 1. Add to .env.local
NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID=your_project_id

# 2. Run dev server
npm run dev

# 3. Import and use
import { ConnectWalletButton } from '@/app/components/ConnectWalletButton'
import { useWalletStatus } from '@/lib/hooks/useWallet'
```

---

## 📞 Need Help?

1. Check **WALLET_INTEGRATION.md** for detailed guide
2. Check **ENV_SETUP.md** for environment setup
3. Review hook examples in **lib/hooks/useWallet.ts**
4. Check Somnia discord: https://discord.gg/somnia

---

**Status:** ✅ Production Ready
**Last Updated:** March 2026
**Tested With:** MetaMask + WalletConnect on Somnia Testnet
