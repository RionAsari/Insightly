# 🎯 Next Steps - Wallet Integration Ready

## What's Done ✅

Your wallet integration is **fully implemented** and ready to use. All components, hooks, and configuration are complete.

**Files Created:**
- ✅ `config/wagmi.ts` - Wagmi config with MetaMask + WalletConnect
- ✅ `lib/hooks/useWallet.ts` - 7 custom wallet hooks
- ✅ `app/components/ConnectWalletButton.tsx` - Connect wallet UI
- ✅ `app/components/WalletInfo.tsx` - Wallet details display
- ✅ `app/components/WalletDashboard.tsx` - Complete example
- ✅ `app/components/PredictionMarketExample.tsx` - Contract interaction
- ✅ 4 documentation files (2500+ words total)

---

## ⚡ Quick Start (Required - 5 minutes)

### Required: Get WalletConnect Project ID

**Why?** WalletConnect enables 400+ wallets to connect. MetaMask works without it, but WalletConnect needs this.

**Steps:**

1. Go to: **https://cloud.walletconnect.com**

2. Sign up or log in
   - Easiest: Use Google account
   - Click "Sign Up" button

3. Create a new project
   - Click "Create Project"
   - Enter app name: "Somnia Prediction Market"
   - Click "Create"

4. Copy your Project ID
   - On the dashboard, you'll see your Project ID
   - Click the copy button (looks like 📋)
   - It's a long string like: `a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6`

5. Add to your project
   - Open `.env.local` in project root (create if doesn't exist)
   - Add this line:
   ```
   NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID=paste_your_id_here
   ```
   - Replace `paste_your_id_here` with your actual ID
   - Save file

6. Restart dev server
   ```bash
   npm run dev
   ```

7. Test it works
   - Open http://localhost:3000
   - Click "Connect Wallet"
   - Should show MetaMask and WalletConnect options
   - Try connecting

---

## 📚 Start Using (Choose One)

### Option A: Use Ready-Made Components

Copy and paste these into your page:

**Simple - Just Show Connect Button:**
```tsx
'use client'

import { ConnectWalletButton } from '@/app/components/ConnectWalletButton'

export default function Page() {
  return (
    <div>
      <h1>My App</h1>
      <ConnectWalletButton />
    </div>
  )
}
```

**Complete - Show Full Dashboard:**
```tsx
'use client'

import { WalletDashboard } from '@/app/components/WalletDashboard'

export default function Page() {
  return <WalletDashboard />
}
```

**Advanced - Use with Contracts:**
```tsx
'use client'

import { PredictionMarketExample } from '@/app/components/PredictionMarketExample'

export default function Page() {
  return (
    <PredictionMarketExample
      contractAddress="0x..."
      marketId={1}
    />
  )
}
```

### Option B: Use Hooks Directly

```tsx
'use client'

import { useWalletStatus, useWalletBalance } from '@/lib/hooks/useWallet'

export default function Page() {
  const { address, isConnected } = useWalletStatus()
  const { formatted, symbol } = useWalletBalance()

  return (
    <div>
      {isConnected && (
        <>
          <p>Address: {address}</p>
          <p>Balance: {formatted} {symbol}</p>
        </>
      )}
    </div>
  )
}
```

---

## 📖 Documentation (Read in This Order)

**1. WALLET_QUICK_START.md** (5 minutes)
   - Quick overview
   - Common tasks
   - Quick reference

**2. WALLET_INTEGRATION.md** (20 minutes)
   - Complete guide
   - All hooks explained
   - Code examples
   - Troubleshooting

**3. ENV_SETUP.md** (10 minutes)
   - Environment variables
   - Security notes
   - Deployment info

**4. WALLET_INTEGRATION_SUMMARY.md** (15 minutes)
   - Technical summary
   - Architecture overview
   - File structure

---

## 🔧 What Each Hook Does

Pick the one you need:

**1. useWalletStatus()**
   - What: Get current wallet status
   - Returns: address, isConnected, chainId, isSomniaChain
   - Use: Check if wallet is connected, which chain

**2. useWalletBalance()**
   - What: Get wallet balance
   - Returns: balance, formatted, symbol, isLoading, error
   - Use: Display user's balance

**3. useSwitchToSomnia()**
   - What: Switch to Somnia chain
   - Returns: switchToSomnia function, isPending, isSomnia
   - Use: Change network to Somnia

**4. useWalletConnect()**
   - What: Connect/disconnect wallet
   - Returns: connect, disconnect, connectMetaMask, connectWalletConnect
   - Use: Let user choose which wallet

**5. useWalletDetection()**
   - What: Check if wallets installed
   - Returns: metaMaskInstalled, metaMaskAvailable, walletConnectAvailable
   - Use: Show "Install MetaMask" message if needed

**6. useFormatAddress()**
   - What: Format address short
   - Returns: formatted address
   - Use: Display "0x12...34" instead of full address

**7. useAutoSwitchToSomnia()**
   - What: Automatically switch to Somnia
   - Returns: nothing
   - Use: Just call it in your component

---

## 🎨 Copy-Paste Examples

### Example 1: Minimal Setup
```tsx
'use client'

import { useWalletStatus } from '@/lib/hooks/useWallet'
import { ConnectButton } from '@rainbow-me/rainbowkit'

export default function Page() {
  const { address } = useWalletStatus()

  return (
    <div>
      <ConnectButton />
      {address && <p>Connected: {address}</p>}
    </div>
  )
}
```

### Example 2: With Balance
```tsx
'use client'

import { useWalletStatus, useWalletBalance } from '@/lib/hooks/useWallet'

export default function Page() {
  const { address, isConnected } = useWalletStatus()
  const { formatted, symbol } = useWalletBalance()

  if (!isConnected) return <p>Not connected</p>

  return (
    <div>
      <p>Address: {address}</p>
      <p>Balance: {formatted} {symbol}</p>
    </div>
  )
}
```

### Example 3: With Error Handling
```tsx
'use client'

import { useWalletConnect } from '@/lib/hooks/useWallet'

export default function Page() {
  const { address, isConnected, connectMetaMask, error } = useWalletConnect()

  return (
    <div>
      <button onClick={connectMetaMask}>
        {isConnected ? `Connected: ${address}` : 'Connect MetaMask'}
      </button>
      {error && <p style={{ color: 'red' }}>{error.message}</p>}
    </div>
  )
}
```

### Example 4: Protected Component
```tsx
'use client'

import { useWalletStatus } from '@/lib/hooks/useWallet'

export default function Page() {
  const { isConnected, isSomniaChain } = useWalletStatus()

  if (!isConnected) {
    return <p>Please connect your wallet</p>
  }

  if (!isSomniaChain) {
    return <p>Please switch to Somnia</p>
  }

  return <p>✓ Ready to use app</p>
}
```

---

## 🚀 Common Tasks

### Task 1: Add Wallet Connect to Navbar
```tsx
'use client'

import { ConnectWalletButton } from '@/app/components/ConnectWalletButton'

export function Navbar() {
  return (
    <nav className="flex justify-between items-center p-4">
      <h1>My App</h1>
      <ConnectWalletButton />
    </nav>
  )
}
```

### Task 2: Guard Page Behind Wallet
```tsx
'use client'

import { useWalletStatus } from '@/lib/hooks/useWallet'

export default function ProtectedPage() {
  const { isConnected, isSomniaChain } = useWalletStatus()

  if (!isConnected) {
    return <div>Please connect wallet</div>
  }

  if (!isSomniaChain) {
    return <div>Please switch to Somnia</div>
  }

  return <div>Your protected page content</div>
}
```

### Task 3: Show Only When Connected
```tsx
'use client'

import { useWalletStatus } from '@/lib/hooks/useWallet'

export function ConditionalUI() {
  const { isConnected, address } = useWalletStatus()

  return (
    <>
      {isConnected ? (
        <p>Welcome back, {address?.slice(0, 10)}!</p>
      ) : (
        <p>Connect your wallet to continue</p>
      )}
    </>
  )
}
```

---

## ✅ Testing Checklist

After setting up:

- [ ] Go to http://localhost:3000
- [ ] See "Connect Wallet" button
- [ ] Click it and see MetaMask option
- [ ] Click MetaMask
- [ ] MetaMask popup appears
- [ ] Click "Connect Account"
- [ ] Button changes to show address
- [ ] Click button again, see "Disconnect"
- [ ] Try WalletConnect option
- [ ] See QR code
- [ ] Open Somnia docs: https://docs.somnia.network
- [ ] Network shows Somnia Testnet
- [ ] Get test tokens: https://faucet.somnia.network
- [ ] Balance updates after getting tokens

---

## 🐛 Troubleshooting

### Problem: "NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID is undefined"
**Fix:**
1. Check `.env.local` exists
2. Add the variable
3. Restart dev server: `npm run dev`

### Problem: MetaMask not showing
**Fix:**
1. Install MetaMask: https://metamask.io/download/
2. Enable it in extensions
3. Hard refresh: Ctrl+Shift+R

### Problem: QR code not showing for WalletConnect
**Fix:**
1. Verify Project ID is correct in `.env.local`
2. Restart dev server
3. Check browser console (F12)

### Problem: "Please switch to Somnia"
**Fix:**
1. Click "Switch" button
2. Or manually in MetaMask: Add Somnia network
3. ID: 50104, RPC: https://dream-rpc.somnia.network

---

## 📱 For Mobile Users

Users can also connect from mobile:
1. Go to your site on mobile
2. Click "Connect Wallet"
3. Choose MetaMask (if installed) or WalletConnect
4. App connects to mobile wallet
5. Work just like desktop

**Supported Mobile Wallets:**
- MetaMask Mobile
- Trust Wallet
- Coinbase Wallet
- And 397+ more via WalletConnect

---

## 📊 What's Ready to Use

**You Can:**
- ✅ Connect MetaMask
- ✅ Connect 400+ wallets via WalletConnect
- ✅ Display wallet address
- ✅ Show balance
- ✅ Switch networks
- ✅ Auto-switch to Somnia
- ✅ Read contract data
- ✅ Write to contracts
- ✅ Handle errors
- ✅ Show loading states

**You Need To Do:**
- Only: Add WalletConnect Project ID to `.env.local`
- Optional: Customize components to match your design

---

## 🎓 Learn More

**Read Documentation:**
1. WALLET_QUICK_START.md - 5 minute read
2. WALLET_INTEGRATION.md - Detailed guide
3. Source code: lib/hooks/useWallet.ts

**Official Docs:**
- Wagmi: https://wagmi.sh
- Viem: https://viem.sh
- RainbowKit: https://www.rainbowkit.com

**Somnia Resources:**
- Docs: https://docs.somnia.network
- Faucet: https://faucet.somnia.network
- Explorer: https://explorer.somnia.network

---

## 🎯 You're Ready!

1. ✅ Add WalletConnect Project ID to `.env.local`
2. ✅ Restart dev server: `npm run dev`
3. ✅ Use `<ConnectWalletButton />` in your pages
4. ✅ Use hooks like `useWalletStatus()` in components
5. ✅ Import and use!

---

## 📞 Need Help?

1. Check **WALLET_INTEGRATION.md** (comprehensive)
2. Review hook source: `lib/hooks/useWallet.ts`
3. Check console errors: F12 → Console → Network tab
4. Read Somnia docs: https://docs.somnia.network
5. Ask in Somnia Discord: https://discord.gg/somnia

---

**Everything is ready. Just add your WalletConnect Project ID and go!** 🚀

Next file to check: [WALLET_QUICK_START.md](./WALLET_QUICK_START.md)
