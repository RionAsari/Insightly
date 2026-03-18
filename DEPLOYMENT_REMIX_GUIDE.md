# 🚀 Quick Deployment Guide - Somnia Reactly

## ⚠️ Current Status
- **Error**: "invalid transaction" from old MarketFactory
- **Root Cause**: Old contracts use `Initializable` pattern incompatible with `Clones`
- **Solution**: Deploy fixed contracts using Remix IDE (5 minutes)

---

## 📋 Step-by-Step Deployment

### STEP 1: Open Remix IDE
- Go to: https://remix.ethereum.org/
- Close any welcome dialogs

### STEP 2: Create Marketplace.sol
- Left sidebar → File Explorer icon (folder icon)
- Click "NEW FILE"
- Name: `Marketplace.sol`
- Open [REMIX_DEPLOYMENT.sol](REMIX_DEPLOYMENT.sol) from this folder
- Copy the **Market contract section** (lines 1-115)
- Paste into Remix `Marketplace.sol`
- Save (Ctrl+S)

### STEP 3: Create MarketFactory.sol  
- Click "NEW FILE"
- Name: `MarketFactory.sol`
- Open [REMIX_DEPLOYMENT.sol](REMIX_DEPLOYMENT.sol) again
- Copy the **MarketFactory contract section** (lines 118-end)
- Paste into Remix `MarketFactory.sol`
- Save (Ctrl+S)

### STEP 4: Compile Marketplace
- Left sidebar → Solidity Compiler (triangle with checkmark)
- **IMPORTANT**: Set compiler version to **0.8.20**
  - Click dropdown next to version
  - Search for and select `0.8.20`
- Click blue "Compile Marketplace.sol" button
- ✅ Should show green checkmark

### STEP 5: Compile MarketFactory
- Click on `MarketFactory.sol` tab
- Click blue "Compile MarketFactory.sol" button
- ✅ Should show green checkmark on both files

### STEP 6: Connect Wallet
- Left sidebar → Deploy & Run Transactions (rocket icon)
- **ENVIRONMENT**: Click dropdown → select "Injected Provider"
  - This connects Remix to your MetaMask
- **NETWORK**: In MetaMask, **switch to Somnia Testnet**
  - If Somnia not in MetaMask, add it:
    ```
    Network Name: Somnia Testnet
    RPC URL: https://dream-rpc.somnia.network
    Chain ID: 50312
    ```
- MetaMask should show "Somnia Testnet" (ChainID 50312)

### STEP 7: Deploy Market (Implementation)
- Remix left sidebar should still show "Deploy & Run Transactions"
- **CONTRACT**: Dropdown → select "Market"
- Click orange "Deploy" button
- MetaMask popup: Review and click "Confirm"
- ✅ Wait for confirmation (~5 seconds)
- **COPY THE ADDRESS** from the Deployed Contracts section
  - Example: `0xB66947C2AF372c93DE46E33C58Ffea60A100C0bb`
  - Click the copy icon next to it

### STEP 8: Deploy MarketFactory
- Remix: CONTRACT dropdown → select "MarketFactory"
- **CONSTRUCTOR PARAMETERS**: 
  - Paste the Market address you copied in STEP 7
  - Example: `0xB66947C2AF372c93DE46E33C58Ffea60A100C0bb`
- Click orange "Deploy" button
- MetaMask popup: Review and click "Confirm"
- ✅ Wait for confirmation (~5 seconds)
- **COPY THIS ADDRESS** - this is your NEW factory!
  - Example: `0xNewFactoryAddressXXXX`

### STEP 9: Update Your App
- Edit [lib/contracts.ts](lib/contracts.ts)
- Find the line: `export const MARKET_FACTORY_ADDRESS = '0xb2F0721C8ce7c1343a27c3e03DeeE15C2dE81F66'`
- Replace with your new factory address:
  ```typescript
  export const MARKET_FACTORY_ADDRESS = '0xNewFactoryAddressXXXX' as const;
  ```
- Save the file

### STEP 10: Rebuild and Test
```bash
npm run build
npm run dev
```

- Navigate to `http://localhost:3001/markets/create`
- Fill in a question like: "Will ETH reach $5000 by end of 2026?"
- Click "Create Market"
- ✅ Approve in MetaMask
- ✅ **Market should be created successfully!**

---

## 🔍 Verification

After deployment, you can verify the factory works:

1. Go to `/markets` page
2. Should show "0 active markets" (or your created markets)
3. Click "✨ Create Market"
4. Fill in a question
5. Submit and approve

If you see "Market created successfully!" → ✅ **All working!**

---

## 📞 Troubleshooting

| Issue | Solution |
|-------|----------|
| "No Remix compiler" | Refresh page, wait for compiler to load |
| MetaMask not showing Somnia | Add network manually (see Step 6) |
| Compilation errors | Make sure Solidity version is **0.8.20** |
| Deploy fails | Check MetaMask is connected to Somnia (ChainID 50312) |
| "invalid transaction" still happens | Make sure you updated `lib/contracts.ts` with NEW factory address |

---

## 🎉 You're Done!

Your Reactly prediction market is now fully functional with <500ms event streaming. Try creating markets and placing bets!
