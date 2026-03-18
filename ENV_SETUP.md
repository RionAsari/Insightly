# Environment Variables Configuration

This file documents the environment variables needed for wallet integration.

## Setup Steps

### 1. Create `.env.local` file

In the root of your project, create a file named `.env.local`:

```bash
touch .env.local
```

### 2. Get WalletConnect Project ID

1. Visit: https://cloud.walletconnect.com
2. Sign in or create an account
3. Create a new project
4. Copy your Project ID (looks like: `a1b2c3d4e5f6...`)

### 3. Add to `.env.local`

```
NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID=your_project_id_here
```

Replace `your_project_id_here` with your actual Project ID.

## Environment Variables Reference

### Required Variables

#### `NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID`
- **Type**: String (ProjectID from WalletConnect Cloud)
- **Purpose**: Enables WalletConnect protocol for multi-wallet support
- **Get from**: https://cloud.walletconnect.com
- **Example**: `NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID=a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6`
- **Required**: No (but recommended for full functionality)
- **What if missing**: MetaMask still works, WalletConnect limited

### Optional Variables

#### `NEXT_PUBLIC_API_URL`
- **Purpose**: Backend API endpoint
- **Example**: `NEXT_PUBLIC_API_URL=https://api.myapp.com`

#### `NEXT_PUBLIC_RPC_URL`
- **Purpose**: Custom RPC endpoint for Somnia
- **Default**: `https://dream-rpc.somnia.network`
- **Example**: `NEXT_PUBLIC_RPC_URL=https://dream-rpc.somnia.network`

## Somnia Testnet Configuration

The following are automatically configured in `config/wagmi.ts`:

```
Chain ID: 50104
RPC URL: https://dream-rpc.somnia.network
Currency: STT (Somnia Test Token)
Decimals: 18
Explorer: https://explorer.somnia.network
Faucet: https://faucet.somnia.network
```

## How to Get Test Tokens

1. Visit: https://faucet.somnia.network
2. Connect your wallet (MetaMask or WalletConnect)
3. Click "Request Tokens"
4. Tokens appear in 1-2 minutes

## Testing Locally

To test wallet integration locally:

```bash
# 1. Start development server
npm run dev

# 2. Open http://localhost:3000
# 3. Click "Connect Wallet"
# 4. Choose MetaMask or WalletConnect
# 5. Approve connection
# 6. Check that you're on Somnia Testnet
# 7. Verify balance displays
```

## Security Notes

### DO ❌ NOT:
- [ ] Commit `.env.local` to git
- [ ] Share your project ID publicly
- [ ] Store private keys in environment variables
- [ ] Expose sensitive data in frontend code

### DO ✅:
- [x] Add `.env.local` to `.gitignore`
- [x] Use NEXT_PUBLIC_ prefix for browser-accessible variables
- [x] Keep backend-only secrets in server environment only
- [x] Rotate secrets if they're compromised

## Example `.env.local`

```
# wallet Connect ID (get from https://cloud.walletconnect.com)
NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID=a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6

# Optional: Custom API endpoints
NEXT_PUBLIC_API_URL=https://api.example.com
NEXT_PUBLIC_RPC_URL=https://dream-rpc.somnia.network

# Backend-only secrets (NOT prefixed with NEXT_PUBLIC)
DATABASE_URL=postgresql://user:pass@localhost/dbname
API_SECRET_KEY=your_secret_key_here
PRIVATE_KEY=your_private_key_for_signing
```

## Troubleshooting

### Variables not updating
1. Restart dev server: `npm run dev`
2. Clear browser cache: Ctrl+Shift+Delete
3. Hard refresh page: Ctrl+Shift+R

### Environment variable undefined
1. Check `.env.local` syntax
2. Confirm NEXT_PUBLIC_ prefix (for browser variables)
3. Restart dev server
4. Check that file is in project root

### WalletConnect not working
1. Verify Project ID is valid
2. Check NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID is set correctly
3. Verify not in `.gitignore` before deployment
4. Check browser console for errors

## Production Deployment

### Vercel Deployment
1. Go to Vercel project settings
2. Add Environment Variables
3. Add `NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID` with your Project ID
4. Redeploy

### Self-Hosted
1. Set environment variables before starting app
2. Using systemd: Create `/etc/environment`
3. Using Docker: Set in docker-compose.yml
4. Using process manager: PM2 ecosystem file

### Set Prod Project ID
For production, create a separate WalletConnect project:
1. Create new project in WalletConnect Cloud
2. Use different Project ID for production
3. Advanced: Use different ID per environment

## Next Steps

1. ✅ Create `.env.local` with WalletConnect Project ID
2. ✅ Run `npm run dev` and test wallet connection
3. ✅ Visit http://localhost:3000
4. ✅ Try connecting with MetaMask or WalletConnect
5. ✅ Request test tokens from faucet

## Resources

- **WalletConnect**: https://cloud.walletconnect.com
- **Somnia Faucet**: https://faucet.somnia.network
- **Somnia Docs**: https://docs.somnia.network
- **Wagmi Config Docs**: https://wagmi.sh/docs/getting-started
