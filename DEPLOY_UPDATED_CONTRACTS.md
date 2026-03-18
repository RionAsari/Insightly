# Deploy Updated Contracts - Step by Step Guide

## Option 1: Using Remix IDE (Recommended - Fastest)

### Step 1: Open Remix
1. Go to https://remix.ethereum.org/
2. Create a new workspace or use existing one

### Step 2: Create Marketplace.sol
1. Create a new file: `Marketplace.sol` 
2. Copy the contents from `/contracts/Marketplace.sol` in this project
3. Paste into Remix

### Step 3: Create MarketFactory.sol
1. Create another file: `MarketFactory.sol`
2. Copy from `/contracts/MarketFactory.sol`
3. Paste into Remix

### Step 4: Install Dependencies
In Remix, the compiler should auto-resolve OpenZeppelin imports from npm.
- Compiler will auto-import: `@openzeppelin/contracts/access/Ownable.sol`
- Compiler will auto-import: `@openzeppelin/contracts/security/ReentrancyGuard.sol`

### Step 5: Compile Contracts
1. Go to Solidity Compiler tab (left sidebar)
2. Select version: **0.8.20** (exact match)
3. Click "Compile Marketplace.sol" 
4. Click "Compile MarketFactory.sol"
5. Verify: No errors should appear ✅

### Step 6: Configure Network
1. Go to Environments (left sidebar)
2. Select: **Injected Provider (MetaMask)**
3. In MetaMask, switch to **Somnia Testnet**
   - RPC: https://dream-rpc.somnia.network
   - Chain ID: 50312
4. Approve connection in MetaMask

### Step 7: Deploy Market (Implementation)
1. In Remix, go to "Deploy & run transactions" tab
2. Contract: Select **"Market"** from dropdown
3. Click **"Deploy"**
4. Confirm transaction in MetaMask
5. Wait for confirmation (usually ~5-10 seconds)
6. **Copy the deployed Market address** - you'll need this next

Example: `0x1234567890123456789012345678901234567890`

### Step 8: Deploy MarketFactory
1. Contract: Select **"MarketFactory"** from dropdown
2. Constructor parameter: Paste the **Market address** from Step 7
3. Click **"Deploy"**
4. Confirm transaction in MetaMask
5. Wait for confirmation
6. **Copy the deployed MarketFactory address** - this is the important one!

Example: `0xabcdefabcdefabcdefabcdefabcdefabcdefabcd`

### Step 9: Update Project Code
1. Open `lib/contracts.ts`
2. Replace the `MARKET_FACTORY_ADDRESS` with your new address:

```typescript
export const MARKET_FACTORY_ADDRESS = '0xabcdefabcdefabcdefabcdefabcdefabcdefabcd' as const;
```

### Step 10: Restart Development Server
```bash
npm run dev
```

The application will now use the new contract with market open/close schedule support! 🎉

---

## Contract Changes Summary

### What's New:
- **marketOpenTime**: Unix timestamp when market opens for betting
- **marketCloseTime**: Unix timestamp when market closes
- **isMarketOpen()**: Function to check if market is currently accepting bets
- Users **cannot bet** outside the open/close window

### Market Creation:
When creating a market, you now specify:
1. Question (e.g., "Will ETH exceed $10,000?")
2. **Market Opens**: Date/time when betting starts
3. **Market Closes**: Date/time when betting ends (minimum 1 hour after open)

---

## Troubleshooting

**Error: "Contract at 0x... not verified"**
- This is normal for newly deployed contracts
- The app will still work

**Error: "Market not open for betting"**
- Confirm the market open/close times are set correctly
- Check that current time is between open and close time
- Times are in Unix timestamps (seconds)

**Compilation warnings about unused imports**
- These are safe to ignore and won't prevent deployment

**Failed transaction in MetaMask**
- Ensure you have SOL balance on Somnia testnet
- Check that MetaMask is on Somnia Testnet (Chain ID 50312)
- Try transaction again

---

## Testing the Deployment

After updating the factory address:

1. Go to http://localhost:3000/markets/create
2. Fill out the form:
   - Question: "Will it work?"
   - Market Opens: (tomorrow)
   - Market Closes: (one week from tomorrow)
3. Click "Deploy Market"
4. Approve in MetaMask
5. Check `/markets` page - your new market should appear! ✅

---

## Need Help?

- Somnia Documentation: https://docs.somnia.network
- Remix IDE Docs: https://remix-ide.readthedocs.io
- OpenZeppelin Docs: https://docs.openzeppelin.com
