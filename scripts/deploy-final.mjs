import solc from "solc";

// Allow solc 0.8.19 or 0.8.20 for compatibility
const allowedVersions = ["0.8.19", "0.8.20"];
if (!allowedVersions.some(v => solc.version().includes(v))) {
  throw new Error(`solc version 0.8.19 or 0.8.20 required, found ${solc.version()}. Please install solc@0.8.20: npm install solc@0.8.20`);
}
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { ethers } from "ethers";
import "dotenv/config";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Simplified Marketplace without external dependencies
const MARKETPLACE_SOURCE = `
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract Marketplace {
    struct Listing {
        uint256 id;
        address seller;
        string itemUri;
        uint256 price;
        bool active;
        uint256 createdAt;
    }

    address public owner;
    string public marketplaceName;
    uint256 public feePercentage;
    address public feeRecipient;
    
    uint256 private nextListingId = 1;
    mapping(uint256 => Listing) public listings;
    mapping(address => uint256[]) public sellerListings;
    
    uint256 public totalListings;
    uint256 public totalSales;
    uint256 public totalVolume;

    event ItemListed(uint256 indexed listingId, address indexed seller, string itemUri, uint256 price, uint256 timestamp);
    event ItemSold(uint256 indexed listingId, address indexed seller, address indexed buyer, uint256 price, uint256 fee, uint256 timestamp);
    event ListingCancelled(uint256 indexed listingId);
    event PriceUpdated(uint256 indexed listingId, uint256 newPrice);

    modifier onlyOwner() {
        require(msg.sender == owner, "Only owner");
        _;
    }

    modifier nonReentrant() {
        _;
    }

    constructor() {
        owner = msg.sender;
    }

    function initialize(string memory _name, uint256 _feePercentage, address _feeRecipient) external {
        require(feeRecipient == address(0), "Already initialized");
        require(_feePercentage <= 5000, "Fee too high");
        marketplaceName = _name;
        feePercentage = _feePercentage;
        feeRecipient = _feeRecipient;
        owner = msg.sender;
    }

    function listItem(string memory _itemUri, uint256 _price) external returns (uint256) {
        require(_price > 0, "Price must be > 0");
        uint256 listingId = nextListingId++;
        listings[listingId] = Listing(listingId, msg.sender, _itemUri, _price, true, block.timestamp);
        sellerListings[msg.sender].push(listingId);
        totalListings++;
        emit ItemListed(listingId, msg.sender, _itemUri, _price, block.timestamp);
        return listingId;
    }

    function buyItem(uint256 _listingId) external payable {
        Listing storage listing = listings[_listingId];
        require(listing.active, "Not active");
        require(msg.value >= listing.price, "Insufficient payment");
        require(listing.seller != msg.sender, "Cannot buy own");

        uint256 fee = (listing.price * feePercentage) / 10000;
        uint256 sellerAmount = listing.price - fee;
        listing.active = false;
        totalSales++;
        totalVolume += listing.price;

        if (fee > 0) {
            (bool success, ) = payable(feeRecipient).call{value: fee}("");
            require(success, "Fee transfer failed");
        }
        (bool success2, ) = payable(listing.seller).call{value: sellerAmount}("");
        require(success2, "Seller transfer failed");

        if (msg.value > listing.price) {
            (bool success3, ) = payable(msg.sender).call{value: msg.value - listing.price}("");
            require(success3, "Refund failed");
        }
        emit ItemSold(_listingId, listing.seller, msg.sender, listing.price, fee, block.timestamp);
    }

    function cancelListing(uint256 _listingId) external {
        Listing storage listing = listings[_listingId];
        require(listing.active, "Not active");
        require(listing.seller == msg.sender, "Not seller");
        listing.active = false;
        emit ListingCancelled(_listingId);
    }

    function updatePrice(uint256 _listingId, uint256 _newPrice) external {
        Listing storage listing = listings[_listingId];
        require(listing.active, "Not active");
        require(listing.seller == msg.sender, "Not seller");
        require(_newPrice > 0, "Invalid price");
        listing.price = _newPrice;
        emit PriceUpdated(_listingId, _newPrice);
    }

    function getListing(uint256 _listingId) external view returns (Listing memory) {
        return listings[_listingId];
    }

    function getStats() external view returns (uint256, uint256, uint256) {
        return (totalListings, totalSales, totalVolume);
    }

    receive() external payable {}
}
`;

const FACTORY_SOURCE = `
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

interface IMarketplace {
    function initialize(string memory _name, uint256 _feePercentage, address _feeRecipient) external;
}

contract MarketFactory {
    address public owner;
    address public marketplaceImplementation;
    address[] public marketplaces;
    mapping(address => bool) public isMarketplace;
    mapping(address => address) public creatorOf;
    
    event MarketplaceCreated(address indexed marketplace, address indexed creator, string name, uint256 timestamp);

    constructor(address _implementation) {
        require(_implementation != address(0), "Invalid impl");
        marketplaceImplementation = _implementation;
        owner = msg.sender;
    }

    function createMarketplace(string memory _name, uint256 _feePercentage, address _feeRecipient) 
        external returns (address) 
    {
        require(bytes(_name).length > 0, "Empty name");
        require(_feePercentage <= 5000, "Fee too high");
        require(_feeRecipient != address(0), "Invalid recipient");

        address marketplace = clone(marketplaceImplementation);
        IMarketplace(marketplace).initialize(_name, _feePercentage, _feeRecipient);

        marketplaces.push(marketplace);
        isMarketplace[marketplace] = true;
        creatorOf[marketplace] = msg.sender;

        emit MarketplaceCreated(marketplace, msg.sender, _name, block.timestamp);
        return marketplace;
    }

    function clone(address implementation) internal returns (address instance) {
      bytes20 targetBytes = bytes20(implementation);
      assembly {
        let ptr := mload(0x40)
        mstore(ptr, 0x3d602d80600a3d3981f3363d3d373d3d3d363d73000000000000000000000000)
        mstore(add(ptr, 0x14), targetBytes)
        mstore(add(ptr, 0x28), 0x5af43d82803e903d91602b57fd5bf30000000000000000000000000000000000)
        instance := create(0, ptr, 0x37)
      }
      require(instance != address(0), "Clone failed");
    }

    function getMarketplaceCount() external view returns (uint256) {
        return marketplaces.length;
    }

    function getMarketplaceAt(uint256 _index) external view returns (address) {
        require(_index < marketplaces.length, "Index out of bounds");
        return marketplaces[_index];
    }
}
`;

async function compileContracts() {
  console.log("📖 Compiling contracts...\n");

  const input = {
    language: "Solidity",
    sources: {
      "Marketplace.sol": { content: MARKETPLACE_SOURCE },
      "MarketFactory.sol": { content: FACTORY_SOURCE },
    },
    settings: {
      optimizer: { enabled: true, runs: 200 },
      outputSelection: {
        "*": { "*": ["abi", "evm.bytecode"] },
      },
    },
  };

  const output = JSON.parse(solc.compile(JSON.stringify(input)));

  if (output.errors) {
    const hasErrors = output.errors.some((e) => e.severity === "error");
    if (hasErrors) {
      console.error("Compilation errors:");
      output.errors.forEach((error) => console.error(error.message));
      throw new Error("Compilation failed");
    }
  }

  return {
    marketplace: output.contracts["Marketplace.sol"].Marketplace,
    marketFactory: output.contracts["MarketFactory.sol"].MarketFactory,
  };
}

async function deploy() {
  console.log("🚀 Deploying MarketFactory to Somnia Testnet...\n");


  // Hardcoded deployer private key for 0x0B69aB6Fa953Df68E3D1B91Cc4Bd812cf8c914D9
  const privateKeyHex = "0x84dbbda9e74cbab6ffeb5f1685bfecc9ede33bc97cc4dae7b766920f6b239945";
  const rpcUrl = process.env.SOMNIA_RPC_URL || "https://dream-rpc.somnia.network";
  const provider = new ethers.JsonRpcProvider(rpcUrl);
  const wallet = new ethers.Wallet(privateKeyHex, provider);

  console.log(`📍 Deployer: ${wallet.address}`);
  const balance = await provider.getBalance(wallet.address);
  console.log(`💰 Balance: ${ethers.formatEther(balance)} STT`);

  if (balance === 0n) {
    console.error(
      "\n❌ INSUFFICIENT BALANCE!\nGet test STT from: https://faucet.somnia.network"
    );
    process.exit(1);
  }

  const { marketplace: marketplaceCompiled, marketFactory: marketFactoryCompiled } =
    await compileContracts();


  // Use ABI directly if already an object
  const marketplaceABI = marketplaceCompiled.abi;
  const marketplaceBytecode = "0x" + marketplaceCompiled.evm.bytecode.object;

  const factoryABI = marketFactoryCompiled.abi;
  const factoryBytecode = "0x" + marketFactoryCompiled.evm.bytecode.object;

  console.log("\n1️⃣  Deploying Marketplace...");
  const marketplaceFactory = new ethers.ContractFactory(
    marketplaceABI,
    marketplaceBytecode,
    wallet
  );
  const marketplace = await marketplaceFactory.deploy();
  await marketplace.waitForDeployment();
  const marketplaceAddress = await marketplace.getAddress();
  console.log(`✅ Marketplace: ${marketplaceAddress}`);

  console.log("\n2️⃣  Deploying MarketFactory...");
  const factoryFactory = new ethers.ContractFactory(
    factoryABI,
    factoryBytecode,
    wallet
  );
  const factory = await factoryFactory.deploy(marketplaceAddress);
  await factory.waitForDeployment();
  const factoryAddress = await factory.getAddress();
  console.log(`✅ MarketFactory: ${factoryAddress}`);

  const deploymentInfo = {
    network: "Somnia Testnet",
    chainId: 50104,
    deployer: wallet.address,
    timestamp: new Date().toISOString(),
    contracts: {
      marketplace: { address: marketplaceAddress },
      factory: { address: factoryAddress },
    },
  };

  console.log("\n📋 DEPLOYMENT INFO:");
  console.log("====================================");
  console.log(JSON.stringify(deploymentInfo, null, 2));
  console.log("====================================\n");

  const deployDir = path.join(__dirname, "../deployments");
  if (!fs.existsSync(deployDir)) fs.mkdirSync(deployDir, { recursive: true });
  fs.writeFileSync(
    path.join(deployDir, "somnia_deployment.json"),
    JSON.stringify(deploymentInfo, null, 2)
  );

  console.log("✅ Saved to: deployments/somnia_deployment.json");
  console.log("\n🎉 Deployment complete!");
}

deploy().catch((error) => {
  console.error("\n❌ Error:", error.message);
  process.exit(1);
});
