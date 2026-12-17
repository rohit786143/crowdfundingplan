"use client";

import React, { useEffect, useState, useCallback, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useAccount, useWalletClient, useSwitchChain } from "wagmi";
import { ConnectButton } from "@rainbow-me/rainbowkit";
import { isAddress, type Address } from "viem";
import { motion, AnimatePresence } from "framer-motion";
import {
  ShieldCheck,
  Copy,
  Check,
  Users,
  Wallet,
  Layers,
  ArrowRight,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  Coins,
  Clock,
  Activity,
  LogOut,
  LogIn,
  UserPlus,
  Zap,
  Flame,
  Home,
  GitBranch,
  Network,
  Crown,
  ArrowUpRight,
  X,
} from "lucide-react";
import {
  publicClient,
  getDemoWalletClient,
  fetchAllProtocolEvents,
  CHAIN_ID,
  IS_LOCAL,
  IS_TESTNET,
  NETWORK_LABEL,
  EXPLORER_BASE,
  USDT_ADDRESS,
  PROTOCOL_ADDRESS,
  USDT_ABI,
  PROTOCOL_ABI,
  TEST_POOL_ADDRESSES,
  RANK_TABLE,
  GEN_TABLE,
  fmtUsdt,
  parseUsdt,
  shortAddr,
  getNextRoyaltyCountdown,
} from "@/lib/protocol";
import {
  AnimatedCounter,
  AmbientBackground,
  CryptoTickerBar,
  CrowdfundingOrbitCore,
  RankEmblem3D,
  MatrixFlowVisual,
} from "@/components/DeFiMotion";

interface UserInfo {
  id: bigint;
  globalIndex: bigint;
  sponsor: Address;
  matrixParent: Address;
  leftChild: Address;
  rightChild: Address;
  directCount: bigint;
  currentRank: number;
  claimableBalance: bigint;
  totalEarned: bigint;
  directEarned: bigint;
  monoLineEarned: bigint;
  part1Earned: bigint;
  part2Earned: bigint;
  royaltyEarned: bigint;
  totalClaimedCash: bigint;
  registeredAt: bigint;
  isRegistered: boolean;
}

interface RegisteredAccount {
  id: number;
  address: Address;
  rank: number;
  directs: number;
}

interface HistoryEvent {
  type: string;
  badgeColor: string;
  summary: string;
  amount: string;
  blockNumber: bigint;
  txHash: string;
}

type TopTab = "home" | "matrix" | "team" | "royalty";
type IncomeCategory = "all" | "direct" | "monoline" | "part1" | "part2" | "royalty" | "claimed";

interface PersonalIncomeRow {
  category: Exclude<IncomeCategory, "all">;
  fromAddress?: string;
  fromId?: number;
  sourceLabel: string;
  detail: string;
  amount: string;
  badgeColor: string;
  blockNumber: bigint;
  txHash: string;
}

const toNum = (val: bigint | undefined, decimals: number) =>
  val ? Number(fmtUsdt(val, decimals).replace(/,/g, "")) : 0;

function CardMiniCoins({ variant = 0, compact = false }: { variant?: number; compact?: boolean }) {
  const sets = [
    [
      { src: "/coins/btc.png", pos: "top-2 left-5", size: compact ? 18 : 24, anim: "mini-coin-a" },
      { src: "/coins/bnb.png", pos: "bottom-2 right-10", size: compact ? 20 : 26, anim: "mini-coin-b" },
      { src: "/coins/eth.png", pos: "top-1/2 left-1/3", size: compact ? 16 : 22, anim: "mini-coin-c" },
    ],
    [
      { src: "/coins/sol.png", pos: "top-2 left-6", size: compact ? 18 : 24, anim: "mini-coin-a" },
      { src: "/coins/shib.png", pos: "bottom-2 right-6", size: compact ? 19 : 25, anim: "mini-coin-b" },
    ],
    [
      { src: "/coins/bnb.png", pos: "top-2 right-12", size: compact ? 18 : 24, anim: "mini-coin-b" },
      { src: "/coins/btc.png", pos: "bottom-3 left-8", size: compact ? 20 : 26, anim: "mini-coin-a" },
      { src: "/coins/sol.png", pos: "top-1/2 right-1/4", size: compact ? 17 : 22, anim: "mini-coin-c" },
    ],
  ];
  const coins = sets[variant % sets.length];

  return (
    <div className="card-mini-coins">
      {coins.map((c, idx) => (
        <div
          key={`${c.src}-${idx}`}
          className={`absolute ${c.pos} ${c.anim} opacity-[0.52]`}
          style={{ width: c.size, height: c.size }}
        >
          <img
            src={c.src}
            alt=""
            className="w-full h-full object-contain rounded-full drop-shadow-[0_2px_10px_rgba(244,114,182,0.75)]"
          />
        </div>
      ))}
    </div>
  );
}

function RadialProgress({
  percent,
  color,
  label,
  valueText,
}: {
  percent: number;
  color: string;
  label: string;
  valueText: string;
}) {
  const clamped = Math.min(100, Math.max(0, percent));
  const r = 28;
  const circ = 2 * Math.PI * r;
  const offset = circ - (clamped / 100) * circ;

  return (
    <div className="flex items-center gap-3.5">
      <div className="relative w-16 h-16 shrink-0 flex items-center justify-center">
        <svg className="w-16 h-16 -rotate-90" viewBox="0 0 68 68">
          <circle cx="34" cy="34" r={r} stroke="rgba(255,255,255,0.22)" strokeWidth="6" fill="none" />
          <circle
            cx="34"
            cy="34"
            r={r}
            stroke={color}
            strokeWidth="6"
            strokeLinecap="round"
            fill="none"
            strokeDasharray={circ}
            strokeDashoffset={offset}
            className="transition-all duration-700 drop-shadow-[0_0_6px_rgba(244,114,182,0.65)]"
          />
        </svg>
        <span className="absolute font-mono font-black text-xs text-light-move">{valueText}</span>
      </div>
      <div>
        <div className="text-sm font-black text-light-move">{label}</div>
        <div className="text-xs text-white font-bold drop-shadow-[0_1px_2px_rgba(0,0,0,0.75)]">{Math.round(clamped)}% complete</div>
      </div>
    </div>
  );
}

function UserAppInner() {
  const searchParams = useSearchParams();
  const { address: connectedWallet, isConnected, chainId: connectedChainId } = useAccount();
  const { data: wagmiWalletClient } = useWalletClient();
  const { switchChainAsync } = useSwitchChain();

  const [sessionAddress, setSessionAddress] = useState<Address | null>(null);
  const [authTab, setAuthTab] = useState<"register" | "login">("register");
  const [activeTab, setActiveTab] = useState<TopTab>("home");

  const [loginInput, setLoginInput] = useState("1001");
  const [sponsorInput, setSponsorInput] = useState("1001");
  const [verifiedSponsor, setVerifiedSponsor] = useState<{
    address: Address;
    id: number;
    rank: number;
    directs: number;
  } | null>(null);
  const [nextFreshAddress, setNextFreshAddress] = useState<Address | null>(null);
  const [freshApproved, setFreshApproved] = useState(false);
  const [registeredList, setRegisteredList] = useState<RegisteredAccount[]>([]);
  const [globalVolume, setGlobalVolume] = useState<bigint>(0n);

  const [decimals, setDecimals] = useState(18);
  const [usdtBalance, setUsdtBalance] = useState<bigint>(0n);
  const [allowance, setAllowance] = useState<bigint>(0n);
  const [userInfo, setUserInfo] = useState<UserInfo | null>(null);
  const [directRefs, setDirectRefs] = useState<Address[]>([]);
  const [monoNeighbors, setMonoNeighbors] = useState<{
    globalIndex: number;
    uplines: Address[];
    downlines: Address[];
  }>({ globalIndex: 0, uplines: [], downlines: [] });
  const [rankSummary, setRankSummary] = useState<{
    active: boolean[];
    seatsFilled: number[];
    reserves: bigint[];
  }>({
    active: Array(8).fill(false),
    seatsFilled: Array(8).fill(0),
    reserves: Array(8).fill(0n),
  });
  const [userTotalReserve, setUserTotalReserve] = useState<bigint>(0n);
  const [royaltyData, setRoyaltyData] = useState({
    r5Pool: 0n,
    r6Pool: 0n,
    r5Count: 0,
    r6Count: 0,
    userTier: 0,
    utc: { year: 2026, month: 1, day: 1 },
  });
  const [events, setEvents] = useState<HistoryEvent[]>([]);
  const [personalLedger, setPersonalLedger] = useState<PersonalIncomeRow[]>([]);
  const [ledgerModalCat, setLedgerModalCat] = useState<IncomeCategory | null>(null);

  const [claimInput, setClaimInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [upgradingRank, setUpgradingRank] = useState<number | null>(null);
  const [upgradeStepMsg, setUpgradeStepMsg] = useState<string>("");
  const [toast, setToast] = useState<{ type: "success" | "error" | "info"; msg: string } | null>(null);
  const [copied, setCopied] = useState(false);

  // Always start every screen and tab switch cleanly at the top of the page
  useEffect(() => {
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, left: 0, behavior: "auto" });
    }
  }, [activeTab, sessionAddress, authTab]);

  useEffect(() => {
    const ref = searchParams.get("ref");
    if (ref && ref.trim()) {
      setSponsorInput(ref.trim());
      setAuthTab("register");
    }
  }, [searchParams]);

  useEffect(() => {
    if (isConnected && connectedWallet) {
      publicClient
        .readContract({
          address: PROTOCOL_ADDRESS,
          abi: PROTOCOL_ABI,
          functionName: "getUserInfo",
          args: [connectedWallet],
        })
        .then((info: any) => {
          if (info?.isRegistered) {
            setSessionAddress(connectedWallet);
          } else {
            setNextFreshAddress(connectedWallet);
            setAuthTab("register");
          }
        })
        .catch(() => {});
    }
  }, [isConnected, connectedWallet]);

  const refreshDirectory = useCallback(async () => {
    try {
      const [dec, totalUsersRaw, statsRaw] = await Promise.all([
        publicClient.readContract({ address: PROTOCOL_ADDRESS, abi: PROTOCOL_ABI, functionName: "usdtDecimals" }),
        publicClient.readContract({ address: PROTOCOL_ADDRESS, abi: PROTOCOL_ABI, functionName: "totalUsers" }),
        publicClient.readContract({ address: PROTOCOL_ADDRESS, abi: PROTOCOL_ABI, functionName: "getProtocolStats" }),
      ]);
      const d = Number(dec);
      setDecimals(d);
      const total = Number(totalUsersRaw);
      const st = statsRaw as bigint[];
      setGlobalVolume(st[1] || 0n);

      const list: RegisteredAccount[] = [];
      for (let i = 0; i < Math.min(total, 20); i++) {
        const id = 1001 + i;
        const addr = (await publicClient.readContract({
          address: PROTOCOL_ADDRESS,
          abi: PROTOCOL_ABI,
          functionName: "idToAddress",
          args: [BigInt(id)],
        })) as Address;
        if (addr && addr !== "0x0000000000000000000000000000000000000000") {
          const info = (await publicClient.readContract({
            address: PROTOCOL_ADDRESS,
            abi: PROTOCOL_ABI,
            functionName: "getUserInfo",
            args: [addr],
          })) as UserInfo;
          list.push({
            id,
            address: addr,
            rank: Number(info.currentRank),
            directs: Number(info.directCount),
          });
        }
      }
      setRegisteredList(list);

      if (!isConnected) {
        const registeredSet = new Set(list.map((x) => x.address.toLowerCase()));
        const nextUnused = TEST_POOL_ADDRESSES.find((a) => !registeredSet.has(a.toLowerCase())) || null;
        setNextFreshAddress(nextUnused);

        if (nextUnused) {
          const allow = (await publicClient.readContract({
            address: USDT_ADDRESS,
            abi: USDT_ABI,
            functionName: "allowance",
            args: [nextUnused, PROTOCOL_ADDRESS],
          })) as bigint;
          setFreshApproved(allow >= parseUsdt(25, d));
        }
      } else if (connectedWallet) {
        const allow = (await publicClient.readContract({
          address: USDT_ADDRESS,
          abi: USDT_ABI,
          functionName: "allowance",
          args: [connectedWallet, PROTOCOL_ADDRESS],
        })) as bigint;
        setFreshApproved(allow >= parseUsdt(25, d));
      }
    } catch (err) {
      console.error(err);
    }
  }, [isConnected, connectedWallet]);

  useEffect(() => {
    refreshDirectory();
  }, [refreshDirectory]);

  useEffect(() => {
    let cancelled = false;
    async function verify() {
      try {
        const raw = sponsorInput.trim();
        let addr: Address | null = null;
        if (isAddress(raw)) {
          addr = raw as Address;
        } else if (/^\d+$/.test(raw)) {
          const resolved = (await publicClient.readContract({
            address: PROTOCOL_ADDRESS,
            abi: PROTOCOL_ABI,
            functionName: "idToAddress",
            args: [BigInt(raw)],
          })) as Address;
          if (resolved && resolved !== "0x0000000000000000000000000000000000000000") addr = resolved;
        }
        if (!addr) {
          if (!cancelled) setVerifiedSponsor(null);
          return;
        }
        const info = (await publicClient.readContract({
          address: PROTOCOL_ADDRESS,
          abi: PROTOCOL_ABI,
          functionName: "getUserInfo",
          args: [addr],
        })) as UserInfo;
        if (!cancelled) {
          setVerifiedSponsor(
            info.isRegistered
              ? {
                  address: addr,
                  id: Number(info.id),
                  rank: Number(info.currentRank),
                  directs: Number(info.directCount),
                }
              : null
          );
        }
      } catch {
        if (!cancelled) setVerifiedSponsor(null);
      }
    }
    verify();
    return () => {
      cancelled = true;
    };
  }, [sponsorInput]);

  const loadDashboard = useCallback(async () => {
    if (!sessionAddress) return;
    try {
      const [bal, allow, info, directs, summary, totRes, stats, r5List, r6List, tier, utc, mono] =
        await Promise.all([
          publicClient.readContract({ address: USDT_ADDRESS, abi: USDT_ABI, functionName: "balanceOf", args: [sessionAddress] }),
          publicClient.readContract({ address: USDT_ADDRESS, abi: USDT_ABI, functionName: "allowance", args: [sessionAddress, PROTOCOL_ADDRESS] }),
          publicClient.readContract({ address: PROTOCOL_ADDRESS, abi: PROTOCOL_ABI, functionName: "getUserInfo", args: [sessionAddress] }),
          publicClient.readContract({ address: PROTOCOL_ADDRESS, abi: PROTOCOL_ABI, functionName: "getDirectReferrals", args: [sessionAddress] }),
          publicClient.readContract({ address: PROTOCOL_ADDRESS, abi: PROTOCOL_ABI, functionName: "getUserRankSummary", args: [sessionAddress] }),
          publicClient.readContract({ address: PROTOCOL_ADDRESS, abi: PROTOCOL_ABI, functionName: "userTotalUpgradeReserve", args: [sessionAddress] }),
          publicClient.readContract({ address: PROTOCOL_ADDRESS, abi: PROTOCOL_ABI, functionName: "getProtocolStats" }),
          publicClient.readContract({ address: PROTOCOL_ADDRESS, abi: PROTOCOL_ABI, functionName: "getR5Leaders" }),
          publicClient.readContract({ address: PROTOCOL_ADDRESS, abi: PROTOCOL_ABI, functionName: "getR6Leaders" }),
          publicClient.readContract({ address: PROTOCOL_ADDRESS, abi: PROTOCOL_ABI, functionName: "royaltyTier", args: [sessionAddress] }),
          publicClient.readContract({ address: PROTOCOL_ADDRESS, abi: PROTOCOL_ABI, functionName: "getCurrentUtcDate" }),
          publicClient.readContract({ address: PROTOCOL_ADDRESS, abi: PROTOCOL_ABI, functionName: "getMonoLineNeighbors", args: [sessionAddress] }),
        ]);

      setUsdtBalance(bal as bigint);
      setAllowance(allow as bigint);
      setUserInfo(info as UserInfo);
      setDirectRefs(directs as Address[]);
      const [gIdx, upArr, downArr] = mono as [bigint, Address[], Address[]];
      setMonoNeighbors({ globalIndex: Number(gIdx), uplines: upArr, downlines: downArr });

      const [actArr, seatsArr, resArr] = summary as [boolean[], number[], bigint[]];
      setRankSummary({
        active: actArr.map(Boolean),
        seatsFilled: seatsArr.map(Number),
        reserves: resArr,
      });
      setUserTotalReserve(totRes as bigint);

      const st = stats as bigint[];
      setGlobalVolume(st[1] || 0n);
      const utcArr = utc as [bigint, bigint, bigint];
      setRoyaltyData({
        r5Pool: st[6],
        r6Pool: st[7],
        r5Count: (r5List as Address[]).length,
        r6Count: (r6List as Address[]).length,
        userTier: Number(tier),
        utc: { year: Number(utcArr[0]), month: Number(utcArr[1]), day: Number(utcArr[2]) },
      });

      const logs = await fetchAllProtocolEvents();

      // Build Address -> User ID lookup map (from UserRegistered events + directory + fallback lookup)
      const addrToId = new Map<string, number>();
      for (const acc of registeredList) {
        addrToId.set(acc.address.toLowerCase(), acc.id);
      }
      for (const log of logs as any[]) {
        if (log.eventName === "UserRegistered" && log.args?.user && log.args?.userId) {
          addrToId.set(String(log.args.user).toLowerCase(), Number(log.args.userId));
        }
      }

      const myAddr = sessionAddress.toLowerCase();
      const missingAddrs = new Set<string>();
      for (const log of logs as any[]) {
        const fromA = log.args?.fromUser ? String(log.args.fromUser).toLowerCase() : "";
        if (fromA && !addrToId.has(fromA)) missingAddrs.add(String(log.args.fromUser));
      }
      if (missingAddrs.size > 0) {
        await Promise.all(
          Array.from(missingAddrs)
            .slice(0, 25)
            .map(async (addr) => {
              try {
                const inf: any = await publicClient.readContract({
                  address: PROTOCOL_ADDRESS,
                  abi: PROTOCOL_ABI,
                  functionName: "getUserInfo",
                  args: [addr as Address],
                });
                if (inf?.id && Number(inf.id) > 0) {
                  addrToId.set(addr.toLowerCase(), Number(inf.id));
                }
              } catch {}
            })
        );
      }

      const idLabel = (addr?: string) => {
        if (!addr) return "Protocol";
        const found = addrToId.get(addr.toLowerCase());
        return found ? `ID #${found} (${shortAddr(addr)})` : shortAddr(addr);
      };

      // Build personal per-stream income ledger for logged-in user
      const myRows: PersonalIncomeRow[] = [];
      for (const log of logs as any[]) {
        const ev = log.eventName;
        const args = log.args || {};

        if (ev === "DirectIncomePaid" && String(args.sponsor || "").toLowerCase() === myAddr) {
          const fromA = String(args.fromUser || "");
          myRows.push({
            category: "direct",
            fromAddress: fromA,
            fromId: addrToId.get(fromA.toLowerCase()),
            sourceLabel: "Direct Sponsor ($5)",
            detail: "New $25 registration credited to Claimable Balance",
            amount: `+$${fmtUsdt(args.amount, decimals)}`,
            badgeColor: "bg-emerald-500/25 text-emerald-200 border border-emerald-400/50",
            blockNumber: log.blockNumber,
            txHash: log.transactionHash,
          });
        } else if (ev === "MonoLinePaid" && String(args.recipient || "").toLowerCase() === myAddr) {
          const fromA = String(args.fromUser || "");
          myRows.push({
            category: "monoline",
            fromAddress: fromA,
            fromId: addrToId.get(fromA.toLowerCase()),
            sourceLabel: `Mono-Line ${args.isFromDownline ? "Downline" : "Upline"} #${args.offset}`,
            detail: Number(args.sourceType) === 0 ? "$25 Entry Mono-Line" : "5% Claim Mono-Line (5↑ / 5↓, 0 Directs)",
            amount: `+$${fmtUsdt(args.amount, decimals)}`,
            badgeColor: "bg-pink-500/25 text-pink-200 border border-pink-400/50",
            blockNumber: log.blockNumber,
            txHash: log.transactionHash,
          });
        } else if (ev === "GenerationIncomePaid" && String(args.recipient || "").toLowerCase() === myAddr) {
          const fromA = String(args.fromUser || "");
          const genIdx = Number(args.generation) - 1;
          const pct = GEN_TABLE[genIdx]?.pct || 0;
          myRows.push({
            category: "part1",
            fromAddress: fromA,
            fromId: addrToId.get(fromA.toLowerCase()),
            sourceLabel: `Gen ${args.generation} (${pct}%)`,
            detail: Number(args.sourceType) === 0 ? "Part 1 ($10 Entry Pool)" : "10% Claim Generation Flow",
            amount: `+$${fmtUsdt(args.amount, decimals)}`,
            badgeColor: "bg-sky-500/25 text-sky-200 border border-sky-400/50",
            blockNumber: log.blockNumber,
            txHash: log.transactionHash,
          });
        } else if (ev === "MatrixSeatPaid" && String(args.recipient || "").toLowerCase() === myAddr) {
          const fromA = String(args.fromUser || "");
          const rName = RANK_TABLE[Number(args.rank)]?.name || `R${args.rank}`;
          const tot = (args.immediateAmount || 0n) + (args.reserveAmount || 0n);
          myRows.push({
            category: "part2",
            fromAddress: fromA,
            fromId: addrToId.get(fromA.toLowerCase()),
            sourceLabel: `2×2 Matrix ${rName} Seat`,
            detail: `Claimable: $${fmtUsdt(args.immediateAmount, decimals)} • Reserve: $${fmtUsdt(args.reserveAmount, decimals)}`,
            amount: `+$${fmtUsdt(tot, decimals)}`,
            badgeColor: "bg-violet-500/25 text-violet-200 border border-violet-400/50",
            blockNumber: log.blockNumber,
            txHash: log.transactionHash,
          });
        } else if (ev === "UpgradeReserveReleased" && String(args.user || "").toLowerCase() === myAddr) {
          const rName = RANK_TABLE[Number(args.targetRank)]?.name || `R${args.targetRank}`;
          myRows.push({
            category: "part2",
            fromAddress: sessionAddress,
            fromId: addrToId.get(myAddr),
            sourceLabel: `${rName} Reserve Released`,
            detail: `Self-upgrade unlocked ${rName} reserve into Claimable Balance`,
            amount: `+$${fmtUsdt(args.amount, decimals)}`,
            badgeColor: "bg-amber-500/25 text-amber-200 border border-amber-400/50",
            blockNumber: log.blockNumber,
            txHash: log.transactionHash,
          });
        } else if (ev === "RoyaltyDistributed") {
          const userTierNum = Number(tier);
          const r5Paid = (args.r5Distributed || 0n) as bigint;
          const r5Cnt = Number(args.r5Count || 0);
          const r6Paid = (args.r6Distributed || 0n) as bigint;
          const r6Cnt = Number(args.r6Count || 0);
          if (userTierNum === 1 && r5Paid > 0n && r5Cnt > 0) {
            myRows.push({
              category: "royalty",
              sourceLabel: `R5 Royalty (Day ${args.dayMarker})`,
              detail: `Cycle #${args.cycleId} • Split among ${r5Cnt} R5 leaders`,
              amount: `+$${fmtUsdt(r5Paid / BigInt(r5Cnt), decimals, 4)}`,
              badgeColor: "bg-amber-500/25 text-amber-200 border border-amber-400/50",
              blockNumber: log.blockNumber,
              txHash: log.transactionHash,
            });
          } else if (userTierNum === 2 && r6Paid > 0n && r6Cnt > 0) {
            myRows.push({
              category: "royalty",
              sourceLabel: `R6+ Royalty (Day ${args.dayMarker})`,
              detail: `Cycle #${args.cycleId} • Split among ${r6Cnt} R6+ leaders`,
              amount: `+$${fmtUsdt(r6Paid / BigInt(r6Cnt), decimals, 4)}`,
              badgeColor: "bg-amber-500/25 text-amber-200 border border-amber-400/50",
              blockNumber: log.blockNumber,
              txHash: log.transactionHash,
            });
          }
        } else if (ev === "ClaimProcessed" && String(args.user || "").toLowerCase() === myAddr) {
          myRows.push({
            category: "claimed",
            fromAddress: sessionAddress,
            fromId: addrToId.get(myAddr),
            sourceLabel: "75% Cash Claimed",
            detail: `Gross Claim: $${fmtUsdt(args.grossAmount, decimals)} (10% Gen • 5% Mono • 5% Royalty • 5% Admin)`,
            amount: `+$${fmtUsdt(args.cashToWallet, decimals)}`,
            badgeColor: "bg-teal-500/25 text-teal-200 border border-teal-400/50",
            blockNumber: log.blockNumber,
            txHash: log.transactionHash,
          });
        }
      }
      setPersonalLedger(myRows.reverse());

      const parsed: HistoryEvent[] = logs
        .map((log: any) => {
          const ev = log.eventName;
          const args = log.args || {};
          if (ev === "DirectIncomePaid") {
            return {
              type: "Direct $5",
              badgeColor: "bg-emerald-50 text-emerald-700 border border-emerald-200",
              summary: `${idLabel(args.fromUser)} -> Sponsor ${idLabel(args.sponsor)}`,
              amount: `$${fmtUsdt(args.amount, decimals)}`,
              blockNumber: log.blockNumber,
              txHash: log.transactionHash,
            };
          }
          if (ev === "MonoLinePaid") {
            return {
              type: `Mono-Line ${args.isFromDownline ? "Down" : "Up"} #${args.offset}`,
              badgeColor: "bg-violet-50 text-violet-700 border border-violet-200",
              summary: `${idLabel(args.fromUser)} -> ${idLabel(args.recipient)} (${Number(args.sourceType) === 0 ? "$25 Entry" : "Claim 5% (5↑ 5↓)"})`,
              amount: `$${fmtUsdt(args.amount, decimals)}`,
              blockNumber: log.blockNumber,
              txHash: log.transactionHash,
            };
          }
          if (ev === "GenerationIncomePaid") {
            return {
              type: `Gen ${args.generation} Income`,
              badgeColor: "bg-blue-50 text-blue-700 border border-blue-200",
              summary: `${idLabel(args.fromUser)} -> ${idLabel(args.recipient)} (${Number(args.sourceType) === 0 ? "Entry" : "Claim 10%"})`,
              amount: `$${fmtUsdt(args.amount, decimals)}`,
              blockNumber: log.blockNumber,
              txHash: log.transactionHash,
            };
          }
          if (ev === "GenerationPassedUp") {
            return {
              type: `Pass-Up Gen ${args.generation}`,
              badgeColor: "bg-amber-50 text-amber-800 border border-amber-200",
              summary: `Skipped ${idLabel(args.skippedUpline)} (${Number(args.actualDirects)}/${args.requiredDirects} directs)`,
              amount: `$${fmtUsdt(args.amount, decimals)}`,
              blockNumber: log.blockNumber,
              txHash: log.transactionHash,
            };
          }
          if (ev === "MatrixSeatPaid") {
            const rName = RANK_TABLE[Number(args.rank)]?.name || `R${args.rank}`;
            return {
              type: `Matrix ${rName}`,
              badgeColor: "bg-indigo-50 text-indigo-700 border border-indigo-200",
              summary: `${idLabel(args.fromUser)} -> ${idLabel(args.recipient)} (Reserve: $${fmtUsdt(args.reserveAmount, decimals)})`,
              amount: `$${fmtUsdt(args.immediateAmount + args.reserveAmount, decimals)}`,
              blockNumber: log.blockNumber,
              txHash: log.transactionHash,
            };
          }
          if (ev === "UpgradeReserveReleased") {
            const rName = RANK_TABLE[Number(args.targetRank)]?.name || `R${args.targetRank}`;
            return {
              type: "Reserve Released",
              badgeColor: "bg-amber-50 text-amber-800 border border-amber-200",
              summary: `${idLabel(args.user)} unlocked ${rName} reserve`,
              amount: `+$${fmtUsdt(args.amount, decimals)}`,
              blockNumber: log.blockNumber,
              txHash: log.transactionHash,
            };
          }
          if (ev === "ClaimProcessed") {
            return {
              type: "Unified Claim",
              badgeColor: "bg-emerald-50 text-emerald-800 border border-emerald-200",
              summary: `${idLabel(args.user)} received $${fmtUsdt(args.cashToWallet, decimals)} cash (75%)`,
              amount: `$${fmtUsdt(args.grossAmount, decimals)}`,
              blockNumber: log.blockNumber,
              txHash: log.transactionHash,
            };
          }
          return null;
        })
        .filter(Boolean)
        .reverse()
        .slice(0, 25) as HistoryEvent[];

      setEvents(parsed);
    } catch (err) {
      console.error(err);
    }
  }, [sessionAddress, decimals, registeredList]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const sendTx = async (
    signerAddress: Address,
    label: string,
    contractAddr: Address,
    abi: any,
    functionName: string,
    args: any[],
    gasOverride?: bigint
  ) => {
    setLoading(true);
    setToast({ type: "info", msg: `${label}...` });
    try {
      let client: any = null;
      if (isConnected && connectedWallet?.toLowerCase() === signerAddress.toLowerCase()) {
        if (!IS_LOCAL && connectedChainId !== CHAIN_ID) {
          setToast({ type: "info", msg: "Switching wallet to BSC Testnet..." });
          try {
            await switchChainAsync({ chainId: CHAIN_ID });
          } catch {
            setToast({ type: "error", msg: "Please switch your wallet network to BSC Testnet (Chain ID 97)." });
            return false;
          }
        }
        client = wagmiWalletClient;
      } else if (IS_LOCAL) {
        client = getDemoWalletClient(signerAddress);
      }

      if (!client) {
        setToast({
          type: "error",
          msg: `Please connect wallet ${shortAddr(signerAddress)} on BSC Testnet first.`,
        });
        return false;
      }

      const txReq: any = {
        address: contractAddr,
        abi,
        functionName,
        args,
        account: signerAddress,
      };
      if (gasOverride) txReq.gas = gasOverride;

      const hash = await client.writeContract(txReq);
      setToast({ type: "info", msg: `${label} submitted — waiting for on-chain confirmation...` });
      await publicClient.waitForTransactionReceipt({
        hash,
        confirmations: 1,
        pollingInterval: 1_500,
        timeout: 60_000,
      });
      setToast({ type: "success", msg: `${label} confirmed on-chain!` });
      return true;
    } catch (err: any) {
      const rawMsg = err?.shortMessage || err?.message || "Transaction failed";
      const friendly = /user rejected|denied/i.test(rawMsg)
        ? "Transaction cancelled in wallet."
        : rawMsg;
      setToast({ type: "error", msg: friendly });
      return false;
    } finally {
      setLoading(false);
    }
  };

  const handleMintTestUsdt = async () => {
    const targetAddr = isConnected && connectedWallet ? connectedWallet : nextFreshAddress;
    if (!targetAddr) {
      setToast({ type: "error", msg: "Connect your wallet on BSC Testnet to mint free Test USDT." });
      return;
    }
    const ok = await sendTx(targetAddr, "Minting $25,000 Free Test USDT", USDT_ADDRESS, USDT_ABI, "faucet", [
      parseUsdt(25000, decimals),
    ]);
    if (ok) {
      await refreshDirectory();
      if (sessionAddress) await loadDashboard();
    }
  };

  const handleApprove25 = async () => {
    const targetAddr = isConnected && connectedWallet ? connectedWallet : nextFreshAddress;
    if (!targetAddr) {
      setToast({ type: "error", msg: "No fresh local test account left. Restart hardhat node to reset." });
      return;
    }
    const ok = await sendTx(targetAddr, "Step 1: Approving 25 USDT", USDT_ADDRESS, USDT_ABI, "approve", [
      PROTOCOL_ADDRESS,
      parseUsdt(25, decimals),
    ]);
    if (ok) {
      setFreshApproved(true);
      await refreshDirectory();
    }
  };

  const handleRegister = async () => {
    const targetAddr = isConnected && connectedWallet ? connectedWallet : nextFreshAddress;
    if (!targetAddr || !verifiedSponsor) return;
    const ok = await sendTx(targetAddr, "Step 2: Registering $25 Plan", PROTOCOL_ADDRESS, PROTOCOL_ABI, "register", [
      verifiedSponsor.address,
    ]);
    if (ok) {
      await refreshDirectory();
      setSessionAddress(targetAddr);
      setActiveTab("home");
    }
  };

  const handleLogin = async () => {
    setToast(null);
    const raw = loginInput.trim();
    let addr: Address | null = null;
    if (isAddress(raw)) {
      addr = raw as Address;
    } else if (/^\d+$/.test(raw)) {
      const resolved = (await publicClient.readContract({
        address: PROTOCOL_ADDRESS,
        abi: PROTOCOL_ABI,
        functionName: "idToAddress",
        args: [BigInt(raw)],
      })) as Address;
      if (resolved && resolved !== "0x0000000000000000000000000000000000000000") addr = resolved;
    }
    if (!addr) {
      setToast({ type: "error", msg: "Account not found. Try 1001 (Genesis Root) or register a new user first." });
      return;
    }
    const info = (await publicClient.readContract({
      address: PROTOCOL_ADDRESS,
      abi: PROTOCOL_ABI,
      functionName: "getUserInfo",
      args: [addr],
    })) as UserInfo;
    if (!info.isRegistered) {
      setToast({ type: "error", msg: "That address is not registered yet." });
      return;
    }
    setSessionAddress(addr);
    setActiveTab("home");
  };

  const handleSelfUpgrade = async (rank: number, price: number) => {
    if (!sessionAddress || upgradingRank !== null) return;
    setUpgradingRank(rank);
    try {
      const needed = parseUsdt(price, decimals);

      // 1. Fresh on-chain balance & allowance pre-check (prevents MetaMask revert/wasted gas!)
      setUpgradeStepMsg("Checking balance...");
      const [liveBal, liveAllow] = await Promise.all([
        publicClient.readContract({ address: USDT_ADDRESS, abi: USDT_ABI, functionName: "balanceOf", args: [sessionAddress] }) as Promise<bigint>,
        publicClient.readContract({ address: USDT_ADDRESS, abi: USDT_ABI, functionName: "allowance", args: [sessionAddress, PROTOCOL_ADDRESS] }) as Promise<bigint>,
      ]);
      setUsdtBalance(liveBal);
      setAllowance(liveAllow);

      if (liveBal < needed) {
        setToast({
          type: "error",
          msg: `Insufficient USDT: R${rank} needs $${price.toLocaleString()}, your wallet has $${fmtUsdt(liveBal, decimals)}. ${IS_TESTNET ? "Click '+$25k Test USDT' at the top!" : ""}`,
        });
        return;
      }

      // 2. Approve USDT if needed & wait until RPC reflects updated allowance
      if (liveAllow < needed) {
        setUpgradeStepMsg(`1/2: Approving $${price.toLocaleString()}...`);
        const okApp = await sendTx(
          sessionAddress,
          `Step 1/2: Approving $${price.toLocaleString()} USDT`,
          USDT_ADDRESS,
          USDT_ABI,
          "approve",
          [PROTOCOL_ADDRESS, needed],
          100_000n
        );
        if (!okApp) return;

        // Poll allowance up to 6 seconds so public BSC Testnet RPC nodes sync before upgradeRank
        setUpgradeStepMsg("Syncing approval...");
        for (let attempt = 0; attempt < 6; attempt++) {
          const syncedAllow = (await publicClient.readContract({
            address: USDT_ADDRESS,
            abi: USDT_ABI,
            functionName: "allowance",
            args: [sessionAddress, PROTOCOL_ADDRESS],
          })) as bigint;
          if (syncedAllow >= needed) {
            setAllowance(syncedAllow);
            break;
          }
          await new Promise((r) => setTimeout(r, 1000));
        }
      }

      // 3. Execute sequential upgradeRank with safe gas limit so estimation never flakes
      setUpgradeStepMsg(`2/2: Upgrading to R${rank}...`);
      const ok = await sendTx(
        sessionAddress,
        `Self-Upgrading to R${rank}`,
        PROTOCOL_ADDRESS,
        PROTOCOL_ABI,
        "upgradeRank",
        [rank],
        500_000n
      );
      if (ok) {
        setUpgradeStepMsg("Refreshing...");
        await Promise.all([loadDashboard(), refreshDirectory()]);
      }
    } finally {
      setUpgradingRank(null);
      setUpgradeStepMsg("");
    }
  };

  const handleClaim = async () => {
    if (!sessionAddress) return;
    const amt = claimInput.trim() ? parseUsdt(claimInput.trim(), decimals) : 0n;
    const ok = await sendTx(sessionAddress, "Processing 75/10/5/5/5 Claim", PROTOCOL_ADDRESS, PROTOCOL_ABI, "claim", [amt]);
    if (ok) {
      setClaimInput("");
      await loadDashboard();
    }
  };

  const handleReleaseRoyalty = async (dayMarker: number) => {
    if (!sessionAddress) return;
    const ok = await sendTx(
      sessionAddress,
      `Releasing Day ${dayMarker} Royalty Pool`,
      PROTOCOL_ADDRESS,
      PROTOCOL_ABI,
      "distributeRoyalty",
      [dayMarker]
    );
    if (ok) {
      await loadDashboard();
    }
  };

  const copyRef = (link: string) => {
    navigator.clipboard.writeText(link);
    setCopied(true);
    setToast({ type: "success", msg: "Referral link copied to clipboard!" });
    setTimeout(() => setCopied(false), 2200);
  };

  const origin = typeof window !== "undefined" ? window.location.origin : "http://localhost:3000";
  const refLink = userInfo?.isRegistered ? `${origin}/?ref=${Number(userInfo.id)}` : "";
  const availableNum = toNum(userInfo?.claimableBalance, decimals);
  const totalEarnedNum = toNum(userInfo?.totalEarned, decimals);
  const walletBalNum = toNum(usdtBalance, decimals);
  const reserveNum = toNum(userTotalReserve, decimals);
  const globalVolNum = toNum(globalVolume, decimals);
  const directCountNum = userInfo ? Number(userInfo.directCount) : 0;
  const previewClaim = claimInput.trim() ? Math.min(Number(claimInput) || 0, availableNum) : availableNum;
  const countdown = getNextRoyaltyCountdown(royaltyData.utc.year, royaltyData.utc.month, royaltyData.utc.day);
  const currentRankIndex = userInfo ? Number(userInfo.currentRank) : 0;
  const currentRankName = RANK_TABLE[currentRankIndex]?.name || "Entry R.";
  const nextRankObj = currentRankIndex < 7 ? RANK_TABLE[currentRankIndex + 1] : null;

  return (
    <div className="min-h-screen relative text-pink-50">
      <AmbientBackground />
      <CryptoTickerBar />

      {/* ================================================================ */}
      {/*    SCREEN 1: COSMIC ROSE-VIOLET CRYPTO CROWDFUNDING PORTAL       */}
      {/* ================================================================ */}
      {!sessionAddress ? (
        <div className="relative z-10">
          <header className="sticky top-0 z-40 bg-[#2B103F]/75 backdrop-blur-2xl border-b border-pink-400/30 shadow-[0_8px_30px_-10px_rgba(236,72,153,0.35)]">
            <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-pink-500 via-fuchsia-500 to-violet-600 flex items-center justify-center text-white font-black text-sm shadow-[0_0_20px_rgba(236,72,153,0.65)]">
                  $25
                </div>
                <div>
                  <div className="font-extrabold text-sm sm:text-base flex items-center gap-2">
                    <span className="text-light-move">BSC Protocol</span>
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-200 border border-emerald-400/40">
                      <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                      {NETWORK_LABEL}
                    </span>
                  </div>
                  <div className="text-[11px] text-pink-200/85 font-medium">100% Decentralized Crypto Crowdfunding</div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <Link
                  href="/admin"
                  className="flex items-center gap-1.5 text-xs font-bold px-3.5 py-2 rounded-xl bg-pink-500/20 hover:bg-pink-500/30 text-pink-100 border border-pink-400/35 transition"
                >
                  <ShieldCheck className="w-3.5 h-3.5 text-pink-300" /> Admin Panel
                </Link>
                <ConnectButton showBalance={false} chainStatus="icon" label="Connect Wallet" />
              </div>
            </div>
          </header>

          <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-6">
            <AnimatePresence>
              {toast && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className={`px-4 py-3 rounded-2xl border text-sm font-semibold flex items-center justify-between shadow-sm ${
                    toast.type === "error"
                      ? "bg-rose-50 border-rose-200 text-rose-800"
                      : toast.type === "success"
                      ? "bg-emerald-50 border-emerald-200 text-emerald-800"
                      : "bg-blue-50 border-blue-200 text-blue-800"
                  }`}
                >
                  <span className="flex items-center gap-2">
                    {toast.type === "error" ? <AlertCircle className="w-4 h-4" /> : <CheckCircle2 className="w-4 h-4" />}
                    {toast.msg}
                  </span>
                  <button onClick={() => setToast(null)} className="text-xs underline">Dismiss</button>
                </motion.div>
              )}
            </AnimatePresence>

            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              className="smart-card grid grid-cols-1 lg:grid-cols-12 rounded-3xl overflow-hidden"
            >
              <div className="lg:col-span-5 bg-gradient-to-br from-pink-600/85 via-fuchsia-700/80 to-violet-800/85 p-7 sm:p-8 text-white flex flex-col justify-between space-y-6 border-b lg:border-b-0 lg:border-r border-pink-300/25">
                <div className="space-y-4">
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-mono font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-white/15 border border-pink-300/35 text-amber-200">
                    <Flame className="w-3.5 h-3.5 text-amber-300" /> Peer-to-Peer Crypto Crowdfunding
                  </span>
                  <h1 className="text-2xl sm:text-3xl font-extrabold leading-tight text-light-move">
                    Smart $25 USDT Decentralized Engine
                  </h1>
                  <CrowdfundingOrbitCore />
                </div>

                <div className="grid grid-cols-3 gap-2.5 text-center">
                  <div className="p-2.5 rounded-2xl bg-white/10 border border-pink-300/25">
                    <div className="text-[10px] font-mono text-pink-200 uppercase">Volume</div>
                    <div className="text-sm font-extrabold mt-0.5 text-light-move">
                      <AnimatedCounter value={globalVolNum} prefix="$" decimals={0} />
                    </div>
                  </div>
                  <div className="p-2.5 rounded-2xl bg-white/10 border border-pink-300/25">
                    <div className="text-[10px] font-mono text-emerald-200 uppercase">Members</div>
                    <div className="text-sm font-extrabold mt-0.5 text-light-emerald">
                      <AnimatedCounter value={registeredList.length} decimals={0} />
                    </div>
                  </div>
                  <div className="p-2.5 rounded-2xl bg-white/10 border border-pink-300/25">
                    <div className="text-[10px] font-mono text-amber-200 uppercase">Max Profit</div>
                    <div className="text-sm font-extrabold font-mono mt-0.5 text-light-gold">$6.59M</div>
                  </div>
                </div>

                <div className="space-y-2 pt-2 border-t border-white/20">
                  <div className="flex items-center justify-between text-[11px] text-pink-100">
                    <span className="font-semibold">Registered IDs on Chain:</span>
                    <button onClick={refreshDirectory} className="underline hover:text-white flex items-center gap-1">
                      <RefreshCw className="w-3 h-3" /> Sync
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {registeredList.map((u) => (
                      <button
                        key={u.id}
                        onClick={() => {
                          setSessionAddress(u.address);
                          setActiveTab("home");
                        }}
                        className="text-xs px-2.5 py-1 rounded-lg bg-white/15 hover:bg-pink-500/35 border border-pink-300/30 text-white font-mono transition"
                      >
                        #{u.id} ({RANK_TABLE[u.rank]?.name})
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="lg:col-span-7 p-7 sm:p-9 space-y-6">
                <div className="inline-flex bg-[#1D0B30]/75 p-1 rounded-2xl border border-pink-400/30 w-full">
                  <button
                    onClick={() => setAuthTab("register")}
                    className={`flex-1 py-2.5 rounded-xl text-sm font-bold flex items-center justify-center gap-2 transition ${
                      authTab === "register"
                        ? "bg-gradient-to-r from-pink-500 to-fuchsia-600 text-white shadow-[0_0_18px_rgba(236,72,153,0.5)]"
                        : "text-pink-200/80 hover:text-white"
                    }`}
                  >
                    <UserPlus className="w-4 h-4" /> Register ($25)
                  </button>
                  <button
                    onClick={() => setAuthTab("login")}
                    className={`flex-1 py-2.5 rounded-xl text-sm font-bold flex items-center justify-center gap-2 transition ${
                      authTab === "login"
                        ? "bg-gradient-to-r from-pink-500 to-fuchsia-600 text-white shadow-[0_0_18px_rgba(236,72,153,0.5)]"
                        : "text-pink-200/80 hover:text-white"
                    }`}
                  >
                    <LogIn className="w-4 h-4" /> Login by ID
                  </button>
                </div>

                {authTab === "register" ? (
                  <div className="space-y-5">
                    <div className="bg-[#1D0B30]/65 border border-pink-400/30 rounded-2xl p-4 text-xs space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-pink-200/85 font-semibold">
                        <span>{IS_LOCAL ? "Assigned Local Test Wallet" : "Connected BSC Wallet"}</span>
                        {IS_LOCAL ? (
                          <span className="text-light-emerald font-mono font-bold">$50,000.00 USDT Ready</span>
                        ) : (
                          <button
                            type="button"
                            onClick={handleMintTestUsdt}
                            disabled={loading || !isConnected}
                            className="px-2.5 py-1 rounded-lg bg-emerald-500/25 hover:bg-emerald-500/40 text-emerald-100 border border-emerald-400/50 font-mono font-bold text-[11px] disabled:opacity-45 transition"
                          >
                            + Mint $25,000 Test USDT
                          </button>
                        )}
                      </div>
                      <div className="font-mono font-bold text-light-move break-all">
                        {isConnected && connectedWallet
                          ? `${connectedWallet} (Connected Wallet)`
                          : IS_LOCAL
                          ? nextFreshAddress || "No unused test wallets remaining"
                          : "Click 'Connect Wallet' (top right) on BSC Testnet"}
                      </div>
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <label className="text-xs font-bold text-pink-100">Sponsor ID or Wallet Address</label>
                        <button onClick={() => setSponsorInput("1001")} className="text-xs font-bold text-pink-300 hover:text-white hover:underline">
                          Use Root (#1001)
                        </button>
                      </div>
                      <input
                        value={sponsorInput}
                        onChange={(e) => setSponsorInput(e.target.value)}
                        placeholder="e.g. 1001 or 0x..."
                        className="w-full bg-[#1D0B30]/75 border border-pink-400/35 rounded-xl px-4 py-3 text-sm font-mono text-white placeholder:text-pink-300/50 focus:outline-none focus:ring-2 focus:ring-pink-400/40 focus:border-pink-400"
                      />
                      {verifiedSponsor ? (
                        <div className="mt-2 text-xs text-emerald-100 bg-emerald-500/20 border border-emerald-400/40 rounded-xl px-3 py-2 flex items-center gap-1.5">
                          <CheckCircle2 className="w-4 h-4 text-emerald-300 shrink-0" />
                          Verified Sponsor: <b className="font-mono text-light-emerald">ID #{verifiedSponsor.id}</b> ({shortAddr(verifiedSponsor.address)}) •{" "}
                          {RANK_TABLE[verifiedSponsor.rank]?.name} • {verifiedSponsor.directs} Directs
                        </div>
                      ) : (
                        <div className="mt-2 text-xs text-rose-300 font-semibold">Enter a valid Sponsor ID (default: 1001).</div>
                      )}
                    </div>

                    <div className="grid grid-cols-3 gap-2.5 text-center text-xs">
                      <div className="p-2.5 rounded-xl bg-emerald-500/20 border border-emerald-400/40 font-semibold">
                        <div className="font-mono font-extrabold text-sm text-light-emerald">$5</div>
                        <div className="text-emerald-100">Direct</div>
                      </div>
                      <div className="p-2.5 rounded-xl bg-blue-500/20 border border-blue-400/40 font-semibold">
                        <div className="font-mono font-extrabold text-sm text-light-sky">$10</div>
                        <div className="text-blue-100">7-Gen</div>
                      </div>
                      <div className="p-2.5 rounded-xl bg-amber-500/20 border border-amber-400/40 font-semibold">
                        <div className="font-mono font-extrabold text-sm text-light-gold">$10</div>
                        <div className="text-amber-100">2×2 Matrix</div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                      <motion.button
                        whileTap={{ scale: 0.97 }}
                        onClick={handleApprove25}
                        disabled={loading || freshApproved || (!nextFreshAddress && !isConnected)}
                        className={`py-3.5 px-4 rounded-xl text-sm font-bold flex items-center justify-center gap-2 transition ${
                          freshApproved
                            ? "bg-emerald-500/25 text-emerald-100 border border-emerald-400/50"
                            : "bg-gradient-to-r from-pink-500 to-violet-600 hover:from-pink-400 hover:to-violet-500 text-white shadow-[0_0_20px_rgba(236,72,153,0.45)]"
                        }`}
                      >
                        {freshApproved ? <Check className="w-4 h-4" /> : "1."}
                        {freshApproved ? "25 USDT Approved" : "Approve 25 USDT"}
                      </motion.button>

                      <motion.button
                        whileTap={{ scale: 0.97 }}
                        onClick={handleRegister}
                        disabled={loading || !freshApproved || !verifiedSponsor}
                        className="relative overflow-hidden shimmer-overlay py-3.5 px-4 rounded-xl text-sm font-bold bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-white disabled:opacity-40 flex items-center justify-center gap-2 shadow-[0_0_20px_rgba(16,185,129,0.45)] transition"
                      >
                        2. Activate ($25) <ArrowRight className="w-4 h-4" />
                      </motion.button>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-5">
                    <div>
                      <label className="text-xs font-bold text-pink-100 block mb-1.5">User ID or Wallet Address</label>
                      <input
                        value={loginInput}
                        onChange={(e) => setLoginInput(e.target.value)}
                        placeholder="e.g. 1001, 1002, or 0x..."
                        className="w-full bg-[#1D0B30]/75 border border-pink-400/35 rounded-xl px-4 py-3 text-sm font-mono text-white placeholder:text-pink-300/50 focus:outline-none focus:ring-2 focus:ring-pink-400/40 focus:border-pink-400"
                      />
                    </div>
                    <motion.button
                      whileTap={{ scale: 0.98 }}
                      onClick={handleLogin}
                      className="w-full py-3.5 rounded-xl bg-gradient-to-r from-pink-500 via-fuchsia-600 to-violet-600 hover:from-pink-400 hover:to-violet-500 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-[0_0_24px_rgba(236,72,153,0.5)]"
                    >
                      <LogIn className="w-4 h-4" /> Open Dashboard
                    </motion.button>
                    <p className="text-xs text-pink-200/80 text-center">
                      Enter <b className="font-mono text-light-gold">1001</b> for Genesis Root or click any live ID on the left panel.
                    </p>
                  </div>
                )}
              </div>
            </motion.div>
          </main>
        </div>
      ) : (
        /* ================================================================ */
        /*   SCREEN 2: ORIGINAL BRIGHT CRYPTO WEALTH BENTO COMMAND DECK     */
        /*   (Floating Top Pill Nav + Vault Pass Card + Live Action Dock)   */
        /* ================================================================ */
        <div className="relative z-10 pb-20">
          {/* Matching Cosmic Rose-Violet Frosted Glass Top Header */}
          <header className="sticky top-0 z-40 bg-[#2B103F]/75 backdrop-blur-2xl border-b border-pink-400/35 shadow-[0_8px_32px_-10px_rgba(236,72,153,0.42)]">
            <div className="max-w-6xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-3">
              {/* Brand */}
              <div className="flex items-center gap-3">
                <motion.div
                  whileHover={{ rotate: -6, scale: 1.06 }}
                  className="w-10 h-10 rounded-2xl bg-gradient-to-br from-pink-500 via-fuchsia-500 to-violet-600 flex items-center justify-center text-white font-black text-xs shadow-[0_0_22px_rgba(236,72,153,0.65)]"
                >
                  $25
                </motion.div>
                <div>
                  <div className="font-extrabold text-sm sm:text-base tracking-tight flex items-center gap-2">
                    <span className="text-light-move">BSC Protocol</span>
                    <span className="inline-flex items-center gap-1.5 text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-pink-500/25 text-pink-100 border border-pink-400/45">
                      <span className="w-1.5 h-1.5 rounded-full bg-pink-400 animate-pulse" />
                      {NETWORK_LABEL}
                    </span>
                  </div>
                  <div className="text-[11px] font-mono font-bold text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.8)]">
                    ID #{userInfo ? Number(userInfo.id) : "..."} • {shortAddr(sessionAddress)}
                  </div>
                </div>
              </div>

              {/* Right Controls */}
              <div className="flex items-center gap-2">
                {IS_TESTNET && (
                  <button
                    onClick={handleMintTestUsdt}
                    disabled={loading}
                    className="px-3 py-2 rounded-xl bg-emerald-500/25 hover:bg-emerald-500/40 text-emerald-100 border border-emerald-400/45 text-xs font-bold flex items-center gap-1.5 transition"
                    title="Mint $25,000 Free Testnet USDT"
                  >
                    <Coins className="w-3.5 h-3.5 text-emerald-300" />
                    <span className="hidden md:inline">+$25k Test USDT</span>
                  </button>
                )}

                {EXPLORER_BASE && (
                  <a
                    href={`${EXPLORER_BASE}/address/${PROTOCOL_ADDRESS}`}
                    target="_blank"
                    rel="noreferrer"
                    className="px-3 py-2 rounded-xl bg-amber-500/20 hover:bg-amber-500/35 text-amber-100 border border-amber-400/40 text-xs font-bold flex items-center gap-1 transition"
                  >
                    BscScan <ArrowUpRight className="w-3.5 h-3.5" />
                  </a>
                )}

                <Link
                  href="/admin"
                  className="px-3 py-2 rounded-xl bg-pink-500/20 hover:bg-pink-500/35 text-pink-100 border border-pink-400/40 text-xs font-bold flex items-center gap-1.5 transition"
                >
                  <ShieldCheck className="w-3.5 h-3.5 text-pink-300" />
                  <span className="hidden sm:inline text-light-move">Admin</span>
                </Link>

                <button
                  onClick={loadDashboard}
                  className="p-2 rounded-xl bg-white/10 hover:bg-pink-500/25 text-pink-100 border border-pink-400/35 transition"
                  title="Sync Chain"
                >
                  <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin text-pink-300" : ""}`} />
                </button>

                <button
                  onClick={() => {
                    setSessionAddress(null);
                    setUserInfo(null);
                    refreshDirectory();
                  }}
                  className="px-3 py-2 rounded-xl bg-rose-500/20 hover:bg-rose-500/35 text-rose-100 border border-rose-400/40 text-xs font-bold flex items-center gap-1.5 transition"
                  title="Switch / Logout"
                >
                  <LogOut className="w-3.5 h-3.5 text-rose-300" />
                  <span className="hidden sm:inline text-light-pink">Switch</span>
                </button>
              </div>
            </div>
          </header>

          <main className="max-w-6xl mx-auto px-4 pt-6 space-y-6">
            {/* Modern Animated 4-Card Cosmic Glass Navigation Dock */}
            <nav className="grid grid-cols-2 lg:grid-cols-4 gap-3">
              {[
                {
                  id: "home",
                  label: "Overview",
                  sub: `$${availableNum.toFixed(2)} Claimable`,
                  icon: Home,
                  grad: "from-pink-500 to-rose-500",
                },
                {
                  id: "matrix",
                  label: "2×2 Matrix",
                  sub: `Rank ${currentRankName}`,
                  icon: GitBranch,
                  grad: "from-fuchsia-500 to-purple-600",
                },
                {
                  id: "team",
                  label: "Team & Mono-Line",
                  sub: `${directCountNum} Directs • #${monoNeighbors.globalIndex + 1}`,
                  icon: Network,
                  grad: "from-violet-500 to-indigo-600",
                },
                {
                  id: "royalty",
                  label: "Royalty & Ledger",
                  sub: "10 / 20 / 30 Pools",
                  icon: Crown,
                  grad: "from-amber-400 to-pink-500",
                },
              ].map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <motion.button
                    key={item.id}
                    whileHover={{ y: -3, scale: 1.02 }}
                    whileTap={{ scale: 0.97 }}
                    onClick={() => setActiveTab(item.id as TopTab)}
                    className={`smart-card relative text-left p-3.5 rounded-2xl transition-all flex items-center gap-3 overflow-hidden ${
                      isActive
                        ? "ring-2 ring-pink-400/80 shadow-[0_0_28px_-4px_rgba(244,114,182,0.7)]"
                        : "opacity-90 hover:opacity-100"
                    }`}
                  >
                    <CardMiniCoins variant={item.id === "home" ? 0 : item.id === "matrix" ? 1 : 2} compact />
                    {isActive && (
                      <motion.span
                        layoutId="pinkActiveRibbon"
                        transition={{ type: "spring", stiffness: 380, damping: 28 }}
                        className="absolute left-0 top-0 bottom-0 w-1.5 bg-gradient-to-b from-pink-400 via-amber-300 to-fuchsia-500 z-10"
                      />
                    )}
                    <div
                      className={`w-10 h-10 rounded-xl bg-gradient-to-br ${item.grad} text-white flex items-center justify-center shrink-0 shadow-[0_0_16px_rgba(236,72,153,0.45)]`}
                    >
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <div className={`text-xs sm:text-sm font-black truncate ${isActive ? "text-light-gold" : "text-light-move"}`}>
                        {item.label}
                      </div>
                      <div className="text-[11px] font-mono font-bold text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.8)] truncate">{item.sub}</div>
                    </div>
                  </motion.button>
                );
              })}
            </nav>
            <AnimatePresence>
              {toast && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className={`px-4 py-3 rounded-2xl border text-sm font-semibold flex items-center justify-between shadow-sm ${
                    toast.type === "error"
                      ? "bg-rose-50 border-rose-200 text-rose-800"
                      : toast.type === "success"
                      ? "bg-emerald-50 border-emerald-200 text-emerald-800"
                      : "bg-blue-50 border-blue-200 text-blue-800"
                  }`}
                >
                  <span className="flex items-center gap-2">
                    {toast.type === "error" ? <AlertCircle className="w-4 h-4" /> : <CheckCircle2 className="w-4 h-4" />}
                    {toast.msg}
                  </span>
                  <button onClick={() => setToast(null)} className="text-xs underline">Dismiss</button>
                </motion.div>
              )}
            </AnimatePresence>

            <AnimatePresence mode="wait">
              {/* TAB 1: UNIQUE ASYMMETRIC BENTO WEALTH DECK */}
              {activeTab === "home" && (
                <motion.div
                  key="home"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.2 }}
                  className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch"
                >
                  {/* LEFT 7 COLUMNS: Metallic Vault Pass + Radial Progress Rings + Income Tiles */}
                  <div className="lg:col-span-7 flex flex-col gap-5">
                    {/* Rose-Pink & Berry-Violet Metallic Vault Pass Card */}
                    <div className="relative overflow-hidden shimmer-overlay rounded-3xl p-6 sm:p-7 text-white bg-gradient-to-br from-[#DB2777]/95 via-[#A21CAF]/90 to-[#4F46E5]/95 border border-pink-300/45 shadow-[0_22px_54px_-12px_rgba(219,39,119,0.58)]">
                      <CardMiniCoins variant={0} />
                      <div className="relative z-10 flex items-start justify-between gap-4">
                        <div className="space-y-1">
                          <div className="text-[11px] font-mono uppercase tracking-widest text-white font-black drop-shadow-[0_1px_2px_rgba(0,0,0,0.7)]">
                            BSC On-Chain Vault Pass
                          </div>
                          <div className="text-3xl sm:text-4xl font-black tracking-tight tabular-nums text-light-move">
                            <AnimatedCounter value={walletBalNum} prefix="$" />
                            <span className="text-base font-black text-light-gold ml-1.5">USDT</span>
                          </div>
                          <div className="text-xs font-mono font-bold text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.75)] pt-0.5">
                            User ID #{userInfo ? Number(userInfo.id) : "..."} • {shortAddr(sessionAddress)} • Sponsor: {shortAddr(userInfo?.sponsor)}
                          </div>
                        </div>
                        <RankEmblem3D rankName={currentRankName} rankIndex={currentRankIndex} />
                      </div>

                      <div className="relative z-10 mt-6 pt-4 border-t border-white/25 flex flex-wrap items-center justify-between gap-3">
                        <div>
                          <div className="text-[11px] uppercase tracking-wider text-white font-black drop-shadow-[0_1px_2px_rgba(0,0,0,0.7)]">Total Earned</div>
                          <div className="text-xl font-black font-mono text-light-gold">
                            <AnimatedCounter value={totalEarnedNum} prefix="$" />
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <div className="hidden sm:block bg-black/35 border border-pink-200/45 rounded-xl px-3 py-1.5 text-[11px] font-mono font-bold text-white truncate max-w-[200px]">
                            {refLink}
                          </div>
                          <motion.button
                            whileTap={{ scale: 0.95 }}
                            onClick={() => copyRef(refLink)}
                            className="px-3.5 py-2 rounded-xl bg-white/95 hover:bg-white text-pink-700 font-black text-xs flex items-center gap-1.5 shadow-[0_0_18px_rgba(255,255,255,0.4)] transition"
                          >
                            {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                            {copied ? "Copied!" : "Copy Ref Link"}
                          </motion.button>
                        </div>
                      </div>
                    </div>

                    {/* Dual Circular Progress Rings + Reserve Card */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <motion.div whileHover={{ y: -3 }} className="smart-card rounded-3xl p-5 flex items-center justify-between">
                        <CardMiniCoins variant={1} />
                        <RadialProgress
                          percent={(Math.min(directCountNum, 5) / 5) * 100}
                          color="#F472B6"
                          label="Gen 1-7 Unlock"
                          valueText={`${Math.min(directCountNum, 5)}/5`}
                        />
                        <span className="text-xs font-mono font-black px-2.5 py-1 rounded-full bg-pink-500/35 text-white border border-pink-300/60 drop-shadow-[0_1px_2px_rgba(0,0,0,0.7)]">
                          {directCountNum} Directs
                        </span>
                      </motion.div>

                      <motion.div whileHover={{ y: -3 }} className="smart-card rounded-3xl p-5 flex items-center justify-between">
                        <CardMiniCoins variant={2} />
                        <RadialProgress
                          percent={(Math.min(directCountNum, 10) / 10) * 100}
                          color="#FBBF24"
                          label="Royalty Tier"
                          valueText={`${Math.min(directCountNum, 10)}/10`}
                        />
                        <div className="text-right">
                          <div className="text-[11px] font-black uppercase text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.75)]">Reserve</div>
                          <div className="font-mono font-black text-sm text-light-gold">
                            ${fmtUsdt(userTotalReserve, decimals)}
                          </div>
                        </div>
                      </motion.div>
                    </div>

                    {/* Compact Animated Cosmic Jewel Income Streams Bento Tiles (6 Balanced Tiles + Flush Bottom) */}
                    <div className="smart-card rounded-3xl p-5 flex-1 flex flex-col justify-between gap-4">
                      <CardMiniCoins variant={0} />
                      <div className="space-y-3.5">
                        <div className="flex items-center justify-between">
                          <div>
                            <h3 className="font-black text-light-move text-base tracking-tight">Income Streams Breakdown</h3>
                            <div className="text-[10px] font-bold text-pink-200/90">Click any income box to view ID-wise ledger</div>
                          </div>
                          <button
                            onClick={() => setLedgerModalCat("all")}
                            className="text-xs font-black text-light-gold hover:underline flex items-center gap-0.5"
                          >
                            My Ledger <ArrowUpRight className="w-3.5 h-3.5 text-amber-300" />
                          </button>
                        </div>
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                          {[
                            { cat: "direct" as IncomeCategory, label: "Direct Income ($5)", val: userInfo?.directEarned, box: "bg-gradient-to-br from-emerald-500/25 via-teal-600/20 to-emerald-900/35 border-emerald-400/50 hover:border-emerald-300", text: "text-light-emerald", iconColor: "text-emerald-300", icon: Zap },
                            { cat: "monoline" as IncomeCategory, label: "Mono-Line (5↑ 5↓)", val: userInfo?.monoLineEarned, box: "bg-gradient-to-br from-pink-500/25 via-fuchsia-600/20 to-purple-900/35 border-pink-400/50 hover:border-pink-300", text: "text-light-pink", iconColor: "text-pink-300", icon: Layers },
                            { cat: "part1" as IncomeCategory, label: "Part 1 (7-Gen)", val: userInfo?.part1Earned, box: "bg-gradient-to-br from-sky-500/25 via-blue-600/20 to-indigo-900/35 border-sky-400/50 hover:border-sky-300", text: "text-light-sky", iconColor: "text-sky-300", icon: Network },
                            { cat: "part2" as IncomeCategory, label: "Part 2 (2×2 Matrix)", val: userInfo?.part2Earned, box: "bg-gradient-to-br from-violet-500/25 via-purple-600/20 to-indigo-900/35 border-violet-400/50 hover:border-violet-300", text: "text-light-move", iconColor: "text-violet-300", icon: GitBranch },
                            { cat: "royalty" as IncomeCategory, label: "Royalty Pool", val: userInfo?.royaltyEarned, box: "bg-gradient-to-br from-amber-500/25 via-orange-500/20 to-rose-900/35 border-amber-400/55 hover:border-amber-300", text: "text-light-gold", iconColor: "text-amber-300", icon: Crown },
                            { cat: "claimed" as IncomeCategory, label: "Claimed Cash (75%)", val: userInfo?.totalClaimedCash, box: "bg-gradient-to-br from-teal-500/25 via-cyan-600/20 to-slate-900/35 border-teal-400/55 hover:border-teal-300", text: "text-light-emerald", iconColor: "text-teal-300", icon: Wallet },
                          ].map((s, idx) => {
                            const Icon = s.icon;
                            const countForCat = personalLedger.filter((r) => r.category === s.cat).length;
                            return (
                              <motion.button
                                key={s.label}
                                type="button"
                                onClick={() => setLedgerModalCat(s.cat)}
                                whileHover={{ y: -3, scale: 1.02 }}
                                whileTap={{ scale: 0.98 }}
                                className={`relative overflow-hidden text-left p-3.5 rounded-2xl border ${s.box} backdrop-blur-md flex items-center justify-between shadow-[0_8px_22px_-8px_rgba(0,0,0,0.45)] cursor-pointer transition`}
                              >
                                <CardMiniCoins variant={idx} compact />
                                <div className="relative z-10 min-w-0">
                                  <div className="text-[11px] font-black text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.85)] truncate">{s.label}</div>
                                  <div className={`font-mono font-black text-base mt-0.5 tabular-nums ${s.text}`}>
                                    ${fmtUsdt(s.val, decimals)}
                                  </div>
                                  <div className="text-[10px] font-bold text-white/80 mt-0.5 flex items-center gap-1">
                                    <span>{countForCat} tx</span>
                                    <span className="text-pink-200">• View Ledger →</span>
                                  </div>
                                </div>
                                <Icon className={`relative z-10 w-4 h-4 ${s.iconColor} shrink-0`} />
                              </motion.button>
                            );
                          })}
                        </div>
                      </div>

                      {/* Protocol Live Footer Strip (Aligns Left & Right Columns Perfectly) */}
                      <div className="pt-3 border-t border-pink-300/25 grid grid-cols-3 gap-2.5 text-center">
                        <div className="py-2 px-2.5 rounded-2xl bg-white/10 border border-pink-300/30">
                          <div className="text-[10px] font-black uppercase text-white">Protocol Volume</div>
                          <div className="font-mono font-black text-sm text-light-move mt-0.5">
                            ${globalVolNum.toLocaleString(undefined, { maximumFractionDigits: 0 })}
                          </div>
                        </div>
                        <div className="py-2 px-2.5 rounded-2xl bg-white/10 border border-pink-300/30">
                          <div className="text-[10px] font-black uppercase text-white">Active Members</div>
                          <div className="font-mono font-black text-sm text-light-emerald mt-0.5">
                            {registeredList.length} On-Chain
                          </div>
                        </div>
                        <div className="py-2 px-2.5 rounded-2xl bg-white/10 border border-pink-300/30">
                          <div className="text-[10px] font-black uppercase text-white">Matrix Potential</div>
                          <div className="font-mono font-black text-sm text-light-gold mt-0.5">$6,594,360</div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* RIGHT 5 COLUMNS: Instant Claim Desk + Quick Matrix + Live Mono-Line & Royalty Fill Card */}
                  <div className="lg:col-span-5 flex flex-col gap-5">
                    {/* Instant Unified Claim Desk */}
                    <div className="smart-card rounded-3xl p-6 space-y-4">
                      <CardMiniCoins variant={2} />
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="text-xs font-black uppercase tracking-wider text-light-emerald">
                            Available to Claim
                          </div>
                          <div className="text-3xl font-black font-mono tabular-nums mt-0.5 text-light-emerald">
                            <AnimatedCounter value={availableNum} prefix="$" />
                          </div>
                        </div>
                        <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-emerald-400 to-teal-500 text-white flex items-center justify-center shadow-[0_0_20px_rgba(16,185,129,0.55)] animate-float-icon">
                          <Coins className="w-5 h-5" />
                        </div>
                      </div>

                      <div className="bg-[#1B082E]/75 border border-pink-400/40 rounded-2xl p-3.5 focus-within:border-emerald-400 focus-within:ring-2 focus-within:ring-emerald-400/25 transition">
                        <div className="flex justify-between text-[11px] text-white font-bold mb-1">
                          <span className="drop-shadow-[0_1px_2px_rgba(0,0,0,0.8)]">Claim Amount (Min $5)</span>
                          <span className="font-mono font-black text-light-emerald">BEP-20 Instant</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <input
                            type="number"
                            min="5"
                            step="0.5"
                            value={claimInput}
                            onChange={(e) => setClaimInput(e.target.value)}
                            placeholder={availableNum.toFixed(2)}
                            className="w-full bg-transparent text-2xl font-mono font-black text-white placeholder:text-white/75 focus:outline-none tabular-nums"
                          />
                          <button
                            type="button"
                            onClick={() => setClaimInput(availableNum > 0 ? availableNum.toFixed(2) : "")}
                            className="px-3 py-1 rounded-lg bg-emerald-500/35 hover:bg-emerald-500/50 text-white border border-emerald-300/60 font-black text-xs transition"
                          >
                            MAX
                          </button>
                        </div>
                      </div>

                      {/* 75/10/5/5/5 Segmented Visual Bar (or 100% Direct for Root #1001) */}
                      {userInfo && Number(userInfo.id) === 1001 ? (
                        <div className="p-3 rounded-2xl bg-emerald-500/20 border border-emerald-400/50 text-xs font-mono font-black text-light-emerald text-center">
                          Genesis Root #1001: 100% Direct Cash (+${previewClaim.toFixed(2)}) • 0% Deductions
                        </div>
                      ) : (
                        <div className="space-y-2 text-xs">
                          <div className="h-2.5 w-full rounded-full overflow-hidden flex bg-white/15">
                            <div className="bg-emerald-400 w-[75%]" title="75% Cash" />
                            <div className="bg-sky-400 w-[10%]" title="10% Gen 1-7" />
                            <div className="bg-pink-400 w-[5%]" title="5% Mono-Line" />
                            <div className="bg-amber-400 w-[5%]" title="5% Royalty" />
                            <div className="bg-violet-400 w-[5%]" title="5% Admin" />
                          </div>
                          <div className="grid grid-cols-2 gap-1.5 text-xs font-mono font-black">
                            <span className="text-light-emerald">75% Cash: +${(previewClaim * 0.75).toFixed(2)}</span>
                            <span className="text-light-sky">10% Gen 1–7: ${(previewClaim * 0.1).toFixed(2)}</span>
                            <span className="text-light-pink">5% Mono (5↑ 5↓): ${(previewClaim * 0.05).toFixed(2)}</span>
                            <span className="text-light-gold">5% Royalty: ${(previewClaim * 0.05).toFixed(2)}</span>
                            <span className="text-light-move col-span-2">5% Admin Fee: ${(previewClaim * 0.05).toFixed(2)}</span>
                          </div>
                        </div>
                      )}

                      <motion.button
                        whileTap={{ scale: 0.97 }}
                        onClick={handleClaim}
                        disabled={loading || previewClaim < 5}
                        className="relative overflow-hidden shimmer-overlay w-full py-3.5 rounded-2xl bg-gradient-to-r from-emerald-500 via-teal-500 to-pink-500 hover:from-emerald-400 hover:via-teal-400 hover:to-pink-400 text-white font-black text-sm shadow-[0_0_24px_rgba(16,185,129,0.45)] disabled:opacity-70 transition"
                      >
                        <span className="drop-shadow-[0_1px_2px_rgba(0,0,0,0.65)]">
                          Click to Claim (75/10/5/5/5) • ${previewClaim.toFixed(2)}
                        </span>
                      </motion.button>
                    </div>

                    {/* Quick Matrix Upgrade Shortcut Card */}
                    <motion.div whileHover={{ y: -3 }} className="smart-card rounded-3xl p-5 space-y-3">
                      <CardMiniCoins variant={1} />
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2.5">
                          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-pink-500 to-violet-600 text-white flex items-center justify-center shadow-[0_0_14px_rgba(236,72,153,0.45)]">
                            <GitBranch className="w-4 h-4" />
                          </div>
                          <div>
                            <div className="text-sm font-black text-light-move">2×2 Matrix Rank: {currentRankName}</div>
                            <div className="text-xs font-bold text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.8)]">
                              Seats filled: {rankSummary.seatsFilled[currentRankIndex] || 0} / {RANK_TABLE[currentRankIndex]?.seats}
                            </div>
                          </div>
                        </div>
                        <button
                          onClick={() => setActiveTab("matrix")}
                          className="px-3 py-1.5 rounded-xl bg-pink-500/30 hover:bg-pink-500/45 text-white border border-pink-300/55 text-xs font-black transition"
                        >
                          Open Tree
                        </button>
                      </div>

                      {nextRankObj && (
                        <button
                          onClick={() => handleSelfUpgrade(nextRankObj.rank, nextRankObj.price)}
                          disabled={loading || upgradingRank !== null}
                          className="w-full py-2.5 rounded-xl bg-gradient-to-r from-pink-500 via-fuchsia-600 to-violet-600 hover:from-pink-400 hover:to-violet-500 text-white text-xs font-black shadow-[0_0_18px_rgba(236,72,153,0.45)] disabled:opacity-60 transition"
                        >
                          {upgradingRank === nextRankObj.rank
                            ? upgradeStepMsg || `Upgrading ${nextRankObj.name}...`
                            : `Quick Self-Upgrade to ${nextRankObj.name} ($${nextRankObj.price.toLocaleString()})`}
                        </button>
                      )}
                    </motion.div>

                    {/* Bottom-Right Fill Card: Global Mono-Line, Royalty & $25 Protocol Pulse */}
                    <motion.div whileHover={{ y: -3 }} className="smart-card rounded-3xl p-5 flex-1 flex flex-col justify-between gap-3.5">
                      <CardMiniCoins variant={0} />
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2.5">
                          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-amber-400 to-pink-500 text-white flex items-center justify-center shadow-[0_0_14px_rgba(251,191,36,0.5)]">
                            <Crown className="w-4 h-4" />
                          </div>
                          <div>
                            <div className="text-sm font-black text-light-move">Mono-Line & Royalty Pulse</div>
                            <div className="text-xs font-bold text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.8)]">
                              Global Pos #{monoNeighbors.globalIndex + 1} • Next: {countdown.nextLabel}
                            </div>
                          </div>
                        </div>
                        <button
                          onClick={() => setActiveTab("team")}
                          className="px-3 py-1.5 rounded-xl bg-amber-500/30 hover:bg-amber-500/45 text-white border border-amber-300/55 text-xs font-black transition"
                        >
                          View Line
                        </button>
                      </div>

                      <div className="grid grid-cols-2 gap-2.5 text-xs">
                        <div className="p-3 rounded-2xl bg-pink-500/20 border border-pink-400/45">
                          <div className="text-[11px] font-black text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.8)]">Claim Mono 5↑ / 5↓ (0 Dir)</div>
                          <div className="font-mono font-black text-sm text-light-pink mt-0.5">
                            {monoNeighbors.uplines.length}/5 Up • {monoNeighbors.downlines.length}/5 Down
                          </div>
                        </div>
                        <div className="p-3 rounded-2xl bg-amber-500/20 border border-amber-400/45">
                          <div className="text-[11px] font-black text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.8)]">Live R5 + R6 Pools</div>
                          <div className="font-mono font-black text-sm text-light-gold mt-0.5">
                            ${fmtUsdt(royaltyData.r5Pool + royaltyData.r6Pool, decimals, 2)}
                          </div>
                        </div>
                      </div>

                      {/* Live $25 Entry Engine Breakdown Strip */}
                      <div className="pt-2 border-t border-pink-300/25 space-y-2">
                        <div className="flex items-center justify-between text-[11px] font-black text-white">
                          <span>$25 Smart Contract Engine</span>
                          <span className="font-mono text-light-emerald">100% Instant On-Chain</span>
                        </div>
                        <div className="grid grid-cols-3 gap-1.5 text-center text-[10px] font-mono font-black">
                          <div className="py-1.5 rounded-xl bg-emerald-500/25 border border-emerald-400/45 text-light-emerald">$5 Direct</div>
                          <div className="py-1.5 rounded-xl bg-sky-500/25 border border-sky-400/45 text-light-sky">$10 7-Gen</div>
                          <div className="py-1.5 rounded-xl bg-amber-500/25 border border-amber-400/45 text-light-gold">$10 Matrix</div>
                        </div>
                      </div>
                    </motion.div>
                  </div>
                </motion.div>
              )}

              {/* TAB 2: 2x2 MATRIX */}
              {activeTab === "matrix" && (
                <motion.div
                  key="matrix"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  className="space-y-6"
                >
                  <MatrixFlowVisual
                    rootAddress={sessionAddress || undefined}
                    userId={userInfo ? Number(userInfo.id) : 0}
                    userRankName={currentRankName}
                    leftChild={userInfo?.leftChild}
                    rightChild={userInfo?.rightChild}
                  />

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    {RANK_TABLE.map((r) => {
                      const isActive = rankSummary.active[r.rank];
                      const seats = rankSummary.seatsFilled[r.rank] || 0;
                      const reserveForRank = rankSummary.reserves[r.rank] || 0n;
                      const prevActive = r.rank === 0 ? true : rankSummary.active[r.rank - 1];
                      const canUpgrade = !isActive && r.rank > 0 && prevActive;
                      const pct = Math.min(100, Math.round((seats / r.seats) * 100));

                      return (
                        <motion.div
                          key={r.rank}
                          whileHover={{ y: -3 }}
                          className={`smart-card rounded-2xl p-5 flex flex-col justify-between ${
                            isActive ? "ring-1 ring-emerald-400/70" : ""
                          }`}
                        >
                          <div className="space-y-3">
                            <div className="flex items-center justify-between">
                              <span className="font-extrabold text-base text-light-move">{r.name}</span>
                              <span className="font-mono text-xs font-bold text-light-gold bg-pink-500/25 border border-pink-400/45 px-2.5 py-0.5 rounded-full">
                                ${r.price.toLocaleString()}
                              </span>
                            </div>
                            <div>
                              <div className="flex justify-between text-[11px] text-pink-200/90 mb-1">
                                <span>Seats Filled</span>
                                <span className="font-mono font-bold text-light-move">{seats} / {r.seats}</span>
                              </div>
                              <div className="w-full h-2 bg-white/15 rounded-full overflow-hidden">
                                <div className="h-full bg-gradient-to-r from-pink-400 via-fuchsia-400 to-emerald-400 rounded-full" style={{ width: `${pct}%` }} />
                              </div>
                            </div>
                            <div className="text-xs text-pink-100/90 space-y-1">
                              <div className="flex justify-between">
                                <span>Turnover:</span>
                                <span className="font-mono font-semibold text-light-move">${r.turnover.toLocaleString()}</span>
                              </div>
                              <div className="flex justify-between">
                                <span>Net Profit:</span>
                                <span className="font-mono font-bold text-light-emerald">${r.profit.toLocaleString()}</span>
                              </div>
                            </div>
                            {!isActive && reserveForRank > 0n && (
                              <div className="text-[11px] px-3 py-2 rounded-xl bg-amber-500/20 border border-amber-400/40 text-amber-100">
                                Reserve: <b className="font-mono text-light-gold">${fmtUsdt(reserveForRank, decimals)}</b> (instant release on upgrade!)
                              </div>
                            )}
                          </div>

                          <div className="mt-4">
                            {isActive ? (
                              <div className="w-full py-2 text-center rounded-xl text-xs font-bold bg-emerald-500/25 text-light-emerald border border-emerald-400/45">
                                Active
                              </div>
                            ) : canUpgrade ? (
                              <button
                                onClick={() => handleSelfUpgrade(r.rank, r.price)}
                                disabled={loading || upgradingRank !== null}
                                className="w-full py-2.5 rounded-xl text-xs font-black bg-gradient-to-r from-pink-500 to-violet-600 hover:from-pink-400 hover:to-violet-500 text-white shadow-[0_0_16px_rgba(236,72,153,0.45)] disabled:opacity-60 transition"
                              >
                                {upgradingRank === r.rank
                                  ? upgradeStepMsg || `Upgrading ${r.name}...`
                                  : `Self-Upgrade ${r.name} ($${r.price.toLocaleString()})`}
                              </button>
                            ) : (
                              <div className="w-full py-2 text-center rounded-xl text-xs font-semibold bg-white/10 text-pink-200/75 border border-white/15">
                                Requires {RANK_TABLE[r.rank - 1]?.name}
                              </div>
                            )}
                          </div>
                        </motion.div>
                      );
                    })}
                  </div>
                </motion.div>
              )}

              {/* TAB 3: TEAM & 7-GEN */}
              {activeTab === "team" && (
                <motion.div
                  key="team"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  className="grid grid-cols-1 lg:grid-cols-2 gap-6"
                >
                  <div className="smart-card rounded-3xl p-6 space-y-3.5">
                    <h3 className="font-extrabold text-light-move text-base">7-Generation Pass-Up Qualifications</h3>
                    <div className="space-y-2">
                      {GEN_TABLE.map((g) => {
                        const ok = directCountNum >= g.req;
                        return (
                          <div
                            key={g.gen}
                            className={`flex items-center justify-between text-xs px-4 py-3 rounded-xl border ${
                              ok ? "bg-emerald-500/20 border-emerald-400/45" : "bg-white/10 border-pink-300/25"
                            }`}
                          >
                            <div className="flex items-center gap-2.5">
                              <span className={`w-7 h-7 rounded-lg font-mono font-bold flex items-center justify-center text-[11px] ${ok ? "bg-emerald-500 text-white" : "bg-white/15 text-pink-100"}`}>
                                G{g.gen}
                              </span>
                              <div>
                                <span className="font-bold text-light-move">Generation {g.gen}</span>{" "}
                                <span className="font-mono text-pink-200/90">({g.pct}% = {g.amt})</span>
                              </div>
                            </div>
                            <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${ok ? "bg-emerald-500/30 text-light-emerald" : "bg-white/15 text-pink-100"}`}>
                              {ok ? "Unlocked" : `Need ${g.req} Directs`}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  <div className="smart-card rounded-3xl p-6 space-y-4">
                    <div className="flex items-center justify-between">
                      <h3 className="font-extrabold text-light-move text-base">Global Mono-Line (5 Up / 5 Down • 0 Directs)</h3>
                      <span className="text-[11px] font-mono font-bold px-2.5 py-0.5 rounded-full bg-pink-500/25 text-light-pink border border-pink-400/45">
                        Position #{monoNeighbors.globalIndex + 1}
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-3 text-xs">
                      <div className="p-3 rounded-2xl bg-fuchsia-500/20 border border-fuchsia-400/40 space-y-1.5">
                        <div className="font-bold text-light-pink">5 Uplines ({monoNeighbors.uplines.length}/5)</div>
                        {monoNeighbors.uplines.length === 0 ? (
                          <div className="text-pink-200/75">Genesis position</div>
                        ) : (
                          <div className="space-y-1 max-h-28 overflow-y-auto font-mono text-[11px]">
                            {monoNeighbors.uplines.map((a, idx) => (
                              <div key={`${a}-${idx}`} className="text-pink-100">↑{idx + 1} {shortAddr(a)}</div>
                            ))}
                          </div>
                        )}
                      </div>
                      <div className="p-3 rounded-2xl bg-emerald-500/20 border border-emerald-400/40 space-y-1.5">
                        <div className="font-bold text-light-emerald">5 Downlines ({monoNeighbors.downlines.length}/5)</div>
                        {monoNeighbors.downlines.length === 0 ? (
                          <div className="text-pink-200/75">Waiting for joins</div>
                        ) : (
                          <div className="space-y-1 max-h-28 overflow-y-auto font-mono text-[11px]">
                            {monoNeighbors.downlines.map((a, idx) => (
                              <div key={`${a}-${idx}`} className="text-emerald-100">↓{idx + 1} {shortAddr(a)}</div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>

                    <h3 className="font-extrabold text-light-move text-base pt-2 border-t border-pink-300/25">
                      Direct Referrals ({directRefs.length})
                    </h3>
                    <div className="p-3.5 rounded-2xl bg-[#1D0B30]/70 border border-pink-400/35 flex items-center justify-between gap-2">
                      <span className="text-xs font-mono text-pink-100 truncate">{refLink}</span>
                      <button onClick={() => copyRef(refLink)} className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-pink-500 to-fuchsia-600 text-white text-xs font-bold shrink-0">
                        {copied ? "Copied" : "Copy"}
                      </button>
                    </div>
                    {directRefs.length === 0 ? (
                      <div className="text-xs text-pink-200/80 bg-white/5 border border-dashed border-pink-300/35 rounded-2xl p-6 text-center">
                        No direct referrals yet. Share your link above to earn instant $5 directs!
                      </div>
                    ) : (
                      <div className="space-y-2 max-h-64 overflow-y-auto">
                        {directRefs.map((addr, i) => (
                          <div key={addr} className="text-xs font-mono px-3.5 py-2.5 rounded-xl bg-white/10 border border-pink-300/25 flex justify-between">
                            <span className="font-bold text-light-pink">Direct #{i + 1}</span>
                            <span className="text-pink-100">{addr}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </motion.div>
              )}

              {/* TAB 4: ROYALTY & LEDGER */}
              {activeTab === "royalty" && (
                <motion.div
                  key="royalty"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  className="space-y-6"
                >
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="smart-card rounded-2xl p-5">
                      <div className="text-xs font-bold text-light-sky">Tier 1: R5 Pool (2.5%)</div>
                      <div className="text-2xl font-extrabold font-mono text-light-move mt-1">
                        ${fmtUsdt(royaltyData.r5Pool, decimals, 4)}
                      </div>
                      <div className="text-xs text-pink-200/85 mt-1">
                        Leaders: <b className="font-mono text-light-gold">{royaltyData.r5Count}</b> • ≥10 Directs & R5
                      </div>
                    </div>

                    <div className="smart-card rounded-2xl p-5">
                      <div className="text-xs font-bold text-light-gold">Tier 2: R6+ Pool (2.5%)</div>
                      <div className="text-2xl font-extrabold font-mono text-light-move mt-1">
                        ${fmtUsdt(royaltyData.r6Pool, decimals, 4)}
                      </div>
                      <div className="text-xs text-pink-200/85 mt-1">
                        Leaders: <b className="font-mono text-light-gold">{royaltyData.r6Count}</b> • ≥10 Directs & R6+
                      </div>
                    </div>

                    <div className="smart-card rounded-2xl p-5 flex flex-col justify-between space-y-3 text-xs">
                      <div className="flex justify-between items-center">
                        <span className="text-pink-200/90 flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5 text-pink-300" /> Next Payout:
                        </span>
                        <span className="font-bold text-light-gold">{countdown.nextLabel}</span>
                      </div>
                      <div className="grid grid-cols-3 gap-1.5">
                        {[10, 20, 30].map((d) => (
                          <button
                            key={d}
                            onClick={() => handleReleaseRoyalty(d)}
                            disabled={loading}
                            className="py-1.5 rounded-xl bg-gradient-to-r from-pink-500 to-violet-600 hover:from-pink-400 hover:to-violet-500 text-white font-bold text-[11px] disabled:opacity-40 shadow-sm"
                          >
                            Day {d}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="smart-card rounded-3xl p-6 space-y-4">
                    <h3 className="font-extrabold text-light-move text-base flex items-center gap-2">
                      <Activity className="w-4 h-4 text-pink-300" /> On-Chain Transaction & Pass-Up Ledger
                    </h3>
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs">
                        <thead>
                          <tr className="border-b border-pink-300/25 text-pink-200/90">
                            <th className="py-2 pr-3">Event</th>
                            <th className="py-2 pr-3">Details</th>
                            <th className="py-2 pr-3">Amount</th>
                            <th className="py-2">Block</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-pink-300/15">
                          {events.length === 0 ? (
                            <tr>
                              <td colSpan={4} className="py-8 text-center text-pink-200/75">No transactions yet.</td>
                            </tr>
                          ) : (
                            events.map((ev, i) => (
                              <tr key={`${ev.txHash}-${i}`} className="hover:bg-white/5">
                                <td className="py-3 pr-3">
                                  <span className={`px-2.5 py-0.5 rounded-full font-bold text-[11px] ${ev.badgeColor}`}>
                                    {ev.type}
                                  </span>
                                </td>
                                <td className="py-3 pr-3 text-pink-100">{ev.summary}</td>
                                <td className="py-3 pr-3 font-mono font-bold text-light-gold">{ev.amount}</td>
                                <td className="py-3 font-mono text-pink-200/80">#{Number(ev.blockNumber)}</td>
                              </tr>
                            ))
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </main>

          {/* INTERACTIVE PER-STREAM PERSONAL INCOME LEDGER MODAL */}
          <AnimatePresence>
            {ledgerModalCat && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setLedgerModalCat(null)}
                className="fixed inset-0 z-50 bg-black/70 backdrop-blur-md flex items-center justify-center p-4"
              >
                <motion.div
                  initial={{ opacity: 0, scale: 0.94, y: 16 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95, y: 12 }}
                  onClick={(e) => e.stopPropagation()}
                  className="smart-card w-full max-w-3xl max-h-[85vh] rounded-3xl p-6 flex flex-col gap-4"
                >
                  <div className="flex items-center justify-between gap-3 border-b border-pink-400/30 pb-3.5">
                    <div>
                      <h3 className="text-lg font-black text-light-move flex items-center gap-2">
                        <Activity className="w-5 h-5 text-pink-300" />
                        Personal Income Ledger — ID #{userInfo ? Number(userInfo.id) : "..."}
                      </h3>
                      <p className="text-xs font-bold text-white/85 mt-0.5">
                        Exact on-chain breakdown showing which User ID &amp; stream sent each payout
                      </p>
                    </div>
                    <button
                      onClick={() => setLedgerModalCat(null)}
                      className="p-2 rounded-xl bg-white/10 hover:bg-pink-500/35 border border-pink-400/40 text-white transition"
                      title="Close Ledger"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Quick Category Filter Pills */}
                  <div className="flex flex-wrap gap-1.5">
                    {[
                      { id: "all", label: "All Streams" },
                      { id: "direct", label: "Direct ($5)" },
                      { id: "monoline", label: "Mono-Line (5↑ 5↓)" },
                      { id: "part1", label: "7-Gen Pool" },
                      { id: "part2", label: "2×2 Matrix" },
                      { id: "royalty", label: "Royalty Pool" },
                      { id: "claimed", label: "Claimed Cash" },
                    ].map((pill) => {
                      const active = ledgerModalCat === pill.id;
                      const cnt =
                        pill.id === "all"
                          ? personalLedger.length
                          : personalLedger.filter((r) => r.category === pill.id).length;
                      return (
                        <button
                          key={pill.id}
                          onClick={() => setLedgerModalCat(pill.id as IncomeCategory)}
                          className={`px-3 py-1.5 rounded-xl text-xs font-black border transition ${
                            active
                              ? "bg-gradient-to-r from-pink-500 to-fuchsia-600 text-white border-pink-300 shadow-md"
                              : "bg-[#1D0B30]/75 text-white border-pink-400/35 hover:bg-pink-500/25"
                          }`}
                        >
                          {pill.label} ({cnt})
                        </button>
                      );
                    })}
                  </div>

                  {/* Ledger Rows Table */}
                  <div className="overflow-y-auto overflow-x-auto rounded-2xl border border-pink-400/35 bg-[#190829]/80 flex-1">
                    {(() => {
                      const rows =
                        ledgerModalCat === "all"
                          ? personalLedger
                          : personalLedger.filter((r) => r.category === ledgerModalCat);
                      return rows.length === 0 ? (
                        <div className="py-12 px-4 text-center space-y-2">
                          <div className="text-sm font-black text-white">No income records in this category yet.</div>
                          <div className="text-xs font-semibold text-pink-200/80">
                            As soon as a member registers, upgrades, or claims in your network, every payout with their exact User ID will appear here!
                          </div>
                        </div>
                      ) : (
                        <table className="w-full text-left text-xs">
                          <thead>
                            <tr className="border-b border-pink-400/35 bg-pink-500/20 text-white font-black uppercase text-[11px]">
                              <th className="py-3 px-3">From User ID</th>
                              <th className="py-3 px-3">Stream / Level</th>
                              <th className="py-3 px-3">Details</th>
                              <th className="py-3 px-3 text-right">Amount</th>
                              <th className="py-3 px-3 text-right">Block / Tx</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-pink-300/15 font-mono">
                            {rows.map((r, idx) => (
                              <tr key={`${r.txHash}-${idx}`} className="hover:bg-pink-500/15 transition">
                                <td className="py-3 px-3">
                                  <div className="font-black text-light-gold text-xs">
                                    {r.fromId ? `ID #${r.fromId}` : "Protocol Pool"}
                                  </div>
                                  {r.fromAddress && (
                                    <div className="text-[10px] text-white/80">{shortAddr(r.fromAddress)}</div>
                                  )}
                                </td>
                                <td className="py-3 px-3">
                                  <span className={`px-2.5 py-0.5 rounded-full font-sans font-black text-[11px] whitespace-nowrap ${r.badgeColor}`}>
                                    {r.sourceLabel}
                                  </span>
                                </td>
                                <td className="py-3 px-3 font-sans font-semibold text-white/95 max-w-[220px]">
                                  {r.detail}
                                </td>
                                <td className="py-3 px-3 text-right font-black text-light-emerald text-sm whitespace-nowrap">
                                  {r.amount}
                                </td>
                                <td className="py-3 px-3 text-right whitespace-nowrap">
                                  <div className="text-white font-bold">#{Number(r.blockNumber)}</div>
                                  {r.category === "claimed" && EXPLORER_BASE ? (
                                    <a
                                      href={`${EXPLORER_BASE}/tx/${r.txHash}`}
                                      target="_blank"
                                      rel="noreferrer"
                                      className="text-[10px] text-light-sky underline hover:text-white font-sans font-bold"
                                    >
                                      BscScan ↗
                                    </a>
                                  ) : (
                                    <span className="text-[10px] font-sans font-bold text-pink-200/85">
                                      ID Balance
                                    </span>
                                  )}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      );
                    })()}
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}

export default function HomePage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-[#F4F7FF] text-blue-700 font-semibold">
          Loading BSC Protocol...
        </div>
      }
    >
      <UserAppInner />
    </Suspense>
  );
}
