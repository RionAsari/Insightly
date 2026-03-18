// COPY ENTIRE CONTENTS OF THIS FILE INTO REMIX
// File 1 Name: Marketplace.sol
// Solidity Version: 0.8.20

// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/security/ReentrancyGuard.sol";

/**
 * @title Market
 * @dev Binary prediction market contract (PRD-compliant)
 * FIXED: Removed Initializable to work with Clones pattern
 */
contract Market is Ownable, ReentrancyGuard {
    // State variables
    string public question;
    uint256 public yesPool;
    uint256 public noPool;
    uint256 public totalPool;
    bool public resolved;
    bool public outcome; // true = YES, false = NO
    address public resolver;
    bool private initialized; // FIXED: Custom initialization flag instead of @initializer
    
    mapping(address => uint256) public yesBets;
    mapping(address => uint256) public noBets;
    mapping(address => bool) public claimed;

    // Events
    event BetPlaced(address indexed user, bool side, uint256 amount);
    event MarketResolved(bool outcome);

    /**
     * @dev Initialize the market (called by factory)
     * @param _question Market question
     * @param _resolver Admin address for resolution
     */
    function initialize(string memory _question, address _resolver) external {
        require(!initialized, "Already initialized"); // FIXED: Use custom flag
        require(bytes(_question).length > 0, "Question required");
        require(_resolver != address(0), "Resolver required");
        
        initialized = true; // FIXED: Set init flag
        question = _question;
        resolver = _resolver;
        _transferOwnership(_resolver);
    }

    /**
     * @dev Place a YES bet
     */
    function betYes() external payable {
        require(!resolved, "Market resolved");
        require(msg.value > 0, "Zero bet");
        yesPool += msg.value;
        totalPool += msg.value;
        yesBets[msg.sender] += msg.value;
        emit BetPlaced(msg.sender, true, msg.value);
    }

    /**
     * @dev Place a NO bet
     */
    function betNo() external payable {
        require(!resolved, "Market resolved");
        require(msg.value > 0, "Zero bet");
        noPool += msg.value;
        totalPool += msg.value;
        noBets[msg.sender] += msg.value;
        emit BetPlaced(msg.sender, false, msg.value);
    }

    /**
     * @dev Resolve the market (admin only)
     * @param _outcome true = YES wins, false = NO wins
     */
    function resolveMarket(bool _outcome) external onlyOwner {
        require(!resolved, "Already resolved");
        resolved = true;
        outcome = _outcome;
        emit MarketResolved(_outcome);
    }

    /**
     * @dev Claim winnings after resolution
     */
    function claimWinnings() external nonReentrant {
        require(resolved, "Not resolved");
        require(!claimed[msg.sender], "Already claimed");
        uint256 payout = 0;
        if (outcome) {
            // YES wins
            uint256 userBet = yesBets[msg.sender];
            require(userBet > 0, "No winning bet");
            payout = totalPool * userBet / yesPool;
        } else {
            // NO wins
            uint256 userBet = noBets[msg.sender];
            require(userBet > 0, "No winning bet");
            payout = totalPool * userBet / noPool;
        }
        claimed[msg.sender] = true;
        (bool sent, ) = payable(msg.sender).call{value: payout}("");
        require(sent, "Payout failed");
    }

    /**
     * @dev Get current probabilities (yes%, no%)
     */
    function getOdds() external view returns (uint256 yesPercent, uint256 noPercent) {
        if (totalPool == 0) {
            return (50, 50);
        }
        yesPercent = (yesPool * 100) / totalPool;
        noPercent = (noPool * 100) / totalPool;
    }
}


// ============================================================================
// FILE 2: MarketFactory.sol
// Copy this into a new file named "MarketFactory.sol" in Remix
// ============================================================================

// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/proxy/Clones.sol";
import "./Marketplace.sol" as MarketContract;

/**
 * @title MarketFactory
 * @dev Factory for deploying binary prediction markets (PRD-compliant)
 */
contract MarketFactory is Ownable {
    using Clones for address;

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

    event ImplementationUpdated(address indexed newImplementation);

    constructor(address _implementation) {
        require(_implementation != address(0), "Invalid implementation address");
        marketImplementation = _implementation;
    }

    /**
     * @dev Create a new binary prediction market
     * @param _question Market question
     * @return market Address of the newly created market
     */
    function createMarket(string memory _question) external returns (address) {
        require(bytes(_question).length > 0, "Question cannot be empty");
        address market = marketImplementation.clone();
        MarketContract.Market(market).initialize(_question, msg.sender);
        markets.push(market);
        isMarket[market] = true;
        creatorOf[market] = msg.sender;
        emit MarketCreated(market, msg.sender, _question, block.timestamp);
        return market;
    }

    function updateImplementation(address _newImplementation) external onlyOwner {
        require(_newImplementation != address(0), "Invalid implementation address");
        marketImplementation = _newImplementation;
        emit ImplementationUpdated(_newImplementation);
    }

    function getMarketCount() external view returns (uint256) {
        return markets.length;
    }

    function getMarketAt(uint256 _index) external view returns (address) {
        require(_index < markets.length, "Index out of bounds");
        return markets[_index];
    }

    function getCreatedMarkets(address _user) external view returns (address[] memory) {
        uint256 count = 0;
        for (uint256 i = 0; i < markets.length; i++) {
            if (creatorOf[markets[i]] == _user) {
                count++;
            }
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
}
