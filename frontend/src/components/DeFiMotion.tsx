"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Crown, Users, ShieldCheck, Flame, Zap, Globe, Coins } from "lucide-react";
import { shortAddr } from "@/lib/protocol";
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
export function MatrixFlowVisual({
  userId,
  userRankName,
  leftChild,
  rightChild,
}: {
  userId: number;
  userRankName: string;
  leftChild?: string;
  rightChild?: string;
}) {
  const hasLeft = Boolean(leftChild && leftChild !== "0x0000000000000000000000000000000000000000");
  const hasRight = Boolean(rightChild && rightChild !== "0x0000000000000000000000000000000000000000");

  return (
    <div className="smart-card rounded-3xl p-6 relative overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
        <div>
          <h3 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
            <Zap className="w-4 h-4 text-blue-600" /> Live 2×2 Crowdfunding Matrix Tree
          </h3>
          <p className="text-xs text-slate-500">
            Real-time on-chain spillover & placement nodes for ID{" "}
            <span className="font-mono font-bold text-blue-700">#{userId}</span>
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 text-[11px] font-bold px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          Auto-Spillover Active
        </span>
      </div>

      <div className="flex flex-col items-center">
        <motion.div
          whileHover={{ scale: 1.03 }}
          className="px-6 py-3 rounded-2xl bg-gradient-to-r from-pink-600 via-fuchsia-600 to-violet-600 text-white shadow-md flex items-center gap-3 z-10"
        >
          <div className="w-8 h-8 rounded-xl bg-white/20 flex items-center justify-center font-black text-xs">
            YOU
          </div>
          <div>
            <div className="text-xs font-extrabold font-mono">User ID #{userId}</div>
            <div className="text-[11px] text-sky-100 font-semibold">{userRankName} Active</div>
          </div>
        </motion.div>

        <svg viewBox="0 0 360 66" className="w-full max-w-md h-16 -my-1" fill="none">
          <path
            d="M 180 4 C 180 34, 90 28, 90 62"
            stroke={hasLeft ? "#10B981" : "#CBD5E1"}
            strokeWidth="2.6"
            className={hasLeft ? "animate-flow-dash" : ""}
          />
          <path
            d="M 180 4 C 180 34, 270 28, 270 62"
            stroke={hasRight ? "#2563EB" : "#CBD5E1"}
            strokeWidth="2.6"
            className={hasRight ? "animate-flow-dash" : ""}
          />
          <circle cx="90" cy="62" r="4.5" fill={hasLeft ? "#10B981" : "#CBD5E1"} />
          <circle cx="270" cy="62" r="4.5" fill={hasRight ? "#2563EB" : "#CBD5E1"} />
        </svg>

        <div className="grid grid-cols-2 gap-4 w-full max-w-md">
          <motion.div
            whileHover={{ y: -3 }}
            className={`p-4 rounded-2xl border text-center transition ${
              hasLeft
                ? "bg-emerald-50 border-emerald-200 shadow-sm"
                : "bg-slate-50 border-dashed border-slate-300"
            }`}
          >
            <div className="text-[11px] font-bold uppercase tracking-wider text-emerald-700 flex items-center justify-center gap-1">
              <Users className="w-3.5 h-3.5" /> Left Seat #1
            </div>
            <div className="font-mono text-xs font-bold text-slate-900 mt-1">
              {hasLeft ? shortAddr(leftChild) : "Open Slot"}
            </div>
          </motion.div>

          <motion.div
            whileHover={{ y: -3 }}
            className={`p-4 rounded-2xl border text-center transition ${
              hasRight
                ? "bg-blue-50 border-blue-200 shadow-sm"
                : "bg-slate-50 border-dashed border-slate-300"
            }`}
          >
            <div className="text-[11px] font-bold uppercase tracking-wider text-blue-700 flex items-center justify-center gap-1">
              <Users className="w-3.5 h-3.5" /> Right Seat #2
            </div>
            <div className="font-mono text-xs font-bold text-slate-900 mt-1">
              {hasRight ? shortAddr(rightChild) : "Open Slot"}
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
