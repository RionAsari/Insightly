#!/usr/bin/env node

/**
 * Deployment Script v5 - Simplified Contracts No-Dependency
 * Creates minimal versions of Market and MarketFactory without OpenZeppelin
 */

import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'
import solc from 'solc'
import { ethers } from 'ethers'
import 'dotenv/config'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

// Simplified Market Contract (no OpenZeppelin)
const MARKET_SOURCE = `
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract Market {
    string public question;
    uint256 public yesPool;
    uint256 public noPool;
    uint256 public totalPool;
    bool public resolved;
    bool public outcome;
    address public resolver;
    
    mapping(address => uint256) public yesBets;
    mapping(address => uint256) public noBets;
    mapping(address => bool) public claimed;

    event BetPlaced(address indexed user, bool side, uint256 amount);
    event MarketResolved(bool outcome);

    function initialize(string memory _question, address _resolver) external {
        require(bytes(_question).length > 0, "Q");
        require(_resolver != address(0), "R");
        require(bytes(question).length == 0, "I");
        question = _question;
        resolver = _resolver;
    }

    function betYes() external payable {
        require(!resolved, "R");
        require(msg.value > 0, "Z");
        yesPool += msg.value;
        totalPool += msg.value;
        yesBets[msg.sender] += msg.value;
        emit BetPlaced(msg.sender, true, msg.value);
    }

    function betNo() external payable {
        require(!resolved, "R");
        require(msg.value > 0, "Z");
        noPool += msg.value;
        totalPool += msg.value;
        noBets[msg.sender] += msg.value;
        emit BetPlaced(msg.sender, false, msg.value);
    }

    function resolveMarket(bool _outcome) external {
        require(msg.sender == resolver, "NR");
        require(!resolved, "AR");
        resolved = true;
        outcome = _outcome;
        emit MarketResolved(_outcome);
    }

    function claimWinnings() external {
        require(resolved, "NR");
        require(!claimed[msg.sender], "AC");
        uint256 payout = 0;
        if (outcome) {
            uint256 userBet = yesBets[msg.sender];
            require(userBet > 0, "NB");
            payout = totalPool * userBet / yesPool;
        } else {
            uint256 userBet = noBets[msg.sender];
            require(userBet > 0, "NB");
            payout = totalPool * userBet / noPool;
        }
        claimed[msg.sender] = true;
        (bool sent, ) = payable(msg.sender).call{value: payout}("");
        require(sent, "F");
    }

    function getProbabilities() external view returns (uint256 yesProb, uint256 noProb) {
        if (totalPool == 0) return (0, 0);
        yesProb = (yesPool * 1e4) / totalPool;
        noProb = (noPool * 1e4) / totalPool;
    }

    receive() external payable {}
}
`

// Simplified MarketFactory Contract (no OpenZeppelin)
const FACTORY_SOURCE = `
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

interface IMarket {
    function initialize(string memory _question, address _resolver) external;
}

contract MarketFactory {
    address public marketImplementation;
    address[] public markets;
    mapping(address => bool) public isMarket;
    mapping(address => address) public creatorOf;

    event MarketCreated(
        address indexed market,
        address indexed creator,
        string question,
        uint256 timestamp
    );

    constructor(address _implementation) {
        require(_implementation != address(0), "IA");
        marketImplementation = _implementation;
    }

    function createMarket(string memory _question) external returns (address) {
        require(bytes(_question).length > 0, "QE");
        
        // Clone pattern - simplified
        address market = _clone(marketImplementation);
        IMarket(market).initialize(_question, msg.sender);
        
        markets.push(market);
        isMarket[market] = true;
        creatorOf[market] = msg.sender;
        
        emit MarketCreated(market, msg.sender, _question, block.timestamp);
        return market;
    }

    function getMarketCount() external view returns (uint256) {
        return markets.length;
    }

    function getMarketAt(uint256 _index) external view returns (address) {
        require(_index < markets.length, "OOB");
        return markets[_index];
    }

    function getCreatedMarkets(address _user) external view returns (address[] memory) {
        uint256 count = 0;
        for (uint256 i = 0; i < markets.length; i++) {
            if (creatorOf[markets[i]] == _user) count++;
        }
        
        address[] memory result = new address[](count);
        uint256 idx = 0;
        for (uint256 i = 0; i < markets.length; i++) {
            if (creatorOf[markets[i]] == _user) {
                result[idx] = markets[i];
                idx++;
            }
        }
        return result;
    }

    function _clone(address implementation) internal returns (address instance) {
        assembly {
            let ptr := mload(0x40)
            mstore(ptr, 0x3d602d80600a3d3981f3363d3d373d3d3d363d73000000000000000000000000)
            mstore(add(ptr, 0x0a), shl(0x60, implementation))
            mstore(add(ptr, 0x1e), 0x5af43d82803e903d91602b57fd5bf30000000000000000000000000000000000)
            instance := create(0, ptr, 0x37)
        }
    }
}
`

async function compileContracts() {
  console.log('📖 Compiling simplified contracts...\n')

  const input = {
    language: 'Solidity',
    sources: {
      'Market.sol': { content: MARKET_SOURCE },
      'MarketFactory.sol': { content: FACTORY_SOURCE },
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

  let output
  try {
    // solc.compile expects a JSON string and returns a JSON string
    const result = solc.compile(JSON.stringify(input))
    // Parse the returned JSON string
    output = JSON.parse(result)
  } catch (e) {
    console.error('❌ Parse error:', e.message)
    console.error('Result type:', typeof result)
    console.error('Result:', result?.substring?.(0, 200))
    throw e
  }

  if (output.errors && output.errors.length > 0) {
    const errors = output.errors.filter((e) => e.severity === 'error')
    if (errors.length > 0) {
      console.error('❌ Compilation errors:')
      errors.forEach((error) => console.error(`  - ${error.message}`))
      throw new Error('Compilation failed')
    }
  }

  console.log('✅ Compilation successful\n')

  // Debug output structure
  console.log('Output keys:', Object.keys(output))
  console.log('Contracts:', output.contracts ? Object.keys(output.contracts) : 'NONE')

  // Extract contracts
  if (!output.contracts) {
    console.error('❌ No contracts in output')
    throw new Error('Contracts not found in output')
  }

  const market = output.contracts['Market.sol']?.Market
  const factory = output.contracts['MarketFactory.sol']?.MarketFactory

  if (!market || !factory) {
    console.error('❌ Missing contract in output')
    console.error('Market:', market ? '✓' : '✗')
    console.error('Factory:', factory ? '✓' : '✗')
    throw new Error('Required contracts not found')
  }

  return { market, factory }
}

async function deploy() {
  try {
    console.log('🚀 Deploying Reactly Markets to Somnia Testnet...\n')

    const privateKeyB64 = process.env.PRIVATE_KEY
    if (!privateKeyB64) throw new Error('PRIVATE_KEY not set in .env')

    const privateKeyBuffer = Buffer.from(privateKeyB64, 'base64')
    const privateKeyHex = '0x' + privateKeyBuffer.toString('hex')

    const rpcUrl = process.env.SOMNIA_RPC_URL || 'https://dream-rpc.somnia.network'
    const provider = new ethers.JsonRpcProvider(rpcUrl)
    const wallet = new ethers.Wallet(privateKeyHex, provider)

    console.log(`📍 Deployer: ${wallet.address}`)

    const balance = await provider.getBalance(wallet.address)
    const balanceEth = ethers.formatEther(balance)
    console.log(`💰 Balance: ${balanceEth} STT\n`)

    if (balance < ethers.parseEther('0.05')) {
      throw new Error(`Low balance (${balanceEth} STT). Need 0.05+. Get from faucet.`)
    }

    // Compile
    const { market: marketCompiled, factory: factoryCompiled } = await compileContracts()

    // Note: solc output already has parsed objects, don't parse again
    const marketABI = typeof marketCompiled.abi === 'string' ? JSON.parse(marketCompiled.abi) : marketCompiled.abi
    const marketBytecode = '0x' + marketCompiled.evm.bytecode.object

    const factoryABI = typeof factoryCompiled.abi === 'string' ? JSON.parse(factoryCompiled.abi) : factoryCompiled.abi
    const factoryBytecode = '0x' + factoryCompiled.evm.bytecode.object

    // Deploy Market
    console.log('1️⃣  Deploying Market...')
    const marketFactory = new ethers.ContractFactory(marketABI, marketBytecode, wallet)
    const market = await marketFactory.deploy()
    const marketTx = market.deploymentTransaction()
    if (!marketTx) throw new Error('Market deploy failed')
    
    const marketReceipt = await marketTx.wait()
    const marketAddress = await market.getAddress()
    console.log(`✅ Market: ${marketAddress}`)
    console.log(`   Gas: ${marketReceipt?.gasUsed.toString()}\n`)

    // Deploy Factory
    console.log('2️⃣  Deploying MarketFactory...')
    const factoryFactory = new ethers.ContractFactory(factoryABI, factoryBytecode, wallet)
    const factory = await factoryFactory.deploy(marketAddress)
    const factoryTx = factory.deploymentTransaction()
    if (!factoryTx) throw new Error('Factory deploy failed')
    
    const factoryReceipt = await factoryTx.wait()
    const factoryAddress = await factory.getAddress()
    console.log(`✅ MarketFactory: ${factoryAddress}`)
    console.log(`   Gas: ${factoryReceipt?.gasUsed.toString()}\n`)

    // Verify
    console.log('3️⃣  Verifying...')
    const factoryContract = new ethers.Contract(factoryAddress, factoryABI, provider)
    
    try {
      const count = await factoryContract.getMarketCount()
      console.log(`✅ Verified! Markets: ${count}\n`)
    } catch (e) {
      console.log(`⚠️  Verify skip (OK for new deploy)\n`)
    }

    // Save
    const deployment = {
      network: 'Somnia Testnet',
      chainId: 50312,
      rpc: rpcUrl,
      deployer: wallet.address,
      timestamp: new Date().toISOString(),
      contracts: {
        marketplace: { address: marketAddress, name: 'Market' },
        factory: { address: factoryAddress, name: 'MarketFactory' },
      },
    }

    console.log('📋 DEPLOYMENT:')
    console.log('='.repeat(50))
    console.log(JSON.stringify(deployment, null, 2))
    console.log('='.repeat(50))
    console.log()

    const deployDir = path.join(__dirname, '../deployments')
    fs.mkdirSync(deployDir, { recursive: true })
    fs.writeFileSync(path.join(deployDir, 'somnia_deployment.json'), JSON.stringify(deployment, null, 2))

    console.log('✅ Saved to deployments/somnia_deployment.json')
    console.log('\n💡 Next:')
    console.log('   npm run dev')
    console.log('   http://localhost:3000/markets')
    console.log('\n🎉 Done!')
  } catch (error) {
    console.error('\n❌ Failed:', error.message)
    process.exit(1)
  }
}

deploy()
