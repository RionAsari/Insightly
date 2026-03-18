// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/proxy/Clones.sol";
import "./Marketplace.sol";

/**
 * @title MarketFactory
 * @dev Factory for deploying binary prediction markets (PRD-compliant)
 */
contract MarketFactory {
    using Clones for address;

    address public marketImplementation;
    address[] public markets;
    address public owner;
    mapping(address => bool) public isMarket;
    mapping(address => address) public creatorOf;

    event MarketCreated(
        address indexed market,
        address indexed creator,
        string question,
        uint256 timestamp
    );

    event ImplementationUpdated(address indexed newImplementation);
    event OwnershipTransferred(address indexed previousOwner, address indexed newOwner);

    modifier onlyOwner() {
        require(msg.sender == owner, "Only owner can call this function");
        _;
    }

    constructor(address _implementation) {
        require(_implementation != address(0), "Invalid implementation address");
        marketImplementation = _implementation;
        owner = msg.sender;
        emit OwnershipTransferred(address(0), msg.sender);
    }

    /**
     * @dev Create a new binary prediction market
     * @param _question Market question
     * @param _marketOpenTime When the market opens for betting (unix timestamp)
     * @param _marketCloseTime When the market closes (unix timestamp)
     * @return market Address of the newly created market
     */
    function createMarket(string memory _question, uint256 _marketOpenTime, uint256 _marketCloseTime) external returns (address) {
        require(bytes(_question).length > 0, "Question cannot be empty");
        require(_marketOpenTime < _marketCloseTime, "Open time must be before close time");
        address payable market = payable(marketImplementation.clone());
        Market(market).initialize(_question, msg.sender, _marketOpenTime, _marketCloseTime);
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
