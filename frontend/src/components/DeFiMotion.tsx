"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Crown, Users, ShieldCheck, Flame, Zap, Globe, Coins, ArrowLeft, Home } from "lucide-react";
import { shortAddr, publicClient, PROTOCOL_ADDRESS, PROTOCOL_ABI, RANK_TABLE } from "@/lib/protocol";
import { UniverseCoinsLayer } from "@/components/UniverseCoins";

export function AnimatedCounter({
  value,
  prefix = "",
  suffix = "",
  decimals = 2,
  className = "",
}: {
  value: number;
  prefix?: string;
  suffix?: string;
  decimals?: number;
  className?: string;
}) {
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    const startVal = display;
    const endVal = Number.isFinite(value) ? value : 0;
    const duration = 600;
    const startTime = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const progress = Math.min((now - startTime) / duration, 1);
      const eased = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
      setDisplay(startVal + (endVal - startVal) * eased);
      if (progress < 1) rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  const formatted = display.toLocaleString("en-US", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });

  return (
    <span className={`font-mono tabular-nums ${className}`}>
      {prefix}
      {formatted}
      {suffix}
    </span>
  );
}

/**
 * Animated Crypto Universe Background:
 * - Deep cosmic navy-indigo sky (#070B19 -> #0D142B -> #091122) + nebula glow clouds
 * - 60fps Canvas Starfield with twinkling stars & occasional diagonal shooting comets
 * - Exact 7 Distinct Metallic Engraved Crypto Coins (BTC, ETH, BNB, USDT, DOGE, SHIB, SOL)
 */
export function AmbientBackground() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [parallax, setParallax] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      const nx = (e.clientX / window.innerWidth - 0.5) * 26;
      const ny = (e.clientY / window.innerHeight - 0.5) * 22;
      setParallax({ x: nx, y: ny });
    };
    window.addEventListener("mousemove", onMove, { passive: true });
    return () => window.removeEventListener("mousemove", onMove);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animId = 0;
    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener("resize", resize);

    // Bright crisp white, blush-pink, gold & sky stars visible across the Rose-Violet Galaxy
    const starColors = ["#FFFFFF", "#FBCFE8", "#FDE68A", "#E0E7FF", "#F9A8D4"];
    const stars = Array.from({ length: 160 }, (_, i) => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      r: Math.random() * 1.9 + 0.55,
      baseAlpha: Math.random() * 0.65 + 0.35,
      twinkleSpeed: Math.random() * 0.03 + 0.01,
      phase: Math.random() * Math.PI * 2,
      vx: (Math.random() - 0.5) * 0.12,
      vy: (Math.random() - 0.5) * 0.12,
      color: starColors[i % starColors.length],
    }));

    // Occasional diagonal shooting stars / comets
    let comet: { x: number; y: number; vx: number; vy: number; len: number; alpha: number } | null = null;
    let cometCooldown = 140;

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Draw & animate twinkling stars
      for (let i = 0; i < stars.length; i++) {
        const s = stars[i];
        s.phase += s.twinkleSpeed;
        s.x += s.vx;
        s.y += s.vy;
        if (s.x < 0) s.x = canvas.width;
        if (s.x > canvas.width) s.x = 0;
        if (s.y < 0) s.y = canvas.height;
        if (s.y > canvas.height) s.y = 0;

        const pulse = 0.55 + 0.45 * Math.sin(s.phase);
        const alpha = Math.min(1, s.baseAlpha * pulse + 0.1);
        const radius = s.r * (0.85 + 0.3 * pulse);

        ctx.beginPath();
        ctx.arc(s.x, s.y, radius, 0, Math.PI * 2);
        ctx.fillStyle = s.color;
        ctx.globalAlpha = alpha;
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      // Spawn & draw diagonal shooting star comet
      if (!comet) {
        cometCooldown--;
        if (cometCooldown <= 0) {
          comet = {
            x: Math.random() * canvas.width * 0.7 + canvas.width * 0.15,
            y: Math.random() * canvas.height * 0.35,
            vx: 7.5 + Math.random() * 3,
            vy: 3.2 + Math.random() * 1.5,
            len: 95 + Math.random() * 55,
            alpha: 0.85,
          };
        }
      } else {
        comet.x += comet.vx;
        comet.y += comet.vy;
        comet.alpha -= 0.014;

        const tailX = comet.x - comet.vx * (comet.len / 9);
        const tailY = comet.y - comet.vy * (comet.len / 9);
        const grad = ctx.createLinearGradient(comet.x, comet.y, tailX, tailY);
        grad.addColorStop(0, `rgba(255, 255, 255, ${Math.max(0, comet.alpha)})`);
        grad.addColorStop(0.4, `rgba(56, 189, 248, ${Math.max(0, comet.alpha * 0.6)})`);
        grad.addColorStop(1, "rgba(56, 189, 248, 0)");

        ctx.beginPath();
        ctx.moveTo(comet.x, comet.y);
        ctx.lineTo(tailX, tailY);
        ctx.strokeStyle = grad;
        ctx.lineWidth = 2;
        ctx.stroke();

        if (comet.alpha <= 0 || comet.x > canvas.width + 120 || comet.y > canvas.height + 120) {
          comet = null;
          cometCooldown = 200 + Math.floor(Math.random() * 240);
        }
      }

      animId = requestAnimationFrame(draw);
    };

    draw();
    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <div className="fixed inset-0 z-0 overflow-hidden pointer-events-none bg-gradient-to-br from-[#2B103F] via-[#581C6B] to-[#1E1B4B]">
      {/* Vibrant Rose-Pink, Magenta & Violet Galaxy Nebula Clouds */}
      <div className="absolute -top-32 -left-24 w-[620px] h-[620px] rounded-full bg-pink-500/35 blur-[130px]" />
      <div className="absolute top-[20%] -right-24 w-[580px] h-[580px] rounded-full bg-fuchsia-500/30 blur-[130px]" />
      <div className="absolute bottom-[-140px] left-[25%] w-[640px] h-[640px] rounded-full bg-rose-400/25 blur-[140px]" />
      <div className="absolute top-[50%] left-[5%] w-[420px] h-[420px] rounded-full bg-violet-500/30 blur-[130px]" />

      {/* Diagonal Milky Way Cosmic Stardust Band */}
      <div
        className="absolute inset-0 opacity-30"
        style={{
          background:
            "radial-gradient(ellipse 90% 35% at 50% 48%, rgba(244, 114, 182, 0.45), rgba(168, 85, 247, 0.22) 55%, transparent 80%)",
          transform: "rotate(-18deg) scale(1.2)",
        }}
      />

      {/* Crisp Twinkling Galaxy Starfield & Shooting Comets Canvas */}
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />

      {/* Exact 7 Distinct Metallic Engraved Floating Crypto Coins */}
      <UniverseCoinsLayer parallax={parallax} />
    </div>
  );
}

/**
 * Sleek Frosted Space-Glass Top Ticker Strip.
 */
export function CryptoTickerBar() {
  const items = [
    { icon: Flame, text: "BSC BEP-20 SMART CONTRACT LIVE", accent: "text-amber-300" },
    { icon: Coins, text: "$25 USDT ENTRY • $5 DIRECT + $10 7-GEN + $10 2×2 MATRIX", accent: "text-emerald-300" },
    { icon: Zap, text: "CLAIM 5% MONO-LINE: 5 UP + 5 DOWN (0 DIRECTS REQUIRED)", accent: "text-sky-300" },
    { icon: Globe, text: "2×2 MATRIX CAP: $6,594,360 NET PROFIT", accent: "text-amber-200" },
    { icon: ShieldCheck, text: "CLAIM SPLIT: 75% CASH / 10% GEN / 5% MONO-LINE / 5% ROYALTY / 5% ADMIN", accent: "text-emerald-200" },
  ];

  return (
    <div className="relative z-40 w-full bg-white/85 backdrop-blur-xl border-b border-pink-200/80 py-1.5 overflow-hidden text-[11px] font-mono tracking-wide text-slate-700 leading-none">
      <div className="animate-marquee flex items-center gap-8 px-4">
        {[...items, ...items].map((it, idx) => {
          const Icon = it.icon;
          return (
            <span key={idx} className="inline-flex items-center gap-2 whitespace-nowrap py-0.5">
              <Icon className="w-3.5 h-3.5 shrink-0 text-pink-600" />
              <span className="font-semibold text-slate-800">{it.text}</span>
              <span className="h-3 w-[1px] bg-pink-200 ml-5 inline-block" />
            </span>
          );
        })}
      </div>
    </div>
  );
}

/**
 * Animated 3D Orbiting Crypto Crowdfunding Core.
 */
export function CrowdfundingOrbitCore() {
  return (
    <div className="relative w-48 h-48 mx-auto flex items-center justify-center select-none">
      <div className="absolute inset-0 rounded-full border border-dashed border-sky-300/45 animate-spin-slow flex items-start justify-center">
        <span className="-mt-3 px-2.5 py-0.5 rounded-full bg-slate-950/90 border border-sky-300/60 text-[10px] font-mono font-bold text-sky-200">
          USDT
        </span>
      </div>

      <div className="absolute inset-6 rounded-full border border-amber-300/50 animate-spin-reverse flex items-end justify-center">
        <span className="-mb-3 px-2.5 py-0.5 rounded-full bg-slate-950/90 border border-amber-300/60 text-[10px] font-mono font-bold text-amber-200">
          BEP-20
        </span>
      </div>

      <div className="absolute inset-12 rounded-full bg-emerald-400/20 animate-ping opacity-30" />

      <motion.div
        whileHover={{ scale: 1.07 }}
        className="relative w-24 h-24 rounded-full bg-gradient-to-br from-amber-300 via-amber-400 to-orange-500 p-[2.5px] shadow-[0_0_36px_rgba(245,158,11,0.45)]"
      >
        <div className="w-full h-full rounded-full bg-gradient-to-b from-slate-800 to-slate-950 flex flex-col items-center justify-center">
          <span className="text-[9px] font-mono uppercase tracking-widest text-amber-300">Entry</span>
          <span className="text-2xl font-extrabold font-mono text-white leading-none mt-0.5">$25</span>
          <span className="text-[9px] font-bold text-emerald-300 mt-1">ON-CHAIN</span>
        </div>
      </motion.div>
    </div>
  );
}

/**
 * Interactive 3D Metallic Rank Emblem with Rotating Orbital Ring around R7.
 */
export function RankEmblem3D({ rankName, rankIndex }: { rankName: string; rankIndex: number }) {
  const isElite = rankIndex >= 5;
  return (
    <motion.div
      whileHover={{ scale: 1.08, rotateY: 14, rotateX: -6 }}
      transition={{ type: "spring", stiffness: 280, damping: 18 }}
      className="relative flex items-center justify-center shrink-0 w-18 h-18 p-1.5"
      style={{ perspective: 800 }}
    >
      {/* Subtle Rotating Orbital Ring around the Rank Badge */}
      <span
        className={`absolute inset-0 rounded-full border border-dashed animate-spin-slow ${
          isElite ? "border-amber-300/60" : "border-emerald-300/60"
        }`}
      />
      <span
        className={`absolute inset-1 rounded-2xl blur-md opacity-45 animate-pulse ${
          isElite ? "bg-amber-400" : "bg-emerald-400"
        }`}
      />
      <div
        className={`relative w-14 h-14 rounded-2xl flex flex-col items-center justify-center border-2 shadow-xl ${
          isElite
            ? "bg-gradient-to-br from-amber-300 via-amber-400 to-orange-500 border-amber-100 text-slate-950"
            : "bg-gradient-to-br from-emerald-400 via-teal-500 to-blue-600 border-white/60 text-white"
        }`}
      >
        {isElite ? <Crown className="w-4 h-4 mb-0.5" /> : <ShieldCheck className="w-4 h-4 mb-0.5" />}
        <span className="font-extrabold text-xs tracking-tight leading-none">{rankName}</span>
      </div>
    </motion.div>
  );
}

/**
 * Frosted Space-Glass 2x2 Matrix Genealogy Flow with Glowing SVG Connectors.
 */
const ZERO_ADDR = "0x0000000000000000000000000000000000000000";

interface MatrixNodeData {
  address: string;
  id: number;
  rankName: string;
  leftChild?: string;
  rightChild?: string;
}

const isValidAddr = (a?: string) => Boolean(a && a !== ZERO_ADDR);

const compactWallet = (addr?: string) => {
  if (!isValidAddr(addr) || !addr) return "Open";
  return `${addr.slice(0, 4)}..${addr.slice(-3)}`;
};

const shortRankLabel = (rankName: string) =>
  rankName === "Entry R." ? "E.R." : rankName;

export function MatrixFlowVisual({
  rootAddress,
  userId,
  userRankName,
  leftChild,
  rightChild,
}: {
  rootAddress?: string;
  userId: number;
  userRankName: string;
  leftChild?: string;
  rightChild?: string;
}) {
  const [navStack, setNavStack] = useState<string[]>([]);
  const [loadingTree, setLoadingTree] = useState(false);
  const [treeData, setTreeData] = useState<{
    root: MatrixNodeData | null;
    l1Left: MatrixNodeData | null;
    l1Right: MatrixNodeData | null;
    l2LL: MatrixNodeData | null;
    l2LR: MatrixNodeData | null;
    l2RL: MatrixNodeData | null;
    l2RR: MatrixNodeData | null;
  }>({
    root: null,
    l1Left: null,
    l1Right: null,
    l2LL: null,
    l2LR: null,
    l2RL: null,
    l2RR: null,
  });

  // Reset stack whenever logged-in user changes
  useEffect(() => {
    if (isValidAddr(rootAddress) && rootAddress) {
      setNavStack([rootAddress]);
    } else {
      setNavStack([]);
    }
  }, [rootAddress]);

  const focusedAddr = navStack.length > 0 ? navStack[navStack.length - 1] : rootAddress;

  useEffect(() => {
    let cancelled = false;

    async function fetchNode(addr?: string): Promise<MatrixNodeData | null> {
      if (!isValidAddr(addr) || !addr) return null;
      try {
        const inf: any = await publicClient.readContract({
          address: PROTOCOL_ADDRESS,
          abi: PROTOCOL_ABI,
          functionName: "getUserInfo",
          args: [addr],
        });
        if (!inf?.isRegistered) return null;
        return {
          address: addr,
          id: Number(inf.id),
          rankName: RANK_TABLE[Number(inf.currentRank)]?.name || `R${Number(inf.currentRank)}`,
          leftChild: inf.leftChild,
          rightChild: inf.rightChild,
        };
      } catch {
        return null;
      }
    }

    async function load3Levels() {
      if (!isValidAddr(focusedAddr) || !focusedAddr) return;
      setLoadingTree(true);
      try {
        const rootNode = await fetchNode(focusedAddr);
        const [l1Left, l1Right] = await Promise.all([
          fetchNode(rootNode?.leftChild),
          fetchNode(rootNode?.rightChild),
        ]);
        const [l2LL, l2LR, l2RL, l2RR] = await Promise.all([
          fetchNode(l1Left?.leftChild),
          fetchNode(l1Left?.rightChild),
          fetchNode(l1Right?.leftChild),
          fetchNode(l1Right?.rightChild),
        ]);

        if (!cancelled) {
          setTreeData({ root: rootNode, l1Left, l1Right, l2LL, l2LR, l2RL, l2RR });
        }
      } finally {
        if (!cancelled) setLoadingTree(false);
      }
    }

    load3Levels();
    return () => {
      cancelled = true;
    };
  }, [focusedAddr, leftChild, rightChild]);

  const drillDown = (node: MatrixNodeData | null) => {
    if (!node) return;
    setNavStack((prev) => [...prev, node.address]);
  };

  const goBackOne = () => {
    setNavStack((prev) => (prev.length > 1 ? prev.slice(0, -1) : prev));
  };

  const resetToMe = () => {
    if (isValidAddr(rootAddress) && rootAddress) setNavStack([rootAddress]);
  };

  const rootDisplayId = treeData.root?.id ?? userId;
  const rootDisplayRank = treeData.root?.rankName ?? userRankName;
  const rootDisplayAddr = treeData.root?.address ?? rootAddress;
  const isDrilled = navStack.length > 1;

  // Identical uniform box size across ALL 3 levels (fits all 4 boxes side-by-side on any phone!)
  const UNIFORM_BOX = "w-[68px] sm:w-[126px] h-[64px] sm:h-[78px] px-1 sm:px-2.5 py-1.5 sm:py-2 rounded-xl flex flex-col items-center justify-center";

  const renderNodeCard = (
    node: MatrixNodeData | null,
    seatTag: string,
    accent: "root" | "emerald" | "sky" | "pink" | "amber",
    clickable = true
  ) => {
    const styles = {
      root: "bg-gradient-to-br from-pink-600 via-fuchsia-600 to-violet-600 border-pink-300/80 shadow-[0_0_20px_rgba(236,72,153,0.55)]",
      emerald: "bg-emerald-500/25 border-emerald-400/60 hover:border-emerald-300",
      sky: "bg-sky-500/25 border-sky-400/60 hover:border-sky-300",
      pink: "bg-pink-500/25 border-pink-400/60 hover:border-pink-300",
      amber: "bg-amber-500/25 border-amber-400/60 hover:border-amber-300",
    }[accent];

    if (!node) {
      return (
        <div
          className={`${UNIFORM_BOX} border border-dashed border-pink-300/35 bg-[#190829]/60 text-center select-none`}
        >
          <div className="text-[8px] sm:text-[10px] font-black uppercase text-pink-200/75 leading-tight">{seatTag}</div>
          <div className="text-[9px] sm:text-[11px] font-mono font-bold text-white/55 mt-0.5">Open</div>
        </div>
      );
    }

    const content = (
      <>
        <div className="w-full flex items-center justify-between gap-0.5 leading-none">
          <span className="text-[9px] sm:text-xs font-black font-mono text-light-gold truncate">#{node.id}</span>
          <span className="text-[8px] sm:text-[10px] font-black px-1 py-0.5 rounded bg-black/30 text-white shrink-0">
            <span className="sm:hidden">{shortRankLabel(node.rankName)}</span>
            <span className="hidden sm:inline">{node.rankName}</span>
          </span>
        </div>
        <div className="font-mono text-[8.5px] sm:text-[11px] font-bold text-white mt-1 truncate w-full text-center">
          <span className="sm:hidden">{compactWallet(node.address)}</span>
          <span className="hidden sm:inline">{shortAddr(node.address)}</span>
        </div>
        <div className="text-[7.5px] sm:text-[9px] font-bold text-pink-100/90 mt-0.5 leading-none">
          {accent === "root" ? (isDrilled ? "Focused" : "YOU") : "Tap ↓"}
        </div>
      </>
    );

    if (!clickable) {
      return (
        <motion.div
          whileHover={{ scale: 1.03 }}
          className={`${UNIFORM_BOX} border ${styles} backdrop-blur-md text-center z-10`}
        >
          {content}
        </motion.div>
      );
    }

    return (
      <motion.button
        type="button"
        onClick={() => drillDown(node)}
        whileHover={{ y: -2, scale: 1.04 }}
        whileTap={{ scale: 0.95 }}
        className={`${UNIFORM_BOX} border ${styles} backdrop-blur-md text-center cursor-pointer shadow-[0_6px_16px_-6px_rgba(0,0,0,0.55)] transition`}
        title={`Click to view ID #${node.id}'s next 2 levels`}
      >
        {content}
      </motion.button>
    );
  };

  const rootNodeObj: MatrixNodeData | null = rootDisplayAddr
    ? { address: rootDisplayAddr, id: rootDisplayId, rankName: rootDisplayRank }
    : null;

  return (
    <div className="smart-card rounded-3xl p-3.5 sm:p-6 relative overflow-hidden">
      {/* Header + Navigation Controls */}
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3.5">
        <div>
          <h3 className="text-sm sm:text-base font-black text-light-move flex items-center gap-1.5">
            <Zap className="w-4 h-4 text-pink-300 shrink-0" /> Live 2×2 Matrix Tree
          </h3>
          <p className="text-[10px] sm:text-xs font-bold text-white/90 mt-0.5">
            3-Level View (<span className="font-mono text-light-gold">ID #{rootDisplayId}</span>) • Tap any box to expand next 2 levels
          </p>
        </div>

        <div className="flex items-center gap-1.5 flex-wrap">
          {isDrilled && (
            <>
              <button
                type="button"
                onClick={goBackOne}
                className="inline-flex items-center gap-1 text-[10px] sm:text-xs font-black px-2.5 py-1 rounded-xl bg-pink-500/35 hover:bg-pink-500/50 text-white border border-pink-300/55 transition"
              >
                <ArrowLeft className="w-3 h-3" /> Back
              </button>
              <button
                type="button"
                onClick={resetToMe}
                className="inline-flex items-center gap-1 text-[10px] sm:text-xs font-black px-2.5 py-1 rounded-xl bg-amber-500/35 hover:bg-amber-500/50 text-white border border-amber-300/55 transition"
              >
                <Home className="w-3 h-3" /> My #{userId}
              </button>
            </>
          )}
          <span className="inline-flex items-center gap-1 text-[10px] font-black px-2.5 py-1 rounded-full bg-emerald-500/25 text-emerald-100 border border-emerald-400/50">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            {loadingTree ? "Syncing..." : "Auto-Spillover"}
          </span>
        </div>
      </div>

      {/* Fully Responsive 3-Level (1 -> 2 -> 4) Uniform-Box Tree (Fits 100% on Phone & Desktop!) */}
      <div className="w-full overflow-x-auto rounded-2xl bg-[#160626]/60 border border-pink-400/25 px-1.5 py-3 sm:p-4">
        <div className="w-full max-w-[580px] mx-auto flex flex-col items-center">
          {/* ROW 0: FOCUSED ROOT NODE (Exact same box size!) */}
          <div className="w-full flex justify-center">
            {renderNodeCard(rootNodeObj, "YOU", "root", false)}
          </div>

          {/* CONNECTORS: ROOT (50%) -> LEVEL 1 (25% & 75%) */}
          <svg viewBox="0 0 400 32" preserveAspectRatio="none" className="w-full h-7 sm:h-9 -my-0.5" fill="none">
            <path
              d="M 200 2 C 200 16, 100 14, 100 30"
              stroke={treeData.l1Left ? "#34D399" : "rgba(255,255,255,0.22)"}
              strokeWidth="2.2"
              className={treeData.l1Left ? "animate-flow-dash" : ""}
            />
            <path
              d="M 200 2 C 200 16, 300 14, 300 30"
              stroke={treeData.l1Right ? "#60A5FA" : "rgba(255,255,255,0.22)"}
              strokeWidth="2.2"
              className={treeData.l1Right ? "animate-flow-dash" : ""}
            />
            <circle cx="100" cy="30" r="3.5" fill={treeData.l1Left ? "#34D399" : "rgba(255,255,255,0.25)"} />
            <circle cx="300" cy="30" r="3.5" fill={treeData.l1Right ? "#60A5FA" : "rgba(255,255,255,0.25)"} />
          </svg>

          {/* ROW 1: LEVEL 1 (2 UNIFORM BOXES) */}
          <div className="w-full grid grid-cols-2 place-items-center">
            {renderNodeCard(treeData.l1Left, "Left #1", "emerald")}
            {renderNodeCard(treeData.l1Right, "Right #2", "sky")}
          </div>

          {/* CONNECTORS: LEVEL 1 (25%, 75%) -> LEVEL 2 (12.5%, 37.5%, 62.5%, 87.5%) */}
          <svg viewBox="0 0 400 32" preserveAspectRatio="none" className="w-full h-7 sm:h-9 -my-0.5" fill="none">
            <path
              d="M 100 2 C 100 16, 50 14, 50 30"
              stroke={treeData.l2LL ? "#F472B6" : "rgba(255,255,255,0.2)"}
              strokeWidth="2"
              className={treeData.l2LL ? "animate-flow-dash" : ""}
            />
            <path
              d="M 100 2 C 100 16, 150 14, 150 30"
              stroke={treeData.l2LR ? "#FBBF24" : "rgba(255,255,255,0.2)"}
              strokeWidth="2"
              className={treeData.l2LR ? "animate-flow-dash" : ""}
            />
            <path
              d="M 300 2 C 300 16, 250 14, 250 30"
              stroke={treeData.l2RL ? "#F472B6" : "rgba(255,255,255,0.2)"}
              strokeWidth="2"
              className={treeData.l2RL ? "animate-flow-dash" : ""}
            />
            <path
              d="M 300 2 C 300 16, 350 14, 350 30"
              stroke={treeData.l2RR ? "#FBBF24" : "rgba(255,255,255,0.2)"}
              strokeWidth="2"
              className={treeData.l2RR ? "animate-flow-dash" : ""}
            />
            <circle cx="50" cy="30" r="3" fill={treeData.l2LL ? "#F472B6" : "rgba(255,255,255,0.22)"} />
            <circle cx="150" cy="30" r="3" fill={treeData.l2LR ? "#FBBF24" : "rgba(255,255,255,0.22)"} />
            <circle cx="250" cy="30" r="3" fill={treeData.l2RL ? "#F472B6" : "rgba(255,255,255,0.22)"} />
            <circle cx="350" cy="30" r="3" fill={treeData.l2RR ? "#FBBF24" : "rgba(255,255,255,0.22)"} />
          </svg>

          {/* ROW 2: LEVEL 2 (4 UNIFORM BOXES — 100% VISIBLE ON PHONE!) */}
          <div className="w-full grid grid-cols-4 place-items-center gap-1 sm:gap-2">
            {renderNodeCard(treeData.l2LL, "L1-L", "pink")}
            {renderNodeCard(treeData.l2LR, "L1-R", "amber")}
            {renderNodeCard(treeData.l2RL, "R2-L", "pink")}
            {renderNodeCard(treeData.l2RR, "R2-R", "amber")}
          </div>
        </div>
      </div>
    </div>
  );
}
