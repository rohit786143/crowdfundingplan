const { expect } = require("chai");
const { ethers } = require("hardhat");
const { time } = require("@nomicfoundation/hardhat-network-helpers");

describe("CommunityProtocol ($25 BSC USDT Protocol: Direct + 7-Gen + 2x2 Matrix + 75/10/5/5/5 Claim w/ 5-Up/5-Down Mono-Line)", function () {
  let usdt, protocol;
  let owner, root, admin1, admin2, users;
  const DECIMALS = 18;
  const U = (n) => ethers.parseUnits(String(n), DECIMALS);

  async function fundAndApprove(signer, amount) {
    await usdt.connect(signer).faucet(amount);
    await usdt.connect(signer).approve(await protocol.getAddress(), amount);
  }

  async function assertSolvency() {
    const s = await protocol.getProtocolStats();
    expect(s._vaultUsdtBalance).to.equal(s._totalAccounted);
  }

  beforeEach(async function () {
    const signers = await ethers.getSigners();
    [owner, root, admin1, admin2, ...users] = signers;

    const MockUSDT = await ethers.getContractFactory("MockUSDT");
    usdt = await MockUSDT.deploy(DECIMALS);

    const CommunityProtocol = await ethers.getContractFactory("CommunityProtocol");
    protocol = await CommunityProtocol.deploy(
      await usdt.getAddress(),
      root.address,
      admin1.address,
      admin2.address
    );
  });

  it("1. Supports dynamic ERC20 decimals() (verified with 6-decimal USDT)", async function () {
    const MockUSDT6 = await ethers.getContractFactory("MockUSDT");
    const usdt6 = await MockUSDT6.deploy(6);
    const CP = await ethers.getContractFactory("CommunityProtocol");
    const p6 = await CP.deploy(await usdt6.getAddress(), root.address, admin1.address, admin2.address);

    expect(await p6.usdtDecimals()).to.equal(6n);
    expect(await p6.ENTRY_AMOUNT()).to.equal(25_000_000n);
    expect(await p6.DIRECT_INCOME()).to.equal(5_000_000n);
    expect(await p6.PART1_ENTRY_POOL()).to.equal(10_000_000n);
    expect(await p6.MIN_CLAIM_AMOUNT()).to.equal(5_000_000n);
    expect(await p6.MONOLINE_DEPTH()).to.equal(5n);
  });

  it("2. $25 Entry Split ($5 Direct to Claimable + $10 7-Gen + $10 Matrix Entry R.) & Pure $0 Royalty Pools Before Claim", async function () {
    const rootBalBefore = await usdt.balanceOf(root.address);

    await fundAndApprove(users[0], U(25));
    await protocol.connect(users[0]).registerById(1001);

    // $5 Direct Income credited to sponsor's claimableBalance (not direct wallet transfer)
    expect(await usdt.balanceOf(root.address)).to.equal(rootBalBefore);

    const u0 = await protocol.getUserInfo(users[0].address);
    expect(u0.id).to.equal(1002n);
    expect(u0.globalIndex).to.equal(1n);

    // Root earned: $5.00 Direct + $3.00 Gen 1 + $10.00 Entry R. = $18.00 claimable
    // Unclaimed Gen 2..7 ($7.00) accrues 50/50 into Admin 1 & Admin 2 claimable ($3.50 each); Royalty Pools stay $0.00!
    const rootInfo = await protocol.getUserInfo(root.address);
    expect(rootInfo.directEarned).to.equal(U(5));
    expect(rootInfo.part1Earned).to.equal(U(3));
    expect(rootInfo.part2Earned).to.equal(U(10));
    expect(rootInfo.claimableBalance).to.equal(U(18));
    expect(await protocol.admin1Claimable()).to.equal(U(3.5));
    expect(await protocol.admin2Claimable()).to.equal(U(3.5));
    expect(await protocol.royaltyPoolR5()).to.equal(0n);
    expect(await protocol.royaltyPoolR6()).to.equal(0n);
    expect(await protocol.communityFallbackPool()).to.equal(0n);
    await assertSolvency();
  });

  it("3. Part 1 Instant Pass-Up: skips unqualified upline and pays first eligible upline above", async function () {
    for (let i = 0; i < 5; i++) {
      await fundAndApprove(users[i], U(25));
      await protocol.connect(users[i]).register(root.address);
    }

    await fundAndApprove(users[5], U(25));
    await protocol.connect(users[5]).register(users[0].address);

    const rootP1Before = (await protocol.getUserInfo(root.address)).part1Earned;
    await fundAndApprove(users[6], U(25));
    const tx = await protocol.connect(users[6]).register(users[5].address);

    await expect(tx).to.emit(protocol, "GenerationPassedUp");

    const u5 = await protocol.getUserInfo(users[5].address);
    const rootP1After = (await protocol.getUserInfo(root.address)).part1Earned;
    expect(u5.part1Earned).to.equal(U(3));
    expect(rootP1After - rootP1Before).to.equal(U(2));

    await assertSolvency();
  });

  it("4. Part 2 Matrix Math ($6,594,360), Entry R. Auto-Upgrade, Sequential Order & Instant Self-Upgrade Reserve Release", async function () {
    let totalSeats = 0n;
    let totalTurnover = 0n;
    let totalUpgrades = 0n;
    for (let r = 0; r <= 7; r++) {
      const price = await protocol.rankPrices(r);
      const seats = await protocol.rankMaxSeats(r);
      totalSeats += seats;
      totalTurnover += price * seats;
      if (r > 0) totalUpgrades += price;
    }
    expect(totalSeats).to.equal(510n);
    expect(totalTurnover).to.equal(U(6_626_340));
    expect(totalUpgrades).to.equal(U(31_980));
    expect(totalTurnover - totalUpgrades).to.equal(U(6_594_360));

    await fundAndApprove(users[0], U(1000));
    await protocol.connect(users[0]).register(root.address);

    await fundAndApprove(users[1], U(25));
    await protocol.connect(users[1]).register(users[0].address);

    expect(await protocol.upgradeReserve(users[0].address, 1)).to.equal(U(10));
    await expect(protocol.connect(users[0]).upgradeRank(2)).to.be.reverted;

    const claimBefore = (await protocol.getUserInfo(users[0].address)).claimableBalance;
    await protocol.connect(users[0]).upgradeRank(1);
    const claimAfter = (await protocol.getUserInfo(users[0].address)).claimableBalance;

    expect(await protocol.rankActive(users[0].address, 1)).to.equal(true);
    expect(await protocol.upgradeReserve(users[0].address, 1)).to.equal(0n);
    expect(claimAfter - claimBefore).to.equal(U(10));

    await assertSolvency();
  });

  it("5. Unified Claim Wallet (Min $5) & Exact 75% Cash / 10% Gen / 5% Mono-Line (5-Up/5-Down, 0 Directs) / 5% Royalty / 5% Admin Split", async function () {
    // Register 6 users with 0 directs each
    for (let i = 0; i < 6; i++) {
      await fundAndApprove(users[i], U(25));
      await protocol.connect(users[i]).register(root.address);
    }

    await expect(protocol.connect(root).claim(U(4))).to.be.reverted;

    const rootWalletBefore = await usdt.balanceOf(root.address);
    const a1Before = await protocol.admin1Claimable();
    const a2Before = await protocol.admin2Claimable();
    const r5Before = await protocol.royaltyPoolR5();
    const r6Before = await protocol.royaltyPoolR6();

    // Root claims $20:
    // - 75% = $15.00 Cash to Root
    // - 10% = $2.00 Gen 1..7 (root has no upline -> 50/50 Admin 1 & Admin 2 claimable = $1.00 each)
    // -  5% = $1.00 Mono-Line (5 up + 5 down = 10 slots = $0.10 each):
    //         users[0..4] (5 downlines, ALL with 0 directs!) each get $0.10 = $0.50 total;
    //         users[5] (6th downline) gets $0.00!
    //         5 missing uplines ($0.50) -> 50/50 Admin 1 & Admin 2 claimable ($0.25 each)
    // -  5% = $1.00 Royalty (PURE: $0.50 R5 + $0.50 R6)
    // -  5% = $1.00 Dual-Admin Fee (2.5% = $0.50 Admin 1 + 2.5% = $0.50 Admin 2 claimable)
    await protocol.connect(root).claim(U(20));

    expect(await usdt.balanceOf(root.address)).to.equal(rootWalletBefore + U(15));
    // Each admin accrued $0.50 (2.5% fee) + $1.00 (Gen fallback) + $0.25 (Mono fallback) = $1.75
    expect((await protocol.admin1Claimable()) - a1Before).to.equal(U(1.75));
    expect((await protocol.admin2Claimable()) - a2Before).to.equal(U(1.75));

    // Verify 5 downlines received $0.10 each even with 0 directs, and 6th got $0
    for (let i = 0; i < 5; i++) {
      const info = await protocol.getUserInfo(users[i].address);
      expect(info.directCount).to.equal(0n);
      expect(info.monoLineEarned).to.equal(U(0.1));
    }
    expect((await protocol.getUserInfo(users[5].address)).monoLineEarned).to.equal(0n);

    // Pure Royalty pools grew strictly by 2.5% + 2.5% = $0.50 each!
    expect((await protocol.royaltyPoolR5()) - r5Before).to.equal(U(0.5));
    expect((await protocol.royaltyPoolR6()) - r6Before).to.equal(U(0.5));

    // Verify Admin 1 and Admin 2 can claim their accumulated balances to their wallets
    const a1WalletBefore = await usdt.balanceOf(admin1.address);
    const a1Pending = await protocol.admin1Claimable();
    await protocol.connect(admin1).claimAdminShare();
    expect(await usdt.balanceOf(admin1.address)).to.equal(a1WalletBefore + a1Pending);
    expect(await protocol.admin1Claimable()).to.equal(0n);

    await assertSolvency();
  });

  it("6. Non-NFT 2-Tier Exclusive Royalty Pool (R5 vs R6+), Grace Window & 0-Leader 50/50 Admin Accrual", async function () {
    await fundAndApprove(users[0], U(20000));
    await protocol.connect(users[0]).register(root.address);

    for (let i = 1; i <= 10; i++) {
      await fundAndApprove(users[i], U(25));
      await protocol.connect(users[i]).register(users[0].address);
    }

    expect(await protocol.rankActive(users[0].address, 1)).to.equal(true);
    for (let r = 2; r <= 5; r++) {
      if (!(await protocol.rankActive(users[0].address, r))) {
        await protocol.connect(users[0]).upgradeRank(r);
      }
    }

    expect(await protocol.royaltyTier(users[0].address)).to.equal(1n);

    await protocol.connect(users[0]).claim(U(20));
    const r5Expected = await protocol.royaltyPoolR5();
    const r6Expected = await protocol.royaltyPoolR6();
    expect(r5Expected).to.be.gt(0n);
    expect(r6Expected).to.be.gt(0n);

    const jan12 = Math.floor(Date.UTC(2027, 0, 12, 12, 0, 0) / 1000);
    await time.setNextBlockTimestamp(jan12);

    await expect(protocol.connect(users[1]).distributeRoyalty(20)).to.be.reverted;

    const u0RoyaltyBefore = (await protocol.getUserInfo(users[0].address)).royaltyEarned;
    const a1Before = await protocol.admin1Claimable();
    const a2Before = await protocol.admin2Claimable();
    await protocol.connect(users[1]).distributeRoyalty(10);
    const u0RoyaltyAfter = (await protocol.getUserInfo(users[0].address)).royaltyEarned;

    expect(u0RoyaltyAfter - u0RoyaltyBefore).to.equal(r5Expected);
    // R6 had 0 leaders -> split 50/50 into admin1Claimable & admin2Claimable
    expect((await protocol.admin1Claimable()) - a1Before).to.equal(r6Expected / 2n);
    expect((await protocol.admin2Claimable()) - a2Before).to.equal(r6Expected - r6Expected / 2n);

    await expect(protocol.connect(users[1]).distributeRoyalty(10)).to.be.reverted;

    await protocol.connect(users[0]).upgradeRank(6);
    expect(await protocol.royaltyTier(users[0].address)).to.equal(2n);
    expect((await protocol.getR5Leaders()).length).to.equal(0);
    expect((await protocol.getR6Leaders()).length).to.equal(1);

    await assertSolvency();
  });

  it("7. 200-Day Inactivity 50/50 Recovery: Admin 2 can STILL withdraw their 50% even if new transactions happen after Admin 1 withdraws", async function () {
    await fundAndApprove(users[0], U(25));
    await protocol.connect(users[0]).register(root.address);
    await fundAndApprove(users[1], U(25));
    await protocol.connect(users[1]).register(root.address);

    // Before 200 days -> MUST revert
    await expect(protocol.connect(admin1).claimInactivityRecovery()).to.be.reverted;

    // Fast-forward 200 days + 10 seconds
    await time.increase(200 * 24 * 60 * 60 + 10);

    const vaultBefore = await usdt.balanceOf(await protocol.getAddress());
    expect(vaultBefore).to.equal(U(50));

    // Admin 1 triggers recovery and withdraws their 50% ($25)
    const a1BalBefore = await usdt.balanceOf(admin1.address);
    await protocol.connect(admin1).claimInactivityRecovery();
    expect(await usdt.balanceOf(admin1.address)).to.equal(a1BalBefore + U(25));
    expect(await protocol.admin2RecoveryShare()).to.equal(U(25));
    await assertSolvency();

    // Now a NEW transaction happens (users[2] registers with $25) -> updates lastActivityAt!
    await fundAndApprove(users[2], U(25));
    await protocol.connect(users[2]).register(root.address);
    await assertSolvency();

    // Admin 2 MUST STILL be able to withdraw their exact snapshotted 50% ($25)!
    const a2BalBefore = await usdt.balanceOf(admin2.address);
    await protocol.connect(admin2).claimInactivityRecovery();
    expect(await usdt.balanceOf(admin2.address)).to.equal(a2BalBefore + U(25));
    expect(await protocol.admin2RecoveryShare()).to.equal(0n);

    // Calling again reverts
    await expect(protocol.connect(admin2).claimInactivityRecovery()).to.be.reverted;
    await assertSolvency();
  });
});
