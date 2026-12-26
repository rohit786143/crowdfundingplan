"use client";

import React, { useEffect, useState, useCallback, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useAccount, useWalletClient, useSwitchChain, useDisconnect } from "wagmi";
import { getWalletClient } from "wagmi/actions";
import { wagmiConfig } from "@/lib/wagmi";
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
  getRankTheme,
  GEN_TABLE,
  GENESIS_ID,
  fmtUsdt,
  parseUsdt,
  shortAddr,
  formatOqxId,
  parseOqxId,
  getNextRoyaltyCountdown,
} from "@/lib/protocol";
import {
  AnimatedCounter,
  AmbientBackground,
  CryptoTickerBar,
  RankEmblem3D,
  MatrixFlowVisual,
  ThemeToggleButton,
} from "@/components/DeFiMotion";
import { OqxLanding, type PublicActivityRow } from "@/components/OqxLanding";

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

function CardMiniCoins(_props: { variant?: number; compact?: boolean }) {
  return null;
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
  const r = 26;
  const circ = 2 * Math.PI * r;
  const offset = circ - (clamped / 100) * circ;

  return (
    <div className="flex items-center gap-3.5">
      <div className="relative w-14 h-14 shrink-0 flex items-center justify-center">
        <svg className="w-14 h-14 -rotate-90" viewBox="0 0 64 64">
          <circle cx="32" cy="32" r={r} stroke="rgba(148,163,184,0.22)" strokeWidth="5.5" fill="none" />
          <circle
            cx="32"
            cy="32"
            r={r}
            stroke={color}
            strokeWidth="5.5"
            strokeLinecap="round"
            fill="none"
            strokeDasharray={circ}
            strokeDashoffset={offset}
            className="transition-all duration-700"
          />
        </svg>
        <span className="absolute font-mono font-extrabold text-[11px] t-primary">{valueText}</span>
      </div>
      <div>
        <div className="text-sm font-extrabold t-primary">{label}</div>
        <div className="text-xs t-secondary font-medium">{Math.round(clamped)}% complete</div>
      </div>
    </div>
  );
}

function UserAppInner() {
  const searchParams = useSearchParams();
  const { address: connectedWallet, isConnected, chainId: connectedChainId } = useAccount();
  const { data: wagmiWalletClient } = useWalletClient();
  const { switchChainAsync } = useSwitchChain();
  const { disconnect } = useDisconnect();

  const [sessionAddress, setSessionAddress] = useState<Address | null>(null);
  const [authTab, setAuthTab] = useState<"register" | "login">("register");
  const [activeTab, setActiveTab] = useState<TopTab>("home");

  const [loginInput, setLoginInput] = useState("OQX123456");
  const [sponsorInput, setSponsorInput] = useState("OQX123456");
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
  const [totalParticipants, setTotalParticipants] = useState(0);
  const [publicActivityFeed, setPublicActivityFeed] = useState<PublicActivityRow[]>([]);
  const [isConnectedRegistered, setIsConnectedRegistered] = useState(false);
  const [connectedUserId, setConnectedUserId] = useState<number | undefined>(undefined);
  const [oqxModalOpen, setOqxModalOpen] = useState(false);
  const [oqxModalTab, setOqxModalTab] = useState<"register" | "connect">("register");
  const [justRegistered, setJustRegistered] = useState(false);
  const [connectedWalletUsdt, setConnectedWalletUsdt] = useState(0);
  const [pendingWalletRoute, setPendingWalletRoute] = useState(false);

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
      setOqxModalTab("register");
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
            setIsConnectedRegistered(true);
            setConnectedUserId(Number(info.id));
            if (pendingWalletRoute) {
              setPendingWalletRoute(false);
              setOqxModalOpen(false);
              setSessionAddress(connectedWallet);
              setActiveTab("home");
            }
          } else {
            setIsConnectedRegistered(false);
            setConnectedUserId(undefined);
            setNextFreshAddress(connectedWallet);
            setAuthTab("register");
            if (pendingWalletRoute) {
              setPendingWalletRoute(false);
              setOqxModalTab("register");
              setOqxModalOpen(true);
            }
          }
        })
        .catch(() => {
          setIsConnectedRegistered(false);
          setConnectedUserId(undefined);
          if (pendingWalletRoute) {
            setPendingWalletRoute(false);
            setOqxModalTab("register");
            setOqxModalOpen(true);
          }
        });
    } else {
      setIsConnectedRegistered(false);
      setConnectedUserId(undefined);
      setJustRegistered(false);
    }
  }, [isConnected, connectedWallet, pendingWalletRoute]);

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
      setTotalParticipants(total);
      const st = statsRaw as bigint[];
      setGlobalVolume(st[1] || 0n);

      // Load public Live Activity Feed (OQX Blueprint Section 6 — zero payout figures)
      fetchAllProtocolEvents()
        .then((rawLogs) => {
          const rows: PublicActivityRow[] = [];
          for (const log of rawLogs as any[]) {
            const ev = log.eventName;
            const args = log.args || {};
            if (ev === "UserRegistered") {
              rows.push({
                timestampUtc: `Block #${Number(log.blockNumber)}`,
                wallet: String(args.user || "0x0000000000000000000000000000000000000000"),
                eventLabel: "New Registration",
                txHash: log.transactionHash,
                blockNumber: log.blockNumber,
              });
            } else if (ev === "RankUpgraded") {
              rows.push({
                timestampUtc: `Block #${Number(log.blockNumber)}`,
                wallet: String(args.user || "0x0000000000000000000000000000000000000000"),
                eventLabel: "Tier Activation",
                txHash: log.transactionHash,
                blockNumber: log.blockNumber,
              });
            } else if (ev === "RoyaltyDistributed") {
              rows.push({
                timestampUtc: `Block #${Number(log.blockNumber)}`,
                wallet: PROTOCOL_ADDRESS,
                eventLabel: "NFT Milestone Unlocked",
                txHash: log.transactionHash,
                blockNumber: log.blockNumber,
              });
            }
          }
          setPublicActivityFeed(rows.reverse().slice(0, 10));
        })
        .catch(() => {});

      const list: RegisteredAccount[] = [];
      for (let i = 0; i < Math.min(total, 20); i++) {
        const addr = (await publicClient.readContract({
          address: PROTOCOL_ADDRESS,
          abi: PROTOCOL_ABI,
          functionName: "userList",
          args: [BigInt(i)],
        })) as Address;
        if (addr && addr !== "0x0000000000000000000000000000000000000000") {
          const info = (await publicClient.readContract({
            address: PROTOCOL_ADDRESS,
            abi: PROTOCOL_ABI,
            functionName: "getUserInfo",
            args: [addr],
          })) as UserInfo;
          list.push({
            id: Number(info.id),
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
        const [allow, bal] = (await Promise.all([
          publicClient.readContract({
            address: USDT_ADDRESS,
            abi: USDT_ABI,
            functionName: "allowance",
            args: [connectedWallet, PROTOCOL_ADDRESS],
          }),
          publicClient.readContract({
            address: USDT_ADDRESS,
            abi: USDT_ABI,
            functionName: "balanceOf",
            args: [connectedWallet],
          }),
        ])) as [bigint, bigint];
        setFreshApproved(allow >= parseUsdt(25, d));
        setConnectedWalletUsdt(toNum(bal, d));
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
        } else {
          const parsedId = parseOqxId(raw);
          if (parsedId !== null) {
            const resolved = (await publicClient.readContract({
              address: PROTOCOL_ADDRESS,
              abi: PROTOCOL_ABI,
              functionName: "idToAddress",
              args: [parsedId],
            })) as Address;
            if (resolved && resolved !== "0x0000000000000000000000000000000000000000") addr = resolved;
          }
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
        return found ? `${formatOqxId(found)} (${shortAddr(addr)})` : shortAddr(addr);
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
              sourceLabel: `X5 Royalty (Day ${args.dayMarker})`,
              detail: `Cycle #${args.cycleId} • Split among ${r5Cnt} X5 leaders`,
              amount: `+$${fmtUsdt(r5Paid / BigInt(r5Cnt), decimals, 4)}`,
              badgeColor: "bg-amber-500/25 text-amber-200 border border-amber-400/50",
              blockNumber: log.blockNumber,
              txHash: log.transactionHash,
            });
          } else if (userTierNum === 2 && r6Paid > 0n && r6Cnt > 0) {
            myRows.push({
              category: "royalty",
              sourceLabel: `X6+ Royalty (Day ${args.dayMarker})`,
              detail: `Cycle #${args.cycleId} • Split among ${r6Cnt} X6+ leaders`,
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
          setToast({
            type: "info",
            msg: `Switching wallet to ${IS_TESTNET ? "BSC Testnet" : "BNB Smart Chain"}...`,
          });
          try {
            await switchChainAsync({ chainId: CHAIN_ID });
          } catch (switchErr: any) {
            // If network is not yet added in SafePal / MetaMask / Trust (4902), add it automatically
            const eth = typeof window !== "undefined" ? (window as any).ethereum : null;
            if (eth && (switchErr?.code === 4902 || String(switchErr?.message || "").includes("4902"))) {
              try {
                await eth.request({
                  method: "wallet_addEthereumChain",
                  params: [
                    IS_TESTNET
                      ? {
                          chainId: "0x61",
                          chainName: "BNB Smart Chain Testnet",
                          nativeCurrency: { name: "tBNB", symbol: "tBNB", decimals: 18 },
                          rpcUrls: ["https://data-seed-prebsc-1-s1.bnbchain.org:8545"],
                          blockExplorerUrls: ["https://testnet.bscscan.com"],
                        }
                      : {
                          chainId: "0x38",
                          chainName: "BNB Smart Chain",
                          nativeCurrency: { name: "BNB", symbol: "BNB", decimals: 18 },
                          rpcUrls: ["https://bsc-dataseed.binance.org/"],
                          blockExplorerUrls: ["https://bscscan.com"],
                        },
                  ],
                });
              } catch {
                setToast({
                  type: "error",
                  msg: `Please switch your wallet network to ${IS_TESTNET ? "BSC Testnet (Chain ID 97)" : "BNB Smart Chain (Chain ID 56)"}.`,
                });
                return false;
              }
            } else {
              setToast({
                type: "error",
                msg: `Please switch your wallet network to ${IS_TESTNET ? "BSC Testnet (Chain ID 97)" : "BNB Smart Chain (Chain ID 56)"}.`,
              });
              return false;
            }
          }
        }
        // Always fetch a fresh walletClient on the active chain so signing works immediately after switchChain
        try {
          client = await getWalletClient(wagmiConfig, { chainId: CHAIN_ID });
        } catch {
          client = wagmiWalletClient;
        }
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
    if (!targetAddr) {
      setToast({ type: "error", msg: "Please connect your wallet (SafePal / Trust Wallet / MetaMask) first." });
      return;
    }
    if (!verifiedSponsor) {
      setToast({ type: "error", msg: "Please enter a valid Sponsor ID (e.g. OQX123456)." });
      return;
    }

    // Auto-check allowance and approve 25 USDT seamlessly if needed
    const entryWei = parseUsdt(25, decimals);
    try {
      const [bal, allow] = (await Promise.all([
        publicClient.readContract({
          address: USDT_ADDRESS,
          abi: USDT_ABI,
          functionName: "balanceOf",
          args: [targetAddr],
        }),
        publicClient.readContract({
          address: USDT_ADDRESS,
          abi: USDT_ABI,
          functionName: "allowance",
          args: [targetAddr, PROTOCOL_ADDRESS],
        }),
      ])) as [bigint, bigint];

      if (bal < entryWei) {
        setToast({
          type: "error",
          msg: `Insufficient USDT balance ($${fmtUsdt(bal, decimals)}). Need $25.00 USDT to activate.`,
        });
        return;
      }

      if (allow < entryWei) {
        const approved = await sendTx(
          targetAddr,
          "Step 1/2: Approving 25 USDT",
          USDT_ADDRESS,
          USDT_ABI,
          "approve",
          [PROTOCOL_ADDRESS, entryWei],
          100_000n
        );
        if (!approved) return;
        setFreshApproved(true);
      }
    } catch {
      // Fallback: proceed to approve if read failed
    }

    const ok = await sendTx(
      targetAddr,
      "Step 2/2: Activating $25 On-Chain Entry",
      PROTOCOL_ADDRESS,
      PROTOCOL_ABI,
      "register",
      [verifiedSponsor.address],
      650_000n
    );
    if (ok) {
      setJustRegistered(true);
      setIsConnectedRegistered(true);
      try {
        const info: any = await publicClient.readContract({
          address: PROTOCOL_ADDRESS,
          abi: PROTOCOL_ABI,
          functionName: "getUserInfo",
          args: [targetAddr],
        });
        if (info?.id) setConnectedUserId(Number(info.id));
      } catch {
        // ignore
      }
      await refreshDirectory();
    }
  };

  const handleLogin = async () => {
    setToast(null);
    const raw = loginInput.trim();
    let addr: Address | null = null;
    if (isAddress(raw)) {
      addr = raw as Address;
    } else {
      const parsedId = parseOqxId(raw);
      if (parsedId !== null) {
        const resolved = (await publicClient.readContract({
          address: PROTOCOL_ADDRESS,
          abi: PROTOCOL_ABI,
          functionName: "idToAddress",
          args: [parsedId],
        })) as Address;
        if (resolved && resolved !== "0x0000000000000000000000000000000000000000") addr = resolved;
      }
    }
    if (!addr) {
      setToast({ type: "error", msg: "Account not found. Try OQX123456 (Genesis Root) or register a new user first." });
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
  const refLink = userInfo?.isRegistered ? `${origin}/?ref=${formatOqxId(userInfo.id)}` : "";
  const availableNum = toNum(userInfo?.claimableBalance, decimals);
  const totalEarnedNum = toNum(userInfo?.totalEarned, decimals);
  const walletBalNum = toNum(usdtBalance, decimals);
  const reserveNum = toNum(userTotalReserve, decimals);
  const globalVolNum = toNum(globalVolume, decimals);
  const directCountNum = userInfo ? Number(userInfo.directCount) : 0;
  const previewClaim = claimInput.trim() ? Math.min(Number(claimInput) || 0, availableNum) : availableNum;
  const countdown = getNextRoyaltyCountdown(royaltyData.utc.year, royaltyData.utc.month, royaltyData.utc.day);
  const currentRankIndex = userInfo ? Number(userInfo.currentRank) : 0;
  const currentRankName = RANK_TABLE[currentRankIndex]?.name || "X";
  const currentRankTheme = getRankTheme(currentRankIndex);
  const nextRankObj = currentRankIndex < 7 ? RANK_TABLE[currentRankIndex + 1] : null;

  return (
    <div className="min-h-screen relative t-primary">
      {sessionAddress && <AmbientBackground />}
      {sessionAddress && <CryptoTickerBar />}

      {/* ================================================================ */}
      {/*    SCREEN 1: OQX PUBLIC LANDING PAGE (ZERO PAYOUT MATH)          */}
      {/* ================================================================ */}
      {!sessionAddress ? (
        <OqxLanding
          totalParticipants={totalParticipants || registeredList.length}
          activityFeed={publicActivityFeed}
          isConnected={Boolean(isConnected)}
          connectedAddress={connectedWallet}
          isConnectedRegistered={isConnectedRegistered}
          connectedUserId={connectedUserId}
          walletUsdtBalance={connectedWalletUsdt}
          isWrongNetwork={Boolean(isConnected && !IS_LOCAL && connectedChainId !== CHAIN_ID)}
          verifiedSponsor={verifiedSponsor}
          sponsorInput={sponsorInput}
          setSponsorInput={setSponsorInput}
          loginIdInput={loginInput}
          setLoginIdInput={setLoginInput}
          loading={loading}
          toast={toast}
          setToast={setToast}
          justRegistered={justRegistered}
          onEnterDashboard={() => {
            if (connectedWallet) {
              setSessionAddress(connectedWallet);
              setActiveTab("home");
            }
          }}
          onRegister={handleRegister}
          onLoginById={async () => {
            await handleLogin();
            setOqxModalOpen(false);
          }}
          onMintTestUsdt={handleMintTestUsdt}
          modalOpen={oqxModalOpen}
          setModalOpen={setOqxModalOpen}
          modalTab={oqxModalTab}
          setModalTab={setOqxModalTab}
          onRequestConnect={() => setPendingWalletRoute(true)}
          onDisconnectWallet={() => {
            disconnect();
            setSessionAddress(null);
            setUserInfo(null);
            setPendingWalletRoute(false);
            setJustRegistered(false);
            setOqxModalOpen(false);
          }}
        />
      ) : (
        /* ================================================================ */
        /*   SCREEN 2: OQX GATED MEMBER DASHBOARD                           */
        /* ================================================================ */
        <div className="relative z-10 pb-20">
          {/* Clean Institutional Sticky Top Header */}
          <header className="sticky top-0 z-40 app-header">
            <div className="max-w-6xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-3">
              {/* Brand */}
              <div className="flex items-center gap-3">
                <img
                  src="/images/oqx-logo-compact.png"
                  alt="OQX"
                  className="h-7 sm:h-9 w-auto object-contain drop-shadow-[0_2px_10px_rgba(56,189,248,0.35)]"
                />
                <div>
                  <div className="font-extrabold text-xs sm:text-sm tracking-tight flex items-center gap-2 t-primary">
                    <span className="inline-flex items-center gap-1.5 text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-[#00FFA3] border border-emerald-500/30">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#00FFA3] animate-pulse" />
                      {NETWORK_LABEL}
                    </span>
                  </div>
                  <div className="text-[11px] font-mono font-semibold t-secondary mt-0.5">
                    {userInfo ? formatOqxId(userInfo.id) : "OQX..."} • {shortAddr(sessionAddress)}
                  </div>
                </div>
              </div>

              {/* Right Controls */}
              <div className="flex items-center gap-2">
                <ThemeToggleButton />

                {IS_TESTNET && (
                  <button
                    onClick={handleMintTestUsdt}
                    disabled={loading}
                    className="px-3 py-2 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-500 border border-emerald-500/35 text-xs font-bold flex items-center gap-1.5 transition"
                    title="Mint $25,000 Free Testnet USDT"
                  >
                    <Coins className="w-3.5 h-3.5" />
                    <span className="hidden md:inline">+$25k Test USDT</span>
                  </button>
                )}

                {EXPLORER_BASE && (
                  <a
                    href={`${EXPLORER_BASE}/address/${PROTOCOL_ADDRESS}`}
                    target="_blank"
                    rel="noreferrer"
                    className="px-3 py-2 rounded-xl inset-panel hover:border-blue-500 t-primary text-xs font-bold flex items-center gap-1 transition"
                  >
                    BscScan <ArrowUpRight className="w-3.5 h-3.5 text-blue-500" />
                  </a>
                )}

                <Link
                  href="/admin"
                  className="px-3 py-2 rounded-xl inset-panel hover:border-blue-500 t-primary text-xs font-bold flex items-center gap-1.5 transition"
                >
                  <ShieldCheck className="w-3.5 h-3.5 text-blue-500" />
                  <span className="hidden sm:inline">Admin</span>
                </Link>

                <button
                  onClick={loadDashboard}
                  className="p-2 rounded-xl inset-panel hover:border-blue-500 t-primary transition"
                  title="Sync Chain"
                >
                  <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin text-blue-500" : ""}`} />
                </button>

                <button
                  onClick={() => {
                    disconnect();
                    setSessionAddress(null);
                    setUserInfo(null);
                    setPendingWalletRoute(false);
                    setJustRegistered(false);
                    refreshDirectory();
                  }}
                  className="px-3 py-2 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 text-rose-500 border border-rose-500/30 text-xs font-bold flex items-center gap-1.5 transition"
                  title="Disconnect Wallet & Logout"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Logout</span>
                </button>
              </div>
            </div>
          </header>

          <main className="max-w-6xl mx-auto px-4 pt-6 space-y-6">
            {/* Clean Forsage-Style 4-Tab Navigation Dock */}
            <nav className="grid grid-cols-2 lg:grid-cols-4 gap-3">
              {[
                {
                  id: "home",
                  label: "Overview",
                  sub: `$${availableNum.toFixed(2)} Claimable`,
                  icon: Home,
                  accent: "bg-blue-600",
                },
                {
                  id: "matrix",
                  label: "2×2 Matrix",
                  sub: `Rank ${currentRankName}`,
                  icon: GitBranch,
                  accent: "bg-indigo-600",
                },
                {
                  id: "team",
                  label: "Team & Mono-Line",
                  sub: `${directCountNum} Directs • #${monoNeighbors.globalIndex + 1}`,
                  icon: Network,
                  accent: "bg-violet-600",
                },
                {
                  id: "royalty",
                  label: "Royalty & Ledger",
                  sub: "10 / 20 / 30 Pools",
                  icon: Crown,
                  accent: "bg-amber-500",
                },
              ].map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <motion.button
                    key={item.id}
                    whileHover={{ y: -2 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => setActiveTab(item.id as TopTab)}
                    className={`smart-card relative text-left p-3.5 rounded-2xl transition-all flex items-center gap-3 overflow-hidden ${
                      isActive ? "ring-2 ring-blue-500" : ""
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="activeNavIndicator"
                        transition={{ type: "spring", stiffness: 380, damping: 30 }}
                        className="absolute left-0 top-0 bottom-0 w-1 bg-blue-500"
                      />
                    )}
                    <div className={`w-9 h-9 rounded-xl ${item.accent} text-white flex items-center justify-center shrink-0`}>
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <div className={`text-xs sm:text-sm font-extrabold truncate ${isActive ? "text-blue-500" : "t-primary"}`}>
                        {item.label}
                      </div>
                      <div className="text-[11px] font-mono t-secondary truncate">{item.sub}</div>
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
                  className={`px-4 py-3 rounded-xl border text-sm font-semibold flex items-center justify-between shadow-sm ${
                    toast.type === "error"
                      ? "bg-rose-500/15 border-rose-500/40 text-rose-400"
                      : toast.type === "success"
                      ? "bg-emerald-500/15 border-emerald-500/40 text-emerald-400"
                      : "bg-blue-500/15 border-blue-500/40 text-blue-400"
                  }`}
                >
                  <span className="flex items-center gap-2">
                    {toast.type === "error" ? <AlertCircle className="w-4 h-4 shrink-0" /> : <CheckCircle2 className="w-4 h-4 shrink-0" />}
                    {toast.msg}
                  </span>
                  <button onClick={() => setToast(null)} className="text-xs underline ml-3">Dismiss</button>
                </motion.div>
              )}
            </AnimatePresence>

            <AnimatePresence mode="wait">
              {/* TAB 1: WORLD-CLASS OQX EXECUTIVE BENTO DASHBOARD */}
              {activeTab === "home" && (
                <motion.div
                  key="home"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.2 }}
                  className="space-y-5"
                >
                  {/* 4-COLUMN EXECUTIVE KPI STRIP (NexFi × BTitan × Forsage.io) */}
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
                    <div className="smart-card rounded-2xl p-4 sm:p-5 flex flex-col justify-between">
                      <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider t-muted">
                        <span>Total Earned</span>
                        <Zap className="w-4 h-4 text-cyan-400" />
                      </div>
                      <div className="text-2xl sm:text-3xl font-extrabold font-mono text-cyan-400 mt-2 tabular-nums">
                        <AnimatedCounter value={totalEarnedNum} prefix="$" />
                      </div>
                      <div className="text-[11px] font-medium t-secondary mt-1">All 5 on-chain income streams</div>
                    </div>

                    <div className="smart-card rounded-2xl p-4 sm:p-5 flex flex-col justify-between ring-1 ring-emerald-500/35">
                      <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-emerald-500">
                        <span>Available to Claim</span>
                        <Coins className="w-4 h-4 text-[#00FFA3]" />
                      </div>
                      <div className="text-2xl sm:text-3xl font-extrabold font-mono text-[#00FFA3] mt-2 tabular-nums">
                        <AnimatedCounter value={availableNum} prefix="$" />
                      </div>
                      <div className="text-[11px] font-medium t-secondary mt-1">
                        {userInfo && Number(userInfo.id) === GENESIS_ID ? "Genesis: 100% Direct Cash" : "Min $5 • 24×7 Instant BEP-20"}
                      </div>
                    </div>

                    <div className="smart-card rounded-2xl p-4 sm:p-5 flex flex-col justify-between">
                      <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider t-muted">
                        <span>Direct Partners</span>
                        <Users className="w-4 h-4 text-amber-400" />
                      </div>
                      <div className="text-2xl sm:text-3xl font-extrabold font-mono t-primary mt-2 tabular-nums">
                        <AnimatedCounter value={directCountNum} decimals={0} />
                      </div>
                      <div className="mt-1.5 space-y-1">
                        <div className="flex justify-between text-[10px] font-mono t-secondary">
                          <span>Gen 1–7: {Math.min(directCountNum, 5)}/5</span>
                          <span>Royalty: {Math.min(directCountNum, 10)}/10</span>
                        </div>
                        <div className="h-1.5 w-full rounded-full bg-slate-500/20 overflow-hidden">
                          <div
                            className="h-full bg-gradient-to-r from-cyan-400 to-amber-400 rounded-full transition-all duration-500"
                            style={{ width: `${Math.min(100, (directCountNum / 10) * 100)}%` }}
                          />
                        </div>
                      </div>
                    </div>

                    <div className="smart-card rounded-2xl p-4 sm:p-5 flex flex-col justify-between">
                      <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider t-muted">
                        <span>Auto-Reserve / Wallet</span>
                        <Wallet className="w-4 h-4 text-violet-400" />
                      </div>
                      <div className="text-2xl sm:text-3xl font-extrabold font-mono text-amber-400 mt-2 tabular-nums">
                        ${fmtUsdt(userTotalReserve, decimals)}
                      </div>
                      <div className="text-[11px] font-mono t-secondary mt-1 truncate">
                        Wallet: ${walletBalNum.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} USDT
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
                  {/* LEFT 7 COLUMNS: OQX Identity Vault + Crystal-Clear 6-Stream Income Architecture */}
                  <div className="lg:col-span-7 flex flex-col gap-5">
                    {/* OQX Executive Identity & Referral Hero Card */}
                    <div className="relative overflow-hidden shimmer-overlay rounded-2xl p-6 text-white bg-gradient-to-br from-[#0B0E14] via-[#11192B] to-[#0C2538] border border-cyan-500/35 shadow-xl">
                      <div className="relative z-10 flex items-start justify-between gap-4">
                        <div className="space-y-1.5">
                          <div className="inline-flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-widest text-cyan-300 font-bold">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#00FFA3] animate-pulse" />
                            OQX On-Chain Member Identity
                          </div>
                          <div className="flex flex-wrap items-baseline gap-2.5">
                            <span className="text-2xl sm:text-4xl font-black tracking-tight font-mono text-white">
                              {userInfo ? formatOqxId(userInfo.id) : "OQX..."}
                            </span>
                            <span className={`px-2.5 py-0.5 rounded-full text-xs font-mono font-bold border ${currentRankTheme.pillClass}`}>
                              Rank {currentRankName}
                            </span>
                            <span className="px-2.5 py-0.5 rounded-full text-xs font-mono font-bold bg-cyan-500/15 text-cyan-300 border border-cyan-400/35">
                              Mono Pos #{monoNeighbors.globalIndex + 1}
                            </span>
                          </div>
                          <div className="text-xs font-mono text-slate-300">
                            Wallet: {shortAddr(sessionAddress)} • Sponsor: {shortAddr(userInfo?.sponsor)}
                          </div>
                        </div>
                        <RankEmblem3D rankName={currentRankName} rankIndex={currentRankIndex} />
                      </div>

                      <div className="relative z-10 mt-5 pt-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-3">
                        <div className="flex-1 min-w-[200px] bg-black/35 border border-cyan-500/30 rounded-xl px-3.5 py-2 text-xs font-mono text-cyan-100 truncate">
                          {refLink}
                        </div>
                        <motion.button
                          whileTap={{ scale: 0.95 }}
                          onClick={() => copyRef(refLink)}
                          className="px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-sky-500 hover:brightness-110 text-slate-950 font-extrabold text-xs flex items-center gap-1.5 shadow-sm transition shrink-0"
                        >
                          {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                          {copied ? "Copied!" : "Copy Referral Link"}
                        </motion.button>
                      </div>
                    </div>

                    {/* Quick Matrix Upgrade Shortcut Card (Open Tree) */}
                    <motion.div whileHover={{ y: -2 }} className="smart-card rounded-2xl p-5 space-y-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2.5">
                          <div className="w-9 h-9 rounded-xl bg-blue-600 text-white flex items-center justify-center shadow-sm">
                            <GitBranch className="w-4 h-4" />
                          </div>
                          <div>
                            <div className="text-sm font-extrabold t-primary">2×2 Matrix Rank: {currentRankName}</div>
                            <div className="text-xs font-medium t-secondary">
                              Seats filled: {rankSummary.seatsFilled[currentRankIndex] || 0} / {RANK_TABLE[currentRankIndex]?.seats}
                            </div>
                          </div>
                        </div>
                        <button
                          onClick={() => setActiveTab("matrix")}
                          className="px-3 py-1.5 rounded-lg inset-panel hover:border-blue-500/50 t-primary text-xs font-semibold transition"
                        >
                          Open Tree
                        </button>
                      </div>

                      {nextRankObj && (
                        <button
                          onClick={() => handleSelfUpgrade(nextRankObj.rank, nextRankObj.price)}
                          disabled={loading || upgradingRank !== null}
                          className="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold shadow-sm disabled:opacity-60 transition"
                        >
                          {upgradingRank === nextRankObj.rank
                            ? upgradeStepMsg || `Upgrading ${nextRankObj.name}...`
                            : `Quick Self-Upgrade to ${nextRankObj.name} ($${nextRankObj.price.toLocaleString()})`}
                        </button>
                      )}
                    </motion.div>

                    {/* Crystal-Clear 6-Stream Plan Income Architecture */}
                    <div className="smart-card rounded-2xl p-5 sm:p-6 flex-1 flex flex-col justify-between gap-4">
                      <div className="space-y-4">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <h3 className="font-extrabold t-primary text-base sm:text-lg tracking-tight">
                              Your Plan Income Streams (100% On-Chain)
                            </h3>
                            <div className="text-xs t-secondary">
                              Click any income stream to inspect exact User ID &amp; transaction ledger
                            </div>
                          </div>
                          <button
                            onClick={() => setLedgerModalCat("all")}
                            className="px-3 py-1.5 rounded-lg bg-cyan-500/15 hover:bg-cyan-500/25 text-cyan-400 border border-cyan-500/30 text-xs font-bold flex items-center gap-1 transition"
                          >
                            Full Ledger <ArrowUpRight className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          {[
                            {
                              cat: "direct" as IncomeCategory,
                              label: "1. Direct Sponsor Income",
                              rule: "$5.00 per direct → Claimable Balance",
                              val: userInfo?.directEarned,
                              barColor: "bg-emerald-500",
                              borderL: "border-l-emerald-500",
                              text: "text-emerald-500",
                              icon: Zap,
                            },
                            {
                              cat: "part1" as IncomeCategory,
                              label: "2. 7-Generation Pool",
                              rule: "$10 Entry + 10% Claim • Instant Pass-Up",
                              val: userInfo?.part1Earned,
                              barColor: "bg-cyan-500",
                              borderL: "border-l-cyan-500",
                              text: "text-cyan-400",
                              icon: Network,
                            },
                            {
                              cat: "part2" as IncomeCategory,
                              label: "3. 2×2 Matrix (X → X7)",
                              rule: "$10 Entry + Upgrades • 50% Cash + 50% Reserve",
                              val: userInfo?.part2Earned,
                              barColor: "bg-indigo-500",
                              borderL: "border-l-indigo-500",
                              text: "text-indigo-400",
                              icon: GitBranch,
                            },
                            {
                              cat: "monoline" as IncomeCategory,
                              label: "4. Global Mono-Line (5↑ / 5↓)",
                              rule: "5% of Claims • 5 Up + 5 Down • 0 Directs",
                              val: userInfo?.monoLineEarned,
                              barColor: "bg-violet-500",
                              borderL: "border-l-violet-500",
                              text: "text-violet-400",
                              icon: Layers,
                            },
                            {
                              cat: "royalty" as IncomeCategory,
                              label: "5. Royalty Pool (X5 / X6+)",
                              rule: "5% of Claims (2.5% + 2.5%) • 10 / 20 / 30",
                              val: userInfo?.royaltyEarned,
                              barColor: "bg-amber-500",
                              borderL: "border-l-amber-500",
                              text: "text-amber-400",
                              icon: Crown,
                            },
                            {
                              cat: "claimed" as IncomeCategory,
                              label: "6. Cash Withdrawn to Wallet",
                              rule: "Settled direct USDT to wallet (BscScan)",
                              val: userInfo?.totalClaimedCash,
                              barColor: "bg-teal-500",
                              borderL: "border-l-teal-500",
                              text: "text-teal-400",
                              icon: Wallet,
                            },
                          ].map((s) => {
                            const Icon = s.icon;
                            const countForCat = personalLedger.filter((r) => r.category === s.cat).length;
                            const valNum = toNum(s.val, decimals);
                            const sharePct =
                              s.cat === "claimed"
                                ? totalEarnedNum > 0
                                  ? Math.min(100, Math.round((valNum / totalEarnedNum) * 100))
                                  : 0
                                : totalEarnedNum > 0
                                ? Math.min(100, Math.round((valNum / totalEarnedNum) * 100))
                                : 0;
                            return (
                              <motion.button
                                key={s.label}
                                type="button"
                                onClick={() => setLedgerModalCat(s.cat)}
                                whileHover={{ y: -2 }}
                                whileTap={{ scale: 0.99 }}
                                className={`inset-panel border-l-[3px] ${s.borderL} hover:border-cyan-400/70 text-left p-4 rounded-xl flex flex-col justify-between gap-2.5 cursor-pointer transition`}
                              >
                                <div className="flex items-start justify-between gap-2">
                                  <div className="min-w-0">
                                    <div className="text-xs font-extrabold t-primary truncate">{s.label}</div>
                                    <div className="text-[10px] t-muted mt-0.5 leading-snug">{s.rule}</div>
                                  </div>
                                  <Icon className={`w-4 h-4 ${s.text} shrink-0 mt-0.5`} />
                                </div>

                                <div className="flex items-baseline justify-between gap-2">
                                  <span className={`font-mono font-extrabold text-lg tabular-nums ${s.text}`}>
                                    ${fmtUsdt(s.val, decimals)}
                                  </span>
                                  <span className="text-[10px] font-mono font-bold t-secondary">
                                    {countForCat} tx • Ledger →
                                  </span>
                                </div>

                                <div className="h-1 w-full rounded-full bg-slate-500/15 overflow-hidden">
                                  <div className={`h-full ${s.barColor} rounded-full`} style={{ width: `${sharePct}%` }} />
                                </div>
                              </motion.button>
                            );
                          })}
                        </div>
                      </div>

                      <div className="pt-3 border-t border-[var(--border-card)] grid grid-cols-3 gap-2.5 text-center">
                        <div className="py-2 px-2.5 rounded-xl inset-panel">
                          <div className="text-[10px] font-bold uppercase t-muted">Protocol Volume</div>
                          <div className="font-mono font-extrabold text-sm t-primary mt-0.5">
                            ${globalVolNum.toLocaleString(undefined, { maximumFractionDigits: 0 })}
                          </div>
                        </div>
                        <div className="py-2 px-2.5 rounded-xl inset-panel">
                          <div className="text-[10px] font-bold uppercase t-muted">Active Members</div>
                          <div className="font-mono font-extrabold text-sm text-[#00FFA3] mt-0.5">
                            {totalParticipants || registeredList.length} On-Chain
                          </div>
                        </div>
                        <div className="py-2 px-2.5 rounded-xl inset-panel">
                          <div className="text-[10px] font-bold uppercase t-muted">Matrix Potential</div>
                          <div className="font-mono font-extrabold text-sm text-amber-400 mt-0.5">$6,594,360</div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* RIGHT 5 COLUMNS: DeFi Swap-Style Unified Claim Desk + Quick Matrix + Mono-Line & Royalty Pulse */}
                  <div className="lg:col-span-5 flex flex-col gap-5">
                    <div className="smart-card rounded-2xl p-6 space-y-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="text-xs font-bold uppercase tracking-wider text-emerald-500">
                            Unified Claim Wallet
                          </div>
                          <div className="text-3xl font-black font-mono tabular-nums mt-0.5 text-[#00FFA3]">
                            <AnimatedCounter value={availableNum} prefix="$" />
                          </div>
                        </div>
                        <div className="w-11 h-11 rounded-xl bg-emerald-500/15 border border-emerald-500/35 text-[#00FFA3] flex items-center justify-center animate-float-icon">
                          <Coins className="w-5 h-5" />
                        </div>
                      </div>

                      <div className="inset-panel rounded-xl p-3.5 focus-within:border-cyan-400 transition space-y-2.5">
                        <div className="flex justify-between text-[11px] t-secondary font-semibold">
                          <span>Claim Amount (Min $5)</span>
                          <span className="font-mono font-bold text-[#00FFA3]">BEP-20 Instant</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <input
                            type="number"
                            min="5"
                            step="0.5"
                            value={claimInput}
                            onChange={(e) => setClaimInput(e.target.value)}
                            placeholder={availableNum.toFixed(2)}
                            className="w-full bg-transparent text-2xl font-mono font-extrabold t-primary placeholder:opacity-50 focus:outline-none tabular-nums"
                          />
                          <span className="text-xs font-mono font-bold t-muted">USDT</span>
                        </div>
                        {/* Quick Percentage Pills (NexFi / Uniswap style) */}
                        <div className="grid grid-cols-4 gap-1.5 pt-1">
                          {[25, 50, 75, 100].map((pct) => (
                            <button
                              key={pct}
                              type="button"
                              onClick={() =>
                                setClaimInput(availableNum > 0 ? ((availableNum * pct) / 100).toFixed(2) : "")
                              }
                              className="py-1 rounded-lg bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-400 border border-cyan-500/25 font-mono font-bold text-[11px] transition"
                            >
                              {pct === 100 ? "MAX" : `${pct}%`}
                            </button>
                          ))}
                        </div>
                      </div>

                      {userInfo && Number(userInfo.id) === GENESIS_ID ? (
                        <div className="p-3 rounded-xl bg-emerald-500/15 border border-emerald-500/35 text-xs font-mono font-bold text-emerald-500 text-center">
                          Genesis Root OQX123456: 100% Direct Cash (+${previewClaim.toFixed(2)}) • 0% Deductions
                        </div>
                      ) : (
                        <div className="space-y-2 text-xs">
                          <div className="h-2 w-full rounded-full overflow-hidden flex bg-slate-500/20">
                            <div className="bg-emerald-500 w-[75%]" title="75% Cash" />
                            <div className="bg-blue-500 w-[10%]" title="10% Gen 1-7" />
                            <div className="bg-violet-500 w-[5%]" title="5% Mono-Line" />
                            <div className="bg-amber-500 w-[5%]" title="5% Royalty" />
                            <div className="bg-slate-400 w-[5%]" title="5% Admin" />
                          </div>
                          <div className="grid grid-cols-2 gap-1.5 text-xs font-mono font-semibold">
                            <span className="text-emerald-500">75% Cash: +${(previewClaim * 0.75).toFixed(2)}</span>
                            <span className="text-blue-500">10% Gen 1–7: ${(previewClaim * 0.1).toFixed(2)}</span>
                            <span className="text-violet-500">5% Mono (5↑ 5↓): ${(previewClaim * 0.05).toFixed(2)}</span>
                            <span className="text-amber-500">5% Royalty: ${(previewClaim * 0.05).toFixed(2)}</span>
                            <span className="t-secondary col-span-2">5% Admin Fee: ${(previewClaim * 0.05).toFixed(2)}</span>
                          </div>
                        </div>
                      )}

                      <motion.button
                        whileTap={{ scale: 0.97 }}
                        onClick={handleClaim}
                        disabled={loading || previewClaim < 5}
                        className="relative overflow-hidden shimmer-overlay w-full py-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-sm shadow-md disabled:opacity-45 transition"
                      >
                        {userInfo && Number(userInfo.id) === GENESIS_ID
                          ? `Claim 100% Cash • $${previewClaim.toFixed(2)}`
                          : `Claim USDT (75/10/5/5/5) • $${previewClaim.toFixed(2)}`}
                      </motion.button>
                    </div>

                    {/* Bottom-Right Fill Card: Global Mono-Line, Royalty & $25 Protocol Pulse */}
                    <motion.div whileHover={{ y: -2 }} className="smart-card rounded-2xl p-5 flex-1 flex flex-col justify-between gap-3.5">
                      <CardMiniCoins variant={0} />
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2.5">
                          <div className="w-9 h-9 rounded-xl bg-amber-500 text-white flex items-center justify-center shadow-sm">
                            <Crown className="w-4 h-4" />
                          </div>
                          <div>
                            <div className="text-sm font-extrabold t-primary">Mono-Line & Royalty Pulse</div>
                            <div className="text-xs font-medium t-secondary">
                              Global Pos #{monoNeighbors.globalIndex + 1} • Next: {countdown.nextLabel}
                            </div>
                          </div>
                        </div>
                        <button
                          onClick={() => setActiveTab("team")}
                          className="px-3 py-1.5 rounded-lg inset-panel hover:border-blue-500/50 t-primary text-xs font-semibold transition"
                        >
                          View Line
                        </button>
                      </div>

                      <div className="grid grid-cols-2 gap-2.5 text-xs">
                        <div className="p-3 rounded-xl inset-panel">
                          <div className="text-[11px] font-semibold t-muted">Claim Mono 5↑ / 5↓ (0 Dir)</div>
                          <div className="font-mono font-bold text-sm text-violet-500 mt-0.5">
                            {monoNeighbors.uplines.length}/5 Up • {monoNeighbors.downlines.length}/5 Down
                          </div>
                        </div>
                        <div className="p-3 rounded-xl inset-panel">
                          <div className="text-[11px] font-semibold t-muted">Live X5 + X6 Pools</div>
                          <div className="font-mono font-bold text-sm text-amber-500 mt-0.5">
                            ${fmtUsdt(royaltyData.r5Pool + royaltyData.r6Pool, decimals, 2)}
                          </div>
                        </div>
                      </div>

                      {/* Live $25 Entry Engine Breakdown Strip */}
                      <div className="pt-2.5 border-t border-[var(--border-card)] space-y-2">
                        <div className="flex items-center justify-between text-[11px] font-semibold t-secondary">
                          <span>$25 Smart Contract Engine</span>
                          <span className="font-mono text-emerald-500">100% Instant On-Chain</span>
                        </div>
                        <div className="grid grid-cols-3 gap-1.5 text-center text-[11px] font-mono font-bold">
                          <div className="py-1.5 rounded-lg bg-emerald-500/10 border border-emerald-500/25 text-emerald-500">$5 Direct</div>
                          <div className="py-1.5 rounded-lg bg-blue-500/10 border border-blue-500/25 text-blue-500">$10 7-Gen</div>
                          <div className="py-1.5 rounded-lg bg-amber-500/10 border border-amber-500/25 text-amber-500">$10 Matrix</div>
                        </div>
                      </div>
                    </motion.div>
                  </div>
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

                      const rankTheme = getRankTheme(r.rank);
                      return (
                        <motion.div
                          key={r.rank}
                          whileHover={{ y: -3 }}
                          className={`smart-card rounded-2xl p-5 flex flex-col justify-between ${
                            isActive ? `ring-1 ${rankTheme.borderClass}` : ""
                          }`}
                        >
                          <div className="space-y-3">
                            <div className="flex items-center justify-between gap-2">
                              <div className="flex items-center gap-2.5">
                                <RankEmblem3D rankName={r.name} rankIndex={r.rank} size="sm" locked={!isActive} />
                                <span className="font-extrabold text-base t-primary leading-tight">{r.name}</span>
                              </div>
                              <span className={`font-mono text-xs font-bold border px-2.5 py-0.5 rounded-full ${rankTheme.pillClass}`}>
                                ${r.price.toLocaleString()}
                              </span>
                            </div>
                            <div>
                              <div className="flex justify-between text-[11px] t-secondary mb-1.5">
                                <span>Seats Filled</span>
                                <span className="font-mono font-bold t-primary">{seats} / {r.seats}</span>
                              </div>
                              {/* Forsage.io-Style Visual Slot Nodes */}
                              <div className="flex flex-wrap gap-1 mb-2">
                                {Array.from({ length: Math.min(r.seats, 16) }, (_, idx) => {
                                  const filled = idx < Math.round((seats / r.seats) * Math.min(r.seats, 16));
                                  return (
                                    <span
                                      key={idx}
                                      className={`w-2.5 h-2.5 rounded-full border transition ${
                                        filled
                                          ? "bg-[#00FFA3] border-[#00FFA3] shadow-[0_0_6px_rgba(0,255,163,0.6)]"
                                          : isActive
                                          ? "bg-transparent border-cyan-500/45"
                                          : "bg-transparent border-slate-500/30"
                                      }`}
                                    />
                                  );
                                })}
                              </div>
                              <div className="w-full h-1.5 bg-slate-500/20 rounded-full overflow-hidden">
                                <div className="h-full bg-gradient-to-r from-cyan-400 to-[#00FFA3] rounded-full" style={{ width: `${pct}%` }} />
                              </div>
                            </div>
                            <div className="text-xs t-secondary space-y-1">
                              <div className="flex justify-between">
                                <span>Turnover:</span>
                                <span className="font-mono font-semibold t-primary">${r.turnover.toLocaleString()}</span>
                              </div>
                              <div className="flex justify-between">
                                <span>Net Profit:</span>
                                <span className="font-mono font-bold text-emerald-500">${r.profit.toLocaleString()}</span>
                              </div>
                            </div>
                            {!isActive && reserveForRank > 0n && (
                              <div className="text-[11px] px-3 py-2 rounded-xl bg-amber-500/10 border border-amber-500/30 t-primary">
                                Reserve: <b className="font-mono text-amber-500">${fmtUsdt(reserveForRank, decimals)}</b> (instant release on upgrade!)
                              </div>
                            )}
                          </div>

                          <div className="mt-4">
                            {isActive ? (
                              <div className="w-full py-2 text-center rounded-xl text-xs font-bold bg-emerald-500/15 text-emerald-500 border border-emerald-500/30">
                                Active
                              </div>
                            ) : canUpgrade ? (
                              <button
                                onClick={() => handleSelfUpgrade(r.rank, r.price)}
                                disabled={loading || upgradingRank !== null}
                                className="w-full py-2.5 rounded-xl text-xs font-bold bg-blue-600 hover:bg-blue-500 text-white shadow-sm disabled:opacity-60 transition"
                              >
                                {upgradingRank === r.rank
                                  ? upgradeStepMsg || `Upgrading ${r.name}...`
                                  : `Self-Upgrade ${r.name} ($${r.price.toLocaleString()})`}
                              </button>
                            ) : (
                              <div className="w-full py-2 text-center rounded-xl text-xs font-semibold inset-panel t-muted">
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
                  className="grid grid-cols-1 lg:grid-cols-2 gap-5"
                >
                  <div className="smart-card rounded-2xl p-6 space-y-3.5">
                    <h3 className="font-extrabold t-primary text-base">7-Generation Pass-Up Qualifications</h3>
                    <div className="space-y-2">
                      {GEN_TABLE.map((g) => {
                        const ok = directCountNum >= g.req;
                        return (
                          <div
                            key={g.gen}
                            className={`flex items-center justify-between text-xs px-4 py-3 rounded-xl border ${
                              ok ? "bg-emerald-500/10 border-emerald-500/30" : "inset-panel"
                            }`}
                          >
                            <div className="flex items-center gap-2.5">
                              <span className={`w-7 h-7 rounded-lg font-mono font-bold flex items-center justify-center text-[11px] ${ok ? "bg-emerald-600 text-white" : "bg-slate-500/20 t-secondary"}`}>
                                G{g.gen}
                              </span>
                              <div>
                                <span className="font-bold t-primary">Generation {g.gen}</span>{" "}
                                <span className="font-mono t-secondary">({g.pct}% = {g.amt})</span>
                              </div>
                            </div>
                            <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${ok ? "bg-emerald-500/15 text-emerald-500" : "bg-slate-500/15 t-muted"}`}>
                              {ok ? "Unlocked" : `Need ${g.req} Directs`}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  <div className="smart-card rounded-2xl p-6 space-y-4">
                    <div className="flex items-center justify-between">
                      <h3 className="font-extrabold t-primary text-base">Global Mono-Line (5 Up / 5 Down • 0 Directs)</h3>
                      <span className="text-[11px] font-mono font-bold px-2.5 py-0.5 rounded-full bg-violet-500/15 text-violet-500 border border-violet-500/30">
                        Position #{monoNeighbors.globalIndex + 1}
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-3 text-xs">
                      <div className="p-3 rounded-xl inset-panel space-y-1.5">
                        <div className="font-bold text-violet-500">5 Uplines ({monoNeighbors.uplines.length}/5)</div>
                        {monoNeighbors.uplines.length === 0 ? (
                          <div className="t-muted">Genesis position</div>
                        ) : (
                          <div className="space-y-1 max-h-28 overflow-y-auto font-mono text-[11px]">
                            {monoNeighbors.uplines.map((a, idx) => (
                              <div key={`${a}-${idx}`} className="t-primary">↑{idx + 1} {shortAddr(a)}</div>
                            ))}
                          </div>
                        )}
                      </div>
                      <div className="p-3 rounded-xl inset-panel space-y-1.5">
                        <div className="font-bold text-emerald-500">5 Downlines ({monoNeighbors.downlines.length}/5)</div>
                        {monoNeighbors.downlines.length === 0 ? (
                          <div className="t-muted">Waiting for joins</div>
                        ) : (
                          <div className="space-y-1 max-h-28 overflow-y-auto font-mono text-[11px]">
                            {monoNeighbors.downlines.map((a, idx) => (
                              <div key={`${a}-${idx}`} className="t-primary">↓{idx + 1} {shortAddr(a)}</div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>

                    <h3 className="font-extrabold t-primary text-base pt-2 border-t border-[var(--border-card)]">
                      Direct Referrals ({directRefs.length})
                    </h3>
                    <div className="p-3 rounded-xl inset-panel flex items-center justify-between gap-2">
                      <span className="text-xs font-mono t-primary truncate">{refLink}</span>
                      <button onClick={() => copyRef(refLink)} className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold shrink-0 transition">
                        {copied ? "Copied" : "Copy"}
                      </button>
                    </div>
                    {directRefs.length === 0 ? (
                      <div className="text-xs t-muted inset-panel border-dashed rounded-xl p-6 text-center">
                        No direct referrals yet. Share your link above to earn instant $5 directs!
                      </div>
                    ) : (
                      <div className="space-y-2 max-h-64 overflow-y-auto">
                        {directRefs.map((addr, i) => (
                          <div key={addr} className="text-xs font-mono px-3.5 py-2.5 rounded-xl inset-panel flex justify-between">
                            <span className="font-bold text-blue-500">Direct #{i + 1}</span>
                            <span className="t-primary">{addr}</span>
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
                  className="space-y-5"
                >
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="smart-card rounded-2xl p-5">
                      <div className="text-xs font-bold text-rose-400">Tier 1: X5 Pool (2.5%)</div>
                      <div className="text-2xl font-extrabold font-mono t-primary mt-1">
                        ${fmtUsdt(royaltyData.r5Pool, decimals, 4)}
                      </div>
                      <div className="text-xs t-secondary mt-1">
                        Leaders: <b className="font-mono text-amber-500">{royaltyData.r5Count}</b> • ≥10 Directs & X5
                      </div>
                    </div>

                    <div className="smart-card rounded-2xl p-5">
                      <div className="text-xs font-bold text-emerald-400">Tier 2: X6+ Pool (2.5%)</div>
                      <div className="text-2xl font-extrabold font-mono t-primary mt-1">
                        ${fmtUsdt(royaltyData.r6Pool, decimals, 4)}
                      </div>
                      <div className="text-xs t-secondary mt-1">
                        Leaders: <b className="font-mono text-amber-500">{royaltyData.r6Count}</b> • ≥10 Directs & X6+
                      </div>
                    </div>

                    <div className="smart-card rounded-2xl p-5 flex flex-col justify-between space-y-3 text-xs">
                      <div className="flex justify-between items-center">
                        <span className="t-secondary flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5 text-blue-500" /> Next Payout:
                        </span>
                        <span className="font-bold text-amber-500">{countdown.nextLabel}</span>
                      </div>
                      <div className="grid grid-cols-3 gap-1.5">
                        {[10, 20, 30].map((d) => (
                          <button
                            key={d}
                            onClick={() => handleReleaseRoyalty(d)}
                            disabled={loading}
                            className="py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-bold text-[11px] disabled:opacity-40 shadow-sm transition"
                          >
                            Day {d}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="smart-card rounded-2xl p-6 space-y-4">
                    <h3 className="font-extrabold t-primary text-base flex items-center gap-2">
                      <Activity className="w-4 h-4 text-blue-500" /> On-Chain Transaction & Pass-Up Ledger
                    </h3>
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs">
                        <thead>
                          <tr className="border-b border-[var(--border-card)] t-muted uppercase text-[11px]">
                            <th className="py-2 pr-3">Event</th>
                            <th className="py-2 pr-3">Details</th>
                            <th className="py-2 pr-3">Amount</th>
                            <th className="py-2">Block</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[var(--border-card)]">
                          {events.length === 0 ? (
                            <tr>
                              <td colSpan={4} className="py-8 text-center t-muted">No transactions yet.</td>
                            </tr>
                          ) : (
                            events.map((ev, i) => (
                              <tr key={`${ev.txHash}-${i}`} className="hover:bg-blue-500/5">
                                <td className="py-3 pr-3">
                                  <span className={`px-2.5 py-0.5 rounded-full font-bold text-[11px] ${ev.badgeColor}`}>
                                    {ev.type}
                                  </span>
                                </td>
                                <td className="py-3 pr-3 t-primary">{ev.summary}</td>
                                <td className="py-3 pr-3 font-mono font-bold text-amber-500">{ev.amount}</td>
                                <td className="py-3 font-mono t-muted">#{Number(ev.blockNumber)}</td>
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
                className="fixed inset-0 z-50 bg-black/65 backdrop-blur-sm flex items-center justify-center p-4"
              >
                <motion.div
                  initial={{ opacity: 0, scale: 0.96, y: 12 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.96, y: 10 }}
                  onClick={(e) => e.stopPropagation()}
                  className="smart-card w-full max-w-3xl max-h-[85vh] rounded-2xl p-6 flex flex-col gap-4"
                >
                  <div className="flex items-center justify-between gap-3 border-b border-[var(--border-card)] pb-3.5">
                    <div>
                      <h3 className="text-base sm:text-lg font-extrabold t-primary flex items-center gap-2">
                        <Activity className="w-5 h-5 text-cyan-400 shrink-0" />
                        Personal Income Ledger — {userInfo ? formatOqxId(userInfo.id) : "OQX..."}
                      </h3>
                      <p className="text-xs font-medium t-secondary mt-0.5">
                        Exact on-chain breakdown showing which User ID &amp; stream sent each payout
                      </p>
                    </div>
                    <button
                      onClick={() => setLedgerModalCat(null)}
                      className="p-2 rounded-lg inset-panel hover:border-blue-500/50 t-primary transition"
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
                          className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition ${
                            active
                              ? "bg-blue-600 text-white border-blue-500 shadow-sm"
                              : "inset-panel t-secondary hover:t-primary"
                          }`}
                        >
                          {pill.label} ({cnt})
                        </button>
                      );
                    })}
                  </div>

                  {/* Ledger Rows Table */}
                  <div className="overflow-y-auto overflow-x-auto rounded-xl inset-panel flex-1">
                    {(() => {
                      const rows =
                        ledgerModalCat === "all"
                          ? personalLedger
                          : personalLedger.filter((r) => r.category === ledgerModalCat);
                      return rows.length === 0 ? (
                        <div className="py-12 px-4 text-center space-y-2">
                          <div className="text-sm font-bold t-primary">No income records in this category yet.</div>
                          <div className="text-xs t-secondary">
                            As soon as a member registers, upgrades, or claims in your network, every payout with their exact User ID will appear here!
                          </div>
                        </div>
                      ) : (
                        <table className="w-full text-left text-xs">
                          <thead>
                            <tr className="border-b border-[var(--border-card)] t-muted font-bold uppercase text-[11px]">
                              <th className="py-3 px-3">From User ID</th>
                              <th className="py-3 px-3">Stream / Level</th>
                              <th className="py-3 px-3">Details</th>
                              <th className="py-3 px-3 text-right">Amount</th>
                              <th className="py-3 px-3 text-right">Block / Tx</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-[var(--border-card)] font-mono">
                            {rows.map((r, idx) => (
                              <tr key={`${r.txHash}-${idx}`} className="hover:bg-blue-500/5 transition">
                                <td className="py-3 px-3">
                                  <div className="font-bold text-amber-500 text-xs">
                                    {r.fromId ? formatOqxId(r.fromId) : "Protocol Pool"}
                                  </div>
                                  {r.fromAddress && (
                                    <div className="text-[10px] t-muted">{shortAddr(r.fromAddress)}</div>
                                  )}
                                </td>
                                <td className="py-3 px-3">
                                  <span className={`px-2.5 py-0.5 rounded-full font-sans font-bold text-[11px] whitespace-nowrap ${r.badgeColor}`}>
                                    {r.sourceLabel}
                                  </span>
                                </td>
                                <td className="py-3 px-3 font-sans font-medium t-primary max-w-[220px]">
                                  {r.detail}
                                </td>
                                <td className="py-3 px-3 text-right font-bold text-emerald-500 text-sm whitespace-nowrap">
                                  {r.amount}
                                </td>
                                <td className="py-3 px-3 text-right whitespace-nowrap">
                                  <div className="t-primary font-bold">#{Number(r.blockNumber)}</div>
                                  {r.category === "claimed" && EXPLORER_BASE ? (
                                    <a
                                      href={`${EXPLORER_BASE}/tx/${r.txHash}`}
                                      target="_blank"
                                      rel="noreferrer"
                                      className="text-[10px] text-blue-500 underline hover:text-blue-400 font-sans font-semibold"
                                    >
                                      BscScan ↗
                                    </a>
                                  ) : (
                                    <span className="text-[10px] font-sans font-semibold t-muted">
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
        <div className="min-h-screen flex items-center justify-center t-primary font-semibold">
          Loading OQX Network...
        </div>
      }
    >
      <UserAppInner />
    </Suspense>
  );
}
