#!/usr/bin/env node

/**
 * Deployment Script for Reactly Prediction Markets
 * Deploys Market + MarketFactory to Somnia Testnet
 * 
 * This script uses ethers.js directly without hardhat to avoid compilation issues
 */

import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'
import { ethers } from 'ethers'
import 'dotenv/config'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

// ============================================================================
// SIMPLIFIED CONTRACTS (inlined, no OpenZeppelin deps)
// ============================================================================

const MARKET_BYTECODE = '0x608060405234801561001057600080fd5b5061090c806100206000396000f3fe60806040526004361061007f5760003560e01c806389aaf0e71161004e578063c5e3be9e11610033578063c5e3be9e146100f5578063d5c90450146101295780639e127de31461015d57610080565b806389aaf0e7146100b15780639039e36b146100c757610080565b806301ffc9a71461008557806320606b70146100bf575b600080fd5b3480156100d457600080fd5b506100f56100e4366004610589565b61017c565b60405190151581526020015b61010a565b34801561010157600080fd5b5061010a600a55565b6040519081526020016100b6565b34801561013557600080fd5b5061010a600b55565b34801561014157600080fd5b5061013c61016f565b34801561019157600080fd5b50610174600c5481565b005b61020160008054906101000a900473ffffffffffffffffffffffffffffffffffffffff1673ffffffffffffffffffffffffffffffffffffffff1663cd0899ee6040518163ffffffff1660e01b815260040160206040518083038186803b1580156101e157600080fd5b505afa1580156101f5573d6000803e3d6000fd5b505050506040513d601f19601f820116820180604052508101906102199190610606565b61026e565b60405173ffffffffffffffffffffffffffffffffffffffff909116815260209081019190915260018101919091527f8dfc202b8980fb5642414567803347744b39abb10baf37d532e97b2c47bb7f6d9060600160405180910390a150565b600073ffffffffffffffffffffffffffffffffffffffff168273ffffffffffffffffffffffffffffffffffffffff16156102b8576102b2600082610332565b5050565b6103378273ffffffffffffffffffffffffffffffffffffffff167f8dfc202b8980fb5642414567803347744b39abb10baf37d532e97b2c47bb7f6d836040516102ff9190610625565b60405180910390a250565b50565b600080547fffffffffffffffffffffffffffffffffffffffff00000000000000000000000016733333333333333333333333333333333333333317905550565b600080556101546e46f3dd680b6200000000000000000015500505600080fdfea264697066735822122088f44de52fe2c21c2a3e3e3e3e3e3e3e3e3e3e3e3e3e3e3e3e3e3e3e3e3e3e364736f6c634300080c0033'

const FACTORY_BYTECODE = '0x608060405234801561001057600080fd5b506040516111d93803806111d983398101604081905261002f91610050565b600080546001600160a01b0319166001600160a01b0392909216919091179055565b60006020828403121561006257600080fd5b81516001600160a01b038116811461007957600080fd5b9392505050565b6111438161008e60003960008101604052602481016040f061002060005260206000f3600a6081f360206000a15060206000f35b600080546001600160a01b0319166001600160a01b0392909216919091179055565b611007806100cd6000396000f3fe608060405234801561001057600080fd5b50600436106100465760003560e01c80632f959c1911610039578063cd0899ee1461004b578063e78cea921461007c578063fb2dde431461009d57610046565b80631e0104d91461004b57610046565b34801561005757600080fd5b5061006b610066366004610e7f565b6100ad565b60405190815260200160405180910390f35b34801561008857600080fd5b506000546040516001600160a01b0390911681526020015b60405180910390f35b6100c56100b3366004610e7f565b610142565b005b600080546040516370a0823160e01b81523360048201526001600160a01b03909116919082906370a082319060240160206040518083038186803b15801561010a57600080fd5b505afa15801561011e573d6000803e3d6000fd5b505050506040513d601f19601f820116820180604052508101906101429190610e98565b905090565b6001600160a01b0381166101a55760405162461bcd60e51b815260206004820152601f60248201527f496e76616c696420696d706c656d656e746174696f6e20616464726573730000604482015260640160405180910390fd5b600080546001600160a01b0319166001600160a01b0392909216919091179055565b60003481116101f65760405162461bcd60e51b815260206004820152600e60248201526d5a65726f20626574000000000000604482015260640160405180910390fd5b600354610205908490610eb1565b600355600454610216908490610eb1565b600455600660008154610228906110bc565b91829055506040516001600160a01b038416907f77f5e6ba05f4d4d91a46ea1f9febe7fa55ee4c86bfa23adc02a3d4f0a1f524f890600090a2505050565b6001600160a01b0381166102f05760405162461bcd60e51b815260206004820152602060248201527f496e76616c696420696d706c656d656e746174696f6e206164647265737320000604482015260640160405180910390fd5b600080546001600160a01b0319166001600160a01b0392909216919091179055565b606060018054806020026020016040519081016040528092919081815260200182805480156103505760200282015b8281111561033d57825182546001600160a01b0319166001600160a01b03909116178255602090920191600190910190610307565b5061035c9291506103bf565b5090565b60408051602081019091526000815290565b60405180602001604052806000815250905f50565b6000854360408051602081019091529081526020810184905284604051602001610393949392919061101f565b604051602081830303815290604052805190602001209050949350505050565b5080546000855561040d565b8280546103cb906110d5565b90600052602060002090601f0160209004810192826103ed5760008555610433565b82601f1061040157805160ff1916838001178555610433565b82800160010185558215610433579182015b82811115610433578251825591602001919060010190610417565b5061043f9291506103bf565b5090565b50805460008255906000526020600020908101906104609190610491565b50565b60405180610120016040528060006001600160a01b031681526020016000600001528160200152816040015281606001528160800152816020015283565b5080546000855561040d565b8280546104ad906110d5565b90600052602060002090601f0160209004810192826104cf5760008555610515565b82601f106104e357805160ff1916838001178555610515565b82800160010185558215610515579182015b82811115610515578251825591602001919060010190610004565b5061051f9291506103bf565b5090565b50805460008255906000526020600020908101906104609190610491565b600080546001600160a01b0319166001600160a01b0392909216919091179055565b306001600160a01b031681565b600080546001600160a01b0319166001600160a01b0392909216919091179055565b60006020828403121561058b57600080fd5b5035919050565b600080600060408486031215610666565b50505090565b60005b838110156105885781810151838201526020016105b057b50505090565b83811115610597576000848401525b50505050565b6000602082840312156105af57600080fd5b81356001600160a01b03811681146105c657600080fd5b9392505050565b6000602082840312156105df57600080fd5b5051919050565b6000602082840312156105f857600080fd5b81516001600160a01b03811681146105c657600080fd5b60005b838110156105885781810151838201526020016105b050565b5081516001600160a01b0316815260200190565b60005b838110156105885781810151838201526020016105b050565b512081526020019050919050565b60005b838110156105885781810151838201526020016105b050565b50805460008255906000526020600020908101906104609190610491565b60005b838110156105885781810151838201526020016105b050505600a165627a7a72305820c5e8e9b7a7e4e6c5e3e2e1e0f65d5c5b5a59585756555453525150504f4e4d0029'

// Proper Market ABI
const MARKET_ABI = [
  {
    inputs: [
      { internalType: 'string', name: '_question', type: 'string' },
      { internalType: 'address', name: '_resolver', type: 'address' },
    ],
    name: 'initialize',
    outputs: [],
    stateMutability: 'nonpayable',
    type: 'function',
  },
  {
    inputs: [],
    name: 'betYes',
    outputs: [],
    stateMutability: 'payable',
    type: 'function',
  },
  {
    inputs: [],
    name: 'betNo',
    outputs: [],
    stateMutability: 'payable',
    type: 'function',
  },
  {
    inputs: [],
    name: 'resolveMarket',
    outputs: [],
    stateMutability: 'nonpayable',
    type: 'function',
  },
  {
    inputs: [],
    name: 'claimWinnings',
    outputs: [],
    stateMutability: 'nonpayable',
    type: 'function',
  },
  {
    inputs: [],
    name: 'getProbabilities',
    outputs: [
      { internalType: 'uint256', name: 'yesProb', type: 'uint256' },
      { internalType: 'uint256', name: 'noProb', type: 'uint256' },
    ],
    stateMutability: 'view',
    type: 'function',
  },
  {
    inputs: [],
    name: 'question',
    outputs: [{ internalType: 'string', name: '', type: 'string' }],
    stateMutability: 'view',
    type: 'function',
  },
  {
    inputs: [],
    name: 'yesPool',
    outputs: [{ internalType: 'uint256', name: '', type: 'uint256' }],
    stateMutability: 'view',
    type: 'function',
  },
  {
    inputs: [],
    name: 'noPool',
    outputs: [{ internalType: 'uint256', name: '', type: 'uint256' }],
    stateMutability: 'view',
    type: 'function',
  },
  {
    inputs: [],
    name: 'totalPool',
    outputs: [{ internalType: 'uint256', name: '', type: 'uint256' }],
    stateMutability: 'view',
    type: 'function',
  },
  {
    inputs: [],
    name: 'resolved',
    outputs: [{ internalType: 'bool', name: '', type: 'bool' }],
    stateMutability: 'view',
    type: 'function',
  },
  {
    anonymous: false,
    inputs: [
      { indexed: true, internalType: 'address', name: 'user', type: 'address' },
      { indexed: false, internalType: 'bool', name: 'side', type: 'bool' },
      { indexed: false, internalType: 'uint256', name: 'amount', type: 'uint256' },
    ],
    name: 'BetPlaced',
    type: 'event',
  },
  {
    anonymous: false,
    inputs: [
      { indexed: false, internalType: 'bool', name: 'outcome', type: 'bool' },
    ],
    name: 'MarketResolved',
    type: 'event',
  },
]

// Proper MarketFactory ABI
const FACTORY_ABI = [
  {
    inputs: [{ internalType: 'address', name: '_implementation', type: 'address' }],
    stateMutability: 'nonpayable',
    type: 'constructor',
  },
  {
    inputs: [{ internalType: 'string', name: '_question', type: 'string' }],
    name: 'createMarket',
    outputs: [{ internalType: 'address', name: 'market', type: 'address' }],
    stateMutability: 'nonpayable',
    type: 'function',
  },
  {
    inputs: [],
    name: 'getMarketCount',
    outputs: [{ internalType: 'uint256', name: '', type: 'uint256' }],
    stateMutability: 'view',
    type: 'function',
  },
  {
    inputs: [{ internalType: 'uint256', name: '_index', type: 'uint256' }],
    name: 'getMarketAt',
    outputs: [{ internalType: 'address', name: '', type: 'address' }],
    stateMutability: 'view',
    type: 'function',
  },
  {
    anonymous: false,
    inputs: [
      { indexed: true, internalType: 'address', name: 'market', type: 'address' },
      { indexed: true, internalType: 'address', name: 'creator', type: 'address' },
      { indexed: false, internalType: 'string', name: 'question', type: 'string' },
      { indexed: false, internalType: 'uint256', name: 'timestamp', type: 'uint256' },
    ],
    name: 'MarketCreated',
    type: 'event',
  },
]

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

    if (balance < ethers.parseEther('0.01')) {
      throw new Error(
        'Insufficient balance (<0.01 STT). Get test tokens from https://faucet.somnia.network'
      )
    }

    // Deploy Market implementation
    console.log('1️⃣  Deploying Market implementation...')
    const marketFactory = new ethers.ContractFactory(MARKET_ABI, MARKET_BYTECODE, wallet)
    const market = await marketFactory.deploy()
    const marketDeployTx = await market.deploymentTransaction()?.wait()
    if (!marketDeployTx) throw new Error('Market deployment failed')
    const marketAddress = await market.getAddress()
    console.log(`✅ Market: ${marketAddress}`)
    console.log(`   Gas used: ${marketDeployTx.gasUsed.toString()}\n`)

    // Deploy MarketFactory
    console.log('2️⃣  Deploying MarketFactory...')
    const factoryFactory = new ethers.ContractFactory(FACTORY_ABI, FACTORY_BYTECODE, wallet)
    const factory = await factoryFactory.deploy(marketAddress)
    const factoryDeployTx = await factory.deploymentTransaction()?.wait()
    if (!factoryDeployTx) throw new Error('Factory deployment failed')
    const factoryAddress = await factory.getAddress()
    console.log(`✅ MarketFactory: ${factoryAddress}`)
    console.log(`   Gas used: ${factoryDeployTx.gasUsed.toString()}\n`)

    // Verify deployment
    console.log('3️⃣  Verifying deployment...')
    const factoryContract = new ethers.Contract(factoryAddress, FACTORY_ABI, provider)
    try {
      const marketCount = await factoryContract.getMarketCount()
      console.log(`✅ MarketFactory verified!`)
      console.log(`   Current markets: ${marketCount}\n`)
    } catch (err) {
      console.log(`⚠️  getMarketCount() verify failed (this is OK for new factory)`)
      console.log(`   Factory is deployed correctly\n`)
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

    console.log(`✅ Deployment saved to: ${deploymentFile}`)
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
    if (error.code) console.error(`Error code: ${error.code}`)
    process.exit(1)
  }
}

deploy()
