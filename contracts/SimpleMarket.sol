// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/**
 * @title SimpleMarket
 * @dev Standalone binary prediction market (no external dependencies)
 */
contract SimpleMarket {
    string public question;
    uint256 public yesPool;
    uint256 public noPool;
    uint256 public totalPool;
    bool public resolved;
    bool public outcome;
    address public creator;
    bool private initialized;
    
    mapping(address => uint256) public yesBets;
    mapping(address => uint256) public noBets;
    mapping(address => bool) public claimed;

    event BetPlaced(address indexed user, bool side, uint256 amount);
    event MarketResolved(bool outcome);

    function initialize(string memory _question, address _creator) external {
        require(!initialized, "Already initialized");
        require(bytes(_question).length > 0, "Question required");
        require(_creator != address(0), "Creator required");
        
        initialized = true;
        question = _question;
        creator = _creator;
    }

    function betYes() external payable {
        require(!resolved, "Market resolved");
        require(msg.value > 0, "Amount required");
        yesPool += msg.value;
        totalPool += msg.value;
        yesBets[msg.sender] += msg.value;
        emit BetPlaced(msg.sender, true, msg.value);
    }

    function betNo() external payable {
        require(!resolved, "Market resolved");
        require(msg.value > 0, "Amount required");
        noPool += msg.value;
        totalPool += msg.value;
        noBets[msg.sender] += msg.value;
        emit BetPlaced(msg.sender, false, msg.value);
    }

    function resolveMarket(bool _outcome) external {
        require(msg.sender == creator, "Only creator");
        require(!resolved, "Already resolved");
        resolved = true;
        outcome = _outcome;
        emit MarketResolved(_outcome);
    }

    function claimWinnings() external {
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
        (bool success, ) = payable(msg.sender).call{value: payout}("");
        require(success, "Transfer failed");
    }

    function getOdds() external view returns (uint256 yesPercent, uint256 noPercent) {
        if (totalPool == 0) return (50, 50);
        yesPercent = (yesPool * 100) / totalPool;
        noPercent = (noPool * 100) / totalPool;
    }
}
