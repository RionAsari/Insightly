import { expect } from "chai";
import { ethers } from "hardhat";
import { Signer } from "ethers";
import { Marketplace, MarketFactory } from "../typechain-types";

describe("MarketFactory and Marketplace", function () {
  let owner: Signer;
  let user1: Signer;
  let user2: Signer;
  let marketplaceImpl: Marketplace;
  let factory: MarketFactory;
  let marketplace: Marketplace;

  const FEE_PERCENTAGE = 250; // 2.5%
  const MARKETPLACE_NAME = "Test Marketplace";
  const ITEM_PRICE = ethers.parseEther("1.0");

  beforeEach(async function () {
    // Get signers
    [owner, user1, user2] = await ethers.getSigners();

    // Deploy Marketplace implementation
    const MarketplaceFactory = await ethers.getContractFactory("Marketplace");
    marketplaceImpl = await MarketplaceFactory.deploy();
    await marketplaceImpl.waitForDeployment();

    // Deploy MarketFactory
    const FactoryFactory = await ethers.getContractFactory("MarketFactory");
    const implAddress = await marketplaceImpl.getAddress();
    factory = await FactoryFactory.deploy(implAddress);
    await factory.waitForDeployment();

    // Create a marketplace
    const feeRecipient = await owner.getAddress();
    const tx = await factory.createMarketplace(
      MARKETPLACE_NAME,
      FEE_PERCENTAGE,
      feeRecipient
    );
    await tx.wait();

    // Get the created marketplace
    const marketplaceAddr = await factory.getMarketplaceAt(0);
    marketplace = MarketplaceFactory.attach(marketplaceAddr) as Marketplace;
  });

  describe("MarketFactory", function () {
    it("Should deploy MarketFactory with correct implementation", async function () {
      const implAddr = await factory.marketplaceImplementation();
      const expectedAddr = await marketplaceImpl.getAddress();
      expect(implAddr).to.equal(expectedAddr);
    });

    it("Should create marketplace with correct details", async function () {
      const count = await factory.getMarketplaceCount();
      expect(count).to.equal(1);
    });

    it("Should track marketplace creator", async function () {
      const marketplaceAddr = await factory.getMarketplaceAt(0);
      const creator = await factory.creatorOf(marketplaceAddr);
      const ownerAddr = await owner.getAddress();
      expect(creator).to.equal(ownerAddr);
    });
  });

  describe("Marketplace - Listing", function () {
    it("Should allow seller to list an item", async function () {
      const user1Addr = await user1.getAddress();
      const tx = await marketplace.connect(user1).listItem("ipfs://QmTest123", ITEM_PRICE);
      
      await expect(tx).to.emit(marketplace, "ItemListed");
      
      const listing = await marketplace.getListing(1);
      expect(listing.seller).to.equal(user1Addr);
      expect(listing.price).to.equal(ITEM_PRICE);
      expect(listing.active).to.be.true;
    });

    it("Should increment listing IDs", async function () {
      const user1Addr = await user1.getAddress();
      
      await marketplace.connect(user1).listItem("ipfs://QmTest1", ITEM_PRICE);
      await marketplace.connect(user1).listItem("ipfs://QmTest2", ITEM_PRICE);
      
      const stats = await marketplace.getStats();
      expect(stats._totalListings).to.equal(2);
    });

    it("Should allow seller to update price", async function () {
      await marketplace.connect(user1).listItem("ipfs://QmTest", ITEM_PRICE);
      
      const newPrice = ethers.parseEther("2.0");
      await marketplace.connect(user1).updatePrice(1, newPrice);
      
      const listing = await marketplace.getListing(1);
      expect(listing.price).to.equal(newPrice);
    });

    it("Should allow seller to cancel listing", async function () {
      await marketplace.connect(user1).listItem("ipfs://QmTest", ITEM_PRICE);
      
      await marketplace.connect(user1).cancelListing(1);
      
      const listing = await marketplace.getListing(1);
      expect(listing.active).to.be.false;
    });
  });

  describe("Marketplace - Buying", function () {
    beforeEach(async function () {
      await marketplace.connect(user1).listItem("ipfs://QmTest", ITEM_PRICE);
    });

    it("Should allow user to buy listing", async function () {
      const user2Addr = await user2.getAddress();
      const tx = await marketplace.connect(user2).buyItem(1, { value: ITEM_PRICE });
      
      await expect(tx).to.emit(marketplace, "ItemSold");
      
      const listing = await marketplace.getListing(1);
      expect(listing.active).to.be.false;
    });

    it("Should deduct fee from seller payment", async function () {
      const expectedFee = (ITEM_PRICE * BigInt(FEE_PERCENTAGE)) / BigInt(10000);
      const expectedSellerAmount = ITEM_PRICE - expectedFee;
      
      const user1BalanceBefore = await ethers.provider.getBalance(await user1.getAddress());
      
      await marketplace.connect(user2).buyItem(1, { value: ITEM_PRICE });
      
      const user1BalanceAfter = await ethers.provider.getBalance(await user1.getAddress());
      const received = user1BalanceAfter - user1BalanceBefore;
      
      expect(received).to.equal(expectedSellerAmount);
    });

    it("Should refund excess payment", async function () {
      const excessAmount = ethers.parseEther("5.0");
      
      const user2BalanceBefore = await ethers.provider.getBalance(await user2.getAddress());
      
      const tx = await marketplace.connect(user2).buyItem(1, { value: excessAmount });
      const receipt = await tx.wait();
      const gasUsed = receipt!.gasUsed * receipt!.gasPrice;
      
      const user2BalanceAfter = await ethers.provider.getBalance(await user2.getAddress());
      const spent = user2BalanceBefore - user2BalanceAfter;
      
      // Should spend: price + gas, and excess should be refunded
      expect(spent).to.be.approximately(ITEM_PRICE + gasUsed, ethers.parseEther("0.01"));
    });

    it("Should update marketplace stats", async function () {
      await marketplace.connect(user2).buyItem(1, { value: ITEM_PRICE });
      
      const stats = await marketplace.getStats();
      expect(stats._totalSales).to.equal(1);
      expect(stats._totalVolume).to.equal(ITEM_PRICE);
    });

    it("Should prevent seller from buying own listing", async function () {
      await expect(
        marketplace.connect(user1).buyItem(1, { value: ITEM_PRICE })
      ).to.be.revertedWith("Cannot buy own listing");
    });

    it("Should prevent buying inactive listing", async function () {
      await marketplace.connect(user1).cancelListing(1);
      
      await expect(
        marketplace.connect(user2).buyItem(1, { value: ITEM_PRICE })
      ).to.be.revertedWith("Listing not active");
    });
  });

  describe("Marketplace - Getters", function () {
    it("Should return seller listings", async function () {
      const user1Addr = await user1.getAddress();
      
      await marketplace.connect(user1).listItem("ipfs://QmTest1", ITEM_PRICE);
      await marketplace.connect(user1).listItem("ipfs://QmTest2", ITEM_PRICE);
      
      const listings = await marketplace.getSellerListings(user1Addr);
      expect(listings.length).to.equal(2);
    });

    it("Should get marketplace stats", async function () {
      await marketplace.connect(user1).listItem("ipfs://QmTest", ITEM_PRICE);
      
      const stats = await marketplace.getStats();
      expect(stats._totalListings).to.equal(1);
    });
  });
});
