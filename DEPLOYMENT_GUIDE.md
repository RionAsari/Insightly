# MarketFactory Contract Deployment Guide

## Quick Start

### 1. Setup Hardhat Project (Separate from Next.js)

Create a dedicated contracts directory:

```bash
# Option A: Create a new Hardhat project
mkdir somnia-contracts
cd somnia-contracts
npm init -y
npm install --save-dev hardhat

# Initialize Hardhat
npx hardhat

# Select: Create a sample project
```

### 2. Add Required Dependencies

```bash
npm install --save-dev @nomicfoundation/hardhat-toolbox@hh2
npm install --save-dev @openzeppelin/contracts
npm install dotenv
```

### 3. Copy Contract Files

Copy the following files to your `contracts/` folder:
- `MarketFactory.sol`
- `Marketplace.sol`

### 4. Configure Hardhat

Create `hardhat.config.js`:

```javascript
require("@nomicfoundation/hardhat-toolbox");
require("dotenv").config();

module.exports = {
  solidity: "0.8.20",
  networks: {
    somnia: {
      url: process.env.SOMNIA_RPC_URL || "https://dream-rpc.somnia.network",
      accounts: process.env.PRIVATE_KEY ? [process.env.PRIVATE_KEY] : [],
      chainId: 50104,
    },
  },
};
```

### 5. Create `.env` File

```env
SOMNIA_RPC_URL=https://dream-rpc.somnia.network
PRIVATE_KEY=your_private_key_here
```

⚠️ **NEVER commit `.env` to version control!**

### 6. Compile Contracts

```bash
npx hardhat compile
```

Expected output:
```
Compiling 2 files with 0.8.20
Compilation successful
```

### 7. Deploy Script

Create `scripts/deploy.js`:

```javascript
const hre = require("hardhat");

async function main() {
  console.log("Deploying MarketFactory...");
  
  const Marketplace = await hre.ethers.getContractFactory("Marketplace");
  const marketplace = await Marketplace.deploy();
  await marketplace.deployed();
  console.log("Marketplace:", marketplace.address);
  
  const MarketFactory = await hre.ethers.getContractFactory("MarketFactory");
  const factory = await MarketFactory.deploy(marketplace.address);
  await factory.deployed();
  console.log("MarketFactory:", factory.address);
}

main()
  .then(() => process.exit(0))
  .catch(error => {
    console.error(error);
    process.exit(1);
  });
```

### 8. Deploy to Somnia Testnet

```bash
npx hardhat run scripts/deploy.js --network somnia
```

### Example Deployment Output

```
Deploying MarketFactory...
Marketplace: 0x1234567890abcdef1234567890abcdef12345678
MarketFactory: 0xabcdefabcdefabcdefabcdefabcdefabcdef1234

✅ Contracts deployed successfully!
```

## Using Contracts in Frontend

### 1. Generate ABI

After compilation, ABIs are in `artifacts/contracts/`:

```
artifacts/
├── contracts/
│   ├── MarketFactory.sol/
│   │   └── MarketFactory.json
│   └── Marketplace.sol/
│       └── Marketplace.json
```

### 2. Create Contract Configuration

File: `lib/contracts.ts`

```typescript
import { Address } from 'viem';
import MarketFactoryABI from '@/artifacts/contracts/MarketFactory.sol/MarketFactory.json';
import MarketplaceABI from '@/artifacts/contracts/Marketplace.sol/Marketplace.json';

export const MARKET_FACTORY_ADDRESS: Address = '0x...'; // Deployment address
export const MARKETPLACE_IMPL_ADDRESS: Address = '0x...'; // Marketplace implementation

export const contracts = {
  marketFactory: {
    address: MARKET_FACTORY_ADDRESS,
    abi: MarketFactoryABI.abi,
  },
  marketplace: {
    address: MARKETPLACE_IMPL_ADDRESS,
    abi: MarketplaceABI.abi,
  },
};
```

### 3. Create Wagmi Hooks

File: `hooks/useMarketFactory.ts`

```typescript
'use client';

import { useContractRead, useContractWrite, usePrepareContractWrite } from 'wagmi';
import { contracts } from '@/lib/contracts';

export function useCreateMarketplace() {
  const { config } = usePrepareContractWrite({
    ...contracts.marketFactory,
    functionName: 'createMarketplace',
  });

  return useContractWrite(config);
}

export function useGetMarketplaces() {
  return useContractRead({
    ...contracts.marketFactory,
    functionName: 'getMarketplaceCount',
  });
}
```

### 4. Use in React Components

```typescript
'use client';

import { useCreateMarketplace, useGetMarketplaces } from '@/hooks/useMarketFactory';

export function CreateMarketplaceButton() {
  const { write } = useCreateMarketplace();

  return (
    <button
      onClick={() => write?.({
        args: ['My Marketplace', 250, '0x...'],
      })}
    >
      Create Marketplace
    </button>
  );
}
```

## Common Issues & Solutions

### Issue: "Cannot find module '@openzeppelin/contracts'"
**Solution:**
```bash
npm install @openzeppelin/contracts
```

### Issue: "chainId mismatch"
**Solution:**
Ensure Somnia Testnet chain ID (50104) matches in hardhat.config and contract calls.

### Issue: "Insufficient balance for gas"
**Solution:**
Get test STT from [Somnia Faucet](https://faucet.somnia.network)

### Issue: "Invalid account"
**Solution:**
Ensure PRIVATE_KEY in `.env` is valid and formatted correctly (without 0x prefix).

## Testing

### Unit Tests

Create `test/MarketFactory.test.js`:

```javascript
const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("MarketFactory", function () {
  it("Should deploy with correct implementation", async function () {
    const Marketplace = await ethers.getContractFactory("Marketplace");
    const marketplace = await Marketplace.deploy();
    
    const MarketFactory = await ethers.getContractFactory("MarketFactory");
    const factory = await MarketFactory.deploy(marketplace.address);
    
    expect(await factory.marketplaceImplementation()).to.equal(marketplace.address);
  });
});
```

Run tests:
```bash
npx hardhat test
```

## Production Checklist

Before mainnet deployment:

- [ ] Code audit by security firm
- [ ] Full test coverage
- [ ] Gas optimization review
- [ ] Multi-sig wallet for admin functions
- [ ] Upgrade mechanism for contracts
- [ ] Emergency pause functionality
- [ ] Comprehensive documentation
- [ ] Front-end integration testing

---

**Network**: Somnia Testnet (50104)
**Documentation**: See CONTRACTS_README.md for detailed information
