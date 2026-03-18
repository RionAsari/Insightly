// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/**
 * @title SimpleMarketV3
 * @dev With time-based market opening/closing support
 */
contract SimpleMarketV3 {
    string public question;
    uint256 public marketOpenTime;
    uint256 public marketCloseTime;
    uint256 public yesPool;
    uint256 public noPool;
    uint256 public totalPool;
    bool public resolved;
    bool public outcome;
    address public creator;
    
    mapping(address => uint256) public yesBets;
    mapping(address => uint256) public noBets;
    mapping(address => bool) public claimed;

    event BetPlaced(address indexed user, bool side, uint256 amount);
    event MarketResolved(bool outcome);

    constructor(
        string memory _question,
        uint256 _marketOpenTime,
        uint256 _marketCloseTime,
        address _creator
    ) {
        require(bytes(_question).length > 0, "Question required");
        require(_creator != address(0), "Creator required");
        require(_marketOpenTime < _marketCloseTime, "Invalid time range");
        
        question = _question;
        marketOpenTime = _marketOpenTime;
        marketCloseTime = _marketCloseTime;
        creator = _creator;
    }

    function isMarketOpen() public view returns (bool) {
        return block.timestamp >= marketOpenTime && block.timestamp < marketCloseTime;
    }

    function betYes() external payable {
        require(isMarketOpen(), "Market not open");
        require(!resolved, "Market resolved");
        require(msg.value > 0, "Amount required");
        yesPool += msg.value;
        totalPool += msg.value;
        yesBets[msg.sender] += msg.value;
        emit BetPlaced(msg.sender, true, msg.value);
    }

    function betNo() external payable {
        require(isMarketOpen(), "Market not open");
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
        require(block.timestamp >= marketCloseTime, "Market still open");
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
 * @title SimpleMarketFactoryV3
 * @dev Factory that deploys markets with time support
 */
contract SimpleMarketFactoryV3 {
    address[] public markets;
    mapping(address => bool) public isMarket;
    mapping(address => address) public creatorOf;
    
    event MarketCreated(
        address indexed market,
        address indexed creator,
        string question,
        uint256 marketOpenTime,
        uint256 marketCloseTime,
        uint256 timestamp
    );

    function createMarket(
        string memory _question,
        uint256 _marketOpenTime,
        uint256 _marketCloseTime
    ) external returns (address) {
        require(bytes(_question).length > 0, "Question required");
        require(bytes(_question).length <= 1000, "Question too long");
        require(_marketOpenTime < _marketCloseTime, "Invalid time range");
        require(_marketOpenTime >= block.timestamp, "Open time in past");
        
        SimpleMarketV3 market = new SimpleMarketV3(
            _question,
            _marketOpenTime,
            _marketCloseTime,
            msg.sender
        );
        address marketAddr = address(market);
        
        markets.push(marketAddr);
        isMarket[marketAddr] = true;
        creatorOf[marketAddr] = msg.sender;
        
        emit MarketCreated(
            marketAddr,
            msg.sender,
            _question,
            _marketOpenTime,
            _marketCloseTime,
            block.timestamp
        );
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
