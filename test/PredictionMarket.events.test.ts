import { expect } from "chai";
import { ethers } from "hardhat";

describe("PredictionMarket - Event & Edge Cases", function () {
  let predictionMarket;
  let owner, user1, user2, user3;

  beforeEach(async function () {
    [owner, user1, user2, user3] = await ethers.getSigners();

    const PredictionMarketFactory = await ethers.getContractFactory("PredictionMarket");
    predictionMarket = await PredictionMarketFactory.deploy();
    await predictionMarket.waitForDeployment();
  });

  describe("Event Emissions - BetPlaced", function () {
    let closingTime;

    beforeEach(async function () {
      closingTime = Math.floor(Date.now() / 1000) + 86400;
      await predictionMarket.createMarket("Test Market", "Test Description", closingTime);
    });

    it("Should emit BetPlaced with correct indexed parameters", async function () {
      const betAmount = ethers.parseEther("2.5");
      const user1Addr = await user1.getAddress();

      const tx = await predictionMarket
        .connect(user1)
        .placeBet(1, 1, { value: betAmount });

      const receipt = await tx.wait();
      const event = receipt.logs
        .map(log => {
          try {
            return predictionMarket.interface.parseLog(log);
          } catch {
            return null;
          }
        })
        .find(e => e?.name === "BetPlaced");

      expect(event).to.not.be.undefined;
      expect(event.args.betId).to.equal(1);
      expect(event.args.marketId).to.equal(1);
      expect(event.args.bettor).to.equal(user1Addr);
      expect(event.args.outcome).to.equal(1);
      expect(event.args.amount).to.equal(betAmount);
    });

    it("Should emit sequential BetPlaced events with incrementing betIds", async function () {
      const betAmount = ethers.parseEther("1.0");

      let betIds = [];
      for (let i = 0; i < 3; i++) {
        const tx = await predictionMarket
          .connect(user1)
          .placeBet(1, 1, { value: betAmount });

        const receipt = await tx.wait();
        const event = receipt.logs
          .map(log => {
            try {
              return predictionMarket.interface.parseLog(log);
            } catch {
              return null;
            }
          })
          .find(e => e?.name === "BetPlaced");

        betIds.push(event.args.betId);
      }

      expect(betIds).to.deep.equal([1, 2, 3]);
    });

    it("Should emit BetPlaced for YES and NO separately", async function () {
      const betAmount = ethers.parseEther("1.0");

      // YES bet
      const tx1 = await predictionMarket
        .connect(user1)
        .placeBet(1, 1, { value: betAmount });

      // NO bet
      const tx2 = await predictionMarket
        .connect(user2)
        .placeBet(1, 0, { value: betAmount });

      const receipt1 = await tx1.wait();
      const receipt2 = await tx2.wait();

      const event1 = receipt1.logs
        .map(log => {
          try {
            return predictionMarket.interface.parseLog(log);
          } catch {
            return null;
          }
        })
        .find(e => e?.name === "BetPlaced");

      const event2 = receipt2.logs
        .map(log => {
          try {
            return predictionMarket.interface.parseLog(log);
          } catch {
            return null;
          }
        })
        .find(e => e?.name === "BetPlaced");

      expect(event1.args.outcome).to.equal(1); // YES
      expect(event2.args.outcome).to.equal(0); // NO
    });

    it("Should track timestamp in BetPlaced event", async function () {
      const betAmount = ethers.parseEther("1.0");
      const blockBefore = await ethers.provider.getBlock("latest");

      const tx = await predictionMarket
        .connect(user1)
        .placeBet(1, 1, { value: betAmount });

      const receipt = await tx.wait();
      const blockAfter = await ethers.provider.getBlock(receipt.blockNumber);

      const event = receipt.logs
        .map(log => {
          try {
            return predictionMarket.interface.parseLog(log);
          } catch {
            return null;
          }
        })
        .find(e => e?.name === "BetPlaced");

      expect(event.args.timestamp).to.be.at.least(blockBefore.timestamp);
      expect(event.args.timestamp).to.be.at.most(blockAfter.timestamp);
    });
  });

  describe("Event Emissions - MarketResolved", function () {
    let closingTime;

    beforeEach(async function () {
      closingTime = Math.floor(Date.now() / 1000) + 86400;
      await predictionMarket.createMarket("Test Market", "Test Description", closingTime);

      // Place bets
      const yesAmount = ethers.parseEther("6.0");
      const noAmount = ethers.parseEther("4.0");

      await predictionMarket
        .connect(user1)
        .placeBet(1, 1, { value: yesAmount });

      await predictionMarket
        .connect(user2)
        .placeBet(1, 0, { value: noAmount });
    });

    it("Should emit MarketResolved with correct outcome", async function () {
      await predictionMarket.closeMarket(1);

      const tx = await predictionMarket.resolveMarket(1, 1); // YES outcome

      const receipt = await tx.wait();
      const event = receipt.logs
        .map(log => {
          try {
            return predictionMarket.interface.parseLog(log);
          } catch {
            return null;
          }
        })
        .find(e => e?.name === "MarketResolved");

      expect(event).to.not.be.undefined;
      expect(event.args.marketId).to.equal(1);
      expect(event.args.outcome).to.equal(1); // YES
    });

    it("Should emit MarketResolved with correct total bets", async function () {
      const yesAmount = ethers.parseEther("6.0");
      const noAmount = ethers.parseEther("4.0");

      await predictionMarket.closeMarket(1);

      const tx = await predictionMarket.resolveMarket(1, 1);

      const receipt = await tx.wait();
      const event = receipt.logs
        .map(log => {
          try {
            return predictionMarket.interface.parseLog(log);
          } catch {
            return null;
          }
        })
        .find(e => e?.name === "MarketResolved");

      expect(event.args.totalYesBets).to.equal(yesAmount);
      expect(event.args.totalNoBets).to.equal(noAmount);
    });

    it("Should resolve with NO outcome", async function () {
      await predictionMarket.closeMarket(1);

      const tx = await predictionMarket.resolveMarket(1, 0); // NO outcome

      const receipt = await tx.wait();
      const event = receipt.logs
        .map(log => {
          try {
            return predictionMarket.interface.parseLog(log);
          } catch {
            return null;
          }
        })
        .find(e => e?.name === "MarketResolved");

      expect(event.args.outcome).to.equal(0); // NO
    });

    it("Should emit MarketClosed before MarketResolved", async function () {
      const closeTx = await predictionMarket.closeMarket(1);
      const closeReceipt = await closeTx.wait();
      const closeEvent = closeReceipt.logs
        .map(log => {
          try {
            return predictionMarket.interface.parseLog(log);
          } catch {
            return null;
          }
        })
        .find(e => e?.name === "MarketClosed");

      const resolveTx = await predictionMarket.resolveMarket(1, 1);
      const resolveReceipt = await resolveTx.wait();
      const resolveEvent = resolveReceipt.logs
        .map(log => {
          try {
            return predictionMarket.interface.parseLog(log);
          } catch {
            return null;
          }
        })
        .find(e => e?.name === "MarketResolved");

      expect(closeEvent).to.not.be.undefined;
      expect(resolveEvent).to.not.be.undefined;
    });
  });

  describe("Edge Cases - Bet Amounts", function () {
    let closingTime;

    beforeEach(async function () {
      closingTime = Math.floor(Date.now() / 1000) + 86400;
      await predictionMarket.createMarket("Test Market", "Test", closingTime);
    });

    it("Should handle very small bets (wei)", async function () {
      const smallBet = 1; // 1 wei

      const tx = await predictionMarket
        .connect(user1)
        .placeBet(1, 1, { value: smallBet });

      const receipt = await tx.wait();
      const event = receipt.logs
        .map(log => {
          try {
            return predictionMarket.interface.parseLog(log);
          } catch {
            return null;
          }
        })
        .find(e => e?.name === "BetPlaced");

      expect(event.args.amount).to.equal(1);
    });

    it("Should handle very large bets", async function () {
      const largeBet = ethers.parseEther("1000000"); // 1M ETH

      const tx = await predictionMarket
        .connect(user1)
        .placeBet(1, 1, { value: largeBet });

      const receipt = await tx.wait();
      const event = receipt.logs
        .map(log => {
          try {
            return predictionMarket.interface.parseLog(log);
          } catch {
            return null;
          }
        })
        .find(e => e?.name === "BetPlaced");

      expect(event.args.amount).to.equal(largeBet);
    });

    it("Should accumulate total bets correctly", async function () {
      const bet1 = ethers.parseEther("1.5");
      const bet2 = ethers.parseEther("2.5");
      const bet3 = ethers.parseEther("3.0");

      await predictionMarket.connect(user1).placeBet(1, 1, { value: bet1 });
      await predictionMarket.connect(user2).placeBet(1, 1, { value: bet2 });
      await predictionMarket.connect(user3).placeBet(1, 0, { value: bet3 });

      const market = await predictionMarket.getMarket(1);
      expect(market.totalYesBets).to.equal(bet1 + bet2);
      expect(market.totalNoBets).to.equal(bet3);
    });
  });

  describe("Edge Cases - Multiple Markets", function () {
    it("Should handle multiple markets independently", async function () {
      const closingTime = Math.floor(Date.now() / 1000) + 86400;

      await predictionMarket.createMarket("Market 1", "Desc 1", closingTime);
      await predictionMarket.createMarket("Market 2", "Desc 2", closingTime);

      const bet1 = ethers.parseEther("5.0");
      const bet2 = ethers.parseEther("3.0");

      // Bets on market 1
      await predictionMarket.connect(user1).placeBet(1, 1, { value: bet1 });

      // Bets on market 2
      await predictionMarket.connect(user2).placeBet(2, 0, { value: bet2 });

      const market1 = await predictionMarket.getMarket(1);
      const market2 = await predictionMarket.getMarket(2);

      expect(market1.totalYesBets).to.equal(bet1);
      expect(market1.totalNoBets).to.equal(0);
      expect(market2.totalYesBets).to.equal(0);
      expect(market2.totalNoBets).to.equal(bet2);
    });

    it("Should resolve markets independently", async function () {
      const closingTime = Math.floor(Date.now() / 1000) + 86400;

      await predictionMarket.createMarket("Market 1", "Desc 1", closingTime);
      await predictionMarket.createMarket("Market 2", "Desc 2", closingTime);

      const bet = ethers.parseEther("1.0");
      await predictionMarket.connect(user1).placeBet(1, 1, { value: bet });
      await predictionMarket.connect(user2).placeBet(2, 0, { value: bet });

      // Close and resolve only market 1
      await predictionMarket.closeMarket(1);
      await predictionMarket.resolveMarket(1, 1);

      const market1 = await predictionMarket.getMarket(1);
      const market2 = await predictionMarket.getMarket(2);

      expect(market1.status).to.equal(2); // RESOLVED
      expect(market1.outcome).to.equal(1);
      expect(market2.status).to.equal(0); // Still OPEN
    });
  });

  describe("Contract State Consistency", function () {
    it("Should maintain bet count consistency", async function () {
      const closingTime = Math.floor(Date.now() / 1000) + 86400;
      await predictionMarket.createMarket("Test Market", "Test", closingTime);

      const betAmount = ethers.parseEther("1.0");

      // Place 5 bets from different users
      await predictionMarket.connect(user1).placeBet(1, 1, { value: betAmount });
      await predictionMarket.connect(user2).placeBet(1, 0, { value: betAmount });
      await predictionMarket.connect(user3).placeBet(1, 1, { value: betAmount });
      await predictionMarket.connect(user1).placeBet(1, 0, { value: betAmount });
      await predictionMarket.connect(user2).placeBet(1, 1, { value: betAmount });

      const market = await predictionMarket.getMarket(1);
      const marketBets = await predictionMarket.getMarketBets(1);

      expect(marketBets.length).to.equal(5);
      expect(market.totalYesBets).to.equal(betAmount * 3n);
      expect(market.totalNoBets).to.equal(betAmount * 2n);
    });
  });
});
