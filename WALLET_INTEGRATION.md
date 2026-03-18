# Wagmi + MetaMask + WalletConnect Integration Guide

## 🎯 Overview

This guide explains how to use the integrated **Wagmi**, **MetaMask**, and **WalletConnect** setup for wallet connections on Somnia Testnet.

## 📋 What's Included

### Wallet Providers
- **MetaMask** - Browser extension wallet (most popular)
- **WalletConnect** - Multi-wallet protocol (mobile + desktop wallets)
- **Automatic Somnia Chain Detection** - Switches to Somnia when connecting

### Configuration Files
- `config/wagmi.ts` - Wagmi configuration with explicit MetaMask + WalletConnect setup
- `app/providers.tsx` - Context providers (WagmiProvider, RainbowKitProvider, QueryClientProvider)
- `lib/hooks/useWallet.ts` - Custom hooks for wallet operations
- `app/components/ConnectWalletButton.tsx` - Connect/disconnect button component
- `app/components/WalletInfo.tsx` - Display wallet details and balance
- `app/components/WalletDashboard.tsx` - Complete example dashboard

## 🔧 Setup Steps

### 1. Get a WalletConnect Project ID

WalletConnect enables support for 400+ wallets. To use it:

1. Go to [https://cloud.walletconnect.com](https://cloud.walletconnect.com)
2. Sign up/login with your email
3. Create a new project
4. Copy your **Project ID**
5. Add to `.env.local`:
   ```
   NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID=your_project_id_here
   ```

**Without a Project ID:**
- MetaMask will still work perfectly
- WalletConnect will have limited functionality but won't break

### 2. Install Dependencies (Already Done)

```bash
npm install wagmi viem @rainbow-me/rainbowkit @tanstack/react-query
```

**Versions:**
- wagmi: ^3.5.0
- viem: ^2.47.1
- @rainbow-me/rainbowkit: ^2.2.10

### 3. Configuration is Ready

The app is already configured with:
- ✅ Somnia Testnet chain definition
- ✅ MetaMask connector
- ✅ WalletConnect connector
- ✅ All providers properly set up

## 🎨 Usage Examples

### Example 1: Simple Connect Button

```tsx
'use client'

import { ConnectWalletButton } from '@/app/components/ConnectWalletButton'

export default function Page() {
  return (
    <div>
      <ConnectWalletButton />
    </div>
  )
}
```

### Example 2: Get Wallet Address

```tsx
'use client'

import { useWalletStatus } from '@/lib/hooks/useWallet'

export function MyComponent() {
  const { address, isConnected } = useWalletStatus()

  if (!isConnected) {
    return <p>Connect your wallet first</p>
  }

  return <p>Connected: {address}</p>
}
```

### Example 3: Display Balance

```tsx
'use client'

import { useWalletBalance } from '@/lib/hooks/useWallet'

export function BalanceDisplay() {
  const { formatted, symbol, isLoading } = useWalletBalance()

  return (
    <div>
      {isLoading ? (
        <p>Loading balance...</p>
      ) : (
        <p>Balance: {formatted} {symbol}</p>
      )}
    </div>
  )
}
```

### Example 4: Auto-Switch to Somnia

```tsx
'use client'

import { useAutoSwitchToSomnia } from '@/lib/hooks/useWallet'

export function MyApp() {
  // Automatically switches to Somnia when wallet connects
  useAutoSwitchToSomnia()

  return <div>{/* your app */}</div>
}
```

### Example 5: Manual Chain Switch

```tsx
'use client'

import { useSwitchToSomnia } from '@/lib/hooks/useWallet'

export function ChainSwitcher() {
  const { switchToSomnia, isPending, isSomnia } = useSwitchToSomnia()

  if (isSomnia) {
    return <p>✓ Connected to Somnia</p>
  }

  return (
    <button onClick={() => switchToSomnia()} disabled={isPending}>
      {isPending ? 'Switching...' : 'Switch to Somnia'}
    </button>
  )
}
```

## 🪝 Available Hooks

All hooks are in `lib/hooks/useWallet.ts`:

### `useWalletStatus()`
Get connection status and network info.

```tsx
const { address, isConnected, status, chainId, isSomniaChain } = useWalletStatus()
```

### `useWalletBalance()`
Get wallet balance data.

```tsx
const { balance, formatted, symbol, decimals, isLoading, error, isConnected } = useWalletBalance()
```

### `useSwitchToSomnia()`
Switch networks to Somnia.

```tsx
const { switchToSomnia, isPending, isSomnia } = useSwitchToSomnia()
```

### `useWalletConnect()`
Connect/disconnect and choose provider.

```tsx
const {
  address,
  isConnected,
  connect,
  disconnect,
  connectMetaMask,
  connectWalletConnect,
  connectors,
  isPending,
  error,
} = useWalletConnect()
```

### `useWalletDetection()`
Check which wallets are installed/available.

```tsx
const { metaMaskInstalled, metaMaskAvailable, walletConnectAvailable } = useWalletDetection()
```

### `useFormatAddress(address, chars = 4)`
Format address to short form.

```tsx
const short = useFormatAddress('0x1234...5678') // '0x12...5678'
```

### `useAutoSwitchToSomnia()`
Automatically switch to Somnia when wallet connects.

```tsx
useAutoSwitchToSomnia() // Just call it, no return value
```

## 🎯 Configuration Details

### Somnia Testnet Config

```typescript
{
  id: 50104,
  name: 'Somnia Testnet',
  nativeCurrency: {
    name: 'Somnia Test Token',
    symbol: 'STT',
    decimals: 18,
  },
  rpcUrls: {
    default: {
      http: ['https://dream-rpc.somnia.network'],
    },
  },
  blockExplorers: {
    default: {
      name: 'Somnia Explorer',
      url: 'https://explorer.somnia.network',
    },
  },
}
```

### Supported Chains

- **Somnia Testnet** (50104) - Primary
- **Ethereum Mainnet** (1) - For comparison
- **Sepolia Testnet** (11155111) - ETH testnet

## 🔐 Security Best Practices

### 1. Client Components Only
Always mark wallet components with `'use client'`:
```tsx
'use client'

export function MyWalletComponent() { ... }
```

### 2. Store Sensitive Data Carefully
Never store private keys or secrets in frontend code:
```tsx
// ❌ WRONG
const privateKey = 'your_private_key'

// ✅ RIGHT
const privateKey = process.env.PRIVATE_KEY // Server-side only
```

### 3. Validate Transactions
Always verify transaction details before signing:
```tsx
const { write } = useContractWrite({
  // ... contract config
  onSuccess: (hash) => {
    console.log('Transaction confirmed:', hash)
  },
})
```

### 4. Handle Errors Gracefully
```tsx
const { connectMetaMask, error } = useWalletConnect()

if (error) {
  console.error('Connection failed:', error.message)
}
```

## 📱 Mobile Wallet Support

### WalletConnect Protocol
WalletConnect enables mobile wallets to connect:
- **Mobile Wallets**: MetaMask Mobile, Trust Wallet, Coinbase Wallet, etc.
- **Desktop Wallets**: Rainbow, Ledger Live, etc.
- **Connection**: QR code scanning on mobile

### Mobile Connection Flow
1. User clicks "WalletConnect"
2. QR code appears
3. Mobile wallet scans the code
4. Wallet requests approval
5. Connection established

## 🚀 Common Tasks

### Task 1: Connect MetaMask Specifically

```tsx
const { connectMetaMask } = useWalletConnect()

<button onClick={() => connectMetaMask()}>
  Connect MetaMask
</button>
```

### Task 2: Disconnect Wallet

```tsx
const { disconnect } = useWalletConnect()

<button onClick={() => disconnect()}>
  Disconnect
</button>
```

### Task 3: Show Different UI Based on Connection

```tsx
const { isConnected, address } = useWalletStatus()

{isConnected ? (
  <p>Connected: {address}</p>
) : (
  <p>Please connect your wallet</p>
)}
```

### Task 4: Make Transactions (with Viem)

```tsx
'use client'

import { useAccount, usePublicClient, useWalletClient } from 'wagmi'
import { parseEther } from 'viem'

export function SendTransaction() {
  const { address } = useAccount()
  const { data: walletClient } = useWalletClient()
  const publicClient = usePublicClient()

  const sendTx = async () => {
    if (!walletClient || !address) return

    const tx = await walletClient.sendTransaction({
      account: address,
      to: '0x...',
      value: parseEther('0.1'),
    })

    const receipt = await publicClient.waitForTransactionReceipt({ hash: tx })
    console.log('Transaction confirmed:', receipt)
  }

  return <button onClick={sendTx}>Send 0.1 STT</button>
}
```

### Task 5: Check Somnia Network

```tsx
import { wagmiConfig, somniaTestnet } from '@/config/wagmi'
import { useChainId } from 'wagmi'

export function CheckNetwork() {
  const chainId = useChainId()
  const isSomnia = chainId === somniaTestnet.id

  return <p>{isSomnia ? '✓ On Somnia' : '✗ Wrong network'}</p>
}
```

## 🐛 Troubleshooting

### MetaMask Not Connecting

**Problem**: "MetaMask not found" error

**Solutions**:
1. Install MetaMask: https://metamask.io/download/
2. Enable MetaMask: Check browser extension settings
3. Reload the page: Ctrl+Shift+R (hard refresh)
4. Clear cache: DevTools → Application → Clear storage

### WalletConnect QR Code Not Showing

**Problem**: No QR code appears when clicking WalletConnect

**Solutions**:
1. Check that you have a valid projectId
2. Verify projectId is in `.env.local`:
   ```
   NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID=your_id
   ```
3. Restart dev server: `npm run dev`

### Wrong Network Error

**Problem**: "Please switch to Somnia" message

**Solutions**:
1. Click the "Switch to Somnia" button
2. Approve network switch in MetaMask
3. Manual switch:
   - Open MetaMask
   - Click network dropdown
   - Add Somnia Testnet (if not present)
   - Select it

### Balance Not Loading

**Problem**: Balance shows "Loading..." forever

**Solutions**:
1. Check RPC is working: https://dream-rpc.somnia.network
2. Verify you have a wallet connected
3. Check browser console for errors
4. Try a different chain and switch back

### Wrong Address Shows

**Problem**: Address doesn't match MetaMask

**Solutions**:
1. Check MetaMask is showing same address
2. Disconnect and reconnect
3. Clear browser cache and cookies
4. Try different wallet

## 📊 Example Dashboard

A complete working example is provided in:
- `/app/components/WalletDashboard.tsx`

This shows:
- Connect button with MetaMask + WalletConnect options
- Wallet address display with copy button
- Real-time balance display
- Network status with Somnia detection
- Automatic chain switching
- All features in one component

## 🔗 Useful Resources

**official Documentation:**
- Wagmi: https://wagmi.sh
- Viem: https://viem.sh
- RainbowKit: https://www.rainbowkit.com
- WalletConnect: https://docs.walletconnect.com

**Somnia Resources:**
- Docs: https://docs.somnia.network
- Faucet: https://faucet.somnia.network (Get test STT)
- Explorer: https://explorer.somnia.network
- Discord: https://discord.gg/somnia

**Wallet Install Links:**
- MetaMask: https://metamask.io/download/
- Trust Wallet: https://trustwallet.com/download
- WalletConnect: https://walletconnect.com/apps

## ✅ Checklist

- [ ] WalletConnect projectId added to `.env.local`
- [ ] App restarted (`npm run dev`)
- [ ] MetaMask extension installed
- [ ] Wallet connection works
- [ ] Somnia Testnet appears in network list
- [ ] Balance displays correctly
- [ ] Auto-switch to Somnia works
- [ ] Test transaction successful

## 📞 Support

For issues or questions:
1. Check this documentation first
2. Review console errors (F12 → Console)
3. Check Somnia docs: https://docs.somnia.network
4. Ask in Somnia Discord: https://discord.gg/somnia

---

**Last Updated:** March 2026
**Status:** ✅ Production Ready
**Tested:** MetaMask + WalletConnect on Somnia Testnet
