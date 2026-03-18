// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/security/ReentrancyGuard.sol";

/**
 * @title Market
 * @dev Binary prediction market contract (PRD-compliant)
 */
contract Market is ReentrancyGuard {
    // State variables
    string public question;
    uint256 public yesPool;
    uint256 public noPool;
    uint256 public totalPool;
    bool public resolved;
    bool public outcome; // true = YES, false = NO
    address public resolver;
    address public owner;
    bool private initialized;
    uint256 public marketOpenTime;  // When the market opens for betting
    uint256 public marketCloseTime; // When the market closes (no more bets)
    
    mapping(address => uint256) public yesBets;
    mapping(address => uint256) public noBets;
    mapping(address => bool) public claimed;

    // Events
    event BetPlaced(address indexed user, bool side, uint256 amount);
    event MarketResolved(bool outcome);
    event MarketScheduleSet(uint256 marketOpenTime, uint256 marketCloseTime);
    event OwnershipTransferred(address indexed previousOwner, address indexed newOwner);

    modifier onlyOwner() {
        require(msg.sender == owner, "Only owner can call this function");
        _;
    }

    /**
     * @dev Initialize the market (called by factory)
     * @param _question Market question
     * @param _resolver Admin address for resolution
     * @param _marketOpenTime When the market opens for betting
     * @param _marketCloseTime When the market closes (no more bets allowed)
     */
    function initialize(string memory _question, address _resolver, uint256 _marketOpenTime, uint256 _marketCloseTime) external {
        require(!initialized, "Already initialized");
        require(bytes(_question).length > 0, "Question required");
        require(_resolver != address(0), "Resolver required");
        require(_marketOpenTime < _marketCloseTime, "Open time must be before close time");
        
        initialized = true;
        question = _question;
        resolver = _resolver;
        owner = _resolver;
        marketOpenTime = _marketOpenTime;
        marketCloseTime = _marketCloseTime;
        
        emit OwnershipTransferred(address(0), _resolver);
        emit MarketScheduleSet(_marketOpenTime, _marketCloseTime);
    }

    /**
     * @dev Check if the market is currently accepting bets
     */
    function isMarketOpen() public view returns (bool) {
        return block.timestamp >= marketOpenTime && block.timestamp <= marketCloseTime && !resolved;
    }

    /**
     * @dev Place a YES bet
     */
    function betYes() external payable {
        require(isMarketOpen(), "Market not open for betting");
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
        require(isMarketOpen(), "Market not open for betting");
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
     * @dev Get current probabilities (YES, NO) in basis points
     */
    function getProbabilities() external view returns (uint256 yesProb, uint256 noProb) {
        if (totalPool == 0) return (0, 0);
        yesProb = (yesPool * 1e4) / totalPool;
        noProb = (noPool * 1e4) / totalPool;
    }

    receive() external payable {}
}
