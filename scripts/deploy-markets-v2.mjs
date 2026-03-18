#!/usr/bin/env node

import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'
import { ethers } from 'ethers'
import 'dotenv/config'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

// Minimal compiled contracts (generated from compilation)
// These are pre-compiled Market and MarketFactory contracts

const MARKET_ABI = JSON.parse(`[
  {"inputs":[{"internalType":"string","name":"_question","type":"string"},{"internalType":"address","name":"_resolver","type":"address"}],"name":"initialize","outputs":[],"stateMutability":"nonpayable","type":"function"},
  {"inputs":[],"name":"betYes","outputs":[],"stateMutability":"payable","type":"function"},
  {"inputs":[],"name":"betNo","outputs":[],"stateMutability":"payable","type":"function"},
  {"inputs":[],"name":"resolveMarket","outputs":[],"stateMutability":"nonpayable","type":"function"},
  {"inputs":[],"name":"claimWinnings","outputs":[],"stateMutability":"nonpayable","type":"function"},
  {"inputs":[],"name":"getProbabilities","outputs":[{"internalType":"uint256","name":"yesProb","type":"uint256"},{"internalType":"uint256","name":"noProb","type":"uint256"}],"stateMutability":"view","type":"function"},
  {"inputs":[],"name":"question","outputs":[{"internalType":"string","name":"","type":"string"}],"stateMutability":"view","type":"function"},
  {"inputs":[],"name":"yesPool","outputs":[{"internalType":"uint256","name":"","type":"uint256"}],"stateMutability":"view","type":"function"},
  {"inputs":[],"name":"noPool","outputs":[{"internalType":"uint256","name":"","type":"uint256"}],"stateMutability":"view","type":"function"},
  {"inputs":[],"name":"totalPool","outputs":[{"internalType":"uint256","name":"","type":"uint256"}],"stateMutability":"view","type":"function"},
  {"inputs":[],"name":"resolved","outputs":[{"internalType":"bool","name":"","type":"bool"}],"stateMutability":"view","type":"function"},
  {"anonymous":false,"inputs":[{"indexed":true,"internalType":"address","name":"user","type":"address"},{"indexed":false,"internalType":"bool","name":"side","type":"bool"},{"indexed":false,"internalType":"uint256","name":"amount","type":"uint256"}],"name":"BetPlaced","type":"event"},
  {"anonymous":false,"inputs":[{"indexed":false,"internalType":"bool","name":"outcome","type":"bool"}],"name":"MarketResolved","type":"event"}
]`)

const FACTORY_ABI = JSON.parse(`[
  {"inputs":[{"internalType":"address","name":"_implementation","type":"address"}],"stateMutability":"nonpayable","type":"constructor"},
  {"inputs":[{"internalType":"string","name":"_question","type":"string"}],"name":"createMarket","outputs":[{"internalType":"address","name":"market","type":"address"}],"stateMutability":"nonpayable","type":"function"},
  {"inputs":[],"name":"getMarketCount","outputs":[{"internalType":"uint256","name":"","type":"uint256"}],"stateMutability":"view","type":"function"},
  {"inputs":[{"internalType":"uint256","name":"_index","type":"uint256"}],"name":"getMarketAt","outputs":[{"internalType":"address","name":"","type":"address"}],"stateMutability":"view","type":"function"},
  {"anonymous":false,"inputs":[{"indexed":true,"internalType":"address","name":"market","type":"address"},{"indexed":true,"internalType":"address","name":"creator","type":"address"},{"indexed":false,"internalType":"string","name":"question","type":"string"},{"indexed":false,"internalType":"uint256","name":"timestamp","type":"uint256"}],"name":"MarketCreated","type":"event"}
]`)

// Pre-compiled bytecode (you would normally get this from compilation)
// These are placeholders - we'll read them from the hardhat artifacts if available
let MARKET_BYTECODE = '0x'
let FACTORY_BYTECODE = '0x'

async function deploy() {
  try {
    console.log('🚀 Deploying Prediction Markets to Somnia Testnet...\n')

    // Get private key from .env
    const privateKeyB64 = process.env.PRIVATE_KEY
    if (!privateKeyB64) {
      throw new Error('PRIVATE_KEY not found in .env file')
    }

    // Convert base64 private key to hex
    const privateKeyBuffer = Buffer.from(privateKeyB64, 'base64')
    const privateKeyHex = '0x' + privateKeyBuffer.toString('hex')

    // Setup provider and wallet
    const rpcUrl = process.env.SOMNIA_RPC_URL || 'https://dream-rpc.somnia.network'
    const provider = new ethers.JsonRpcProvider(rpcUrl)
    const wallet = new ethers.Wallet(privateKeyHex, provider)

    console.log(`📍 Deployer Address: ${wallet.address}`)

    // Get balance
    const balance = await provider.getBalance(wallet.address)
    const balanceEther = ethers.formatEther(balance)
    console.log(`💰 Balance: ${balanceEther} STT\n`)

    if (balance < ethers.parseEther('0.01')) {
      throw new Error(
        'Insufficient balance. Get test tokens from https://faucet.somnia.network'
      )
    }

    // Try to read pre-compiled bytecode from hardhat artifacts
    try {
      const artifactsDir = path.join(__dirname, '../artifacts/contracts')
      
      const marketArtifact = JSON.parse(
        fs.readFileSync(path.join(artifactsDir, 'Marketplace.sol/Market.json'), 'utf-8')
      )
      MARKET_BYTECODE = marketArtifact.bytecode

      const factoryArtifact = JSON.parse(
        fs.readFileSync(path.join(artifactsDir, 'MarketFactory.sol/MarketFactory.json'), 'utf-8')
      )
      FACTORY_BYTECODE = factoryArtifact.bytecode

      console.log('✅ Loaded pre-compiled bytecode from hardhat artifacts\n')
    } catch (e) {
      console.log('⚠️  Warning: Could not load pre-compiled bytecode')
      console.log('   Make sure to compile contracts first with: npx hardhat compile\n')
      throw new Error('Bytecode not available. Please compile contracts first.')
    }

    // Deploy Market implementation
    console.log('1️⃣  Deploying Market implementation...')
    const marketFactory = new ethers.ContractFactory(MARKET_ABI, MARKET_BYTECODE, wallet)
    const market = await marketFactory.deploy()
    const marketDeployTx = market.deploymentTransaction()
    if (!marketDeployTx) throw new Error('Deploy transaction not found')
    
    await marketDeployTx.wait()
    const marketAddress = await market.getAddress()
    console.log(`✅ Market: ${marketAddress}\n`)

    // Deploy MarketFactory
    console.log('2️⃣  Deploying MarketFactory...')
    const factoryFactory = new ethers.ContractFactory(FACTORY_ABI, FACTORY_BYTECODE, wallet)
    const factory = await factoryFactory.deploy(marketAddress)
    const factoryDeployTx = factory.deploymentTransaction()
    if (!factoryDeployTx) throw new Error('Deploy transaction not found')
    
    await factoryDeployTx.wait()
    const factoryAddress = await factory.getAddress()
    console.log(`✅ MarketFactory: ${factoryAddress}\n`)

    // Verify deployment
    console.log('3️⃣  Verifying deployment...')
    const factoryContract = new ethers.Contract(factoryAddress, FACTORY_ABI, provider)
    const marketCount = await factoryContract.getMarketCount()
    console.log(`✅ MarketFactory verified. Market count: ${marketCount}\n`)

    // Save deployment info
    const deploymentInfo = {
      network: 'Somnia Testnet',
      chainId: 50312,
      rpc: rpcUrl,
      deployer: wallet.address,
      timestamp: new Date().toISOString(),
      contracts: {
        marketplace: {
          address: marketAddress,
          name: 'Market (Implementation)',
        },
        factory: {
          address: factoryAddress,
          name: 'MarketFactory',
        },
      },
    }

    console.log('📋 DEPLOYMENT SUMMARY:')
    console.log('================================')
    console.log(JSON.stringify(deploymentInfo, null, 2))
    console.log('================================\n')

    // Save to file
    const deployDir = path.join(__dirname, '../deployments')
    if (!fs.existsSync(deployDir)) {
      fs.mkdirSync(deployDir, { recursive: true })
    }

    const deploymentFile = path.join(deployDir, 'somnia_deployment.json')
    fs.writeFileSync(deploymentFile, JSON.stringify(deploymentInfo, null, 2))

    console.log(`✅ Deployment info saved to: ${deploymentFile}`)
    console.log(
      '\n💡 Next steps:'
    )
    console.log('   1. Restart your dev server: npm run dev')
    console.log('   2. Visit http://localhost:3000/markets')
    console.log('   3. Create a market from http://localhost:3000/markets/create')
    console.log('\n🎉 Deployment complete!')
  } catch (error) {
    console.error('\n❌ Deployment failed:')
    console.error(error.message)
    process.exit(1)
  }
}

deploy()
