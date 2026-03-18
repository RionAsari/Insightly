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

const FACTORY_ADDRESS = '0xb2F0721C8ce7c1343a27c3e03DeeE15C2dE81F66'

async function checkDeployment() {
  try {
    console.log('Checking contract at:', FACTORY_ADDRESS)
    
    // Check if code exists at address
    const code = await client.getCode({ address: FACTORY_ADDRESS })
    console.log('Code at address:', code ? `${code.length} bytes` : 'NO CODE (contract not deployed)')
    
    if (!code || code === '0x') {
      console.log('\n❌ MarketFactory is NOT deployed at this address!')
      console.log('You need to deploy the contracts first.')
      return
    }
    
    console.log('✅ Contract code found. Trying to call getMarketCount...')
    
    // Try to call getMarketCount
    const MarketFactoryABI = [
      {
        inputs: [],
        name: 'getMarketCount',
        outputs: [{ internalType: 'uint256', name: '', type: 'uint256' }],
        stateMutability: 'view',
        type: 'function',
      },
    ]
    
    const result = await client.readContract({
      address: FACTORY_ADDRESS,
      abi: MarketFactoryABI,
      functionName: 'getMarketCount',
    })
    
    console.log('✅ getMarketCount() returned:', result.toString())
  } catch (error) {
    console.error('❌ Error:', error.message)
  }
}

checkDeployment()
