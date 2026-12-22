// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import {IERC20} from "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import {IERC20Metadata} from "@openzeppelin/contracts/token/ERC20/extensions/IERC20Metadata.sol";
import {SafeERC20} from "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";
import {ReentrancyGuard} from "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import {Ownable} from "@openzeppelin/contracts/access/Ownable.sol";

/**
 * @title CommunityProtocol ($25 USDT Decentralized Community Compensation Protocol)
 * @notice 100% Decentralized BSC (BEP-20) Smart Contract Protocol featuring:
 *   - Dynamic ERC20 `decimals()` support
 *   - $25 Entry Split (Instant On-Chain):
 *       1. $5  Direct Income -> Credited to Sponsor's Unified Claimable Balance
 *       2. $10 Part 1: 7-Generation Pool (30/20/20/10/10/5/5% with 1/2/3/4/5/5/5 directs & Instant Pass-Up)
 *       3. $10 Part 2: 2x2 Upgrade Matrix (Entry R. -> R7, $6,594,360 Net Profit, 0 directs required)
 *   - Unified Claim Wallet (24x7, Min $5) — 75 / 10 / 5 / 5 / 5 Split:
 *       1. 75% Cash -> Directly to User's wallet
 *       2. 10% Generation Flow -> Levels 1..7 with Instant Pass-Up
 *       3.  5% Mono-Line Flow -> 5 Up + 5 Down (10 Global FCFS positions, 0 directs required)
 *       4.  5% Royalty Pool -> 2.5% R5 Pool + 2.5% R6+ Pool (10/20/30 grace window; 0-leader -> 50/50 Admins)
 *       5.  5% Dual-Admin Share -> 2.5% Admin 1 + 2.5% Admin 2 (accumulated claimable, withdrawn via claimAdminShare)
 *   - 200-Day Inactivity Recovery: If no protocol activity occurs for 200 days, either Admin 1 or Admin 2
 *     can snapshot & claim 50% of the contract balance; the other Admin's 50% stays permanently locked for
 *     them to claim even if new transactions occur afterwards.
 */
contract CommunityProtocol is ReentrancyGuard, Ownable {
    using SafeERC20 for IERC20;

    // =========================================================================
    //                          CONSTANTS & IMMUTABLES
    // =========================================================================

    IERC20 public immutable usdt;
    uint8 public immutable usdtDecimals;
    uint256 public immutable unit; // 10 ** usdtDecimals

    uint256 public immutable ENTRY_AMOUNT;         // 25 USDT
    uint256 public immutable DIRECT_INCOME;        // 5 USDT (instant to sponsor wallet)
    uint256 public immutable PART1_ENTRY_POOL;     // 10 USDT (7-gen pool)
    uint256 public immutable MIN_CLAIM_AMOUNT;     // 5 USDT

    address public immutable rootUser;
    address public immutable admin1;
    address public immutable admin2;
    address public immutable creatorWallet; // alias for admin1 (backward compatibility)

    uint8 public constant MAX_RANK = 7; // 0 = Entry R., 1..7 = R1..R7
    uint8 public constant MONOLINE_DEPTH = 5; // 5 up + 5 down = 10 global positions on Claim (0 directs req)
    uint8 public constant MAX_GENERATIONS = 7;
    uint8 public constant MAX_PASSUP_HOPS = 35;
    uint8 public constant MAX_AUTO_UPGRADE_DEPTH = 3;
    uint16 public constant MAX_BFS_NODES = 64;
    uint256 public constant ROYALTY_MIN_DIRECTS = 10;
    uint256 public constant INACTIVITY_PERIOD = 200 days;

    uint16[7] public genBps = [3000, 2000, 2000, 1000, 1000, 500, 500];
    uint8[7] public genDirectReq = [1, 2, 3, 4, 5, 5, 5];

    uint256[8] public rankPrices;
    uint16[8] public rankMaxSeats = [2, 4, 8, 16, 32, 64, 128, 256];

    // =========================================================================
    //                              DATA MODELS
    // =========================================================================

    struct User {
        uint256 id;                  // Sequential ID starting at 1001
        uint256 globalIndex;         // 0-based position in First-Come First-Served `userList[]`
        address sponsor;             // Direct sponsor address
        address matrixParent;        // 2x2 matrix parent
        address leftChild;           // 2x2 left child
        address rightChild;          // 2x2 right child
        uint256 directCount;         // Direct referrals count
        uint8 currentRank;           // Highest active rank (0=Entry R., 1..7=R1..R7)
        uint256 claimableBalance;    // Unified claimable balance (Mono-Line + Part 1 + Part 2 + Royalty)
        uint256 totalEarned;         // Lifetime earnings
        uint256 directEarned;        // Direct $5 instant earnings
        uint256 monoLineEarned;      // Global Mono-Line (10-up / 10-down) earnings
        uint256 part1Earned;         // Part 1 7-generation earnings
        uint256 part2Earned;         // Part 2 matrix earnings
        uint256 royaltyEarned;       // Royalty pool earnings
        uint256 totalClaimedCash;    // Total 75% cash withdrawn to wallet
        uint256 registeredAt;        // Timestamp
        bool isRegistered;
    }

    // =========================================================================
    //                            STATE VARIABLES
    // =========================================================================

    uint256 public constant GENESIS_USER_ID = 123456; // Displayed as OQX123456
    uint256 private _idNonce;
    uint256 public totalUsers;
    address[] public userList; // Chronological First-Come First-Served Global Mono-Line

    mapping(address => User) public users;
    mapping(uint256 => address) public idToAddress;
    mapping(address => address[]) private _directReferrals;

    // Part 2: Per-user per-rank state
    mapping(address => mapping(uint8 => bool)) public rankActive;
    mapping(address => mapping(uint8 => uint16)) public rankSeatsFilled;
    mapping(address => mapping(uint8 => uint256)) public upgradeReserve;
    mapping(address => uint256) public userTotalUpgradeReserve;
    mapping(address => bool) public nextSpillToRight; // false = Left leg first (3rd, 5th...), true = Right leg (4th, 6th...)
    uint256 public globalBfsCursor;

    // Royalty Pool State (Non-NFT 2-Tier Exclusive: R5 = 1, R6+ = 2)
    uint256 public royaltyPoolR5;
    uint256 public royaltyPoolR6;
    mapping(address => uint8) public royaltyTier;
    address[] public r5Leaders;
    mapping(address => uint256) private _r5IndexPlusOne;
    address[] public r6Leaders;
    mapping(address => uint256) private _r6IndexPlusOne;
    mapping(uint256 => bool) public cycleDistributed;

    // Dual-Admin Claimable Balances (2.5% Admin 1 + 2.5% Admin 2)
    uint256 public admin1Claimable;
    uint256 public admin2Claimable;
    uint256 public admin1TotalClaimed;
    uint256 public admin2TotalClaimed;

    // 200-Day Inactivity Emergency Recovery (50% Admin 1 / 50% Admin 2 Snapshot)
    uint256 public lastActivityAt;
    bool public inactivityRecoveryTriggered;
    uint256 public admin1RecoveryShare;
    uint256 public admin2RecoveryShare;
    bool public admin1RecoveryClaimed;
    bool public admin2RecoveryClaimed;
    uint256 public totalRecoveryPending;

    // Protocol Accounting & Analytics
    uint256 public totalUserClaimable;
    uint256 public totalUpgradeReserves;
    uint256 public communityFallbackPool;

    uint256 public totalVolume;
    uint256 public totalDirectPaid;
    uint256 public totalMonoLineFlow;
    uint256 public totalPart1Flow;
    uint256 public totalPart2Flow;
    uint256 public totalCreatorFees;
    uint256 public totalRoyaltyDistributed;

    // =========================================================================
    //                                EVENTS
    // =========================================================================

    event UserRegistered(
        address indexed user,
        uint256 indexed userId,
        address indexed sponsor,
        address matrixParent,
        bool isRightChild,
        uint256 globalIndex,
        uint256 timestamp
    );

    event DirectIncomePaid(address indexed sponsor, address indexed fromUser, uint256 amount);

    event MonoLinePaid(
        address indexed recipient,
        address indexed fromUser,
        uint256 amount,
        uint8 offset,
        bool isFromDownline,
        uint8 sourceType // 0 = $25 Entry, 1 = 5% Claim Mono-Line Flow (5 Up + 5 Down)
    );

    event GenerationIncomePaid(
        address indexed recipient,
        address indexed fromUser,
        uint8 indexed generation,
        uint256 amount,
        uint8 sourceType // 0 = $25 Entry, 1 = 10% Claim Generation Flow
    );

    event GenerationPassedUp(
        address indexed skippedUpline,
        address indexed fromUser,
        uint8 indexed generation,
        uint256 amount,
        uint256 actualDirects,
        uint8 requiredDirects
    );

    event FallbackPoolFunded(address indexed fromUser, uint256 amount, string reason);
    event RankActivated(address indexed user, uint8 indexed rank, bool isAutoUpgrade);

    event MatrixSeatPaid(
        address indexed recipient,
        address indexed fromUser,
        uint8 indexed rank,
        uint256 immediateAmount,
        uint256 reserveAmount
    );

    event UpgradeReserveReleased(address indexed user, uint8 indexed targetRank, uint256 amount);

    event ClaimProcessed(
        address indexed user,
        uint256 grossAmount,
        uint256 cashToWallet,
        uint256 generationFlow,
        uint256 monoLineFlow,
        uint256 royaltyR5Added,
        uint256 royaltyR6Added,
        uint256 adminFee
    );

    event RoyaltyTierUpdated(address indexed user, uint8 oldTier, uint8 newTier);

    event RoyaltyDistributed(
        uint256 indexed cycleId,
        uint8 dayMarker,
        uint256 r5Distributed,
        uint256 r5Count,
        uint256 r6Distributed,
        uint256 r6Count
    );

    event RoyaltyRoutedToAdmin(uint256 indexed cycleId, uint8 indexed tier, uint256 amount);
    event AdminShareAccrued(uint256 admin1Added, uint256 admin2Added, string reason);
    event AdminShareClaimed(address indexed admin, uint256 amount);
    event InactivityRecoveryTriggered(
        address indexed triggeredBy,
        uint256 snapshotBalance,
        uint256 admin1Share,
        uint256 admin2Share
    );
    event InactivityRecoveryClaimed(address indexed admin, uint256 amount);

    // =========================================================================
    //                                ERRORS
    // =========================================================================

    error ZeroAddress();
    error AlreadyRegistered();
    error NotRegistered();
    error InvalidSponsor();
    error SelfReferral();
    error InvalidRank();
    error RankAlreadyActive();
    error PreviousRankRequired();
    error BelowMinimumClaim();
    error InsufficientClaimableBalance();
    error InsufficientUpgradeReserve();
    error InvalidDayMarker();
    error NotDistributionDay(uint256 currentDay, uint8 expectedDay);
    error CycleAlreadyDistributed(uint256 cycleId);
    error NotAdmin();
    error NoAdminBalance();
    error InactivityPeriodNotReached(uint256 unlockTimestamp);
    error RecoveryAlreadyClaimed();
    error NothingToRecover();

    // =========================================================================
    //                              CONSTRUCTOR
    // =========================================================================

    constructor(
        address _usdt,
        address _rootUser,
        address _admin1,
        address _admin2
    ) Ownable(msg.sender) {
        if (
            _usdt == address(0) ||
            _rootUser == address(0) ||
            _admin1 == address(0) ||
            _admin2 == address(0)
        ) {
            revert ZeroAddress();
        }

        usdt = IERC20(_usdt);
        uint8 dec = IERC20Metadata(_usdt).decimals();
        usdtDecimals = dec;
        uint256 u = 10 ** dec;
        unit = u;

        ENTRY_AMOUNT = 25 * u;         // $25 USDT total entry
        DIRECT_INCOME = 5 * u;         // $5 Instant Direct
        PART1_ENTRY_POOL = 10 * u;     // $10 7-Generation Pool
        MIN_CLAIM_AMOUNT = 5 * u;      // $5 Minimum Claim

        // Exact Part 2 Matrix Rank Prices: Entry R. ($10) -> R7 ($21,600)
        rankPrices[0] = 10 * u;
        rankPrices[1] = 20 * u;
        rankPrices[2] = 40 * u;
        rankPrices[3] = 120 * u;
        rankPrices[4] = 600 * u;
        rankPrices[5] = 2400 * u;
        rankPrices[6] = 7200 * u;
        rankPrices[7] = 21600 * u;

        rootUser = _rootUser;
        admin1 = _admin1;
        admin2 = _admin2;
        creatorWallet = _admin1;
        lastActivityAt = block.timestamp;

        // Seed Genesis Root User (ID OQX123456, globalIndex = 0, holds Entry R. .. R7 active)
        uint256 rootId = GENESIS_USER_ID;
        totalUsers = 1;
        idToAddress[rootId] = _rootUser;
        userList.push(_rootUser);

        users[_rootUser] = User({
            id: rootId,
            globalIndex: 0,
            sponsor: address(0),
            matrixParent: address(0),
            leftChild: address(0),
            rightChild: address(0),
            directCount: 0,
            currentRank: MAX_RANK,
            claimableBalance: 0,
            totalEarned: 0,
            directEarned: 0,
            monoLineEarned: 0,
            part1Earned: 0,
            part2Earned: 0,
            royaltyEarned: 0,
            totalClaimedCash: 0,
            registeredAt: block.timestamp,
            isRegistered: true
        });

        for (uint8 r = 0; r <= MAX_RANK; r++) {
            rankActive[_rootUser][r] = true;
        }

        emit UserRegistered(_rootUser, rootId, address(0), address(0), false, 0, block.timestamp);
    }

    // =========================================================================
    //                        USER ONBOARDING ($25 ENTRY)
    // =========================================================================

    function register(address sponsor) external nonReentrant {
        _register(msg.sender, sponsor);
    }

    function registerById(uint256 sponsorId) external nonReentrant {
        address sponsor = idToAddress[sponsorId];
        _register(msg.sender, sponsor);
    }

    function _register(address newUser, address sponsor) internal {
        if (users[newUser].isRegistered) revert AlreadyRegistered();
        if (sponsor == address(0) || !users[sponsor].isRegistered) revert InvalidSponsor();
        if (sponsor == newUser) revert SelfReferral();

        // Pull exact $25 USDT
        usdt.safeTransferFrom(newUser, address(this), ENTRY_AMOUNT);
        totalVolume += ENTRY_AMOUNT;
        lastActivityAt = block.timestamp;

        // Place in 2x2 Sponsor-Subtree BFS Matrix
        (address parent, bool isRight) = _placeInMatrix(newUser, sponsor);

        // Assign unique random 6-digit ID (100000..999999 -> OQXxxxxxx) and FCFS Mono-Line index
        uint256 newId = _generateUniqueRandomId(newUser);
        uint256 newGlobalIndex = userList.length;
        totalUsers += 1;
        idToAddress[newId] = newUser;
        userList.push(newUser);

        users[newUser] = User({
            id: newId,
            globalIndex: newGlobalIndex,
            sponsor: sponsor,
            matrixParent: parent,
            leftChild: address(0),
            rightChild: address(0),
            directCount: 0,
            currentRank: 0, // Entry R.
            claimableBalance: 0,
            totalEarned: 0,
            directEarned: 0,
            monoLineEarned: 0,
            part1Earned: 0,
            part2Earned: 0,
            royaltyEarned: 0,
            totalClaimedCash: 0,
            registeredAt: block.timestamp,
            isRegistered: true
        });

        rankActive[newUser][0] = true;

        // Increment sponsor's directCount BEFORE distribution
        users[sponsor].directCount += 1;
        _directReferrals[sponsor].push(newUser);
        _syncRoyaltyEligibility(sponsor);

        emit UserRegistered(newUser, newId, sponsor, parent, isRight, newGlobalIndex, block.timestamp);
        emit RankActivated(newUser, 0, false);

        // 1. Direct Income ($5) -> Credited to sponsor's unified claimableBalance
        users[sponsor].claimableBalance += DIRECT_INCOME;
        users[sponsor].directEarned += DIRECT_INCOME;
        users[sponsor].totalEarned += DIRECT_INCOME;
        totalUserClaimable += DIRECT_INCOME;
        totalDirectPaid += DIRECT_INCOME;
        emit DirectIncomePaid(sponsor, newUser, DIRECT_INCOME);

        // 2. Part 1 ($10) -> 7-Generation Pool with Instant Pass-Up
        totalPart1Flow += PART1_ENTRY_POOL;
        _distribute7Generations(newUser, PART1_ENTRY_POOL, 0);

        // 3. Part 2 ($10) -> 2x2 Upgrade Matrix (Entry R.)
        totalPart2Flow += rankPrices[0];
        _distributeMatrixRank(newUser, 0, rankPrices[0], 0);
    }

    function _generateUniqueRandomId(address user) internal returns (uint256) {
        uint256 nonce = ++_idNonce;
        uint256 candidate = 100000 +
            (uint256(
                keccak256(
                    abi.encodePacked(
                        block.prevrandao,
                        block.timestamp,
                        block.number,
                        user,
                        totalUsers,
                        nonce
                    )
                )
            ) % 900000);

        while (idToAddress[candidate] != address(0)) {
            nonce = ++_idNonce;
            candidate = 100000 +
                (uint256(keccak256(abi.encodePacked(candidate, nonce, user))) % 900000);
        }
        return candidate;
    }

    // =========================================================================
    //                PART 2: SEQUENTIAL SELF-UPGRADE (R1..R7)
    // =========================================================================

    function upgradeRank(uint8 targetRank) external nonReentrant {
        address user = msg.sender;
        if (!users[user].isRegistered) revert NotRegistered();
        if (targetRank < 1 || targetRank > MAX_RANK) revert InvalidRank();
        if (rankActive[user][targetRank]) revert RankAlreadyActive();
        if (!rankActive[user][targetRank - 1]) revert PreviousRankRequired();

        uint256 price = rankPrices[targetRank];
        usdt.safeTransferFrom(user, address(this), price);
        totalVolume += price;
        totalPart2Flow += price;
        lastActivityAt = block.timestamp;

        rankActive[user][targetRank] = true;
        if (targetRank > users[user].currentRank) {
            users[user].currentRank = targetRank;
        }
        _syncRoyaltyEligibility(user);
        emit RankActivated(user, targetRank, false);

        // Instant Unconditional Self-Upgrade Reserve Release
        uint256 reserved = upgradeReserve[user][targetRank];
        if (reserved > 0) {
            upgradeReserve[user][targetRank] = 0;
            userTotalUpgradeReserve[user] -= reserved;
            totalUpgradeReserves -= reserved;

            users[user].claimableBalance += reserved;
            users[user].part2Earned += reserved;
            users[user].totalEarned += reserved;
            totalUserClaimable += reserved;

            emit UpgradeReserveReleased(user, targetRank, reserved);
        }

        _distributeMatrixRank(user, targetRank, price, 0);
    }

    /**
     * @notice Free helper: if an auto-upgrade was deferred by MAX_AUTO_UPGRADE_DEPTH while
     *         upgradeReserve[user][targetRank] >= rankPrices[targetRank], user can activate it
     *         directly from their on-chain reserve without paying extra USDT.
     */
    function activateFromReserve(uint8 targetRank) external nonReentrant {
        address user = msg.sender;
        if (!users[user].isRegistered) revert NotRegistered();
        if (targetRank < 1 || targetRank > MAX_RANK) revert InvalidRank();
        if (rankActive[user][targetRank]) revert RankAlreadyActive();
        if (!rankActive[user][targetRank - 1]) revert PreviousRankRequired();

        uint256 price = rankPrices[targetRank];
        uint256 reserved = upgradeReserve[user][targetRank];
        if (reserved < price) revert InsufficientUpgradeReserve();

        uint256 excess = reserved - price;
        upgradeReserve[user][targetRank] = 0;
        userTotalUpgradeReserve[user] -= reserved;
        totalUpgradeReserves -= reserved;

        if (excess > 0) {
            users[user].claimableBalance += excess;
            users[user].part2Earned += excess;
            users[user].totalEarned += excess;
            totalUserClaimable += excess;
            emit UpgradeReserveReleased(user, targetRank, excess);
        }

        rankActive[user][targetRank] = true;
        if (targetRank > users[user].currentRank) {
            users[user].currentRank = targetRank;
        }
        _syncRoyaltyEligibility(user);
        emit RankActivated(user, targetRank, true);

        totalPart2Flow += price;
        lastActivityAt = block.timestamp;
        _distributeMatrixRank(user, targetRank, price, 0);
    }

    // =========================================================================
    //          UNIFIED CLAIM WALLET (24x7) & 75 / 10 / 5 / 5 / 5 SPLIT
    // =========================================================================

    /**
     * @notice Claim from Unified Balance (Mono-Line + Part 1 + Part 2 + Royalty). Minimum $5 USDT.
     *         Pass `amount == 0` to claim full available balance.
     *         Split:
     *           - 75% Cash -> Directly to User's wallet
     *           - 10% Generation Flow -> Gen 1..7 with Instant Pass-Up
     *           -  5% Mono-Line Flow -> 5 Up + 5 Down (10 Global FCFS positions, 0 directs required)
     *           -  5% Royalty Pool -> 2.5% R5 + 2.5% R6+
     *           -  5% Admin / Creator Fee -> Directly to creatorWallet
     */
    function claim(uint256 amount) external nonReentrant {
        address user = msg.sender;
        if (!users[user].isRegistered) revert NotRegistered();

        uint256 available = users[user].claimableBalance;
        uint256 claimAmt = amount == 0 ? available : amount;

        if (claimAmt < MIN_CLAIM_AMOUNT) revert BelowMinimumClaim();
        if (claimAmt > available) revert InsufficientClaimableBalance();

        users[user].claimableBalance -= claimAmt;
        totalUserClaimable -= claimAmt;
        lastActivityAt = block.timestamp;

        // Genesis Root (#1001) withdraws 100% directly to wallet with zero distribution to others
        if (user == rootUser) {
            users[user].totalClaimedCash += claimAmt;
            usdt.safeTransfer(user, claimAmt);
            emit ClaimProcessed(user, claimAmt, claimAmt, 0, 0, 0, 0, 0);
            return;
        }

        uint256 cashAmt = (claimAmt * 7500) / 10_000;        // 75% Cash
        uint256 generationAmt = (claimAmt * 1000) / 10_000;  // 10% Gen 1..7
        uint256 monoLineAmt = (claimAmt * 500) / 10_000;     //  5% Mono-Line (5 up + 5 down, 0 directs)
        uint256 royaltyAmt = (claimAmt * 500) / 10_000;      //  5% Royalty (2.5% R5 + 2.5% R6)
        uint256 adminAmt = claimAmt - cashAmt - generationAmt - monoLineAmt - royaltyAmt; // 5% Admin

        uint256 r5Share = royaltyAmt / 2;
        uint256 r6Share = royaltyAmt - r5Share;

        // 1. Fund Royalty Pools (2.5% R5 + 2.5% R6)
        royaltyPoolR5 += r5Share;
        royaltyPoolR6 += r6Share;

        // 2. 10% Generation Flow -> Gen 1..7 Instant Pass-Up
        totalPart1Flow += generationAmt;
        _distribute7Generations(user, generationAmt, 1);

        // 3. 5% Mono-Line Flow -> 10 Levels Up + 10 Levels Down around claiming user
        totalMonoLineFlow += monoLineAmt;
        _distributeMonoLineBonus(user, monoLineAmt);

        // 4. Direct Transfer 75% Cash to User + Accrue 5% (2.5% + 2.5%) to Admin 1 & Admin 2 Claimable
        users[user].totalClaimedCash += cashAmt;
        _creditAdminSplit(adminAmt, "CLAIM_5PCT_ADMIN_FEE");

        usdt.safeTransfer(user, cashAmt);

        emit ClaimProcessed(
            user,
            claimAmt,
            cashAmt,
            generationAmt,
            monoLineAmt,
            r5Share,
            r6Share,
            adminAmt
        );
    }

    // =========================================================================
    //       NON-NFT 2-TIER EXCLUSIVE ROYALTY POOL (10 / 20 / 30 SCHEDULE)
    // =========================================================================

    function distributeRoyalty(uint8 dayMarker) external nonReentrant {
        if (dayMarker != 10 && dayMarker != 20 && dayMarker != 30) {
            revert InvalidDayMarker();
        }

        (uint256 year, uint256 month, uint256 day) = _timestampToDate(block.timestamp);
        uint256 febEnd = _isLeapYear(year) ? 29 : 28;

        bool validDay = false;
        if (dayMarker == 10 && day >= 10 && day < 20) {
            validDay = true;
        } else if (dayMarker == 20) {
            uint256 upper = (month == 2) ? febEnd : 30;
            if (day >= 20 && day < upper) validDay = true;
        } else if (dayMarker == 30) {
            if (month == 2) {
                if (day >= febEnd) validDay = true;
            } else if (day >= 30) {
                validDay = true;
            }
        }

        if (!validDay) revert NotDistributionDay(day, dayMarker);

        uint256 cycleId = year * 10_000 + month * 100 + dayMarker;
        if (cycleDistributed[cycleId]) revert CycleAlreadyDistributed(cycleId);
        cycleDistributed[cycleId] = true;
        lastActivityAt = block.timestamp;

        // Tier 1: R5 Pool (2.5%) — if 0 eligible R5 leaders, credit 50/50 to Admin 1 & Admin 2 claimable
        uint256 r5Count = r5Leaders.length;
        uint256 r5Paid = 0;
        if (royaltyPoolR5 > 0) {
            if (r5Count > 0) {
                uint256 perLeader = royaltyPoolR5 / r5Count;
                if (perLeader > 0) {
                    r5Paid = perLeader * r5Count;
                    royaltyPoolR5 -= r5Paid;
                    for (uint256 i = 0; i < r5Count; i++) {
                        address leader = r5Leaders[i];
                        users[leader].claimableBalance += perLeader;
                        users[leader].royaltyEarned += perLeader;
                        users[leader].totalEarned += perLeader;
                        totalUserClaimable += perLeader;
                    }
                }
            } else {
                uint256 adminAmt = royaltyPoolR5;
                royaltyPoolR5 = 0;
                _creditAdminSplit(adminAmt, "ROYALTY_R5_ZERO_LEADERS");
                emit RoyaltyRoutedToAdmin(cycleId, 1, adminAmt);
            }
        }

        // Tier 2: R6+ Pool (2.5%) — if 0 eligible R6+ leaders, credit 50/50 to Admin 1 & Admin 2 claimable
        uint256 r6Count = r6Leaders.length;
        uint256 r6Paid = 0;
        if (royaltyPoolR6 > 0) {
            if (r6Count > 0) {
                uint256 perLeader = royaltyPoolR6 / r6Count;
                if (perLeader > 0) {
                    r6Paid = perLeader * r6Count;
                    royaltyPoolR6 -= r6Paid;
                    for (uint256 i = 0; i < r6Count; i++) {
                        address leader = r6Leaders[i];
                        users[leader].claimableBalance += perLeader;
                        users[leader].royaltyEarned += perLeader;
                        users[leader].totalEarned += perLeader;
                        totalUserClaimable += perLeader;
                    }
                }
            } else {
                uint256 adminAmt = royaltyPoolR6;
                royaltyPoolR6 = 0;
                _creditAdminSplit(adminAmt, "ROYALTY_R6_ZERO_LEADERS");
                emit RoyaltyRoutedToAdmin(cycleId, 2, adminAmt);
            }
        }

        totalRoyaltyDistributed += (r5Paid + r6Paid);
        emit RoyaltyDistributed(cycleId, dayMarker, r5Paid, r5Count, r6Paid, r6Count);
    }

    // =========================================================================
    //       DUAL-ADMIN CLAIM (2.5% + 2.5%) & 200-DAY INACTIVITY RECOVERY
    // =========================================================================

    /**
     * @notice Admin 1 or Admin 2 claims their accumulated claimable share (2.5% + 2.5% split).
     */
    function claimAdminShare() external nonReentrant {
        address caller = msg.sender;
        if (caller != admin1 && caller != admin2) revert NotAdmin();

        uint256 payout = 0;
        if (caller == admin1) {
            payout = admin1Claimable;
            if (payout == 0) revert NoAdminBalance();
            admin1Claimable = 0;
            admin1TotalClaimed += payout;
        } else {
            payout = admin2Claimable;
            if (payout == 0) revert NoAdminBalance();
            admin2Claimable = 0;
            admin2TotalClaimed += payout;
        }

        usdt.safeTransfer(caller, payout);
        emit AdminShareClaimed(caller, payout);
    }

    /**
     * @notice 200-Day Inactivity Emergency Recovery (50% Admin 1 / 50% Admin 2).
     *         - First admin calling after 200 days of zero protocol activity snapshots the entire
     *           contract USDT balance 50/50, withdraws their 50% immediately, and permanently locks
     *           the other admin's 50% share.
     *         - Even if new transactions occur in the contract AFTER the first admin withdraws,
     *           the second admin can ALWAYS still call this function and claim their snapshotted 50%.
     */
    function claimInactivityRecovery() external nonReentrant {
        address caller = msg.sender;
        if (caller != admin1 && caller != admin2) revert NotAdmin();

        if (!inactivityRecoveryTriggered) {
            uint256 unlockAt = lastActivityAt + INACTIVITY_PERIOD;
            if (block.timestamp < unlockAt) revert InactivityPeriodNotReached(unlockAt);

            uint256 snapshotTotal = usdt.balanceOf(address(this));
            if (snapshotTotal == 0) revert NothingToRecover();

            uint256 share1 = snapshotTotal / 2;
            uint256 share2 = snapshotTotal - share1;

            inactivityRecoveryTriggered = true;
            admin1RecoveryShare = share1;
            admin2RecoveryShare = share2;

            // Reset pre-recovery liability buckets since the entire pre-recovery vault is snapshotted
            totalUserClaimable = 0;
            totalUpgradeReserves = 0;
            royaltyPoolR5 = 0;
            royaltyPoolR6 = 0;
            admin1Claimable = 0;
            admin2Claimable = 0;
            communityFallbackPool = 0;
            totalRecoveryPending = snapshotTotal;

            emit InactivityRecoveryTriggered(caller, snapshotTotal, share1, share2);
        }

        uint256 payout = 0;
        if (caller == admin1) {
            if (admin1RecoveryClaimed) revert RecoveryAlreadyClaimed();
            payout = admin1RecoveryShare;
            admin1RecoveryClaimed = true;
            admin1RecoveryShare = 0;
        } else {
            if (admin2RecoveryClaimed) revert RecoveryAlreadyClaimed();
            payout = admin2RecoveryShare;
            admin2RecoveryClaimed = true;
            admin2RecoveryShare = 0;
        }

        if (payout == 0) revert NothingToRecover();
        totalRecoveryPending -= payout;

        usdt.safeTransfer(caller, payout);
        emit InactivityRecoveryClaimed(caller, payout);
    }

    // =========================================================================
    //                      INTERNAL DISTRIBUTION ENGINES
    // =========================================================================

    /**
     * @dev Splits any Admin share 50/50 (2.5% + 2.5%) into admin1Claimable & admin2Claimable.
     */
    function _creditAdminSplit(uint256 amount, string memory reason) internal {
        if (amount == 0) return;
        uint256 half1 = amount / 2;
        uint256 half2 = amount - half1;
        admin1Claimable += half1;
        admin2Claimable += half2;
        totalCreatorFees += amount;
        emit AdminShareAccrued(half1, half2, reason);
    }

    /**
     * @dev Routes any unclaimed fallback share directly to Genesis Root (#1001) claimableBalance
     *      and credits the matching income stream counter so zero USDT ever remains locked and
     *      Admin 1 & Admin 2 strictly receive pure 5% Claim Fees + 0-Leader Royalty Pools.
     *      category: 0 = Part 1 (7-Gen), 1 = Mono-Line, 2 = Part 2 (2x2 Matrix)
     */
    function _routeFallbackToRoot(
        address fromUser,
        uint256 amount,
        uint8 category,
        string memory reason
    ) internal {
        if (amount == 0) return;
        users[rootUser].claimableBalance += amount;
        users[rootUser].totalEarned += amount;
        if (category == 0) {
            users[rootUser].part1Earned += amount;
        } else if (category == 1) {
            users[rootUser].monoLineEarned += amount;
        } else {
            users[rootUser].part2Earned += amount;
        }
        totalUserClaimable += amount;
        emit FallbackPoolFunded(fromUser, amount, reason);
    }

    /**
     * @dev 5% Mono-Line Flow on Withdrawal/Claim: splits equally across up to 5 existing uplines
     *      and up to 5 existing downlines around `fromUser` in `userList[]` (share = amount / 10).
     *      Zero direct referrals required to receive this Mono-Line payout.
     */
    function _distributeMonoLineBonus(address fromUser, uint256 totalAmount) internal {
        uint256 idx = users[fromUser].globalIndex;
        uint256 total = userList.length;
        uint256 share = totalAmount / (MONOLINE_DEPTH * 2); // 5 up + 5 down = 10 positions
        uint256 paidTotal = 0;

        // Up to 5 uplines (0 direct requirement)
        uint256 upCount = idx < MONOLINE_DEPTH ? idx : MONOLINE_DEPTH;
        for (uint8 offset = 1; offset <= upCount; offset++) {
            address upline = userList[idx - offset];
            if (share > 0) {
                users[upline].claimableBalance += share;
                users[upline].monoLineEarned += share;
                users[upline].totalEarned += share;
                totalUserClaimable += share;
                paidTotal += share;
                emit MonoLinePaid(upline, fromUser, share, offset, true, 1);
            }
        }

        // Up to 5 downlines (0 direct requirement)
        uint256 availDown = total - 1 - idx;
        uint256 downCount = availDown < MONOLINE_DEPTH ? availDown : MONOLINE_DEPTH;
        for (uint8 offset = 1; offset <= downCount; offset++) {
            address downline = userList[idx + offset];
            if (share > 0) {
                users[downline].claimableBalance += share;
                users[downline].monoLineEarned += share;
                users[downline].totalEarned += share;
                totalUserClaimable += share;
                paidTotal += share;
                emit MonoLinePaid(downline, fromUser, share, offset, false, 1);
            }
        }

        uint256 remainder = totalAmount - paidTotal;
        if (remainder > 0) {
            _routeFallbackToRoot(fromUser, remainder, 1, "MONOLINE_CLAIM_UNFILLED_SLOTS");
            emit MonoLinePaid(rootUser, fromUser, remainder, 0, false, 1);
        }
    }

    /**
     * @dev Part 1: 7-Generation distribution (30/20/20/10/10/5/5%) with Instant Pass-Up.
     */
    function _distribute7Generations(
        address fromUser,
        uint256 poolAmount,
        uint8 sourceType
    ) internal {
        address current = users[fromUser].sponsor;
        uint256 allocated = 0;
        uint8 totalHops = 0;

        for (uint8 g = 0; g < MAX_GENERATIONS; g++) {
            uint8 genNumber = g + 1;
            uint256 share = (g == MAX_GENERATIONS - 1)
                ? (poolAmount - allocated)
                : (poolAmount * genBps[g]) / 10_000;
            allocated += share;

            uint8 reqDirects = genDirectReq[g];
            bool paid = false;

            while (current != address(0) && totalHops < MAX_PASSUP_HOPS) {
                totalHops++;
                address candidate = current;
                current = users[candidate].sponsor;

                if (users[candidate].directCount >= reqDirects) {
                    users[candidate].claimableBalance += share;
                    users[candidate].part1Earned += share;
                    users[candidate].totalEarned += share;
                    totalUserClaimable += share;
                    emit GenerationIncomePaid(candidate, fromUser, genNumber, share, sourceType);
                    paid = true;
                    break;
                } else {
                    emit GenerationPassedUp(
                        candidate,
                        fromUser,
                        genNumber,
                        share,
                        users[candidate].directCount,
                        reqDirects
                    );
                }
            }

            if (!paid) {
                _routeFallbackToRoot(fromUser, share, 0, "GEN_NO_ELIGIBLE_UPLINE");
                emit GenerationIncomePaid(rootUser, fromUser, genNumber, share, sourceType);
            }
        }
    }

    /**
     * @dev Alternating Left/Right Leg + Top-to-Bottom Left-to-Right Matrix Placement:
     *      1. First fill sponsor's direct Left & Right seats (whether direct or via spillover).
     *      2. Once both direct seats are filled, alternate legs on every new direct sponsor:
     *         3rd -> Left leg, 4th -> Right leg, 5th -> Left leg, 6th -> Right leg...
     *      3. Inside the selected leg, place Top-to-Bottom, Left-to-Right (leftChild checked before rightChild).
     */
    function _placeInMatrix(address newUser, address sponsor)
        internal
        returns (address parent, bool isRight)
    {
        User storage sp = users[sponsor];
        if (sp.leftChild == address(0)) {
            sp.leftChild = newUser;
            return (sponsor, false);
        }
        if (sp.rightChild == address(0)) {
            sp.rightChild = newUser;
            return (sponsor, true);
        }

        // Both direct seats filled -> alternate Left leg (false) then Right leg (true)
        bool goRight = nextSpillToRight[sponsor];
        nextSpillToRight[sponsor] = !goRight;

        address primaryLeg = goRight ? sp.rightChild : sp.leftChild;
        address secondaryLeg = goRight ? sp.leftChild : sp.rightChild;

        bool placed;
        (placed, parent, isRight) = _bfsPlaceLeftToRight(newUser, primaryLeg);
        if (placed) return (parent, isRight);

        (placed, parent, isRight) = _bfsPlaceLeftToRight(newUser, secondaryLeg);
        if (placed) return (parent, isRight);

        // Global fallback (Left-to-Right) so registration can never revert at deep scale
        while (globalBfsCursor < userList.length) {
            address cand = userList[globalBfsCursor];
            User storage c = users[cand];
            if (c.leftChild == address(0)) {
                c.leftChild = newUser;
                return (cand, false);
            }
            if (c.rightChild == address(0)) {
                c.rightChild = newUser;
                return (cand, true);
            }
            globalBfsCursor++;
        }

        revert InvalidSponsor();
    }

    /**
     * @dev Top-to-Bottom, Left-to-Right BFS placement inside a subtree root.
     */
    function _bfsPlaceLeftToRight(address newUser, address startNode)
        internal
        returns (bool placed, address parent, bool isRight)
    {
        address[] memory queue = new address[](MAX_BFS_NODES);
        uint256 head = 0;
        uint256 tail = 0;
        queue[tail++] = startNode;

        while (head < tail) {
            address curr = queue[head++];
            User storage u = users[curr];
            // Left-to-Right priority: check leftChild FIRST, then rightChild
            if (u.leftChild == address(0)) {
                u.leftChild = newUser;
                return (true, curr, false);
            }
            if (u.rightChild == address(0)) {
                u.rightChild = newUser;
                return (true, curr, true);
            }
            if (tail < MAX_BFS_NODES) queue[tail++] = u.leftChild;
            if (tail < MAX_BFS_NODES) queue[tail++] = u.rightChild;
        }
        return (false, address(0), false);
    }

    function _distributeMatrixRank(
        address fromUser,
        uint8 rank,
        uint256 amount,
        uint8 autoDepth
    ) internal {
        address target = fromUser;
        for (uint8 step = 0; step <= rank; step++) {
            target = users[target].matrixParent;
            if (target == address(0)) break;
        }

        uint8 hops = 0;
        while (target != address(0) && !rankActive[target][rank] && hops < MAX_PASSUP_HOPS) {
            target = users[target].matrixParent;
            hops++;
        }

        if (target == address(0) || !rankActive[target][rank]) {
            _routeFallbackToRoot(fromUser, amount, 2, "MATRIX_NO_ELIGIBLE_UPLINE");
            emit MatrixSeatPaid(rootUser, fromUser, rank, amount, 0);
            return;
        }

        rankSeatsFilled[target][rank] += 1;

        bool isFinalRank = (rank == MAX_RANK);
        uint8 nextRank = isFinalRank ? MAX_RANK : rank + 1;
        bool nextAlreadyActive = !isFinalRank && rankActive[target][nextRank];

        if (isFinalRank || nextAlreadyActive) {
            users[target].claimableBalance += amount;
            users[target].part2Earned += amount;
            users[target].totalEarned += amount;
            totalUserClaimable += amount;
            emit MatrixSeatPaid(target, fromUser, rank, amount, 0);
            return;
        }

        uint256 reserveAmt = (rank == 0) ? amount : (amount / 2);
        uint256 immediateAmt = amount - reserveAmt;

        if (immediateAmt > 0) {
            users[target].claimableBalance += immediateAmt;
            users[target].part2Earned += immediateAmt;
            users[target].totalEarned += immediateAmt;
            totalUserClaimable += immediateAmt;
        }

        upgradeReserve[target][nextRank] += reserveAmt;
        userTotalUpgradeReserve[target] += reserveAmt;
        totalUpgradeReserves += reserveAmt;

        emit MatrixSeatPaid(target, fromUser, rank, immediateAmt, reserveAmt);

        uint256 nextPrice = rankPrices[nextRank];
        if (
            autoDepth < MAX_AUTO_UPGRADE_DEPTH &&
            upgradeReserve[target][nextRank] >= nextPrice
        ) {
            uint256 excess = upgradeReserve[target][nextRank] - nextPrice;
            upgradeReserve[target][nextRank] = 0;
            userTotalUpgradeReserve[target] -= (nextPrice + excess);
            totalUpgradeReserves -= (nextPrice + excess);

            if (excess > 0) {
                users[target].claimableBalance += excess;
                users[target].part2Earned += excess;
                users[target].totalEarned += excess;
                totalUserClaimable += excess;
                emit UpgradeReserveReleased(target, nextRank, excess);
            }

            rankActive[target][nextRank] = true;
            if (nextRank > users[target].currentRank) {
                users[target].currentRank = nextRank;
            }
            _syncRoyaltyEligibility(target);
            emit RankActivated(target, nextRank, true);

            totalPart2Flow += nextPrice;
            _distributeMatrixRank(target, nextRank, nextPrice, autoDepth + 1);
        }
    }

    // =========================================================================
    //                    INTERNAL ROYALTY & DATE HELPERS
    // =========================================================================

    function _syncRoyaltyEligibility(address user) internal {
        User memory u = users[user];
        uint8 desired = 0;
        if (u.directCount >= ROYALTY_MIN_DIRECTS) {
            if (u.currentRank >= 6) desired = 2;
            else if (u.currentRank == 5) desired = 1;
        }

        uint8 prev = royaltyTier[user];
        if (prev == desired) return;

        if (prev == 1) _removeFromR5(user);
        else if (prev == 2) _removeFromR6(user);

        if (desired == 1) _addToR5(user);
        else if (desired == 2) _addToR6(user);

        royaltyTier[user] = desired;
        emit RoyaltyTierUpdated(user, prev, desired);
    }

    function _addToR5(address user) internal {
        if (_r5IndexPlusOne[user] != 0) return;
        r5Leaders.push(user);
        _r5IndexPlusOne[user] = r5Leaders.length;
    }

    function _removeFromR5(address user) internal {
        uint256 idxPlusOne = _r5IndexPlusOne[user];
        if (idxPlusOne == 0) return;
        uint256 idx = idxPlusOne - 1;
        uint256 last = r5Leaders.length - 1;
        if (idx != last) {
            address moved = r5Leaders[last];
            r5Leaders[idx] = moved;
            _r5IndexPlusOne[moved] = idx + 1;
        }
        r5Leaders.pop();
        _r5IndexPlusOne[user] = 0;
    }

    function _addToR6(address user) internal {
        if (_r6IndexPlusOne[user] != 0) return;
        r6Leaders.push(user);
        _r6IndexPlusOne[user] = r6Leaders.length;
    }

    function _removeFromR6(address user) internal {
        uint256 idxPlusOne = _r6IndexPlusOne[user];
        if (idxPlusOne == 0) return;
        uint256 idx = idxPlusOne - 1;
        uint256 last = r6Leaders.length - 1;
        if (idx != last) {
            address moved = r6Leaders[last];
            r6Leaders[idx] = moved;
            _r6IndexPlusOne[moved] = idx + 1;
        }
        r6Leaders.pop();
        _r6IndexPlusOne[user] = 0;
    }

    function _timestampToDate(uint256 timestamp)
        internal
        pure
        returns (uint256 year, uint256 month, uint256 day)
    {
        uint256 z = timestamp / 86400 + 719468;
        uint256 era = z / 146097;
        uint256 doe = z - era * 146097;
        uint256 yoe = (doe - doe / 1460 + doe / 36524 - doe / 146096) / 365;
        uint256 y = yoe + era * 400;
        uint256 doy = doe - (365 * yoe + yoe / 4 - yoe / 100);
        uint256 mp = (5 * doy + 2) / 153;
        day = doy - (153 * mp + 2) / 5 + 1;
        month = mp < 10 ? mp + 3 : mp - 9;
        year = y + (month <= 2 ? 1 : 0);
    }

    function _isLeapYear(uint256 year) internal pure returns (bool) {
        return (year % 4 == 0 && year % 100 != 0) || (year % 400 == 0);
    }

    // =========================================================================
    //                             VIEW FUNCTIONS
    // =========================================================================

    function getUserInfo(address account) external view returns (User memory) {
        return users[account];
    }

    function getDirectReferrals(address sponsor) external view returns (address[] memory) {
        return _directReferrals[sponsor];
    }

    function getR5Leaders() external view returns (address[] memory) {
        return r5Leaders;
    }

    function getR6Leaders() external view returns (address[] memory) {
        return r6Leaders;
    }

    function getMonoLineNeighbors(address account)
        external
        view
        returns (
            uint256 globalIndex,
            address[] memory uplines,
            address[] memory downlines
        )
    {
        User memory u = users[account];
        if (!u.isRegistered) {
            return (0, new address[](0), new address[](0));
        }
        globalIndex = u.globalIndex;
        uint256 total = userList.length;

        uint256 upCount = globalIndex < MONOLINE_DEPTH ? globalIndex : MONOLINE_DEPTH;
        uplines = new address[](upCount);
        for (uint256 i = 0; i < upCount; i++) {
            uplines[i] = userList[globalIndex - 1 - i];
        }

        uint256 availDown = total - 1 - globalIndex;
        uint256 downCount = availDown < MONOLINE_DEPTH ? availDown : MONOLINE_DEPTH;
        downlines = new address[](downCount);
        for (uint256 i = 0; i < downCount; i++) {
            downlines[i] = userList[globalIndex + 1 + i];
        }
    }

    function getUserRankSummary(address account)
        external
        view
        returns (
            bool[8] memory active,
            uint16[8] memory seatsFilled,
            uint256[8] memory reserves
        )
    {
        for (uint8 r = 0; r <= MAX_RANK; r++) {
            active[r] = rankActive[account][r];
            seatsFilled[r] = rankSeatsFilled[account][r];
            reserves[r] = upgradeReserve[account][r];
        }
    }

    function getCurrentUtcDate() external view returns (uint256 year, uint256 month, uint256 day) {
        return _timestampToDate(block.timestamp);
    }

    function getProtocolStats()
        external
        view
        returns (
            uint256 _totalUsers,
            uint256 _totalVolume,
            uint256 _totalDirectPaid,
            uint256 _totalPart1Flow,
            uint256 _totalPart2Flow,
            uint256 _totalCreatorFees,
            uint256 _royaltyPoolR5,
            uint256 _royaltyPoolR6,
            uint256 _totalRoyaltyDistributed,
            uint256 _communityFallbackPool,
            uint256 _vaultUsdtBalance,
            uint256 _totalAccounted
        )
    {
        _totalUsers = totalUsers;
        _totalVolume = totalVolume;
        _totalDirectPaid = totalDirectPaid;
        _totalPart1Flow = totalPart1Flow;
        _totalPart2Flow = totalPart2Flow;
        _totalCreatorFees = totalCreatorFees;
        _royaltyPoolR5 = royaltyPoolR5;
        _royaltyPoolR6 = royaltyPoolR6;
        _totalRoyaltyDistributed = totalRoyaltyDistributed;
        _communityFallbackPool = communityFallbackPool;
        _vaultUsdtBalance = usdt.balanceOf(address(this));
        _totalAccounted =
            totalUserClaimable +
            totalUpgradeReserves +
            royaltyPoolR5 +
            royaltyPoolR6 +
            admin1Claimable +
            admin2Claimable +
            totalRecoveryPending +
            communityFallbackPool;
    }

    function getAdminAndRecoveryInfo()
        external
        view
        returns (
            address _admin1,
            address _admin2,
            uint256 _admin1Claimable,
            uint256 _admin2Claimable,
            uint256 _admin1TotalClaimed,
            uint256 _admin2TotalClaimed,
            uint256 _lastActivityAt,
            uint256 _inactivityUnlockAt,
            bool _recoveryTriggered,
            uint256 _admin1RecoveryShare,
            uint256 _admin2RecoveryShare,
            bool _admin1RecoveryClaimed,
            bool _admin2RecoveryClaimed
        )
    {
        _admin1 = admin1;
        _admin2 = admin2;
        _admin1Claimable = admin1Claimable;
        _admin2Claimable = admin2Claimable;
        _admin1TotalClaimed = admin1TotalClaimed;
        _admin2TotalClaimed = admin2TotalClaimed;
        _lastActivityAt = lastActivityAt;
        _inactivityUnlockAt = lastActivityAt + INACTIVITY_PERIOD;
        _recoveryTriggered = inactivityRecoveryTriggered;
        _admin1RecoveryShare = admin1RecoveryShare;
        _admin2RecoveryShare = admin2RecoveryShare;
        _admin1RecoveryClaimed = admin1RecoveryClaimed;
        _admin2RecoveryClaimed = admin2RecoveryClaimed;
    }
}
