import { createPublicClient, http } from 'viem'
import { defineChain } from 'viem'

const somnia = defineChain({
  id: 50312,
  name: 'Somnia Testnet',
  nativeCurrency: { name: 'Somnia', symbol: 'STT', decimals: 18 },
  rpcUrls: {
    default: { http: ['https://dream-rpc.somnia.network'] },
  },
})

const client = createPublicClient({
  chain: somnia,
  transport: http('https://dream-rpc.somnia.network'),
})

async function checkBothContracts() {
  const FACTORY_ADDRESS = '0xb2F0721C8ce7c1343a27c3e03DeeE15C2dE81F66'
  const MARKETPLACE_ADDRESS = '0x555ab438bFB96BC20817fEB161708f7e8A2937fC'

  console.log('Checking both deployed contracts...\n')

  // Check Factory
  console.log('📋 FACTORY at', FACTORY_ADDRESS)
  const factoryCode = await client.getCode({ address: FACTORY_ADDRESS })
  console.log('  Code:', factoryCode ? `${factoryCode.length} bytes` : 'NO CODE')

  // Check Marketplace  
  console.log('\n📋 MARKETPLACE at', MARKETPLACE_ADDRESS)
  const marketplaceCode = await client.getCode({ address: MARKETPLACE_ADDRESS })
  console.log('  Code:', marketplaceCode ? `${marketplaceCode.length} bytes` : 'NO CODE')

  // Try to call question() on marketplace (Market contract function)
  if (marketplaceCode && marketplaceCode !== '0x') {
    try {
      const MarketABI = [
        {
          inputs: [],
          name: 'question',
          outputs: [{ internalType: 'string', name: '', type: 'string' }],
          stateMutability: 'view',
          type: 'function',
        },
      ]
      const result = await client.readContract({
        address: MARKETPLACE_ADDRESS,
        abi: MarketABI,
        functionName: 'question',
      })
      console.log('  ✅ question() returned:', result)
    } catch (e) {
      console.log('  ❌ question() failed:', e.message.substring(0, 80))
    }
  }
}

checkBothContracts()
