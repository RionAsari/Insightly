# Somnia Testnet Wallet Configuration

## Overview
This Next.js application is configured with **wagmi** and **RainbowKit** to support wallet connections on the **Somnia Testnet**.

## Configuration Details

### Somnia Testnet Chain
- **Chain ID**: 50104
- **Chain Name**: Somnia Testnet
- **RPC URL**: https://dream-rpc.somnia.network
- **Native Currency**: Somnia (STT)
- **Decimals**: 18
- **Block Explorer**: https://explorer.somnia.network

### Installed Dependencies
```json
{
  "wagmi": "^2.x.x",          // Ethereum wallet library
  "viem": "^2.x.x",            // Ethereum SDK for TypeScript
  "@rainbow-me/rainbowkit": "^2.x.x"  // Wallet UI components
}
```

## File Structure

### Core Configuration
- **`config/wagmi.ts`** - Wagmi configuration with Somnia testnet definition
  - Defines the `somniaTestnet` chain object
  - Configured with RainbowKit's `getDefaultConfig`
  - Sets up transports for each chain

### Provider Setup
- **`app/providers.tsx`** - Root provider component
  - Wraps the app with necessary context providers:
    - `WagmiProvider` - Enables wallet interactions
    - `RainbowKitProvider` - Provides wallet UI components
    - `QueryClientProvider` - Manages async data fetching

### Layout Integration
- **`app/layout.tsx`** - Updated to include Providers wrapper
  - All children components can now use wagmi hooks

### UI Components
- **`app/components/WalletInfo.tsx`** - Wallet connection example
  - Displays `ConnectButton` from RainbowKit
  - Shows wallet info (address, chain, balance) when connected
  - Uses `useAccount()` and `useBalance()` wagmi hooks

## How to Use

### 1. Connect Wallet
Users can click the "Connect Wallet" button to:
- Select a wallet provider (MetaMask, WalletConnect, etc.)
- Switch to Somnia Testnet automatically
- Display connected wallet information

### 2. Use Wagmi Hooks
In any client component (`'use client'`), you can use wagmi hooks:

```typescript
'use client';

import { useAccount, useBalance, useContract, useContractRead } from 'wagmi';

export function MyComponent() {
  const { address, isConnected } = useAccount();
  const { data: balance } = useBalance({ address });
  
  // Your component logic
}
```

### 3. Common Hooks
- `useAccount()` - Get current wallet address and connection status
- `useBalance()` - Get wallet balance
- `useNetwork()` - Get current network info
- `useContract()` - Interact with smart contracts
- `useContractRead()` - Call contract read functions
- `useContractWrite()` - Execute contract write functions

## Setting Up WalletConnect (Optional)

To enable WalletConnect, update `config/wagmi.ts`:

1. Create a project at https://cloud.walletconnect.com
2. Get your Project ID
3. Update this line in `config/wagmi.ts`:
   ```typescript
   projectId: 'YOUR_WALLETCONNECT_PROJECT_ID'
   ```

## Testing on Somnia Testnet

1. **Get Test STT**: 
   - Visit the [Somnia Faucet](https://faucet.somnia.network) (if available)
   - Use test tokens for transactions

2. **Add Network to MetaMask**:
   - Click the wallet button
   - Select "Add Network"
   - Fill in the Somnia details:
     - Network Name: Somnia Testnet
     - RPC URL: https://dream-rpc.somnia.network
     - Chain ID: 50104
     - Symbol: STT

3. **Verify Connection**:
   - The app should automatically detect the network
   - Display your wallet info and balance

## Troubleshooting

### Wallet Not Connecting?
- Ensure MetaMask or your wallet is unlocked
- Try refreshing the page
- Check browser console for error messages

### Wrong Network Showing?
- The app will auto-switch to Somnia Testnet when connected
- Manually switch in your wallet if needed
- Verify RPC endpoint is accessible

### Balance Not Showing?
- May take a few moments to fetch
- Ensure you have STT tokens on Somnia Testnet
- Check your address on the [Somnia Explorer](https://explorer.somnia.network)

## Building for Production

Before deploying:

1. **Update Project ID**:
   - Set your WalletConnect Project ID in `config/wagmi.ts`
   - Or use a different ID management solution

2. **Add Production Chain** (optional):
   ```typescript
   // Add mainnet or other chains as needed
   chains: [somniaTestnet, mainnet, sepolia]
   ```

3. **Environment Variables** (if needed):
   ```bash
   NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID=your_id
   ```

4. **Build**:
   ```bash
   npm run build
   npm start
   ```

## Resources

- [wagmi Documentation](https://wagmi.sh)
- [RainbowKit Documentation](https://www.rainbowkit.com)
- [Somnia Network](https://somnia.network)
- [Viem Documentation](https://viem.sh)

---

**Last Updated**: March 2026
