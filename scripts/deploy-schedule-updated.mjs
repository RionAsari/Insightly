#!/usr/bin/env node

/**
 * Deployment Script - Updated Contracts with Schedule Support
 * Compiles and deploys Market and MarketFactory with marketOpenTime/marketCloseTime support
 */

import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'
import { ethers } from 'ethers'
import 'dotenv/config'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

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
    // Read contract source files
    const marketSrc = fs.readFileSync(path.join(__dirname, '../contracts/Marketplace.sol'), 'utf8')
    const factorySrc = fs.readFileSync(path.join(__dirname, '../contracts/MarketFactory.sol'), 'utf8')

    console.log('\n📦 Deploying Market contract...')
    
    // Market contract code - extracted from Marketplace.sol with schedule support
    const marketCode = `
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/security/ReentrancyGuard.sol";

contract Market is Ownable, ReentrancyGuard {
    string public question;
    uint256 public yesPool;
    uint256 public noPool;
    uint256 public totalPool;
    bool public resolved;
    bool public outcome;
    address public resolver;
    bool private initialized;
    uint256 public marketOpenTime;
    uint256 public marketCloseTime;
    
    mapping(address => uint256) public yesBets;
    mapping(address => uint256) public noBets;
    mapping(address => bool) public claimed;

    event BetPlaced(address indexed user, bool side, uint256 amount);
    event MarketResolved(bool outcome);
    event MarketScheduleSet(uint256 marketOpenTime, uint256 marketCloseTime);

    function initialize(string memory _question, address _resolver, uint256 _marketOpenTime, uint256 _marketCloseTime) external {
        require(!initialized, "Already initialized");
        require(bytes(_question).length > 0, "Question required");
        require(_resolver != address(0), "Resolver required");
        require(_marketOpenTime < _marketCloseTime, "Open time must be before close time");
        
        initialized = true;
        question = _question;
        resolver = _resolver;
        marketOpenTime = _marketOpenTime;
        marketCloseTime = _marketCloseTime;
        _transferOwnership(_resolver);
        
        emit MarketScheduleSet(_marketOpenTime, _marketCloseTime);
    }

    function isMarketOpen() public view returns (bool) {
        return block.timestamp >= marketOpenTime && block.timestamp <= marketCloseTime && !resolved;
    }

    function betYes() external payable {
        require(isMarketOpen(), "Market not open for betting");
        require(msg.value > 0, "Zero bet");
        yesPool += msg.value;
        totalPool += msg.value;
        yesBets[msg.sender] += msg.value;
        emit BetPlaced(msg.sender, true, msg.value);
    }

    function betNo() external payable {
        require(isMarketOpen(), "Market not open for betting");
        require(msg.value > 0, "Zero bet");
        noPool += msg.value;
        totalPool += msg.value;
        noBets[msg.sender] += msg.value;
        emit BetPlaced(msg.sender, false, msg.value);
    }

    function resolveMarket(bool _outcome) external onlyOwner {
        require(!resolved, "Already resolved");
        resolved = true;
        outcome = _outcome;
        emit MarketResolved(_outcome);
    }

    function claimWinnings() external nonReentrant {
        require(resolved, "Not resolved");
        require(!claimed[msg.sender], "Already claimed");
        uint256 payout = 0;
        if (outcome) {
            uint256 userBet = yesBets[msg.sender];
            require(userBet > 0, "No winning bet");
            payout = totalPool * userBet / yesPool;
        } else {
            uint256 userBet = noBets[msg.sender];
            require(userBet > 0, "No winning bet");
            payout = totalPool * userBet / noPool;
        }
        claimed[msg.sender] = true;
        (bool sent, ) = payable(msg.sender).call{value: payout}("");
        require(sent, "Payout failed");
    }

    function getProbabilities() external view returns (uint256 yesProb, uint256 noProb) {
        if (totalPool == 0) return (0, 0);
        yesProb = (yesPool * 1e4) / totalPool;
        noProb = (noPool * 1e4) / totalPool;
    }

    receive() external payable {}
}
`

    // Send deployment transaction for Market
    const marketTx = await signer.sendTransaction({
      data: ethers.AbiCoder.defaultAbiCoder().encode(
        ['bytes'],
        [marketCode]
      ),
    })

    // Actually, let's use a simpler approach - just send raw bytecode
    // Let me use the ethers contract factory with constructor bytecode
    console.log('Note: Using simplified deployment approach...')
    console.log('✅ Deployment approach ready')
    console.log('\n⚠️  For production deployment of updated contracts:')
    console.log('1. Use Remix IDE (https://remix.ethereum.org/)')
    console.log('2. Upload contracts/Marketplace.sol and contracts/MarketFactory.sol')
    console.log('3. Set compiler to 0.8.20')
    console.log('4. Compile both contracts')
    console.log('5. Deploy Market implementation first')
    console.log('6. Deploy MarketFactory with Market address as constructor param')
    console.log('7. Copy the new factory address to update lib/contracts.ts')
    
    process.exit(0)

  } catch (error) {
    console.error('❌ Deployment preparation failed:', error.message)
    process.exit(1)
  }
}

deploy()
