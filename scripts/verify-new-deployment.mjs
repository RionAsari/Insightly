import { ethers } from 'ethers'
import { readFileSync } from 'fs'

const RPC_URL = 'https://dream-rpc.somnia.network'
const CHAIN_ID = 50312

// Load deployment config
const deployment = JSON.parse(readFileSync('./deployments/somnia_deployment.json', 'utf-8'))
const FACTORY_ADDRESS = deployment.contracts.factory.address
const MARKET_ADDRESS = deployment.contracts.marketplace.address

// Simple ABIs
const FACTORY_ABI = [
  'function getMarketCount() public view returns (uint256)',
  'function getMarketAt(uint256 index) public view returns (address)',
  'function createMarket(string memory question) external returns (address)',
]

const MARKET_ABI = [
  'function question() public view returns (string memory)',
  'function totalPool() public view returns (uint256)',
  'function yesPool() public view returns (uint256)',
  'function noPool() public view returns (uint256)',
  'function isResolved() public view returns (bool)',
  'function outcome() public view returns (uint8)',
]

async function verify() {
  console.log('🔍 Verifying Deployment...\n')
  console.log(`Chain ID: ${CHAIN_ID}`)
  console.log(`RPC: ${RPC_URL}`)
  console.log(`Factory: ${FACTORY_ADDRESS}`)
  console.log(`Market: ${MARKET_ADDRESS}\n`)

  const provider = new ethers.JsonRpcProvider(RPC_URL)

  try {
    // Check factory
    console.log('📦 Factory Contract:')
    const factory = new ethers.Contract(FACTORY_ADDRESS, FACTORY_ABI, provider)

    const count = await factory.getMarketCount()
    console.log(`  ✅ getMarketCount() = ${count}`)

    const code = await provider.getCode(FACTORY_ADDRESS)
    console.log(`  ✅ Contract code size: ${code.length / 2} bytes`)

    // Check market implementation
    console.log('\n📚 Market Implementation:')
    const implementationCode = await provider.getCode(MARKET_ADDRESS)
    console.log(`  ✅ Contract code size: ${implementationCode.length / 2} bytes`)

    if (count > 0n) {
      console.log('\n📊 Sample Market:')
      const marketAddr = await factory.getMarketAt(0n)
      const market = new ethers.Contract(marketAddr, MARKET_ABI, provider)
      try {
        const question = await market.question()
        const pool = await market.totalPool()
        console.log(`  Question: ${question}`)
        console.log(`  Total Pool: ${ethers.formatEther(pool)} STT`)
      } catch (e) {
        console.log(`  ⚠️  Could not read: ${e.message}`)
      }
    }

    console.log('\n✅ Verification Passed!\n')
  } catch (e) {
    console.error(`❌ Verification failed: ${e.message}\n`)
    process.exit(1)
  }
}

verify()
