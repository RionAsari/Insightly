# Somnia MarketFactory Smart Contracts

This directory contains the smart contracts for the Somnia Marketplace system.

## Contracts

### MarketFactory.sol
Factory contract for creating and managing marketplace instances using the clone pattern.

**Key Features:**
- Uses OpenZeppelin's minimal proxy (Clones) for gas-efficient marketplace creation
- Tracks created marketplaces and their creators
- Owner-controlled implementation updates
- Disable functionality for malicious marketplaces

**Key Functions:**
- `createMarketplace(name, feePercentage, feeRecipient)` - Creates new marketplace
- `updateImplementation(newImplementation)` - Admin function
- `getCreatedMarketplaces(user)` - Get user's created marketplaces

### Marketplace.sol
Individual marketplace contract for listing and selling items.

**Key Features:**
- List items for sale with IPFS metadata URIs
- Purchase items with automatic fee splitting
- Price updates and listing cancellation
- Marketplace statistics tracking
- Reentrancy protection

**Key Functions:**
- `listItem(itemUri, price)` - Create new listing
- `buyItem(listingId)` - Purchase listing
- `cancelListing(listingId)` - Remove listing
- `updatePrice(listingId, newPrice)` - Update price
- `getSellerListings(seller)` - Get all active listings by seller

## Deployment

### Prerequisites
```bash
npm install
```

### Environment Setup
Create a `.env` file:
```
SOMNIA_RPC_URL=https://dream-rpc.somnia.network
PRIVATE_KEY=your_private_key_here
MARKETPLACE_FEE_PERCENTAGE=250
FEE_RECIPIENT_ADDRESS=your_address_here
```

### Compile Contracts
```bash
npx hardhat compile
```

### Deploy to Somnia Testnet
```bash
npx hardhat run scripts/deploy.ts --network somnia
```

### Run Tests
```bash
npx hardhat test
```

## Contract Architecture

```
MarketFactory (Proxy Pattern)
    ↓
    ├→ Marketplace Implementation (Template)
    └→ Creates Clones of → Marketplace Instances
        ├→ Marketplace Instance 1
        ├→ Marketplace Instance 2
        └→ Marketplace Instance N
```

## Security Considerations

1. **Reentrancy Protection**: `ReentrancyGuard` used on `buyItem()`
2. **Fee Limits**: Maximum fee percentage is 50%
3. **Access Control**: Factory operations restricted to owner
4. **Implementation Proxy**: Minimal proxy reduces deployment gas costs

## Integration with Frontend

Once deployed, import contract ABIs:

```typescript
import MarketFactoryABI from './artifacts/contracts/MarketFactory.sol/MarketFactory.json';
import MarketplaceABI from './artifacts/contracts/Marketplace.sol/Marketplace.json';

// Create wagmi contracts config
const contracts = {
  marketFactory: {
    address: FACTORY_ADDRESS,
    abi: MarketFactoryABI.abi,
  },
  marketplace: {
    address: MARKETPLACE_INSTANCE,
    abi: MarketplaceABI.abi,
  },
};
```

## Gas Optimization

- Minimal proxy pattern saves ~95% gas on marketplace creation
- Optimized storage layout 
- Function selector optimization for frequently-called functions

## Testnet Faucet

Get test STT tokens: https://faucet.somnia.network

## Block Explorer

View transactions: https://explorer.somnia.network

---

**Note**: These contracts are for the Somnia Hackaton. Ensure thorough testing and audits before mainnet deployment.
