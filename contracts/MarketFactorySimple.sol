// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "./MarketSimple.sol";

/**
 * @title MarketFactory
 * @dev Factory for deploying binary prediction markets (simplified)
 */
contract MarketFactorySimple {
    address[] public markets;
    mapping(address => bool) public isMarket;
    mapping(address => address) public creatorOf;

    event MarketCreated(
        address indexed market,
        address indexed creator,
        string question,
        uint256 timestamp
    );

    /**
     * @dev Create a new binary prediction market
     */
    function createMarket(string memory _question) external returns (address) {
        require(bytes(_question).length > 3, "Question too short");
        
        Market market = new Market(_question, msg.sender);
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
