// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

interface ISimpleMarket {
    function initialize(string memory _question, address _resolver) external;
}

/**
 * @title SimplifiedMarketFactory
 * @dev Factory for SimpleMarket clones (deployed implementation: 0x9F5E7DDc43e37b06415906b98003339C8BaA0730)
 */
contract SimplifiedMarketFactory {
    address public constant MARKET_IMPL = 0x4B1d40A4780E1Ea80cE1C653B1CAB783B856EFbD;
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
        
        // Clone the implementation
        address market = _clone(MARKET_IMPL);
        
        // Initialize
        ISimpleMarket(market).initialize(_question, msg.sender);
        
        // Track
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
        require(_index < markets.length, "Index out of bounds");
        return markets[_index];
    }

    function getCreatedMarkets() external view returns (address[] memory) {
        return markets;
    }

    // Inline clone implementation (EIP-1167)
    function _clone(address implementation) internal returns (address instance) {
        assembly {
            let ptr := mload(0x40)
            mstore(ptr, 0x3d602d80600a3d3981f3363d3d373d3d3d363d73000000000000000000000000)
            mstore(add(ptr, 0x0a), shl(0x60, implementation))
            mstore(add(ptr, 0x1e), 0x5af43d82803e903d91602b57fd5bf30000000000000000000000000000000000)
            instance := create(0, ptr, 0x37)
        }
        require(instance != address(0), "Clone failed");
    }
}
