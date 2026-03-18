// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

interface ISimpleMarket {
    function initialize(string memory _question, address _creator) external;
    function question() external view returns (string memory);
}

/**
 * @title TestCloneFactory
 * @dev Test factory to verify cloning works
 */
contract TestCloneFactory {
    address public constant MARKET_IMPL = 0x9F5E7DDc43e37b06415906b98003339C8BaA0730;
    
    event MarketCreated(address indexed market);

    function testClone(string memory _question) external returns (address) {
        // Clone the implementation
        address market = _clone(MARKET_IMPL);
        emit MarketCreated(market);
        
        // Initialize
        ISimpleMarket(market).initialize(_question, msg.sender);
        
        return market;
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
