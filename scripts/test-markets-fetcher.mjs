import { ethers } from 'ethers'
import { readFileSync } from 'fs'

// Simulate what useMarketsFetcher does
const RPC_URL = 'https://dream-rpc.somnia.network'
const deployment = JSON.parse(readFileSync('./deployments/somnia_deployment.json', 'utf-8'))
const FACTORY_ADDRESS = deployment.contracts.factory.address

const FACTORY_ABI = [
  'function getMarketCount() public view returns (uint256)',
  'function getMarketAt(uint256 index) public view returns (address)',
]

async function testMarketsFetcher() {
  console.log('🧪 Testing Markets Fetcher Logic...\n')

  const provider = new ethers.JsonRpcProvider(RPC_URL)
  const factory = new ethers.Contract(FACTORY_ADDRESS, FACTORY_ABI, provider)

  try {
    console.log(`📍 Factory: ${FACTORY_ADDRESS}`)

    // Get market count
    const count = await factory.getMarketCount()
    console.log(`📊 Market Count: ${count}`)

    if (count === 0n) {
      console.log('\n✅ Factory working! No markets created yet (expected for fresh deployment)')
      console.log('\nNext steps:')
      console.log('1. Go to /markets/create page')
      console.log('2. Create a test market')
      console.log('3. Refresh /markets page to see it listed')
    } else {
      console.log(`\n🎉 Found ${count} markets!\n`)

      // Show first few markets
      for (let i = 0n; i < Math.min(count, 3n); i++) {
        const marketAddr = await factory.getMarketAt(i)
        console.log(`  Market ${i}: ${marketAddr}`)
      }
    }

    console.log('\n✅ Markets Fetcher logic working!')
  } catch (e) {
    console.error(`❌ Error: ${e.message}`)
    process.exit(1)
  }
}

testMarketsFetcher()
