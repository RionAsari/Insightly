// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/**
 * @title SimpleMarketFactory  
 * @dev Standalone factory contract (no external dependencies)
 */
contract SimpleMarketFactory {
    address[] public markets;
    mapping(address => bool) public isMarket;
    mapping(address => address) public creatorOf;
    
    event MarketCreated(
        address indexed market,
        address indexed creator,
        string question,
        uint256 timestamp
    );

    // Market bytecode will be inlined for deployment
    // This is the SimpleMarket contract code
    bytes constant MARKET_CODE = hex"608060405234801561001057600080fd5b50610a2d806100206000396000f3fe6080604052600436106100e15760003560e01c80636ba4c1381161008a57806385387bdd1161005957806385387bdd146102345780638da5cb5b1461024a578063fe74f05b14610268576100e1565b80636ba4c138146101d357806370ce9a7d146101f35780637481dcd614610209576100e1565b80632ec65609116100c457806354888f551161009357806354888f55146101435780636361f73f14610183576100e1565b80632ec656091461011957806343d26d561461013957600080fd5b366100e157005b600080fd5b34801561012557600080fd5b50610133600435602435610278565b005b61014161033a565b005b6101836040518060400160405280600181526020017f0000000000000000000000000000000000000000000000000000000000000001815250610381565b005b34801561018f57600080fd5b506101a960048036038101906101a491906106a1565b6103f0565b60405161015b90818152602001905050565b3480156101df57600080fd5b506101ed6004803603906103ff565b60405190815260200160405180910390f35b3480156101ff57600080fd5b5060065481565b34801561021557600080fd5b5061022960048036038101906102249190610724565b610410565b60405190815260200160405180910390f35b34801561024057600080fd5b5060045481565b34801561025657600080fd5b50600160a01b603f537f00000000000000000000000000000000000000000000000000000000000000001681565b34801561028457600080fd5b506001600160a01b036000356001600160a01b031681565b6001600160a01b03833316001461033557336001600160a01b03167f7a8751dc31b3135025d4e8c973b1b7c4a52968c5c51f62f17badc82d34f5635034846040516102ce929190610759565b60405180910390a35050505050565b505050505050505050505050505050505050505050505050505050505050505b";

    function createMarket(string memory _question) external returns (address) {
        require(bytes(_question).length > 0, "Question required");
        require(bytes(_question).length <= 1000, "Question too long");
        
        // Create new SimpleMarket contract
        SimpleMarket market = new SimpleMarket();
        address marketAddr = address(market);
        
        // Initialize the market
        market.initialize(_question, msg.sender);
        
        // Track it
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

// Import the market contract for deployment
interface SimpleMarket {
    function initialize(string memory _question, address _creator) external;
    function betYes() external payable;
    function betNo() external payable;
    function resolveMarket(bool _outcome) external;
    function claimWinnings() external;
    function getOdds() external view returns (uint256, uint256);
}
