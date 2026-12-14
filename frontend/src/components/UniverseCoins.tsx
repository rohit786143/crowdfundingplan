"use client";

import React from "react";

export interface UniverseCoinConfig {
  id: string;
  name: string;
  src?: string; // Transparent PNG path in /public/coins/
  svgType?: "usdt" | "doge";
  top: string;
  left: string;
  size: number;
  opacity: number;
  blurClass: string;
  depth: number;
  pathClass: string;
  glowColor: string;
}

/**
 * Exact 7 Distinct Metallic Engraved Coins floating across the Crypto Universe:
 * 1. BTC (PNG)  2. ETH (PNG)  3. BNB (PNG)  4. USDT (Engraved SVG)
 * 5. DOGE (Engraved SVG)      6. SHIB (PNG) 7. SOL (PNG)
 */
export const SEVEN_UNIVERSE_COINS: UniverseCoinConfig[] = [
  {
    id: "btc",
    name: "Bitcoin (BTC)",
    src: "/coins/btc.png",
    top: "10%",
    left: "87%",
    size: 112,
    opacity: 0.52,
    blurClass: "",
    depth: 1.4,
    pathClass: "coin-path-1",
    glowColor: "drop-shadow(0 0 22px rgba(245, 158, 11, 0.42))",
  },
  {
    id: "eth",
    name: "Ethereum (ETH)",
    src: "/coins/eth.png",
    top: "12%",
    left: "6%",
    size: 92,
    opacity: 0.45,
    blurClass: "",
    depth: 1.1,
    pathClass: "coin-path-2",
    glowColor: "drop-shadow(0 0 18px rgba(251, 191, 36, 0.35))",
  },
  {
    id: "bnb",
    name: "BNB (BNB)",
    src: "/coins/bnb.png",
    top: "66%",
    left: "88%",
    size: 108,
    opacity: 0.54,
    blurClass: "",
    depth: 1.35,
    pathClass: "coin-path-3",
    glowColor: "drop-shadow(0 0 24px rgba(243, 186, 47, 0.48))",
  },
  {
    id: "usdt",
    name: "Tether (USDT)",
    svgType: "usdt",
    top: "76%",
    left: "13%",
    size: 96,
    opacity: 0.5,
    blurClass: "",
    depth: 1.2,
    pathClass: "coin-path-4",
    glowColor: "drop-shadow(0 0 20px rgba(16, 185, 129, 0.45))",
  },
  {
    id: "doge",
    name: "Dogecoin (DOGE)",
    svgType: "doge",
    top: "40%",
    left: "92%",
    size: 74,
    opacity: 0.36,
    blurClass: "blur-[0.6px]",
    depth: 0.8,
    pathClass: "coin-path-5",
    glowColor: "drop-shadow(0 0 16px rgba(217, 119, 6, 0.35))",
  },
  {
    id: "shib",
    name: "Shiba Inu (SHIB)",
    src: "/coins/shib.png",
    top: "82%",
    left: "56%",
    size: 84,
    opacity: 0.42,
    blurClass: "blur-[0.4px]",
    depth: 0.95,
    pathClass: "coin-path-6",
    glowColor: "drop-shadow(0 0 18px rgba(234, 88, 12, 0.38))",
  },
  {
    id: "sol",
    name: "Solana (SOL)",
    src: "/coins/sol.png",
    top: "26%",
    left: "48%",
    size: 68,
    opacity: 0.3,
    blurClass: "blur-[1px]",
    depth: 0.65,
    pathClass: "coin-path-7",
    glowColor: "drop-shadow(0 0 14px rgba(245, 158, 11, 0.3))",
  },
];

function EngravedUsdtCoinSvg() {
  return (
    <svg viewBox="0 0 200 200" className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <radialGradient id="usdtRim" cx="35%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#A7F3D0" />
          <stop offset="45%" stopColor="#10B981" />
          <stop offset="85%" stopColor="#047857" />
          <stop offset="100%" stopColor="#064E3B" />
        </radialGradient>
        <linearGradient id="usdtFace" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#34D399" />
          <stop offset="50%" stopColor="#059669" />
          <stop offset="100%" stopColor="#065F46" />
        </linearGradient>
      </defs>
      <circle cx="100" cy="100" r="97" fill="url(#usdtRim)" stroke="#D1FAE5" strokeWidth="2.5" />
      <circle cx="100" cy="100" r="84" fill="url(#usdtFace)" stroke="#6EE7B7" strokeWidth="1.8" />
      <circle cx="100" cy="100" r="76" fill="none" stroke="#A7F3D0" strokeWidth="1" strokeDasharray="3 4" opacity="0.7" />
      <circle cx="100" cy="100" r="64" fill="none" stroke="#34D399" strokeWidth="1.2" opacity="0.55" />
      {/* Specular highlight arc */}
      <path d="M 38 66 A 72 72 0 0 1 138 36" fill="none" stroke="#FFFFFF" strokeWidth="3.5" strokeLinecap="round" opacity="0.35" />
      {/* Embossed Tether Emblem */}
      <path d="M 62 66 H 138 V 80 H 108 V 140 H 92 V 80 H 62 Z" fill="#ECFDF5" />
      <ellipse cx="100" cy="96" rx="46" ry="12" fill="none" stroke="#ECFDF5" strokeWidth="6" />
    </svg>
  );
}

function EngravedDogeCoinSvg() {
  return (
    <svg viewBox="0 0 200 200" className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <radialGradient id="dogeRim" cx="32%" cy="28%" r="72%">
          <stop offset="0%" stopColor="#FEF08A" />
          <stop offset="45%" stopColor="#EAB308" />
          <stop offset="85%" stopColor="#A16207" />
          <stop offset="100%" stopColor="#713F12" />
        </radialGradient>
        <linearGradient id="dogeFace" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FDE047" />
          <stop offset="50%" stopColor="#CA8A04" />
          <stop offset="100%" stopColor="#854D0E" />
        </linearGradient>
      </defs>
      <circle cx="100" cy="100" r="97" fill="url(#dogeRim)" stroke="#FEF9C3" strokeWidth="2.5" />
      <circle cx="100" cy="100" r="84" fill="url(#dogeFace)" stroke="#FDE047" strokeWidth="1.8" />
      <circle cx="100" cy="100" r="76" fill="none" stroke="#FEF08A" strokeWidth="1.2" strokeDasharray="4 4" opacity="0.75" />
      <path d="M 36 68 A 72 72 0 0 1 140 36" fill="none" stroke="#FFFFFF" strokeWidth="3.5" strokeLinecap="round" opacity="0.35" />
      {/* Embossed Ð (Dogecoin) Symbol */}
      <text
        x="100"
        y="128"
        textAnchor="middle"
        fill="#FEFCE8"
        fontFamily="Georgia, serif"
        fontWeight="900"
        fontSize="94"
      >
        Ð
      </text>
    </svg>
  );
}

export function UniverseCoinsLayer({ parallax }: { parallax: { x: number; y: number } }) {
  return (
    <div className="absolute inset-0 pointer-events-none" style={{ perspective: 900 }}>
      {SEVEN_UNIVERSE_COINS.map((coin) => (
        <div
          key={coin.id}
          style={{
            top: coin.top,
            left: coin.left,
            opacity: coin.opacity,
            transform: `translate3d(${parallax.x * coin.depth}px, ${parallax.y * coin.depth}px, 0)`,
            transition: "transform 0.35s ease-out",
          }}
          className="absolute"
        >
          <div
            style={{
              width: coin.size,
              height: coin.size,
              filter: coin.glowColor,
            }}
            className={`${coin.pathClass} ${coin.blurClass} will-change-transform`}
          >
            {coin.src ? (
              <img
                src={coin.src}
                alt={coin.name}
                width={coin.size}
                height={coin.size}
                draggable={false}
                className="w-full h-full object-contain rounded-full select-none"
              />
            ) : coin.svgType === "usdt" ? (
              <EngravedUsdtCoinSvg />
            ) : (
              <EngravedDogeCoinSvg />
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
