import { expect } from "chai";
import { ethers } from "hardhat";
import { Signer } from "ethers";

describe("PredictionMarket", function () {
  let predictionMarket;
  let owner: Signer;
  let user1: Signer;
  let user2: Signer;
  let user3: Signer;

  const MARKET_TITLE = "Will Bitcoin reach $100k?";
  const MARKET_DESCRIPTION = "Bitcoin price prediction for Q2 2024";

  beforeEach(async function () {
    [owner, user1, user2, user3] = await ethers.getSigners();

    // Deploy contract
    const PredictionMarketFactory = await ethers.getContractFactory("PredictionMarket");
    predictionMarket = await PredictionMarketFactory.deploy();
    await predictionMarket.waitForDeployment();
  });

  describe("Market Creation", function () {
    it("Should create a new market", async function () {
      const closingTime = Math.floor(Date.now() / 1000) + 86400; // 1 day from now

      const tx = await predictionMarket.createMarket(
        MARKET_TITLE,
        MARKET_DESCRIPTION,
        closingTime
      );

      await expect(tx)
        .to.emit(predictionMarket, "MarketCreated")
        .withArgs(1, MARKET_TITLE, MARKET_DESCRIPTION);
    });

    it("Should not allow non-owner to create market", async function () {
      const closingTime = Math.floor(Date.now() / 1000) + 86400;

      await expect(
        predictionMarket
          .connect(user1)
          .createMarket(MARKET_TITLE, MARKET_DESCRIPTION, closingTime)
      ).to.be.revertedWith("Only owner");
    });

    it("Should reject empty title", async function () {
      const closingTime = Math.floor(Date.now() / 1000) + 86400;

      await expect(
        predictionMarket.createMarket("", MARKET_DESCRIPTION, closingTime)
      ).to.be.revertedWith("Title cannot be empty");
    });

    it("Should reject invalid closing time", async function () {
      const closingTime = Math.floor(Date.now() / 1000) - 1000; // Past time

      await expect(
        predictionMarket.createMarket(MARKET_TITLE, MARKET_DESCRIPTION, closingTime)
      ).to.be.revertedWith("Invalid closing time");
    });

    it("Should track market count", async function () {
      const closingTime = Math.floor(Date.now() / 1000) + 86400;

      await predictionMarket.createMarket(MARKET_TITLE, MARKET_DESCRIPTION, closingTime);
      await predictionMarket.createMarket("Market 2", "Description 2", closingTime);

      const count = await predictionMarket.getMarketCount();
      expect(count).to.equal(2);
    });
  });

  describe("BetPlaced Event", function () {
    let closingTime: number;

    beforeEach(async function () {
      closingTime = Math.floor(Date.now() / 1000) + 86400;
      await predictionMarket.createMarket(MARKET_TITLE, MARKET_DESCRIPTION, closingTime);
    });

    it("Should emit BetPlaced event when bet is placed", async function () {
      const betAmount = ethers.parseEther("1.0");

      const tx = await predictionMarket
        .connect(user1)
        .placeBet(1, 1, { value: betAmount });

      await expect(tx)
        .to.emit(predictionMarket, "BetPlaced")
        .withArgs(1, 1, await user1.getAddress(), 1, betAmount);
    });

    it("Should track bet details correctly", async function () {
      const betAmount = ethers.parseEther("2.5");

      await predictionMarket
        .connect(user1)
        .placeBet(1, 1, { value: betAmount });

      const bet = await predictionMarket.bets(1);
      expect(bet.marketId).to.equal(1);
      expect(bet.bettor).to.equal(await user1.getAddress());
      expect(bet.outcome).to.equal(1); // YES
      expect(bet.amount).to.equal(betAmount);
    });

    it("Should allow multiple bets on same market", async function () {
      const betAmount1 = ethers.parseEther("1.0");
      const betAmount2 = ethers.parseEther("2.0");

      const tx1 = await predictionMarket
        .connect(user1)
        .placeBet(1, 1, { value: betAmount1 });

      const tx2 = await predictionMarket
        .connect(user2)
        .placeBet(1, 0, { value: betAmount2 });

      await expect(tx1)
        .to.emit(predictionMarket, "BetPlaced")
        .withArgs(1, 1, await user1.getAddress(), 1, betAmount1);

      await expect(tx2)
        .to.emit(predictionMarket, "BetPlaced")
        .withArgs(2, 1, await user2.getAddress(), 0, betAmount2);
    });

    it("Should track YES and NO bets separately", async function () {
      const yesAmount = ethers.parseEther("3.0");
      const noAmount = ethers.parseEther("2.0");

      await predictionMarket
        .connect(user1)
        .placeBet(1, 1, { value: yesAmount });

      await predictionMarket
        .connect(user2)
        .placeBet(1, 0, { value: noAmount });

      const market = await predictionMarket.getMarket(1);
      expect(market.totalYesBets).to.equal(yesAmount);
      expect(market.totalNoBets).to.equal(noAmount);
    });

    it("Should reject invalid outcome", async function () {
      const betAmount = ethers.parseEther("1.0");

      await expect(
        predictionMarket
          .connect(user1)
          .placeBet(1, 2, { value: betAmount }) // Invalid outcome
      ).to.be.revertedWith("Invalid outcome");
    });

    it("Should reject zero bet amount", async function () {
      await expect(
        predictionMarket
          .connect(user1)
          .placeBet(1, 1, { value: 0 })
      ).to.be.revertedWith("Bet amount must be > 0");
    });

    it("Should reject bet on non-existent market", async function () {
      const betAmount = ethers.parseEther("1.0");

      await expect(
        predictionMarket
          .connect(user1)
          .placeBet(999, 1, { value: betAmount })
      ).to.be.revertedWith("Market not found");
    });

    it("Should reject bet after market closes", async function () {
      // Close market
      await predictionMarket.closeMarket(1);

      const betAmount = ethers.parseEther("1.0");

      await expect(
        predictionMarket
          .connect(user1)
          .placeBet(1, 1, { value: betAmount })
      ).to.be.revertedWith("Market not open");
    });

    it("Should track user bets", async function () {
      const betAmount = ethers.parseEther("1.0");

      await predictionMarket
        .connect(user1)
        .placeBet(1, 1, { value: betAmount });

      await predictionMarket
        .connect(user1)
        .placeBet(1, 0, { value: betAmount });

      const userBets = await predictionMarket.getUserBets(
        await user1.getAddress()
      );
      expect(userBets.length).to.equal(2);
      expect(userBets[0]).to.equal(1);
      expect(userBets[1]).to.equal(2);
    });

    it("Should track market bets", async function () {
      const betAmount = ethers.parseEther("1.0");

      await predictionMarket
        .connect(user1)
        .placeBet(1, 1, { value: betAmount });

      await predictionMarket
        .connect(user2)
        .placeBet(1, 0, { value: betAmount });

      const marketBets = await predictionMarket.getMarketBets(1);
      expect(marketBets.length).to.equal(2);
    });
  });

  describe("MarketResolved Event", function () {
    let closingTime: number;

    beforeEach(async function () {
      closingTime = Math.floor(Date.now() / 1000) + 86400;
      await predictionMarket.createMarket(MARKET_TITLE, MARKET_DESCRIPTION, closingTime);
    });

    it("Should emit MarketResolved event with correct outcome", async function () {
      const yesAmount = ethers.parseEther("5.0");
      const noAmount = ethers.parseEther("3.0");

      await predictionMarket
        .connect(user1)
        .placeBet(1, 1, { value: yesAmount });

      await predictionMarket
        .connect(user2)
        .placeBet(1, 0, { value: noAmount });

      // Close market
      await predictionMarket.closeMarket(1);

      // Resolve market with outcome YES (1)
      const tx = await predictionMarket.resolveMarket(1, 1);

      await expect(tx)
        .to.emit(predictionMarket, "MarketResolved")
        .withArgs(1, 1, yesAmount, noAmount);
    });

    it("Should update market status to RESOLVED", async function () {
      await predictionMarket.closeMarket(1);

      await predictionMarket.resolveMarket(1, 1);

      const market = await predictionMarket.getMarket(1);
      expect(market.status).to.equal(2); // RESOLVED
      expect(market.outcome).to.equal(1); // YES
    });

    it("Should not allow resolve without closing first", async function () {
      await expect(
        predictionMarket.resolveMarket(1, 1)
      ).to.be.revertedWith("Must be closed first");
    });

    it("Should reject invalid outcome on resolve", async function () {
      await predictionMarket.closeMarket(1);

      await expect(
        predictionMarket.resolveMarket(1, 2) // Invalid outcome
      ).to.be.revertedWith("Invalid outcome");
    });

    it("Should not allow non-owner to resolve", async function () {
      await predictionMarket.closeMarket(1);

      await expect(
        predictionMarket.connect(user1).resolveMarket(1, 1)
      ).to.be.revertedWith("Only owner");
    });

    it("Should emit MarketClosed before MarketResolved", async function () {
      const tx1 = await predictionMarket.closeMarket(1);
      await expect(tx1).to.emit(predictionMarket, "MarketClosed");

      const tx2 = await predictionMarket.resolveMarket(1, 1);
      await expect(tx2).to.emit(predictionMarket, "MarketResolved");
    });
  });

  describe("Claim Winnings", function () {
    let closingTime: number;

    beforeEach(async function () {
      closingTime = Math.floor(Date.now() / 1000) + 86400;
      await predictionMarket.createMarket(MARKET_TITLE, MARKET_DESCRIPTION, closingTime);

      // Place bets
      const yesAmount = ethers.parseEther("4.0");
      const noAmount = ethers.parseEther("1.0");

      await predictionMarket
        .connect(user1)
        .placeBet(1, 1, { value: yesAmount });

      await predictionMarket
        .connect(user2)
        .placeBet(1, 0, { value: noAmount });

      // Close and resolve
      await predictionMarket.closeMarket(1);
      await predictionMarket.resolveMarket(1, 1); // YES wins
    });

    it("Should emit BetResolved event for winners", async function () {
      const tx = await predictionMarket
        .connect(user1)
        .claimWinnings(1);

      await expect(tx)
        .to.emit(predictionMarket, "BetResolved");
    });

    it("Should not allow claiming twice", async function () {
      await predictionMarket.connect(user1).claimWinnings(1);

      await expect(
        predictionMarket.connect(user1).claimWinnings(1)
      ).to.be.revertedWith("Already claimed");
    });

    it("Should reject claim from non-bettor", async function () {
      await expect(
        predictionMarket.connect(user3).claimWinnings(1)
      ).to.be.revertedWith("Not bet owner");
    });

    it("Should reject claim before market resolution", async function () {
      closingTime = Math.floor(Date.now() / 1000) + 86400;
      await predictionMarket.createMarket("Market 2", "Description 2", closingTime);

      await predictionMarket
        .connect(user1)
        .placeBet(2, 1, { value: ethers.parseEther("1.0") });

      await expect(
        predictionMarket.connect(user1).claimWinnings(1)
      ).to.be.revertedWith("Market not resolved");
    });

    it("Should handle large pools correctly", async function () {
      closingTime = Math.floor(Date.now() / 1000) + 86400;
      await predictionMarket.createMarket("Market 3", "Description 3", closingTime);

      const largeYesBet = ethers.parseEther("100.0");
      const smallNoBet = ethers.parseEther("10.0");

      await predictionMarket
        .connect(user1)
        .placeBet(2, 1, { value: largeYesBet });

      await predictionMarket
        .connect(user2)
        .placeBet(2, 0, { value: smallNoBet });

      await predictionMarket.closeMarket(2);
      await predictionMarket.resolveMarket(2, 1); // YES wins

      const tx = await predictionMarket.connect(user1).claimWinnings(3);
      await expect(tx).to.emit(predictionMarket, "BetResolved");
    });
  });

  describe("Integration Tests", function () {
    it("Should handle complete market lifecycle", async function () {
      const closingTime = Math.floor(Date.now() / 1000) + 86400;

      // 1. Create market
      await predictionMarket.createMarket(MARKET_TITLE, MARKET_DESCRIPTION, closingTime);
      const market1 = await predictionMarket.getMarket(1);
      expect(market1.status).to.equal(0); // OPEN

      // 2. Place bets
      const bet1 = ethers.parseEther("5.0");
      const bet2 = ethers.parseEther("3.0");

      await predictionMarket
        .connect(user1)
        .placeBet(1, 1, { value: bet1 });

      await predictionMarket
        .connect(user2)
        .placeBet(1, 0, { value: bet2 });

      // 3. Close market
      await predictionMarket.closeMarket(1);
      const market2 = await predictionMarket.getMarket(1);
      expect(market2.status).to.equal(1); // CLOSED

      // 4. Resolve market
      await predictionMarket.resolveMarket(1, 1); // YES wins
      const market3 = await predictionMarket.getMarket(1);
      expect(market3.status).to.equal(2); // RESOLVED
      expect(market3.outcome).to.equal(1); // YES

      // 5. Claim winnings
      await predictionMarket.connect(user1).claimWinnings(1);
      const bet = await predictionMarket.bets(1);
      expect(bet.amount).to.equal(0); // Marked as claimed
    });

    it("Should handle multiple sequential markets", async function () {
      const closingTime = Math.floor(Date.now() / 1000) + 86400;

      // Create 3 markets
      await predictionMarket.createMarket("Market 1", "Desc 1", closingTime);
      await predictionMarket.createMarket("Market 2", "Desc 2", closingTime);
      await predictionMarket.createMarket("Market 3", "Desc 3", closingTime);

      const count = await predictionMarket.getMarketCount();
      expect(count).to.equal(3);

      // Place bets on each
      for (let i = 1; i <= 3; i++) {
        await predictionMarket
          .connect(user1)
          .placeBet(i, 1, { value: ethers.parseEther("1.0") });
      }

      const userBets = await predictionMarket.getUserBets(
        await user1.getAddress()
      );
      expect(userBets.length).to.equal(3);
    });
  });
});
