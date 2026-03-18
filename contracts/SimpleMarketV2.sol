// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/**
 * @title SimpleMarketV2
 * @dev Without the initialized guard - fresh deployment every time
 */
contract SimpleMarketV2 {
    string public question;
    uint256 public yesPool;
    uint256 public noPool;
    uint256 public totalPool;
    bool public resolved;
    bool public outcome;
    address public creator;
    
    mapping(address => uint256) public yesBets;
    mapping(address =>  uint256) public noBets;
    mapping(address => bool) public claimed;

    event BetPlaced(address indexed user, bool side, uint256 amount);
    event MarketResolved(bool outcome);

    constructor(string memory _question, address _creator) {
        require(bytes(_question).length > 0, "Question required");
        require(_creator != address(0), "Creator required");
        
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
}

/**
 * @title SimpleMarketFactoryV2
 * @dev Factory that deploys independent contracts
 */
contract SimpleMarketFactoryV2 {
    address[] public markets;
    mapping(address => bool) public isMarket;
    mapping(address => address) public creatorOf;
    
    event MarketCreated(
        address indexed market,
        address indexed creator,
        string question,
        uint256 timestamp
    );

    function createMarket(string memory _question) external returns (address) {
        require(bytes(_question).length > 0, "Question required");
        require(bytes(_question).length <= 1000, "Question too long");
        
        SimpleMarketV2 market = new SimpleMarketV2(_question, msg.sender);
        address marketAddr = address(market);
        
        markets.push(marketAddr);
        isMarket[marketAddr] = true;
        creatorOf[marketAddr] = msg.sender;
        
        emit MarketCreated(marketAddr, msg.sender, _question, block.timestamp);
        return marketAddr;
    }

    function getMarketCount() external view returns (uint256) {
        return markets.length;
    }

    function getMarketAt(uint256 _index) external view returns (address) {
        require(_index < markets.length, "Index out of bounds");
        return markets[_index];
    }

    function getCreatedMarkets() external view returns (address[] memory) {
        return markets;
    }
}
