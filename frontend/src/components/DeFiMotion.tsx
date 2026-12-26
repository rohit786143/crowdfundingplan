"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import {
  Crown,
  ShieldCheck,
  Flame,
  Zap,
  Globe,
  Coins,
  ArrowLeft,
  Home,
  Sun,
  Moon,
} from "lucide-react";
import { shortAddr, formatOqxId, publicClient, PROTOCOL_ADDRESS, PROTOCOL_ABI, RANK_TABLE, getRankTheme } from "@/lib/protocol";
import { useThemeMode } from "@/components/Providers";

/**
 * Reusable Dark / Light Theme Toggle Button (Default: Dark).
 */
export function ThemeToggleButton() {
  const { theme, toggleTheme } = useThemeMode();
  return (
    <motion.button
      type="button"
      whileTap={{ scale: 0.94 }}
      onClick={toggleTheme}
      className="px-2.5 py-2 rounded-xl inset-panel hover:border-blue-500/60 t-primary text-xs font-bold flex items-center gap-1.5 transition"
      title={theme === "dark" ? "Switch to Light Mode" : "Switch to Dark Mode"}
    >
      {theme === "dark" ? (
        <>
          <Sun className="w-3.5 h-3.5 text-amber-400" />
          <span className="hidden sm:inline">Light</span>
        </>
      ) : (
        <>
          <Moon className="w-3.5 h-3.5 text-blue-600" />
          <span className="hidden sm:inline">Dark</span>
        </>
      )}
    </motion.button>
  );
}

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
    const duration = 550;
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
    <span className={`tabular-nums ${className}`}>
      {prefix}
      {formatted}
      {suffix}
    </span>
  );
}

/**
 * Clean Forsage-Inspired Institutional Web3 Ambient Background.
 * Subtle drifting radial glow orbs + subtle tech grid + faint connected blockchain nodes.
 * Zero clutter — keeps all foreground text 100% razor-sharp in both Dark & Light modes.
 */
export function AmbientBackground() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const { theme } = useThemeMode();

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

    const nodes = Array.from({ length: 34 }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      vx: (Math.random() - 0.5) * 0.28,
      vy: (Math.random() - 0.5) * 0.28,
      r: Math.random() * 1.8 + 1.2,
    }));

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const isDark = theme === "dark";

      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i];
        a.x += a.vx;
        a.y += a.vy;
        if (a.x < 0 || a.x > canvas.width) a.vx *= -1;
        if (a.y < 0 || a.y > canvas.height) a.vy *= -1;

        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 145) {
            const alpha = (1 - dist / 145) * (isDark ? 0.14 : 0.08);
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.strokeStyle = isDark ? `rgba(59, 130, 246, ${alpha})` : `rgba(37, 99, 235, ${alpha})`;
            ctx.lineWidth = 1;
            ctx.stroke();
          }
        }

        ctx.beginPath();
        ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2);
        ctx.fillStyle = isDark ? "rgba(96, 165, 250, 0.35)" : "rgba(37, 99, 235, 0.22)";
        ctx.fill();
      }

      animId = requestAnimationFrame(draw);
    };

    draw();
    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("resize", resize);
    };
  }, [theme]);

  const isDark = theme === "dark";

  return (
    <div
      className="fixed inset-0 z-0 overflow-hidden pointer-events-none bg-tech-grid transition-colors duration-300"
      style={{ backgroundColor: "var(--bg-page)" }}
    >
      {/* Subtle Bright Sapphire/Cyan Radial Glow Orbs */}
      <motion.div
        animate={{ x: [0, 24, 0], y: [0, 18, 0] }}
        transition={{ duration: 16, repeat: Infinity, ease: "easeInOut" }}
        className={`absolute -top-36 -left-24 w-[560px] h-[560px] rounded-full blur-[130px] ${
          isDark ? "bg-cyan-500/22" : "bg-sky-400/18"
        }`}
      />
      <motion.div
        animate={{ x: [0, -28, 0], y: [0, -20, 0] }}
        transition={{ duration: 20, repeat: Infinity, ease: "easeInOut" }}
        className={`absolute top-[25%] -right-28 w-[520px] h-[520px] rounded-full blur-[130px] ${
          isDark ? "bg-blue-500/20" : "bg-indigo-400/14"
        }`}
      />
      <motion.div
        animate={{ x: [0, 20, 0], y: [0, -16, 0] }}
        transition={{ duration: 18, repeat: Infinity, ease: "easeInOut" }}
        className={`absolute -bottom-36 left-[30%] w-[520px] h-[520px] rounded-full blur-[130px] ${
          isDark ? "bg-emerald-500/10" : "bg-emerald-400/10"
        }`}
      />

      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />
    </div>
  );
}

/**
 * Clean Institutional Top Ticker Strip.
 */
export function CryptoTickerBar() {
  const items = [
    { icon: Flame, text: "OQX NETWORK (ONE QUEST XPERIENCE) • BEP-20 SMART CONTRACT LIVE", color: "text-amber-400" },
    { icon: Coins, text: "$25 USDT ENTRY • $5 DIRECT + $10 7-GEN + $10 2×2 MATRIX", color: "text-emerald-400" },
    { icon: Zap, text: "CLAIM 5% MONO-LINE: 5 UP + 5 DOWN (0 DIRECTS REQUIRED)", color: "text-blue-400" },
    { icon: Globe, text: "2×2 MATRIX POTENTIAL: $6,594,360 NET PROFIT", color: "text-violet-400" },
    { icon: ShieldCheck, text: "CLAIM SPLIT: 75% CASH / 10% GEN / 5% MONO / 5% ROYALTY / 5% ADMIN", color: "text-emerald-300" },
  ];

  return (
    <div className="relative z-40 w-full bg-[#090D16] border-b border-slate-800/80 py-1.5 overflow-hidden text-[11px] font-mono tracking-wide text-slate-300 leading-none">
      <div className="animate-marquee flex items-center gap-8 px-4">
        {[...items, ...items].map((it, idx) => {
          const Icon = it.icon;
          return (
            <span key={idx} className="inline-flex items-center gap-2 whitespace-nowrap py-0.5">
              <Icon className={`w-3.5 h-3.5 shrink-0 ${it.color}`} />
              <span className="font-semibold text-slate-200">{it.text}</span>
              <span className="h-3 w-[1px] bg-slate-700 ml-5 inline-block" />
            </span>
          );
        })}
      </div>
    </div>
  );
}

/**
 * Clean Orbiting Entry Core for Login / Register Portal.
 */
export function CrowdfundingOrbitCore() {
  return (
    <div className="relative w-44 h-44 mx-auto flex items-center justify-center select-none">
      <div className="absolute inset-0 rounded-full border border-dashed border-blue-400/45 animate-spin-slow flex items-start justify-center">
        <span className="-mt-2.5 px-2.5 py-0.5 rounded-full bg-slate-950 border border-blue-400/60 text-[10px] font-mono font-bold text-blue-300">
          USDT
        </span>
      </div>

      <div className="absolute inset-5 rounded-full border border-emerald-400/45 animate-spin-reverse flex items-end justify-center">
        <span className="-mb-2.5 px-2.5 py-0.5 rounded-full bg-slate-950 border border-emerald-400/60 text-[10px] font-mono font-bold text-emerald-300">
          BEP-20
        </span>
      </div>

      <motion.div
        whileHover={{ scale: 1.06 }}
        className="relative w-24 h-24 rounded-full bg-gradient-to-br from-blue-500 via-indigo-600 to-emerald-500 p-[2px] shadow-[0_0_32px_rgba(37,99,235,0.45)]"
      >
        <div className="w-full h-full rounded-full bg-[#0B0F19] flex flex-col items-center justify-center">
          <span className="text-[9px] font-mono uppercase tracking-widest text-blue-300">Entry</span>
          <span className="text-2xl font-extrabold font-mono text-white leading-none mt-0.5">$25</span>
          <span className="text-[9px] font-bold text-emerald-400 mt-1">ON-CHAIN</span>
        </div>
      </motion.div>
    </div>
  );
}

/**
 * 3D Metallic X-Coin Rank Badge (Bronze X → Silver X1 → Gold X2 → Diamond X3 → Sapphire X4 → Ruby X5 → Emerald X6 → Amethyst X7).
 * Modeled with a dark brushed-metal bezel, glowing tier ring, concentric circuit arcs, and a sculpted 3D X emblem.
 */
export function RankEmblem3D({
  rankName,
  rankIndex,
  size = "lg",
  locked = false,
}: {
  rankName: string;
  rankIndex: number;
  size?: "sm" | "md" | "lg";
  locked?: boolean;
}) {
  const theme = getRankTheme(rankIndex);
  const uid = `oqx-xbadge-${rankIndex}-${size}`;
  const coinDim = size === "sm" ? "w-14 h-14" : size === "md" ? "w-20 h-20" : "w-24 h-24 sm:w-28 sm:h-28";

  // 48 subtle outer bezel ticks around the coin rim
  const ticks = Array.from({ length: 48 }, (_, i) => i * 7.5);

  return (
    <motion.div
      whileHover={{ scale: 1.06, rotate: 1.5 }}
      transition={{ type: "spring", stiffness: 260, damping: 18 }}
      className={`relative flex flex-col items-center justify-center shrink-0 select-none ${
        locked ? "opacity-55 grayscale-[35%]" : ""
      }`}
    >
      {/* Ambient outer halo in the rank's metallic color */}
      <div
        className={`relative ${coinDim} flex items-center justify-center`}
        style={{
          filter: locked ? "none" : `drop-shadow(0 0 14px ${theme.glow})`,
        }}
      >
        <svg viewBox="0 0 160 160" className="w-full h-full overflow-visible" aria-label={`${rankName} ${theme.tier} Badge`}>
          <defs>
            {/* Outer dark metallic bezel */}
            <radialGradient id={`${uid}-bezel`} cx="35%" cy="28%" r="72%">
              <stop offset="0%" stopColor="#323846" />
              <stop offset="52%" stopColor="#141821" />
              <stop offset="100%" stopColor="#07090d" />
            </radialGradient>

            {/* Inner dark brushed face */}
            <radialGradient id={`${uid}-face`} cx="50%" cy="42%" r="58%">
              <stop offset="0%" stopColor="#1e2430" />
              <stop offset="65%" stopColor="#0d1017" />
              <stop offset="100%" stopColor="#06080d" />
            </radialGradient>

            {/* Glowing rank ring gradient */}
            <linearGradient id={`${uid}-ring`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={theme.ringPrimary} />
              <stop offset="45%" stopColor={theme.ringSecondary} />
              <stop offset="80%" stopColor={theme.ringPrimary} />
              <stop offset="100%" stopColor={theme.ringSecondary} />
            </linearGradient>

            {/* 3D sculpted metallic X gradient */}
            <linearGradient id={`${uid}-xfill`} x1="15%" y1="10%" x2="85%" y2="90%">
              <stop offset="0%" stopColor={theme.xGradStart} />
              <stop offset="48%" stopColor={theme.xGradMid} />
              <stop offset="100%" stopColor={theme.xGradEnd} />
            </linearGradient>

            {/* Inner dark carbon core for the X with metallic bevel */}
            <linearGradient id={`${uid}-xcore`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#181c26" />
              <stop offset="55%" stopColor="#090b10" />
              <stop offset="100%" stopColor="#1a1f2c" />
            </linearGradient>

            <filter id={`${uid}-glow`} x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur stdDeviation="3.2" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Outer Coin Rim */}
          <circle cx="80" cy="80" r="76" fill={`url(#${uid}-bezel)`} stroke="#3c4354" strokeWidth="1.5" />
          <circle cx="80" cy="80" r="71.5" fill="none" stroke="#06080c" strokeWidth="2" />

          {/* Micro notched gear bezel ticks */}
          <g stroke="#525b6e" strokeWidth="1.2" opacity="0.65">
            {ticks.map((deg) => (
              <line
                key={deg}
                x1="80"
                y1="5.5"
                x2="80"
                y2="9.5"
                transform={`rotate(${deg} 80 80)`}
              />
            ))}
          </g>

          {/* Dark Recessed Coin Face */}
          <circle cx="80" cy="80" r="64" fill={`url(#${uid}-face)`} />

          {/* Intense Glowing Rank Ring */}
          <circle
            cx="80"
            cy="80"
            r="61.5"
            fill="none"
            stroke={`url(#${uid}-ring)`}
            strokeWidth="3.2"
            filter={`url(#${uid}-glow)`}
          />
          <circle
            cx="80"
            cy="80"
            r="58"
            fill="none"
            stroke={theme.ringPrimary}
            strokeWidth="0.9"
            strokeOpacity="0.55"
          />

          {/* Concentric Segmented Tech / Circuit Arcs (like the reference coin) */}
          <g fill="none" strokeLinecap="round">
            <circle
              cx="80"
              cy="80"
              r="52"
              stroke={theme.ringPrimary}
              strokeWidth="1.4"
              strokeDasharray="24 10 14 12 32 14"
              opacity="0.55"
            />
            <circle
              cx="80"
              cy="80"
              r="46"
              stroke="#94a3b8"
              strokeWidth="1.2"
              strokeDasharray="16 8 28 10 10 12"
              opacity="0.4"
            />
            <circle
              cx="80"
              cy="80"
              r="40"
              stroke={theme.ringPrimary}
              strokeWidth="1.1"
              strokeDasharray="12 10 20 8"
              opacity="0.45"
            />
            <circle
              cx="80"
              cy="80"
              r="34"
              stroke="#cbd5e1"
              strokeWidth="1"
              strokeDasharray="18 12 8 10"
              opacity="0.3"
            />
          </g>

          {/* Sculpted 3D Stylized X (and Rank Number 1-7 beside X in the same metallic rank color) */}
          {(() => {
            const hasDigit = rankIndex >= 1;
            const digit = hasDigit ? String(rankIndex) : "";
            const xTransform = hasDigit
              ? "translate(80 80) translate(-19 0) scale(0.76) translate(-80 -80)"
              : undefined;

            return (
              <g>
                {/* Sculpted X Emblem */}
                <g transform={xTransform}>
                  <g filter={`url(#${uid}-glow)`}>
                    {/* Primary diagonal slash (top-left to bottom-right) */}
                    <polygon
                      points="43,44 65,44 117,116 95,116"
                      fill={`url(#${uid}-xfill)`}
                      stroke={theme.xStroke}
                      strokeWidth="1.5"
                      strokeLinejoin="round"
                    />
                    {/* Secondary diagonal slash (top-right to bottom-left, split for depth) */}
                    <polygon
                      points="95,44 117,44 89,80 78,66"
                      fill={`url(#${uid}-xfill)`}
                      stroke={theme.xStroke}
                      strokeWidth="1.5"
                      strokeLinejoin="round"
                    />
                    <polygon
                      points="71,82 82,96 65,116 43,116"
                      fill={`url(#${uid}-xfill)`}
                      stroke={theme.xStroke}
                      strokeWidth="1.5"
                      strokeLinejoin="round"
                    />
                  </g>

                  {/* Inner Sculpted Dark Bevel Inset on the X for 3D Coin Depth */}
                  <polygon
                    points="49,48 62,48 111,112 98,112"
                    fill={`url(#${uid}-xcore)`}
                    opacity="0.72"
                  />
                  <polygon
                    points="98,48 111,48 88,76 81,67"
                    fill={`url(#${uid}-xcore)`}
                    opacity="0.68"
                  />
                  <polygon
                    points="72,86 79,95 62,112 49,112"
                    fill={`url(#${uid}-xcore)`}
                    opacity="0.68"
                  />
                </g>

                {/* Integrated Metallic Rank Numeral (1–7) right next to X in the exact same rank color */}
                {hasDigit && (
                  <g>
                    <text
                      x="108"
                      y="82"
                      textAnchor="middle"
                      dominantBaseline="central"
                      fontSize="58"
                      fontWeight="900"
                      fontFamily="system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif"
                      fill={`url(#${uid}-xfill)`}
                      stroke={theme.xStroke}
                      strokeWidth="2.6"
                      strokeLinejoin="round"
                      paintOrder="stroke fill"
                      filter={`url(#${uid}-glow)`}
                    >
                      {digit}
                    </text>
                    <text
                      x="108"
                      y="82"
                      textAnchor="middle"
                      dominantBaseline="central"
                      fontSize="58"
                      fontWeight="900"
                      fontFamily="system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif"
                      fill={`url(#${uid}-xcore)`}
                      opacity="0.65"
                    >
                      {digit}
                    </text>
                  </g>
                )}
              </g>
            );
          })()}

          {/* Top Specular Shine Highlight */}
          <path
            d="M 38 35 A 58 58 0 0 1 122 35"
            fill="none"
            stroke="#ffffff"
            strokeWidth="1.3"
            strokeOpacity="0.28"
            strokeLinecap="round"
          />
        </svg>
      </div>
    </motion.div>
  );
}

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
  rankName === "Entry R." ? "X" : rankName;

/**
 * Clean Forsage-Style 3-Level (1 -> 2 -> 4) Uniform-Box Interactive Drill-Down 2x2 Matrix Tree.
 * Fits 100% cleanly on both Mobile and Desktop with Dark & Light mode support.
 */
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

  const UNIFORM_BOX =
    "w-[68px] sm:w-[126px] h-[64px] sm:h-[78px] px-1 sm:px-2.5 py-1.5 sm:py-2 rounded-xl flex flex-col items-center justify-center";

  const renderNodeCard = (
    node: MatrixNodeData | null,
    seatTag: string,
    accent: "root" | "emerald" | "blue" | "violet" | "amber",
    clickable = true
  ) => {
    const styles = {
      root: "bg-gradient-to-br from-blue-600 to-indigo-600 border-blue-400 text-white shadow-[0_8px_24px_-6px_rgba(37,99,235,0.55)]",
      emerald: "inset-panel border-emerald-500/45 hover:border-emerald-400 t-primary",
      blue: "inset-panel border-blue-500/45 hover:border-blue-400 t-primary",
      violet: "inset-panel border-violet-500/45 hover:border-violet-400 t-primary",
      amber: "inset-panel border-amber-500/45 hover:border-amber-400 t-primary",
    }[accent];

    const idColor = accent === "root" ? "text-amber-300" : "text-blue-500";
    const subColor = accent === "root" ? "text-blue-100" : "t-secondary";

    if (!node) {
      return (
        <div className={`${UNIFORM_BOX} inset-panel border-dashed text-center select-none opacity-75`}>
          <div className="text-[8px] sm:text-[10px] font-bold uppercase t-secondary leading-tight">{seatTag}</div>
          <div className="text-[9px] sm:text-[11px] font-mono t-muted mt-0.5">Open</div>
        </div>
      );
    }

    const content = (
      <>
        <div className="w-full flex items-center justify-between gap-0.5 leading-none">
          <span className={`text-[7.5px] sm:text-[10.5px] font-extrabold font-mono truncate ${idColor}`}>{formatOqxId(node.id)}</span>
          <span
            className={`text-[8px] sm:text-[10px] font-bold px-1 py-0.5 rounded shrink-0 ${
              accent === "root" ? "bg-black/25 text-white" : "bg-blue-500/15 text-blue-500"
            }`}
          >
            <span className="sm:hidden">{shortRankLabel(node.rankName)}</span>
            <span className="hidden sm:inline">{node.rankName}</span>
          </span>
        </div>
        <div className="font-mono text-[8.5px] sm:text-[11px] font-semibold mt-1 truncate w-full text-center">
          <span className="sm:hidden">{compactWallet(node.address)}</span>
          <span className="hidden sm:inline">{shortAddr(node.address)}</span>
        </div>
        <div className={`text-[7.5px] sm:text-[9px] font-semibold mt-0.5 leading-none ${subColor}`}>
          {accent === "root" ? (isDrilled ? "Focused" : "YOU") : "Tap ↓"}
        </div>
      </>
    );

    if (!clickable) {
      return (
        <motion.div whileHover={{ scale: 1.03 }} className={`${UNIFORM_BOX} border ${styles} text-center z-10`}>
          {content}
        </motion.div>
      );
    }

    return (
      <motion.button
        type="button"
        onClick={() => drillDown(node)}
        whileHover={{ y: -2, scale: 1.03 }}
        whileTap={{ scale: 0.96 }}
        className={`${UNIFORM_BOX} border ${styles} text-center cursor-pointer transition`}
        title={`Click to view ${formatOqxId(node.id)}'s next 2 levels`}
      >
        {content}
      </motion.button>
    );
  };

  const rootNodeObj: MatrixNodeData | null = rootDisplayAddr
    ? { address: rootDisplayAddr, id: rootDisplayId, rankName: rootDisplayRank }
    : null;

  return (
    <div className="smart-card rounded-2xl p-4 sm:p-6 relative overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
        <div>
          <h3 className="text-sm sm:text-base font-extrabold t-primary flex items-center gap-2">
            <Zap className="w-4 h-4 text-blue-500 shrink-0" /> Live 2×2 Matrix Tree
          </h3>
          <p className="text-[11px] sm:text-xs t-secondary mt-0.5">
            3-Level View (<span className="font-mono font-bold text-cyan-400">{formatOqxId(rootDisplayId)}</span>) • Tap any box to expand next 2 levels
          </p>
        </div>

        <div className="flex items-center gap-1.5 flex-wrap">
          {isDrilled && (
            <>
              <button
                type="button"
                onClick={goBackOne}
                className="inline-flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-xl inset-panel hover:border-blue-500 t-primary transition"
              >
                <ArrowLeft className="w-3 h-3" /> Back
              </button>
              <button
                type="button"
                onClick={resetToMe}
                className="inline-flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-xl bg-blue-600 hover:bg-blue-500 text-white transition"
              >
                <Home className="w-3 h-3" /> My {formatOqxId(userId)}
              </button>
            </>
          )}
          <span className="inline-flex items-center gap-1.5 text-[10px] font-bold px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-500 border border-emerald-500/30">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            {loadingTree ? "Syncing..." : "Auto-Spillover"}
          </span>
        </div>
      </div>

      <div className="w-full overflow-x-auto rounded-2xl inset-panel px-1.5 py-3.5 sm:p-5">
        <div className="w-full max-w-[580px] mx-auto flex flex-col items-center">
          <div className="w-full flex justify-center">
            {renderNodeCard(rootNodeObj, "YOU", "root", false)}
          </div>

          <svg viewBox="0 0 400 32" preserveAspectRatio="none" className="w-full h-7 sm:h-9 -my-0.5" fill="none">
            <path
              d="M 200 2 C 200 16, 100 14, 100 30"
              stroke={treeData.l1Left ? "#10B981" : "rgba(148,163,184,0.35)"}
              strokeWidth="2"
              className={treeData.l1Left ? "animate-flow-dash" : ""}
            />
            <path
              d="M 200 2 C 200 16, 300 14, 300 30"
              stroke={treeData.l1Right ? "#3B82F6" : "rgba(148,163,184,0.35)"}
              strokeWidth="2"
              className={treeData.l1Right ? "animate-flow-dash" : ""}
            />
            <circle cx="100" cy="30" r="3.5" fill={treeData.l1Left ? "#10B981" : "rgba(148,163,184,0.4)"} />
            <circle cx="300" cy="30" r="3.5" fill={treeData.l1Right ? "#3B82F6" : "rgba(148,163,184,0.4)"} />
          </svg>

          <div className="w-full grid grid-cols-2 place-items-center">
            {renderNodeCard(treeData.l1Left, "Left #1", "emerald")}
            {renderNodeCard(treeData.l1Right, "Right #2", "blue")}
          </div>

          <svg viewBox="0 0 400 32" preserveAspectRatio="none" className="w-full h-7 sm:h-9 -my-0.5" fill="none">
            <path
              d="M 100 2 C 100 16, 50 14, 50 30"
              stroke={treeData.l2LL ? "#8B5CF6" : "rgba(148,163,184,0.3)"}
              strokeWidth="1.8"
              className={treeData.l2LL ? "animate-flow-dash" : ""}
            />
            <path
              d="M 100 2 C 100 16, 150 14, 150 30"
              stroke={treeData.l2LR ? "#F59E0B" : "rgba(148,163,184,0.3)"}
              strokeWidth="1.8"
              className={treeData.l2LR ? "animate-flow-dash" : ""}
            />
            <path
              d="M 300 2 C 300 16, 250 14, 250 30"
              stroke={treeData.l2RL ? "#8B5CF6" : "rgba(148,163,184,0.3)"}
              strokeWidth="1.8"
              className={treeData.l2RL ? "animate-flow-dash" : ""}
            />
            <path
              d="M 300 2 C 300 16, 350 14, 350 30"
              stroke={treeData.l2RR ? "#F59E0B" : "rgba(148,163,184,0.3)"}
              strokeWidth="1.8"
              className={treeData.l2RR ? "animate-flow-dash" : ""}
            />
            <circle cx="50" cy="30" r="3" fill={treeData.l2LL ? "#8B5CF6" : "rgba(148,163,184,0.35)"} />
            <circle cx="150" cy="30" r="3" fill={treeData.l2LR ? "#F59E0B" : "rgba(148,163,184,0.35)"} />
            <circle cx="250" cy="30" r="3" fill={treeData.l2RL ? "#8B5CF6" : "rgba(148,163,184,0.35)"} />
            <circle cx="350" cy="30" r="3" fill={treeData.l2RR ? "#F59E0B" : "rgba(148,163,184,0.35)"} />
          </svg>

          <div className="w-full grid grid-cols-4 place-items-center gap-1 sm:gap-2">
            {renderNodeCard(treeData.l2LL, "L1-L", "violet")}
            {renderNodeCard(treeData.l2LR, "L1-R", "amber")}
            {renderNodeCard(treeData.l2RL, "R2-L", "violet")}
            {renderNodeCard(treeData.l2RR, "R2-R", "amber")}
          </div>
        </div>
      </div>
    </div>
  );
}
