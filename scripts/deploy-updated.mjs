#!/usr/bin/env node

/**
 * Deployment Script - Updated Contracts with Schedule Support
 * Deploys Market and MarketFactory contracts with marketOpenTime and marketCloseTime support
 */

import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'
import { ethers } from 'ethers'
import 'dotenv/config'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

// Read contract ABIs
const marketABI = JSON.parse(fs.readFileSync(path.join(__dirname, '../app/abi/Market.json'), 'utf8'))
const factoryABI = JSON.parse(fs.readFileSync(path.join(__dirname, '../app/abi/MarketFactory.json'), 'utf8'))

// Read contract bytecode from artifacts
const marketArtifact = JSON.parse(fs.readFileSync(path.join(__dirname, '../artifacts/contracts/Marketplace.sol/Market.json'), 'utf8'))
const factoryArtifact = JSON.parse(fs.readFileSync(path.join(__dirname, '../artifacts/contracts/MarketFactory.sol/MarketFactory.json'), 'utf8'))

const SOMNIA_RPC = process.env.SOMNIA_RPC_URL || 'https://dream-rpc.somnia.network'
const PRIVATE_KEY = process.env.PRIVATE_KEY
const OUTPUT_FILE = path.join(__dirname, '../deployments/somnia_deployment.json')

async function deploy() {
  if (!PRIVATE_KEY) {
    throw new Error('PRIVATE_KEY not found in environment variables')
  }

  console.log('🚀 Starting deployment...')
  console.log(`📡 RPC: ${SOMNIA_RPC}`)

  const provider = new ethers.JsonRpcProvider(SOMNIA_RPC)
  const signer = new ethers.Wallet(PRIVATE_KEY, provider)
  
  console.log(`👤 Wallet: ${signer.address}`)

  // Check balance
  const balance = await provider.getBalance(signer.address)
  console.log(`💰 Balance: ${ethers.formatEther(balance)} SOL`)

  if (balance === 0n) {
    throw new Error('Insufficient balance for deployment')
  }

  try {
    // Deploy Market implementation
    console.log('\n📦 Deploying Market contract...')
    const marketFactory = new ethers.ContractFactory(marketABI, marketArtifact.bytecode, signer)
    const market = await marketFactory.deploy()
    await market.waitForDeployment()
    const marketAddress = await market.getAddress()
    console.log(`✅ Market deployed to: ${marketAddress}`)

    // Deploy MarketFactory
    console.log('\n📦 Deploying MarketFactory contract...')
    const factoryFactory = new ethers.ContractFactory(factoryABI, factoryArtifact.bytecode, signer)
    const factory = await factoryFactory.deploy(marketAddress)
    await factory.waitForDeployment()
    const factoryAddress = await factory.getAddress()
    console.log(`✅ MarketFactory deployed to: ${factoryAddress}`)

    // Save deployment info
    const deploymentInfo = {
      timestamp: new Date().toISOString(),
      network: 'somnia',
      rpc: SOMNIA_RPC,
      deployer: signer.address,
      market: {
        address: marketAddress,
        abi: 'Market.json'
      },
      factory: {
        address: factoryAddress,
        abi: 'MarketFactory.json'
      }
    }

    // Ensure deployments directory exists
    const deploymentsDir = path.dirname(OUTPUT_FILE)
    if (!fs.existsSync(deploymentsDir)) {
      fs.mkdirSync(deploymentsDir, { recursive: true })
    }

    fs.writeFileSync(OUTPUT_FILE, JSON.stringify(deploymentInfo, null, 2))
    console.log(`\n📄 Deployment info saved to: ${OUTPUT_FILE}`)

    console.log('\n✨ Deployment successful!')
    console.log(`\n📋 Summary:`)
    console.log(`   Market: ${marketAddress}`)
    console.log(`   Factory: ${factoryAddress}`)
    console.log(`\n⚠️  Update lib/contracts.ts with:`)
    console.log(`   export const MARKET_FACTORY_ADDRESS = '${factoryAddress}' as const;`)

    return { marketAddress, factoryAddress }
  } catch (error) {
    console.error('❌ Deployment failed:', error.message)
    process.exit(1)
  }
}

deploy()
