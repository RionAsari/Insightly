#!/usr/bin/env node

import solc from 'solc'
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'
import { ethers } from 'ethers'
import 'dotenv/config'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

async function compileContracts() {
  console.log('📖 Compiling Prediction Market Contracts...\n')

  const marketplaceSource = fs.readFileSync(
    path.join(__dirname, '../contracts/Marketplace.sol'),
    'utf-8'
  )

  const marketFactorySource = fs.readFileSync(
    path.join(__dirname, '../contracts/MarketFactory.sol'),
    'utf-8'
  )

  const input = {
    language: 'Solidity',
    sources: {
      'Marketplace.sol': { content: marketplaceSource },
      'MarketFactory.sol': { content: marketFactorySource },
    },
    settings: {
      optimizer: { enabled: true, runs: 200 },
      outputSelection: {
        '*': {
          '*': ['abi', 'evm.bytecode'],
        },
      },
    },
  }

  const output = JSON.parse(solc.compile(JSON.stringify(input)))

  if (output.errors) {
    console.error('❌ Compilation errors:')
    output.errors.forEach((error) => console.error(error.message))
    throw new Error('Compilation failed')
  }

  return {
    market: output.contracts['Marketplace.sol'].Market,
    factory: output.contracts['MarketFactory.sol'].MarketFactory,
  }
}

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
    console.log(`💰 Balance: ${ethers.formatEther(balance)} STT\n`)

    if (balance < ethers.parseEther('0.01')) {
      throw new Error(
        'Insufficient balance. Get test tokens from https://faucet.somnia.network'
      )
    }

    // Compile contracts
    const { market: marketCompiled, factory: factoryCompiled } = await compileContracts()

    const marketABI = JSON.parse(marketCompiled.abi)
    const marketBytecode = marketCompiled.evm.bytecode.object

    const factoryABI = JSON.parse(factoryCompiled.abi)
    const factoryBytecode = factoryCompiled.evm.bytecode.object

    // Deploy Market implementation
    console.log('1️⃣  Deploying Market implementation...')
    const marketFactory = new ethers.ContractFactory(marketABI, marketBytecode, wallet)
    const market = await marketFactory.deploy()
    await market.waitForDeployment()
    const marketAddress = await market.getAddress()
    console.log(`✅ Market: ${marketAddress}\n`)

    // Deploy MarketFactory
    console.log('2️⃣  Deploying MarketFactory...')
    const factoryFactory = new ethers.ContractFactory(factoryABI, factoryBytecode, wallet)
    const factory = await factoryFactory.deploy(marketAddress)
    await factory.waitForDeployment()
    const factoryAddress = await factory.getAddress()
    console.log(`✅ MarketFactory: ${factoryAddress}\n`)

    // Verify deployment
    console.log('3️⃣  Verifying deployment...')
    const marketCount = await factory.getMarketCount()
    console.log(`✅ MarketFactory active. Market count: ${marketCount}\n`)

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
