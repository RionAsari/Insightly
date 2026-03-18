import fs from "fs";
import path from "path";
import { ethers } from "ethers";
import "dotenv/config";

const MARKETPLACE_SOL = `
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/security/ReentrancyGuard.sol";
import "@openzeppelin/contracts/proxy/utils/Initializable.sol";

contract Marketplace is Ownable, ReentrancyGuard, Initializable {
    struct Listing {
        uint256 id;
        address seller;
        string itemUri;
        uint256 price;
        bool active;
        uint256 createdAt;
    }

    string public marketplaceName;
    uint256 public feePercentage;
    address public feeRecipient;
    
    uint256 private nextListingId = 1;
    mapping(uint256 => Listing) public listings;
    mapping(address => uint256[]) public sellerListings;
    
    uint256 public totalListings;
    uint256 public totalSales;
    uint256 public totalVolume;

    event ItemListed(
        uint256 indexed listingId,
        address indexed seller,
        string itemUri,
        uint256 price,
        uint256 timestamp
    );

    event ItemSold(
        uint256 indexed listingId,
        address indexed seller,
        address indexed buyer,
        uint256 price,
        uint256 fee,
        uint256 timestamp
    );

    event ListingCancelled(uint256 indexed listingId);
    event PriceUpdated(uint256 indexed listingId, uint256 newPrice);
    event FeeUpdated(uint256 newFeePercentage);

    function initialize(
        string memory _name,
        uint256 _feePercentage,
        address _feeRecipient
    ) external initializer {
        require(bytes(_name).length > 0, "Name cannot be empty");
        require(_feePercentage <= 5000, "Fee too high");
        require(_feeRecipient != address(0), "Invalid fee recipient");
        
        marketplaceName = _name;
        feePercentage = _feePercentage;
        feeRecipient = _feeRecipient;
        _transferOwnership(msg.sender);
    }

    function listItem(string memory _itemUri, uint256 _price) 
        external 
        returns (uint256) 
    {
        require(bytes(_itemUri).length > 0, "URI cannot be empty");
        require(_price > 0, "Price must be greater than 0");

        uint256 listingId = nextListingId++;
        
        listings[listingId] = Listing({
            id: listingId,
            seller: msg.sender,
            itemUri: _itemUri,
            price: _price,
            active: true,
            createdAt: block.timestamp
        });

        sellerListings[msg.sender].push(listingId);
        totalListings++;

        emit ItemListed(listingId, msg.sender, _itemUri, _price, block.timestamp);
        
        return listingId;
    }

    function buyItem(uint256 _listingId) 
        external 
        payable 
        nonReentrant 
    {
        Listing storage listing = listings[_listingId];
        
        require(listing.active, "Listing not active");
        require(msg.value >= listing.price, "Insufficient payment");
        require(listing.seller != msg.sender, "Cannot buy own listing");

        uint256 fee = (listing.price * feePercentage) / 10000;
        uint256 sellerAmount = listing.price - fee;

        listing.active = false;

        totalSales++;
        totalVolume += listing.price;

        if (fee > 0) {
            (bool feeSuccess, ) = payable(feeRecipient).call{value: fee}("");
            require(feeSuccess, "Fee transfer failed");
        }

        (bool sellerSuccess, ) = payable(listing.seller).call{value: sellerAmount}("");
        require(sellerSuccess, "Seller payment failed");

        if (msg.value > listing.price) {
            (bool refundSuccess, ) = payable(msg.sender).call{
                value: msg.value - listing.price
            }("");
            require(refundSuccess, "Refund failed");
        }

        emit ItemSold(
            _listingId,
            listing.seller,
            msg.sender,
            listing.price,
            fee,
            block.timestamp
        );
    }

    function cancelListing(uint256 _listingId) external {
        Listing storage listing = listings[_listingId];
        
        require(listing.active, "Listing not active");
        require(listing.seller == msg.sender, "Only seller can cancel");

        listing.active = false;

        emit ListingCancelled(_listingId);
    }

    function updatePrice(uint256 _listingId, uint256 _newPrice) external {
        Listing storage listing = listings[_listingId];
        
        require(listing.active, "Listing not active");
        require(listing.seller == msg.sender, "Only seller can update");
        require(_newPrice > 0, "Price must be greater than 0");

        listing.price = _newPrice;

        emit PriceUpdated(_listingId, _newPrice);
    }

    function updateFeePercentage(uint256 _newFeePercentage) external onlyOwner {
        require(_newFeePercentage <= 5000, "Fee too high");
        feePercentage = _newFeePercentage;
        emit FeeUpdated(_newFeePercentage);
    }

    function getListing(uint256 _listingId) 
        external 
        view 
        returns (Listing memory) 
    {
        return listings[_listingId];
    }

    function getSellerListings(address _seller) 
        external 
        view 
        returns (uint256[] memory) 
    {
        uint256 count = 0;
        
        for (uint256 i = 0; i < sellerListings[_seller].length; i++) {
            if (listings[sellerListings[_seller][i]].active) {
                count++;
            }
        }

        uint256[] memory result = new uint256[](count);
        uint256 index = 0;
        
        for (uint256 i = 0; i < sellerListings[_seller].length; i++) {
            if (listings[sellerListings[_seller][i]].active) {
                result[index] = sellerListings[_seller][i];
                index++;
            }
        }

        return result;
    }

    function getStats() 
        external 
        view 
        returns (
            uint256 _totalListings,
            uint256 _totalSales,
            uint256 _totalVolume
        ) 
    {
        return (totalListings, totalSales, totalVolume);
    }

    receive() external payable {}
}
`;

const MARKET_FACTORY_SOL = `
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/proxy/Clones.sol";

interface IMarketplace {
    function initialize(string memory _name, uint256 _feePercentage, address _feeRecipient) external;
}

contract MarketFactory is Ownable {
    using Clones for address;

    address public marketplaceImplementation;
    address[] public marketplaces;
    mapping(address => bool) public isMarketplace;
    mapping(address => address) public creatorOf;
    
    event MarketplaceCreated(
        address indexed marketplace,
        address indexed creator,
        string name,
        uint256 timestamp
    );
    
    event ImplementationUpdated(address indexed newImplementation);

    constructor(address _implementation) {
        require(_implementation != address(0), "Invalid implementation address");
        marketplaceImplementation = _implementation;
    }

    function createMarketplace(
        string memory _name,
        uint256 _feePercentage,
        address _feeRecipient
    ) external returns (address) {
        require(bytes(_name).length > 0, "Name cannot be empty");
        require(_feePercentage <= 5000, "Fee too high");
        require(_feeRecipient != address(0), "Invalid fee recipient");

        address marketplace = marketplaceImplementation.clone();
        
        IMarketplace(marketplace).initialize(_name, _feePercentage, _feeRecipient);

        marketplaces.push(marketplace);
        isMarketplace[marketplace] = true;
        creatorOf[marketplace] = msg.sender;

        emit MarketplaceCreated(marketplace, msg.sender, _name, block.timestamp);
        
        return marketplace;
    }

    function updateImplementation(address _newImplementation) external onlyOwner {
        require(_newImplementation != address(0), "Invalid implementation address");
        marketplaceImplementation = _newImplementation;
        emit ImplementationUpdated(_newImplementation);
    }

    function getMarketplaceCount() external view returns (uint256) {
        return marketplaces.length;
    }

    function getMarketplaceAt(uint256 _index) external view returns (address) {
        require(_index < marketplaces.length, "Index out of bounds");
        return marketplaces[_index];
    }

    function getCreatedMarketplaces(address _user) 
        external 
        view 
        returns (address[] memory) 
    {
        uint256 count = 0;
        
        for (uint256 i = 0; i < marketplaces.length; i++) {
            if (creatorOf[marketplaces[i]] == _user && isMarketplace[marketplaces[i]]) {
                count++;
            }
        }

        address[] memory result = new address[](count);
        uint256 index = 0;
        
        for (uint256 i = 0; i < marketplaces.length; i++) {
            if (creatorOf[marketplaces[i]] == _user && isMarketplace[marketplaces[i]]) {
                result[index] = marketplaces[i];
                index++;
            }
        }

        return result;
    }
}
`;

async function deploy() {
  console.log("🚀 Starting deployment to Somnia Testnet...\n");

  const privateKeyB64 = process.env.PRIVATE_KEY;
  if (!privateKeyB64) {
    throw new Error("PRIVATE_KEY not set in .env");
  }

  // Convert base64 to Buffer to Uint8Array for ethers
  const privateKeyBuffer = Buffer.from(privateKeyB64, "base64");
  const privateKeyHex = "0x" + privateKeyBuffer.toString("hex");

  const rpcUrl = process.env.SOMNIA_RPC_URL || "https://dream-rpc.somnia.network";
  const provider = new ethers.JsonRpcProvider(rpcUrl);
  
  // Create wallet from private key
  const wallet = new ethers.Wallet(privateKeyHex, provider);
  console.log(`📍 Deployer Address: ${wallet.address}`);
  
  // Get balance
  const balance = await provider.getBalance(wallet.address);
  console.log(`💰 Balance: ${ethers.formatEther(balance)} STT\n`);

  // Deploy Marketplace
  console.log("1️⃣  Compiling Marketplace...");
  const MarketplaceFactory = new ethers.ContractFactory(
    [],
    MARKETPLACE_SOL,
    wallet
  );

  // Use solc to compile
  console.log("   Deploying Marketplace contract...");
  const marketplace = await MarketplaceFactory.deploy();
  const marketplaceReceipt = await marketplace.deploymentTransaction()?.wait();
  const marketplaceAddress = await marketplace.getAddress();
  
  console.log(`✅ Marketplace deployed to: ${marketplaceAddress}\n`);

  // Deploy MarketFactory
  console.log("2️⃣  Deploying MarketFactory...");
  const FactoryFactory = new ethers.ContractFactory(
    [],
    MARKET_FACTORY_SOL,
    wallet
  );

  const factory = await FactoryFactory.deploy(marketplaceAddress);
  const factoryReceipt = await factory.deploymentTransaction()?.wait();
  const factoryAddress = await factory.getAddress();
  
  console.log(`✅ MarketFactory deployed to: ${factoryAddress}\n`);

  const deploymentInfo = {
    network: "Somnia Testnet",
    chainId: 50104,
    rpc: rpcUrl,
    deployer: wallet.address,
    timestamp: new Date().toISOString(),
    contracts: {
      marketplace: {
        address: marketplaceAddress,
        name: "Marketplace",
        transactionHash: marketplaceReceipt?.hash,
      },
      factory: {
        address: factoryAddress,
        name: "MarketFactory",
        transactionHash: factoryReceipt?.hash,
      },
    },
  };

  console.log("📋 Deployment Summary:");
  console.log(JSON.stringify(deploymentInfo, null, 2));

  // Save deployment info
  const deployDir = path.join(process.cwd(), "deployments");
  if (!fs.existsSync(deployDir)) {
    fs.mkdirSync(deployDir, { recursive: true });
  }

  fs.writeFileSync(
    path.join(deployDir, "somnia_deployment.json"),
    JSON.stringify(deploymentInfo, null, 2)
  );

  console.log("\n✅ Deployment info saved to deployments/somnia_deployment.json");
}

deploy().catch((error) => {
  console.error("❌ Deployment failed:", error);
  process.exit(1);
});
