#!/usr/bin/env node

/**
 * Deployment Script v4 - Direct Solc Compilation
 * Reads Solidity files and compiles with solc directly
 */

import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'
import solc from 'solc'
import { ethers } from 'ethers'
import 'dotenv/config'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

// OpenZeppelin stubs (simplified versions for compilation)
const OPENZEPPELIN_STUBS = {
  'Ownable.sol': `
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

abstract contract Ownable {
  address public owner;
  
  constructor() {
    owner = msg.sender;
  }
  
  modifier onlyOwner() {
    require(msg.sender == owner, "Not owner");
    _;
  }
  
  function _transferOwnership(address newOwner) internal {
    owner = newOwner;
  }
}
  `,

  'ReentrancyGuard.sol': `
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

abstract contract ReentrancyGuard {
  uint256 private locked = 1;
  
  modifier nonReentrant() {
    require(locked == 1, "Reentrancy");
    locked = 2;
    _;
    locked = 1;
  }
}
  `,

  'Initializable.sol': `
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

abstract contract Initializable {
  uint8 private _initialized = 0;
  
  modifier initializer() {
    require(_initialized == 0, "Already initialized");
    _initialized = 1;
    _;
  }
}
  `,

  'Clones.sol': `
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

library Clones {
  function clone(address implementation) internal returns (address instance) {
    assembly {
      let ptr := mload(0x40)
      mstore(ptr, 0x3d602d80600a3d3981f3363d3d373d3d3d363d73000000000000000000000000)
      mstore(add(ptr, 0x0a), shl(0x60, implementation))
      mstore(add(ptr, 0x1e), 0x5af43d82803e903d91602b57fd5bf30000000000000000000000000000000000)
      instance := create(0, ptr, 0x37)
    }
  }
}
  `,
}

async function compileContracts() {
  console.log('📖 Compiling contracts with solc...\n')

  const marketSource = fs.readFileSync(
    path.join(__dirname, '../contracts/Marketplace.sol'),
    'utf-8'
  )

  const marketFactorySource = fs.readFileSync(
    path.join(__dirname, '../contracts/MarketFactory.sol'),
    'utf-8'
  )

  // Create input with OpenZeppelin stubs
  const sources = {
    'Marketplace.sol': { content: marketSource },
    'MarketFactory.sol': { content: marketFactorySource },
  }

  // Add OpenZeppelin stubs
  Object.keys(OPENZEPPELIN_STUBS).forEach((file) => {
    sources[`@openzeppelin/contracts/access/${file}`] = { content: OPENZEPPELIN_STUBS['Ownable.sol'] }
    sources[`@openzeppelin/contracts/security/${file}`] = { content: OPENZEPPELIN_STUBS['ReentrancyGuard.sol'] }
    sources[`@openzeppelin/contracts/proxy/utils/${file}`] = { content: OPENZEPPELIN_STUBS['Initializable.sol'] }
    sources[`@openzeppelin/contracts/proxy/${file}`] = { content: OPENZEPPELIN_STUBS['Clones.sol'] }
  })

  const input = {
    language: 'Solidity',
    sources: {
      'Marketplace.sol': { content: marketSource },
      'MarketFactory.sol': { content: marketFactorySource },
      '@openzeppelin/contracts/access/Ownable.sol': { content: OPENZEPPELIN_STUBS['Ownable.sol'] },
      '@openzeppelin/contracts/security/ReentrancyGuard.sol': { content: OPENZEPPELIN_STUBS['ReentrancyGuard.sol'] },
      '@openzeppelin/contracts/proxy/utils/Initializable.sol': { content: OPENZEPPELIN_STUBS['Initializable.sol'] },
      '@openzeppelin/contracts/proxy/Clones.sol': { content: OPENZEPPELIN_STUBS['Clones.sol'] },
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

  // Custom findImports function
  const findImports = (importPath) => {
    if (OPENZEPPELIN_STUBS[importPath.split('/').pop()]) {
      return { contents: OPENZEPPELIN_STUBS[importPath.split('/').pop()] }
    }
    if (input.sources[importPath]) {
      return { contents: input.sources[importPath].content }
    }
    return { error: `File not found: ${importPath}` }
  }

  const output = JSON.parse(solc.compile(JSON.stringify(input), { import: findImports }))

  if (output.errors && output.errors.length > 0) {
    const errors = output.errors.filter((e) => e.severity === 'error')
    if (errors.length > 0) {
      console.error('❌ Compilation errors:')
      errors.forEach((error) => {
        const location = error.sourceLocation?.file ? ` in ${error.sourceLocation.file}` : ''
        console.error(`  - ${error.message}${location}`)
      })
      throw new Error('Compilation failed')
    }
  }

  console.log('✅ Compilation successful\n')

  return {
    market: output.contracts['Marketplace.sol'].Market,
    factory: output.contracts['MarketFactory.sol'].MarketFactory,
  }
}

async function deploy() {
  try {
    console.log('🚀 Deploying Reactly Markets to Somnia Testnet...\n')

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

    if (balance < ethers.parseEther('0.05')) {
      throw new Error(
        `Insufficient balance (${balanceEther} STT). Need at least 0.05 STT. Get tokens from https://faucet.somnia.network`
      )
    }

    // Compile contracts
    const { market: marketCompiled, factory: factoryCompiled } = await compileContracts()

    const marketABI = JSON.parse(marketCompiled.abi)
    const marketBytecode = '0x' + marketCompiled.evm.bytecode.object

    const factoryABI = JSON.parse(factoryCompiled.abi)
    const factoryBytecode = '0x' + factoryCompiled.evm.bytecode.object

    // Deploy Market implementation
    console.log('1️⃣  Deploying Market implementation...')
    const marketFactory = new ethers.ContractFactory(marketABI, marketBytecode, wallet)
    const market = await marketFactory.deploy()
    const marketDeployTx = market.deploymentTransaction()
    if (!marketDeployTx) throw new Error('Market deployment failed')

    const marketReceipt = await marketDeployTx.wait()
    const marketAddress = await market.getAddress()
    console.log(`✅ Market deployed: ${marketAddress}`)
    console.log(`   Gas used: ${marketReceipt?.gasUsed.toString()}\n`)

    // Deploy MarketFactory with Market implementation address
    console.log('2️⃣  Deploying MarketFactory with Market implementation...')
    const factoryFactory = new ethers.ContractFactory(factoryABI, factoryBytecode, wallet)
    const factory = await factoryFactory.deploy(marketAddress)
    const factoryDeployTx = factory.deploymentTransaction()
    if (!factoryDeployTx) throw new Error('Factory deployment failed')

    const factoryReceipt = await factoryDeployTx.wait()
    const factoryAddress = await factory.getAddress()
    console.log(`✅ MarketFactory deployed: ${factoryAddress}`)
    console.log(`   Gas used: ${factoryReceipt?.gasUsed.toString()}\n`)

    // Verify deployment
    console.log('3️⃣  Verifying deployment...')
    const factoryContract = new ethers.Contract(factoryAddress, factoryABI, provider)
    
    try {
      const marketCount = await factoryContract.getMarketCount()
      console.log(`✅ MarketFactory verified!`)
      console.log(`   Current markets: ${marketCount}\n`)
    } catch (verifyErr) {
      console.log(`⚠️  Warning: Could not verify getMarketCount()`)
      console.log(`   Error: ${verifyErr.message}\n`)
    }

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
    console.log(''.padEnd(50, '='))
    console.log(JSON.stringify(deploymentInfo, null, 2))
    console.log(''.padEnd(50, '='))
    console.log('')

    // Save to file
    const deployDir = path.join(__dirname, '../deployments')
    if (!fs.existsSync(deployDir)) {
      fs.mkdirSync(deployDir, { recursive: true })
    }

    const deploymentFile = path.join(deployDir, 'somnia_deployment.json')
    fs.writeFileSync(deploymentFile, JSON.stringify(deploymentInfo, null, 2))

    console.log(`✅ Deployment config saved to: ${deploymentFile}\n`)

    console.log('💡 Next steps:')
    console.log('   1. Restart dev server: npm run dev')
    console.log('   2. Visit http://localhost:3000/markets')
    console.log('   3. Create markets from create page')
    console.log('\n🎉 Deployment complete!\n')
  } catch (error) {
    console.error('\n❌ Deployment failed:')
    console.error(`Error: ${error.message}`)
    if (error.code) console.error(`Code: ${error.code}`)
    process.exit(1)
  }
}

deploy()
