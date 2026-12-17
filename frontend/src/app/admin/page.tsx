"use client";

import React, { useEffect, useState, useCallback, useMemo } from "react";
import Link from "next/link";
import { useAccount, useWalletClient, useSignMessage } from "wagmi";
import { ConnectButton } from "@rainbow-me/rainbowkit";
import { isAddress, type Address } from "viem";
import {
  ShieldCheck,
  ArrowLeft,
  Users,
  DollarSign,
  Award,
  Search,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  Lock,
  Activity,
  KeyRound,
  Calendar,
  Download,
  Copy,
  Check,
  Eye,
  ArrowUpRight,
  Clock,
  Crown,
} from "lucide-react";
import {
  publicClient,
  getDemoWalletClient,
  fetchAllProtocolEvents,
  IS_LOCAL,
  NETWORK_LABEL,
  EXPLORER_BASE,
  PROTOCOL_ADDRESS,
  ADMIN_ADDRESS,
  PROTOCOL_ABI,
  RANK_TABLE,
  fmtUsdt,
  shortAddr,
} from "@/lib/protocol";
import { AmbientBackground, AnimatedCounter, CryptoTickerBar } from "@/components/DeFiMotion";

interface DirectoryUser {
  id: number;
  globalIndex: number;
  address: Address;
  sponsor: Address;
  directCount: number;
  currentRank: number;
  claimableBalance: bigint;
  totalEarned: bigint;
  directEarned: bigint;
  monoLineEarned: bigint;
  part1Earned: bigint;
  part2Earned: bigint;
  royaltyEarned: bigint;
  totalClaimedCash: bigint;
  reserveTotal: bigint;
  royaltyTier: number;
  registeredAt: number;
  joinDate: string; // YYYY-MM-DD (UTC)
  joinDateTime: string;
}

export default function AdminPanelPage() {
  const { address: connectedAddress, isConnected } = useAccount();
  const { data: wagmiWalletClient } = useWalletClient();
  const { signMessageAsync } = useSignMessage();

  const [useDemoAdmin, setUseDemoAdmin] = useState(IS_LOCAL);
  const [selectedDemoAdmin, setSelectedDemoAdmin] = useState<1 | 2>(1);
  const [ownerAddress, setOwnerAddress] = useState<Address>(ADMIN_ADDRESS);
  const [signatureVerified, setSignatureVerified] = useState(false);
  const [loading, setLoading] = useState(false);
  const [copiedAddr, setCopiedAddr] = useState<string | null>(null);
  const [toast, setToast] = useState<{ type: "success" | "error" | "info"; msg: string } | null>(null);

  const [decimals, setDecimals] = useState(18);
  const [stats, setStats] = useState<any>(null);
  const [r5Leaders, setR5Leaders] = useState<Address[]>([]);
  const [r6Leaders, setR6Leaders] = useState<Address[]>([]);
  const [utcDate, setUtcDate] = useState({ year: 2026, month: 1, day: 1 });
  const [cycleStatuses, setCycleStatuses] = useState<Record<number, boolean>>({ 10: false, 20: false, 30: false });

  const [adminRecovery, setAdminRecovery] = useState<{
    admin1: Address;
    admin2: Address;
    admin1Claimable: bigint;
    admin2Claimable: bigint;
    admin1TotalClaimed: bigint;
    admin2TotalClaimed: bigint;
    lastActivityAt: number;
    inactivityUnlockAt: number;
    recoveryTriggered: boolean;
    admin1RecoveryShare: bigint;
    admin2RecoveryShare: bigint;
    admin1RecoveryClaimed: boolean;
    admin2RecoveryClaimed: boolean;
  } | null>(null);

  // Full On-Chain User Directory + Filters
  const [allUsers, setAllUsers] = useState<DirectoryUser[]>([]);
  const [selectedDate, setSelectedDate] = useState<string>("ALL");
  const [selectedRankFilter, setSelectedRankFilter] = useState<string>("ALL");
  const [userSearch, setUserSearch] = useState("");

  // Deep-Dive User Inspector
  const [lookupInput, setLookupInput] = useState("1001");
  const [lookupResult, setLookupResult] = useState<{
    address: Address;
    info: any;
    rankActive: boolean[];
    seatsFilled: number[];
    reserves: bigint[];
    directs: Address[];
  } | null>(null);

  const [logs, setLogs] = useState<any[]>([]);

  const activeWallet: Address =
    !useDemoAdmin && isConnected && connectedAddress
      ? connectedAddress
      : selectedDemoAdmin === 2 && adminRecovery?.admin2
      ? adminRecovery.admin2
      : ADMIN_ADDRESS;

  const isOwner =
    activeWallet.toLowerCase() === ownerAddress.toLowerCase() ||
    (adminRecovery && activeWallet.toLowerCase() === adminRecovery.admin1.toLowerCase()) ||
    (adminRecovery && activeWallet.toLowerCase() === adminRecovery.admin2.toLowerCase());

  // Always start Admin Panel cleanly at the top on open & after signature verification
  useEffect(() => {
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, left: 0, behavior: "auto" });
    }
  }, [signatureVerified]);

  useEffect(() => {
    if (isConnected && connectedAddress) {
      setUseDemoAdmin(false);
      setSignatureVerified(false);
    }
  }, [isConnected, connectedAddress]);

  const loadAdminData = useCallback(async () => {
    try {
      const [onChainOwner, dec, protocolStats, r5, r6, utc, adminInfo] = await Promise.all([
        publicClient.readContract({ address: PROTOCOL_ADDRESS, abi: PROTOCOL_ABI, functionName: "owner" }),
        publicClient.readContract({ address: PROTOCOL_ADDRESS, abi: PROTOCOL_ABI, functionName: "usdtDecimals" }),
        publicClient.readContract({ address: PROTOCOL_ADDRESS, abi: PROTOCOL_ABI, functionName: "getProtocolStats" }),
        publicClient.readContract({ address: PROTOCOL_ADDRESS, abi: PROTOCOL_ABI, functionName: "getR5Leaders" }),
        publicClient.readContract({ address: PROTOCOL_ADDRESS, abi: PROTOCOL_ABI, functionName: "getR6Leaders" }),
        publicClient.readContract({ address: PROTOCOL_ADDRESS, abi: PROTOCOL_ABI, functionName: "getCurrentUtcDate" }),
        publicClient.readContract({ address: PROTOCOL_ADDRESS, abi: PROTOCOL_ABI, functionName: "getAdminAndRecoveryInfo" }),
      ]);

      setOwnerAddress(onChainOwner as Address);
      const d = Number(dec);
      setDecimals(d);

      const s = protocolStats as bigint[];
      const totalUsersCount = Number(s[0]);
      setStats({
        totalUsers: totalUsersCount,
        totalVolume: s[1],
        totalDirectPaid: s[2],
        totalPart1Flow: s[3],
        totalPart2Flow: s[4],
        totalCreatorFees: s[5],
        royaltyPoolR5: s[6],
        royaltyPoolR6: s[7],
        totalRoyaltyDistributed: s[8],
        communityFallbackPool: s[9],
        vaultUsdtBalance: s[10],
        totalAccounted: s[11],
      });

      const ai = adminInfo as any[];
      setAdminRecovery({
        admin1: ai[0] as Address,
        admin2: ai[1] as Address,
        admin1Claimable: ai[2] as bigint,
        admin2Claimable: ai[3] as bigint,
        admin1TotalClaimed: ai[4] as bigint,
        admin2TotalClaimed: ai[5] as bigint,
        lastActivityAt: Number(ai[6]),
        inactivityUnlockAt: Number(ai[7]),
        recoveryTriggered: Boolean(ai[8]),
        admin1RecoveryShare: ai[9] as bigint,
        admin2RecoveryShare: ai[10] as bigint,
        admin1RecoveryClaimed: Boolean(ai[11]),
        admin2RecoveryClaimed: Boolean(ai[12]),
      });

      setR5Leaders(r5 as Address[]);
      setR6Leaders(r6 as Address[]);

      const u = utc as [bigint, bigint, bigint];
      const yr = Number(u[0]);
      const mo = Number(u[1]);
      const dy = Number(u[2]);
      setUtcDate({ year: yr, month: mo, day: dy });

      const [c10, c20, c30] = await Promise.all(
        [10, 20, 30].map((marker) =>
          publicClient.readContract({
            address: PROTOCOL_ADDRESS,
            abi: PROTOCOL_ABI,
            functionName: "cycleDistributed",
            args: [BigInt(yr * 10000 + mo * 100 + marker)],
          })
        )
      );
      setCycleStatuses({ 10: Boolean(c10), 20: Boolean(c20), 30: Boolean(c30) });

      // Load ALL registered users (up to 100) with full stats & exact UTC joining date
      const cap = Math.min(totalUsersCount, 100);
      const idAddrs = await Promise.all(
        Array.from({ length: cap }, (_, i) =>
          publicClient.readContract({
            address: PROTOCOL_ADDRESS,
            abi: PROTOCOL_ABI,
            functionName: "idToAddress",
            args: [BigInt(1001 + i)],
          })
        )
      );

      const validAddrs = (idAddrs as Address[]).filter(
        (a) => a && a !== "0x0000000000000000000000000000000000000000"
      );

      const userRows: DirectoryUser[] = await Promise.all(
        validAddrs.map(async (addr) => {
          const [info, reserveTotal, rTier] = await Promise.all([
            publicClient.readContract({ address: PROTOCOL_ADDRESS, abi: PROTOCOL_ABI, functionName: "getUserInfo", args: [addr] }),
            publicClient.readContract({ address: PROTOCOL_ADDRESS, abi: PROTOCOL_ABI, functionName: "userTotalUpgradeReserve", args: [addr] }),
            publicClient.readContract({ address: PROTOCOL_ADDRESS, abi: PROTOCOL_ABI, functionName: "royaltyTier", args: [addr] }),
          ]);
          const inf = info as any;
          const ts = Number(inf.registeredAt);
          const dt = new Date(ts * 1000);
          const iso = dt.toISOString();
          return {
            id: Number(inf.id),
            globalIndex: Number(inf.globalIndex),
            address: addr,
            sponsor: inf.sponsor as Address,
            directCount: Number(inf.directCount),
            currentRank: Number(inf.currentRank),
            claimableBalance: inf.claimableBalance as bigint,
            totalEarned: inf.totalEarned as bigint,
            directEarned: inf.directEarned as bigint,
            monoLineEarned: inf.monoLineEarned as bigint,
            part1Earned: inf.part1Earned as bigint,
            part2Earned: inf.part2Earned as bigint,
            royaltyEarned: inf.royaltyEarned as bigint,
            totalClaimedCash: inf.totalClaimedCash as bigint,
            reserveTotal: reserveTotal as bigint,
            royaltyTier: Number(rTier),
            registeredAt: ts,
            joinDate: iso.slice(0, 10),
            joinDateTime: `${iso.slice(0, 10)} ${iso.slice(11, 19)} UTC`,
          };
        })
      );
      setAllUsers(userRows.reverse()); // Newest joins first

      const rawLogs = await fetchAllProtocolEvents();
      setLogs(rawLogs.reverse().slice(0, 30));
    } catch (err) {
      console.error(err);
    }
  }, []);

  useEffect(() => {
    loadAdminData();
  }, [loadAdminData]);

  // Date-Wise Joining Summary
  const dateWiseSummary = useMemo(() => {
    const map = new Map<string, { date: string; count: number; totalEarned: bigint }>();
    for (const u of allUsers) {
      const existing = map.get(u.joinDate) || { date: u.joinDate, count: 0, totalEarned: 0n };
      existing.count += 1;
      existing.totalEarned += u.totalEarned;
      map.set(u.joinDate, existing);
    }
    return Array.from(map.values()).sort((a, b) => (a.date < b.date ? 1 : -1));
  }, [allUsers]);

  const todayIso = `${utcDate.year}-${String(utcDate.month).padStart(2, "0")}-${String(utcDate.day).padStart(2, "0")}`;
  const todayJoinsCount = useMemo(
    () => allUsers.filter((u) => u.joinDate === todayIso).length,
    [allUsers, todayIso]
  );

  // Filtered Users
  const filteredUsers = useMemo(() => {
    const q = userSearch.trim().toLowerCase();
    return allUsers.filter((u) => {
      if (selectedDate !== "ALL" && u.joinDate !== selectedDate) return false;
      if (selectedRankFilter !== "ALL" && String(u.currentRank) !== selectedRankFilter) return false;
      if (q) {
        const hitId = String(u.id).includes(q);
        const hitAddr = u.address.toLowerCase().includes(q);
        const hitSponsor = u.sponsor.toLowerCase().includes(q);
        if (!hitId && !hitAddr && !hitSponsor) return false;
      }
      return true;
    });
  }, [allUsers, selectedDate, selectedRankFilter, userSearch]);

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedAddr(text);
    setTimeout(() => setCopiedAddr(null), 1600);
  };

  const handleExportCsv = () => {
    const headers = [
      "User ID",
      "Mono-Line Pos",
      "Wallet Address",
      "Sponsor",
      "Joining Date (UTC)",
      "Rank",
      "Directs",
      "Total Earned ($)",
      "Claimable ($)",
      "Reserve ($)",
      "Claimed Cash ($)",
      "Royalty Tier",
    ];
    const rows = filteredUsers.map((u) => [
      u.id,
      u.globalIndex + 1,
      u.address,
      u.sponsor,
      u.joinDateTime,
      RANK_TABLE[u.currentRank]?.name || `R${u.currentRank}`,
      u.directCount,
      fmtUsdt(u.totalEarned, decimals),
      fmtUsdt(u.claimableBalance, decimals),
      fmtUsdt(u.reserveTotal, decimals),
      fmtUsdt(u.totalClaimedCash, decimals),
      u.royaltyTier === 2 ? "R6+ Pool" : u.royaltyTier === 1 ? "R5 Pool" : "None",
    ]);
    const csv = [headers, ...rows].map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `bsc-protocol-users-${selectedDate.toLowerCase()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleVerifySignature = async () => {
    setLoading(true);
    try {
      const message = `Verify Admin Access for CommunityProtocol (${PROTOCOL_ADDRESS}) at ${new Date().toISOString()}`;
      if (!useDemoAdmin && isConnected && connectedAddress) {
        await signMessageAsync({ account: connectedAddress, message });
      } else {
        const demoClient = getDemoWalletClient(activeWallet);
        await demoClient.signMessage({ account: activeWallet, message });
      }
      setSignatureVerified(true);
      setToast({ type: "success", msg: "Admin signature verified! Welcome to Admin Command Center." });
    } catch (err: any) {
      setToast({ type: "error", msg: err?.shortMessage || err?.message || "Signature rejected" });
    } finally {
      setLoading(false);
    }
  };

  const handleDistributeRoyalty = async (dayMarker: number) => {
    setLoading(true);
    setToast({ type: "info", msg: `Triggering distributeRoyalty(${dayMarker})...` });
    try {
      const client =
        !useDemoAdmin && wagmiWalletClient ? wagmiWalletClient : getDemoWalletClient(activeWallet);
      const hash = await client.writeContract({
        address: PROTOCOL_ADDRESS,
        abi: PROTOCOL_ABI,
        functionName: "distributeRoyalty",
        args: [dayMarker],
        account: activeWallet,
      });
      await publicClient.waitForTransactionReceipt({ hash });
      setToast({ type: "success", msg: `Day ${dayMarker} Royalty distributed! Tx: ${hash.slice(0, 10)}...` });
      await loadAdminData();
    } catch (err: any) {
      setToast({
        type: "error",
        msg: err?.shortMessage || err?.message || "Not within valid cycle window or already distributed.",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleClaimAdminShare = async (targetAdmin: Address) => {
    setLoading(true);
    setToast({ type: "info", msg: `Claiming accumulated Admin Share for ${shortAddr(targetAdmin)}...` });
    try {
      const client =
        !useDemoAdmin && wagmiWalletClient && connectedAddress?.toLowerCase() === targetAdmin.toLowerCase()
          ? wagmiWalletClient
          : IS_LOCAL
          ? getDemoWalletClient(targetAdmin)
          : null;
      if (!client) {
        setToast({ type: "error", msg: `Connect Admin wallet (${shortAddr(targetAdmin)}) to claim.` });
        return;
      }
      const hash = await client.writeContract({
        address: PROTOCOL_ADDRESS,
        abi: PROTOCOL_ABI,
        functionName: "claimAdminShare",
        args: [],
        account: targetAdmin,
      });
      await publicClient.waitForTransactionReceipt({ hash });
      setToast({ type: "success", msg: `Admin Share claimed to ${shortAddr(targetAdmin)}!` });
      await loadAdminData();
    } catch (err: any) {
      setToast({ type: "error", msg: err?.shortMessage || err?.message || "Claim failed" });
    } finally {
      setLoading(false);
    }
  };

  const handleInactivityRecovery = async (targetAdmin: Address) => {
    setLoading(true);
    setToast({ type: "info", msg: `Executing 200-Day Inactivity 50% Recovery for ${shortAddr(targetAdmin)}...` });
    try {
      const client =
        !useDemoAdmin && wagmiWalletClient && connectedAddress?.toLowerCase() === targetAdmin.toLowerCase()
          ? wagmiWalletClient
          : IS_LOCAL
          ? getDemoWalletClient(targetAdmin)
          : null;
      if (!client) {
        setToast({ type: "error", msg: `Connect Admin wallet (${shortAddr(targetAdmin)}) to claim recovery.` });
        return;
      }
      const hash = await client.writeContract({
        address: PROTOCOL_ADDRESS,
        abi: PROTOCOL_ABI,
        functionName: "claimInactivityRecovery",
        args: [],
        account: targetAdmin,
      });
      await publicClient.waitForTransactionReceipt({ hash });
      setToast({ type: "success", msg: `50% Inactivity Recovery transferred to ${shortAddr(targetAdmin)}!` });
      await loadAdminData();
    } catch (err: any) {
      setToast({
        type: "error",
        msg: err?.shortMessage || err?.message || "200-day inactivity period not reached yet or already claimed.",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleUserLookup = async (overrideInput?: string) => {
    try {
      const raw = (overrideInput ?? lookupInput).trim();
      if (overrideInput) setLookupInput(overrideInput);
      let addr: Address | null = null;
      if (isAddress(raw)) {
        addr = raw as Address;
      } else if (/^\d+$/.test(raw)) {
        const res = (await publicClient.readContract({
          address: PROTOCOL_ADDRESS,
          abi: PROTOCOL_ABI,
          functionName: "idToAddress",
          args: [BigInt(raw)],
        })) as Address;
        if (res && res !== "0x0000000000000000000000000000000000000000") addr = res;
      }
      if (!addr) {
        setToast({ type: "error", msg: "User ID or Address not found." });
        setLookupResult(null);
        return;
      }
      const [info, summary, directs] = await Promise.all([
        publicClient.readContract({ address: PROTOCOL_ADDRESS, abi: PROTOCOL_ABI, functionName: "getUserInfo", args: [addr] }),
        publicClient.readContract({ address: PROTOCOL_ADDRESS, abi: PROTOCOL_ABI, functionName: "getUserRankSummary", args: [addr] }),
        publicClient.readContract({ address: PROTOCOL_ADDRESS, abi: PROTOCOL_ABI, functionName: "getDirectReferrals", args: [addr] }),
      ]);
      const [act, seats, res] = summary as [boolean[], number[], bigint[]];
      setLookupResult({
        address: addr,
        info,
        rankActive: act.map(Boolean),
        seatsFilled: seats.map(Number),
        reserves: res,
        directs: directs as Address[],
      });
    } catch (err: any) {
      setToast({ type: "error", msg: err?.message || "Lookup failed" });
    }
  };

  useEffect(() => {
    handleUserLookup();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const isSolvent = stats && stats.vaultUsdtBalance === stats.totalAccounted;

  return (
    <div className="min-h-screen relative text-white">
      <AmbientBackground />
      <CryptoTickerBar />

      <div className="relative z-10 pb-20">
        {/* Matching Cosmic Rose-Violet Sticky Admin Header */}
        <header className="sticky top-0 z-30 bg-[#2B103F]/80 backdrop-blur-2xl border-b border-pink-400/35 shadow-[0_8px_32px_-10px_rgba(236,72,153,0.45)]">
          <div className="max-w-7xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <Link
                href="/"
                className="p-2 rounded-xl border border-pink-400/45 bg-pink-500/20 hover:bg-pink-500/35 text-white transition"
                title="Back to User DApp"
              >
                <ArrowLeft className="w-4 h-4" />
              </Link>
              <div>
                <h1 className="font-black text-base flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5 text-pink-300" />
                  <span className="text-light-move">Protocol Admin Command Center</span>
                  <span className="inline-flex items-center gap-1.5 text-[10px] font-black px-2.5 py-0.5 rounded-full bg-emerald-500/25 text-emerald-100 border border-emerald-400/45">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    {NETWORK_LABEL}
                  </span>
                </h1>
                <p className="text-xs font-mono font-bold text-white/90">
                  Owner: {shortAddr(ownerAddress)} • Contract: {shortAddr(PROTOCOL_ADDRESS)}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {EXPLORER_BASE && (
                <a
                  href={`${EXPLORER_BASE}/address/${PROTOCOL_ADDRESS}`}
                  target="_blank"
                  rel="noreferrer"
                  className="text-xs font-black px-3 py-2 rounded-xl bg-amber-500/25 hover:bg-amber-500/40 text-amber-100 border border-amber-400/45 flex items-center gap-1 transition"
                >
                  BscScan <ArrowUpRight className="w-3.5 h-3.5" />
                </a>
              )}
              {IS_LOCAL && (
                <>
                  <button
                    onClick={() => {
                      setUseDemoAdmin(true);
                      setSelectedDemoAdmin(1);
                      setSignatureVerified(false);
                    }}
                    className={`text-xs font-black px-3 py-2 rounded-xl border transition ${
                      useDemoAdmin && selectedDemoAdmin === 1
                        ? "bg-gradient-to-r from-pink-500 to-fuchsia-600 text-white border-pink-300 shadow-md"
                        : "bg-white/10 text-white border-pink-400/35 hover:bg-white/20"
                    }`}
                  >
                    Admin 1 ({shortAddr(adminRecovery?.admin1 || ADMIN_ADDRESS)})
                  </button>
                  {adminRecovery?.admin2 && (
                    <button
                      onClick={() => {
                        setUseDemoAdmin(true);
                        setSelectedDemoAdmin(2);
                        setSignatureVerified(false);
                      }}
                      className={`text-xs font-black px-3 py-2 rounded-xl border transition ${
                        useDemoAdmin && selectedDemoAdmin === 2
                          ? "bg-gradient-to-r from-violet-500 to-indigo-600 text-white border-violet-300 shadow-md"
                          : "bg-white/10 text-white border-pink-400/35 hover:bg-white/20"
                      }`}
                    >
                      Admin 2 ({shortAddr(adminRecovery.admin2)})
                    </button>
                  )}
                </>
              )}
              <ConnectButton showBalance={false} chainStatus="icon" />
              <button
                onClick={loadAdminData}
                className="p-2 rounded-xl border border-pink-400/40 bg-white/10 hover:bg-pink-500/30 text-white transition"
                title="Refresh All On-Chain Data"
              >
                <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin text-pink-300" : ""}`} />
              </button>
            </div>
          </div>
        </header>

        <main className="max-w-7xl mx-auto px-4 py-6 space-y-6">
          {toast && (
            <div
              className={`px-4 py-3 rounded-2xl border text-sm font-bold flex items-center justify-between backdrop-blur-xl ${
                toast.type === "error"
                  ? "bg-rose-500/25 border-rose-400/60 text-white"
                  : toast.type === "success"
                  ? "bg-emerald-500/25 border-emerald-400/60 text-white"
                  : "bg-sky-500/25 border-sky-400/60 text-white"
              }`}
            >
              <span className="flex items-center gap-2">
                {toast.type === "error" ? <AlertCircle className="w-4 h-4 text-rose-300" /> : <CheckCircle2 className="w-4 h-4 text-emerald-300" />}
                {toast.msg}
              </span>
              <button onClick={() => setToast(null)} className="text-xs underline font-black">
                Dismiss
              </button>
            </div>
          )}

          {!isOwner || !signatureVerified ? (
            <section className="max-w-lg mx-auto smart-card rounded-3xl p-8 text-center space-y-4 mt-10">
              <div className="w-14 h-14 rounded-2xl bg-pink-500/25 border border-pink-400/50 text-pink-200 flex items-center justify-center mx-auto">
                <Lock className="w-7 h-7" />
              </div>
              <h2 className="text-xl font-black text-light-move">Admin Wallet Verification Required</h2>
              <p className="text-sm text-white/90 font-semibold">
                Restricted to Admin 1 / Admin 2 / Owner (<span className="font-mono text-light-gold">{shortAddr(ownerAddress)}</span>). Active:{" "}
                <span className="font-mono text-light-emerald">{shortAddr(activeWallet)}</span>.
              </p>
              {isOwner ? (
                <button
                  onClick={handleVerifySignature}
                  disabled={loading}
                  className="w-full py-3.5 rounded-xl bg-gradient-to-r from-pink-500 via-fuchsia-600 to-violet-600 hover:from-pink-400 hover:to-violet-500 text-white font-black text-sm flex items-center justify-center gap-2 shadow-[0_0_24px_rgba(236,72,153,0.5)] transition"
                >
                  <KeyRound className="w-4 h-4" /> Sign & Verify Admin Session
                </button>
              ) : (
                <div className="p-3 rounded-xl bg-rose-500/25 border border-rose-400/50 text-white text-xs font-bold">
                  Connected wallet is not an authorized Admin. Switch to Admin 1 / Admin 2 above.
                </div>
              )}
            </section>
          ) : (
            <>
              {/* 1. EXECUTIVE KPI CARDS */}
              <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="smart-card rounded-2xl p-5 hover:-translate-y-1 transition-all">
                  <div className="text-xs font-black text-white flex justify-between items-center">
                    <span>Total Members</span>
                    <Users className="w-4 h-4 text-pink-300" />
                  </div>
                  <div className="text-3xl font-black text-light-move mt-2 font-mono">
                    <AnimatedCounter value={stats?.totalUsers ?? 0} decimals={0} />
                  </div>
                  <div className="text-xs font-bold text-emerald-200 mt-1">
                    +{todayJoinsCount} joined today ({todayIso})
                  </div>
                </div>

                <div className="smart-card rounded-2xl p-5 hover:-translate-y-1 transition-all">
                  <div className="text-xs font-black text-white flex justify-between items-center">
                    <span>Total USDT Volume</span>
                    <DollarSign className="w-4 h-4 text-emerald-300" />
                  </div>
                  <div className="text-3xl font-black text-light-emerald mt-2 font-mono">
                    <AnimatedCounter
                      value={stats ? Number(fmtUsdt(stats.totalVolume, decimals).replace(/,/g, "")) : 0}
                      prefix="$"
                    />
                  </div>
                  <div className="text-xs font-mono font-bold text-white/90 mt-1">
                    Direct: ${fmtUsdt(stats?.totalDirectPaid, decimals)} • P1: ${fmtUsdt(stats?.totalPart1Flow, decimals)}
                  </div>
                </div>

                <div className="smart-card rounded-2xl p-5 hover:-translate-y-1 transition-all">
                  <div className="text-xs font-black text-white flex justify-between items-center">
                    <span>Contract Vault & Solvency</span>
                    <ShieldCheck className="w-4 h-4 text-emerald-300" />
                  </div>
                  <div className="text-3xl font-black text-light-gold mt-2 font-mono">
                    ${fmtUsdt(stats?.vaultUsdtBalance, decimals)}
                  </div>
                  <div className="text-xs font-mono font-black mt-1">
                    {isSolvent ? (
                      <span className="text-emerald-300">100% SOLVENT ✓ (Exact Wei Match)</span>
                    ) : (
                      <span className="text-rose-300">Check Accounting</span>
                    )}
                  </div>
                </div>

                <div className="smart-card rounded-2xl p-5 hover:-translate-y-1 transition-all">
                  <div className="text-xs font-black text-white flex justify-between items-center">
                    <span>Admin Fees & Royalty Paid</span>
                    <Crown className="w-4 h-4 text-amber-300" />
                  </div>
                  <div className="text-3xl font-black text-light-pink mt-2 font-mono">
                    ${fmtUsdt(stats?.totalCreatorFees, decimals)}
                  </div>
                  <div className="text-xs font-mono font-bold text-white/90 mt-1">
                    Royalty Paid: ${fmtUsdt(stats?.totalRoyaltyDistributed, decimals)} • P2: ${fmtUsdt(stats?.totalPart2Flow, decimals)}
                  </div>
                </div>
              </section>

              {/* 2. DUAL-ADMIN 2.5% + 2.5% CLAIMABLE VAULT & 200-DAY INACTIVITY RECOVERY */}
              {adminRecovery && (
                <section className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  <div className="smart-card rounded-3xl p-6 space-y-4">
                    <div className="flex items-center justify-between">
                      <h2 className="font-black text-light-move text-base">
                        Dual-Admin Claimable Vault (2.5% + 2.5%)
                      </h2>
                      <span className="text-xs font-mono font-black text-light-emerald">50 / 50 Equal Split</span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="p-4 rounded-2xl bg-[#1D0B30]/80 border border-pink-400/45 space-y-2.5">
                        <div className="text-xs font-black text-light-pink">Admin 1 (2.5% Share)</div>
                        <div className="text-xs font-mono font-bold text-white">{shortAddr(adminRecovery.admin1)}</div>
                        <div className="text-2xl font-black font-mono text-light-emerald">
                          ${fmtUsdt(adminRecovery.admin1Claimable, decimals)}
                        </div>
                        <div className="text-xs text-white/90 font-mono font-bold">
                          Claimed: ${fmtUsdt(adminRecovery.admin1TotalClaimed, decimals)}
                        </div>
                        <button
                          onClick={() => handleClaimAdminShare(adminRecovery.admin1)}
                          disabled={loading || adminRecovery.admin1Claimable === 0n}
                          className="w-full py-2.5 rounded-xl bg-gradient-to-r from-pink-500 to-fuchsia-600 hover:from-pink-400 hover:to-fuchsia-500 text-white text-xs font-black disabled:opacity-45 transition"
                        >
                          Claim Admin 1 Share
                        </button>
                      </div>

                      <div className="p-4 rounded-2xl bg-[#1D0B30]/80 border border-violet-400/45 space-y-2.5">
                        <div className="text-xs font-black text-light-sky">Admin 2 (2.5% Share)</div>
                        <div className="text-xs font-mono font-bold text-white">{shortAddr(adminRecovery.admin2)}</div>
                        <div className="text-2xl font-black font-mono text-light-emerald">
                          ${fmtUsdt(adminRecovery.admin2Claimable, decimals)}
                        </div>
                        <div className="text-xs text-white/90 font-mono font-bold">
                          Claimed: ${fmtUsdt(adminRecovery.admin2TotalClaimed, decimals)}
                        </div>
                        <button
                          onClick={() => handleClaimAdminShare(adminRecovery.admin2)}
                          disabled={loading || adminRecovery.admin2Claimable === 0n}
                          className="w-full py-2.5 rounded-xl bg-gradient-to-r from-violet-500 to-indigo-600 hover:from-violet-400 hover:to-indigo-500 text-white text-xs font-black disabled:opacity-45 transition"
                        >
                          Claim Admin 2 Share
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="smart-card rounded-3xl p-6 space-y-4">
                    <div className="flex items-center justify-between">
                      <h2 className="font-black text-light-gold text-base">
                        200-Day Inactivity Recovery (50% / 50%)
                      </h2>
                      <span className="text-xs font-mono font-black px-2.5 py-0.5 rounded-full bg-amber-500/30 text-amber-100 border border-amber-400/50">
                        {adminRecovery.recoveryTriggered ? "Snapshot Active" : "Protected 200d"}
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-3 text-xs font-mono">
                      <div className="p-3.5 rounded-2xl bg-[#1D0B30]/75 border border-pink-400/40">
                        <div className="text-[11px] text-white/90 uppercase font-black">Last Protocol Activity</div>
                        <div className="text-white font-black text-sm mt-1">
                          {new Date(adminRecovery.lastActivityAt * 1000).toISOString().slice(0, 10)}
                        </div>
                      </div>
                      <div className="p-3.5 rounded-2xl bg-[#1D0B30]/75 border border-amber-400/40">
                        <div className="text-[11px] text-amber-200 uppercase font-black">200-Day Unlock Date</div>
                        <div className="text-light-gold font-black text-sm mt-1">
                          {new Date(adminRecovery.inactivityUnlockAt * 1000).toISOString().slice(0, 10)}
                        </div>
                      </div>
                    </div>
                    <p className="text-xs text-white font-semibold leading-relaxed">
                      After 200 days of zero transactions, either admin can trigger & claim 50% of the contract balance. The 2nd admin&apos;s 50% stays permanently locked for them even if new transactions occur afterwards.
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <button
                        onClick={() => handleInactivityRecovery(adminRecovery.admin1)}
                        disabled={loading || adminRecovery.admin1RecoveryClaimed}
                        className="py-2.5 px-3 rounded-xl bg-amber-500/35 hover:bg-amber-500/50 border border-amber-400/60 text-white text-xs font-black disabled:opacity-45 transition"
                      >
                        {adminRecovery.admin1RecoveryClaimed
                          ? "Admin 1 Recovered ✓"
                          : adminRecovery.recoveryTriggered
                          ? `Claim Admin 1 ($${fmtUsdt(adminRecovery.admin1RecoveryShare, decimals)})`
                          : "Admin 1: Trigger 50% Recovery"}
                      </button>
                      <button
                        onClick={() => handleInactivityRecovery(adminRecovery.admin2)}
                        disabled={loading || adminRecovery.admin2RecoveryClaimed}
                        className="py-2.5 px-3 rounded-xl bg-amber-500/35 hover:bg-amber-500/50 border border-amber-400/60 text-white text-xs font-black disabled:opacity-45 transition"
                      >
                        {adminRecovery.admin2RecoveryClaimed
                          ? "Admin 2 Recovered ✓"
                          : adminRecovery.recoveryTriggered
                          ? `Claim Admin 2 ($${fmtUsdt(adminRecovery.admin2RecoveryShare, decimals)})`
                          : "Admin 2: Trigger 50% Recovery"}
                      </button>
                    </div>
                  </div>
                </section>
              )}

              {/* 3. DATE-WISE JOINING REPORT & FULL ALL-USERS DIRECTORY */}
              <section className="smart-card rounded-3xl p-6 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="font-black text-light-move text-lg flex items-center gap-2">
                      <Calendar className="w-5 h-5 text-pink-300" /> Date-Wise Joinings & Complete User Directory
                    </h2>
                    <p className="text-xs font-bold text-white/90 mt-0.5">
                      Showing {filteredUsers.length} of {allUsers.length} registered on-chain accounts • Click any date pill to filter
                    </p>
                  </div>

                  <button
                    onClick={handleExportCsv}
                    className="px-3.5 py-2 rounded-xl bg-emerald-500/30 hover:bg-emerald-500/45 border border-emerald-400/55 text-white text-xs font-black flex items-center gap-1.5 transition"
                  >
                    <Download className="w-3.5 h-3.5" /> Export CSV ({filteredUsers.length})
                  </button>
                </div>

                {/* Date-Wise Joining Pills */}
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    onClick={() => setSelectedDate("ALL")}
                    className={`px-3 py-1.5 rounded-xl text-xs font-black border transition ${
                      selectedDate === "ALL"
                        ? "bg-gradient-to-r from-pink-500 to-fuchsia-600 text-white border-pink-300 shadow-md"
                        : "bg-[#1D0B30]/75 text-white border-pink-400/35 hover:bg-pink-500/25"
                    }`}
                  >
                    All Dates ({allUsers.length})
                  </button>
                  {dateWiseSummary.map((d) => (
                    <button
                      key={d.date}
                      onClick={() => setSelectedDate(d.date)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-mono font-black border transition ${
                        selectedDate === d.date
                          ? "bg-gradient-to-r from-amber-500 to-pink-500 text-white border-amber-300 shadow-md"
                          : "bg-[#1D0B30]/75 text-white border-pink-400/35 hover:bg-pink-500/25"
                      }`}
                    >
                      {d.date} • {d.count} {d.count === 1 ? "Join" : "Joins"}
                    </button>
                  ))}
                </div>

                {/* Search & Rank Filter Bar */}
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                  <div className="sm:col-span-8 relative">
                    <Search className="w-4 h-4 text-pink-300 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      value={userSearch}
                      onChange={(e) => setUserSearch(e.target.value)}
                      placeholder="Search by User ID (e.g. 1001), Wallet Address, or Sponsor Address..."
                      className="w-full bg-[#1D0B30]/80 border border-pink-400/40 rounded-xl pl-10 pr-4 py-2.5 text-sm font-mono font-bold text-white placeholder:text-white/60 focus:outline-none focus:border-pink-400"
                    />
                  </div>
                  <div className="sm:col-span-4">
                    <select
                      value={selectedRankFilter}
                      onChange={(e) => setSelectedRankFilter(e.target.value)}
                      className="w-full bg-[#1D0B30]/80 border border-pink-400/40 rounded-xl px-4 py-2.5 text-sm font-bold text-white focus:outline-none focus:border-pink-400"
                    >
                      <option value="ALL">All Ranks (Entry R. → R7)</option>
                      {RANK_TABLE.map((r) => (
                        <option key={r.rank} value={String(r.rank)}>
                          Rank: {r.name} (${r.price.toLocaleString()})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Full All-Users Data Table */}
                <div className="overflow-x-auto rounded-2xl border border-pink-400/35 bg-[#190829]/75">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-pink-400/35 bg-pink-500/20 text-white font-black uppercase tracking-wider text-[11px]">
                        <th className="py-3 px-3">ID / Mono</th>
                        <th className="py-3 px-3">Wallet & Sponsor</th>
                        <th className="py-3 px-3">Joining Date (UTC)</th>
                        <th className="py-3 px-3">Rank</th>
                        <th className="py-3 px-3 text-center">Directs</th>
                        <th className="py-3 px-3 text-right">Total Earned</th>
                        <th className="py-3 px-3 text-right">Claimable</th>
                        <th className="py-3 px-3 text-right">Reserve</th>
                        <th className="py-3 px-3 text-right">Claimed (75%)</th>
                        <th className="py-3 px-3 text-center">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-pink-300/15 font-mono">
                      {filteredUsers.length === 0 ? (
                        <tr>
                          <td colSpan={10} className="py-8 text-center text-white/80 font-sans font-bold">
                            No users match your current date/search filter.
                          </td>
                        </tr>
                      ) : (
                        filteredUsers.map((u) => (
                          <tr key={u.id} className="hover:bg-pink-500/15 transition">
                            <td className="py-3 px-3">
                              <div className="font-black text-light-gold text-sm">#{u.id}</div>
                              <div className="text-[10px] text-white/80">Pos #{u.globalIndex + 1}</div>
                            </td>
                            <td className="py-3 px-3">
                              <div className="flex items-center gap-1.5 text-white font-bold">
                                <span>{shortAddr(u.address)}</span>
                                <button
                                  onClick={() => handleCopy(u.address)}
                                  className="text-pink-300 hover:text-white"
                                  title="Copy Wallet Address"
                                >
                                  {copiedAddr === u.address ? <Check className="w-3.5 h-3.5 text-emerald-300" /> : <Copy className="w-3.5 h-3.5" />}
                                </button>
                              </div>
                              <div className="text-[10px] text-pink-200 font-semibold">
                                Sponsor: {shortAddr(u.sponsor)}
                              </div>
                            </td>
                            <td className="py-3 px-3">
                              <div className="font-bold text-white">{u.joinDate}</div>
                              <div className="text-[10px] text-white/80">{u.joinDateTime.slice(11)}</div>
                            </td>
                            <td className="py-3 px-3">
                              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-black bg-pink-500/30 border border-pink-300/50 text-white">
                                {RANK_TABLE[u.currentRank]?.name}
                              </span>
                              {u.royaltyTier > 0 && (
                                <div className="text-[10px] text-amber-300 font-black mt-0.5">
                                  {u.royaltyTier === 2 ? "R6+ Royalty" : "R5 Royalty"}
                                </div>
                              )}
                            </td>
                            <td className="py-3 px-3 text-center font-black text-white text-sm">{u.directCount}</td>
                            <td className="py-3 px-3 text-right font-black text-light-move">
                              ${fmtUsdt(u.totalEarned, decimals)}
                            </td>
                            <td className="py-3 px-3 text-right font-black text-light-emerald">
                              ${fmtUsdt(u.claimableBalance, decimals)}
                            </td>
                            <td className="py-3 px-3 text-right font-black text-light-gold">
                              ${fmtUsdt(u.reserveTotal, decimals)}
                            </td>
                            <td className="py-3 px-3 text-right font-bold text-white">
                              ${fmtUsdt(u.totalClaimedCash, decimals)}
                            </td>
                            <td className="py-3 px-3 text-center">
                              <button
                                onClick={() => {
                                  handleUserLookup(String(u.id));
                                  document.getElementById("user-inspector")?.scrollIntoView({ behavior: "smooth" });
                                }}
                                className="px-2.5 py-1 rounded-lg bg-pink-500/30 hover:bg-pink-500/50 border border-pink-300/50 text-white text-[11px] font-sans font-black inline-flex items-center gap-1 transition"
                              >
                                <Eye className="w-3 h-3" /> Inspect
                              </button>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </section>

              {/* 4. PURE ROYALTY POOL DISTRIBUTION (10 / 20 / 30) */}
              <section className="smart-card rounded-3xl p-6 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="font-black text-light-move text-lg flex items-center gap-2">
                    <Award className="w-5 h-5 text-amber-300" /> Pure Royalty Pool Distribution (10 / 20 / 30)
                  </h2>
                  <span className="text-xs font-mono font-black text-amber-200 flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5" /> On-Chain UTC: {todayIso}
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-5 rounded-2xl bg-[#1D0B30]/80 border border-sky-400/45 space-y-2">
                    <div className="text-xs font-black text-light-sky uppercase">Tier 1: R5 Pool (2.5% of Claims)</div>
                    <div className="text-3xl font-black font-mono text-light-move">
                      ${fmtUsdt(stats?.royaltyPoolR5, decimals, 4)}
                    </div>
                    <div className="text-xs font-bold text-white/90">
                      Qualified R5 Leaders (≥10 Directs & R5): <b className="font-mono text-light-gold">{r5Leaders.length}</b>
                    </div>
                    {r5Leaders.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {r5Leaders.map((a) => (
                          <span key={a} className="text-[11px] font-mono font-bold px-2 py-0.5 rounded-lg bg-sky-500/25 border border-sky-400/45 text-white">
                            {shortAddr(a)}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="p-5 rounded-2xl bg-[#1D0B30]/80 border border-amber-400/45 space-y-2">
                    <div className="text-xs font-black text-light-gold uppercase">Tier 2: R6+ Pool (2.5% of Claims)</div>
                    <div className="text-3xl font-black font-mono text-light-move">
                      ${fmtUsdt(stats?.royaltyPoolR6, decimals, 4)}
                    </div>
                    <div className="text-xs font-bold text-white/90">
                      Qualified R6+ Leaders (≥10 Directs & R6/R7): <b className="font-mono text-light-gold">{r6Leaders.length}</b>
                    </div>
                    {r6Leaders.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {r6Leaders.map((a) => (
                          <span key={a} className="text-[11px] font-mono font-bold px-2 py-0.5 rounded-lg bg-amber-500/25 border border-amber-400/45 text-white">
                            {shortAddr(a)}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {[10, 20, 30].map((marker) => (
                    <button
                      key={marker}
                      onClick={() => handleDistributeRoyalty(marker)}
                      disabled={loading || cycleStatuses[marker]}
                      className={`py-3 rounded-xl font-black text-sm transition ${
                        cycleStatuses[marker]
                          ? "bg-emerald-500/25 text-emerald-200 border border-emerald-400/50 cursor-default"
                          : "bg-gradient-to-r from-pink-500 via-fuchsia-600 to-violet-600 hover:from-pink-400 hover:to-violet-500 text-white shadow-[0_0_20px_rgba(236,72,153,0.45)]"
                      }`}
                    >
                      {cycleStatuses[marker] ? `Day ${marker} Distributed ✓` : `Trigger Day ${marker} Payout`}
                    </button>
                  ))}
                </div>
              </section>

              {/* 5. DEEP-DIVE USER MATRIX & DIRECTS INSPECTOR */}
              <section id="user-inspector" className="smart-card rounded-3xl p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h2 className="font-black text-light-move text-lg flex items-center gap-2">
                    <Search className="w-5 h-5 text-pink-300" /> User Matrix & Rank Deep-Dive Inspector
                  </h2>
                  <div className="flex gap-2 w-full sm:w-auto">
                    <input
                      value={lookupInput}
                      onChange={(e) => setLookupInput(e.target.value)}
                      placeholder="User ID (1001) or 0x..."
                      className="flex-1 sm:w-64 bg-[#1D0B30]/80 border border-pink-400/40 rounded-xl px-3.5 py-2 text-sm font-mono font-bold text-white placeholder:text-white/60 focus:outline-none focus:border-pink-400"
                    />
                    <button
                      onClick={() => handleUserLookup()}
                      className="px-4 py-2 rounded-xl bg-gradient-to-r from-pink-500 to-violet-600 text-white text-xs font-black"
                    >
                      Inspect
                    </button>
                  </div>
                </div>

                {lookupResult && (
                  <div className="space-y-4 pt-2">
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs font-mono">
                      <div className="p-3.5 rounded-2xl bg-[#1D0B30]/80 border border-pink-400/35">
                        <div className="text-white/80 font-sans font-bold">User ID / Rank</div>
                        <div className="text-sm font-black text-light-gold mt-1">
                          #{Number(lookupResult.info.id)} • {RANK_TABLE[Number(lookupResult.info.currentRank)]?.name}
                        </div>
                      </div>
                      <div className="p-3.5 rounded-2xl bg-[#1D0B30]/80 border border-pink-400/35">
                        <div className="text-white/80 font-sans font-bold">Sponsor / Matrix Parent</div>
                        <div className="text-xs font-black text-white mt-1">
                          S: {shortAddr(lookupResult.info.sponsor)} • M: {shortAddr(lookupResult.info.matrixParent)}
                        </div>
                      </div>
                      <div className="p-3.5 rounded-2xl bg-[#1D0B30]/80 border border-pink-400/35">
                        <div className="text-white/80 font-sans font-bold">Left / Right Matrix Child</div>
                        <div className="text-xs font-black text-light-sky mt-1">
                          L: {shortAddr(lookupResult.info.leftChild)} • R: {shortAddr(lookupResult.info.rightChild)}
                        </div>
                      </div>
                      <div className="p-3.5 rounded-2xl bg-[#1D0B30]/80 border border-pink-400/35">
                        <div className="text-white/80 font-sans font-bold">Claimable / Total Earned</div>
                        <div className="text-sm font-black text-light-emerald mt-1">
                          ${fmtUsdt(lookupResult.info.claimableBalance, decimals)} / ${fmtUsdt(lookupResult.info.totalEarned, decimals)}
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2 text-xs font-mono">
                      {RANK_TABLE.map((r) => {
                        const act = lookupResult.rankActive[r.rank];
                        const seats = lookupResult.seatsFilled[r.rank] || 0;
                        const res = lookupResult.reserves[r.rank] || 0n;
                        return (
                          <div
                            key={r.rank}
                            className={`p-3 rounded-2xl border text-center ${
                              act
                                ? "bg-emerald-500/25 border-emerald-400/55 text-white"
                                : "bg-[#1D0B30]/75 border-pink-400/30 text-white/85"
                            }`}
                          >
                            <div className="font-black text-sm">{r.name}</div>
                            <div className="text-[11px] font-bold mt-0.5">
                              {seats}/{r.seats}
                            </div>
                            {res > 0n && (
                              <div className="text-[10px] text-amber-300 font-black mt-0.5">
                                Res: ${fmtUsdt(res, decimals, 0)}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </section>

              {/* 6. LIVE ON-CHAIN EVENT AUDIT LOG */}
              <section className="smart-card rounded-3xl p-6 space-y-4">
                <h2 className="font-black text-light-move text-lg flex items-center gap-2">
                  <Activity className="w-5 h-5 text-pink-300" /> Live On-Chain Contract Events ({logs.length})
                </h2>
                <div className="overflow-x-auto rounded-2xl border border-pink-400/35 bg-[#190829]/75">
                  <table className="w-full text-left text-xs font-mono">
                    <thead>
                      <tr className="border-b border-pink-400/35 bg-pink-500/20 text-white font-black uppercase text-[11px]">
                        <th className="py-2.5 px-3">Event</th>
                        <th className="py-2.5 px-3">Block</th>
                        <th className="py-2.5 px-3">Tx Hash</th>
                        <th className="py-2.5 px-3">Details</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-pink-300/15">
                      {logs.length === 0 ? (
                        <tr>
                          <td colSpan={4} className="py-6 text-center text-white/80 font-sans font-bold">
                            No on-chain events yet.
                          </td>
                        </tr>
                      ) : (
                        logs.map((l, idx) => (
                          <tr key={`${l.transactionHash}-${idx}`} className="hover:bg-pink-500/15">
                            <td className="py-2.5 px-3 font-black text-light-pink">{l.eventName}</td>
                            <td className="py-2.5 px-3 text-white font-bold">#{Number(l.blockNumber)}</td>
                            <td className="py-2.5 px-3 text-light-sky">
                              {EXPLORER_BASE ? (
                                <a
                                  href={`${EXPLORER_BASE}/tx/${l.transactionHash}`}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="underline hover:text-white"
                                >
                                  {l.transactionHash?.slice(0, 14)}...
                                </a>
                              ) : (
                                `${l.transactionHash?.slice(0, 14)}...`
                              )}
                            </td>
                            <td className="py-2.5 px-3 text-white/90 truncate max-w-md">
                              {JSON.stringify(l.args, (_, v) => (typeof v === "bigint" ? v.toString() : v))}
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </section>
            </>
          )}
        </main>
      </div>
    </div>
  );
}
