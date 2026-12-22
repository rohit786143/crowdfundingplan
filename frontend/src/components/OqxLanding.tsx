"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { useConnectModal } from "@rainbow-me/rainbowkit";
import { type Address } from "viem";
import {
  ArrowUpRight,
  ChevronDown,
  Globe,
  Menu,
  X,
  ShieldCheck,
  Wallet,
  UserPlus,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
  FileText,
  Sparkles,
  LogIn,
  LogOut,
  Lock,
} from "lucide-react";
import {
  PROTOCOL_ADDRESS,
  EXPLORER_BASE,
  NETWORK_LABEL,
  IS_LOCAL,
  IS_TESTNET,
  shortAddr,
  formatOqxId,
} from "@/lib/protocol";
import { AnimatedCounter, ThemeToggleButton } from "./DeFiMotion";
import {
  ScrollProgressBar,
  OutcrowdCursor,
  HeroScrollStage,
  ScrollZoomSection,
  MagneticWrap,
} from "./OutcrowdMotion";

export interface PublicActivityRow {
  timestampUtc: string;
  wallet: string;
  eventLabel: string;
  txHash: string;
  blockNumber: bigint;
}

interface OqxLandingProps {
  totalParticipants: number;
  activityFeed: PublicActivityRow[];
  isConnected: boolean;
  connectedAddress?: Address;
  isConnectedRegistered: boolean;
  connectedUserId?: number;
  walletUsdtBalance?: number;
  isWrongNetwork?: boolean;
  verifiedSponsor?: { id: number; address: Address; rank: number; directs: number } | null;
  sponsorInput: string;
  setSponsorInput: (v: string) => void;
  loginIdInput: string;
  setLoginIdInput: (v: string) => void;
  loading: boolean;
  toast: { type: "success" | "error" | "info"; msg: string } | null;
  setToast: (t: { type: "success" | "error" | "info"; msg: string } | null) => void;
  justRegistered: boolean;
  onEnterDashboard: () => void;
  onRegister: () => Promise<void>;
  onLoginById: () => Promise<void>;
  onMintTestUsdt: () => Promise<void>;
  modalOpen: boolean;
  setModalOpen: (v: boolean) => void;
  modalTab: "register" | "connect";
  setModalTab: (t: "register" | "connect") => void;
  onRequestConnect?: () => void;
  onDisconnectWallet?: () => void;
}

type Lang = "en" | "hi";

const COPY = {
  en: {
    nav: {
      architecture: "Architecture",
      ecosystem: "Ecosystem",
      howItWorks: "How It Works",
      transparency: "Transparency",
      faq: "FAQ",
      connect: "Connect Wallet",
      enterDashboard: "Enter Dashboard",
      register: "Register",
    },
    hero: {
      badge: "LIVE ON BNB SMART CHAIN (BEP20) • DECENTRALIZED ARCHITECTURE",
      title: "Own Your Ecosystem. Verified Entirely On-Chain.",
      subtitle:
        "Non-custodial BNB Smart Chain protocol. Automated smart-contract execution. Zero centralized custody.",
      primaryCta: "Get Started ($25 Entry)",
      secondaryCta: "View Live Contract",
      trust: {
        blockchainLabel: "Blockchain",
        blockchainVal: "BNB Smart Chain (BEP20)",
        walletsLabel: "Supported Wallets",
        walletsVal: "SafePal • Trust Wallet",
        participantsLabel: "Total Participants",
        contractLabel: "Verified Contract",
        viewBscScan: "View on BscScan",
      },
    },
    arch: {
      eyebrow: "CORE ARCHITECTURE",
      title: "The OQX Unique Edge",
      subtitle: "Self-custody, immutable code, and instant on-chain verification.",
      items: [
        {
          title: "100% Non-Custodial",
          desc: "Assets stay in your SafePal or Trust Wallet — never held by OQX.",
        },
        {
          title: "Immutable Contracts",
          desc: "Locked on-chain rules with zero admin backdoors or manual overrides.",
        },
        {
          title: "Instant Settlement",
          desc: "Autonomous smart-contract execution with zero withdrawal queues.",
        },
        {
          title: "Open Transparency",
          desc: "Every registration and milestone is publicly verifiable on BscScan.",
        },
      ],
    },
    how: {
      eyebrow: "3-STEP PROTOCOL FLOW",
      title: "How It Works",
      subtitle: "Wallet-native onboarding — no email, no password, no KYC.",
      steps: [
        {
          step: "Step 01",
          title: "Connect Wallet",
          desc: "Link SafePal or Trust Wallet via a verified referral link.",
        },
        {
          step: "Step 02",
          title: "Activate $25 Entry",
          desc: "Complete one-time on-chain activation directly via smart contract.",
        },
        {
          step: "Step 03",
          title: "Unlock Ecosystem",
          desc: "Track live tiers and NFT-linked milestones inside your dashboard.",
        },
      ],
    },
    layers: {
      eyebrow: "STRUCTURAL OVERVIEW",
      title: "Ecosystem Layers",
      subtitle: "Four modular protocol layers built for transparent on-chain growth.",
      colLayer: "Layer",
      colRole: "Role in the OQX Ecosystem",
      colVis: "Visibility",
      rows: [
        {
          name: "Entry & Onboarding Layer",
          role: "Wallet-native registration anchoring your permanent on-chain identity.",
          visibility: "Public Flow",
        },
        {
          name: "Placement & Structure Layer",
          role: "Automated structural placement for continuous community flow.",
          visibility: "Dashboard Only",
        },
        {
          name: "Generation & Continuity Layer",
          role: "Long-term ecosystem progression supporting active leaders.",
          visibility: "Member Docs",
        },
        {
          name: "NFT Royalty & Recognition Layer",
          role: "On-chain digital collectibles and milestone tier badges.",
          visibility: "Post-Connect",
        },
      ],
    },
    activity: {
      eyebrow: "LIVE ON-CHAIN PROOF",
      title: "Real-Time On-Chain Activity",
      subtitle: "Every event on OQX is verifiable on BNB Smart Chain as it happens.",
      colTime: "Timestamp",
      colWallet: "Wallet Address",
      colEvent: "On-Chain Event",
      colExplorer: "Explorer",
      viewTx: "View Tx",
      empty: "Listening for live BNB Smart Chain events...",
    },
    security: {
      eyebrow: "TRANSPARENCY & AUDIT POSTURE",
      title: "Security & Independent Verification",
      points: [
        {
          title: "Audit-Ready Solidity Architecture",
          desc: "Engineered around BNB Chain security best practices, guarding against reentrancy, unauthorized access, and replay vulnerabilities.",
        },
        {
          title: "Zero Fund-Holding Posture",
          desc: "No pooled central treasury awaiting manual release; smart-contract rules route transactions directly on-chain.",
        },
        {
          title: "Verify Before You Participate",
          desc: "Every participant is encouraged to inspect the official contract address on BscScan and review the technical whitepaper independently before connecting.",
        },
      ],
      ctaWhitepaper: "Read Whitepaper (PDF)",
      ctaBscScan: "Explore Contract on BscScan",
    },
    faq: {
      eyebrow: "FREQUENTLY ASKED QUESTIONS",
      title: "Protocol Clarity & Common Questions",
      items: [
        {
          q: "Does OQX hold my funds?",
          a: "No. OQX is a decentralized smart-contract interface on BNB Smart Chain. It does not hold user deposits or control your private keys.",
        },
        {
          q: "Which wallets are recommended?",
          a: "For the smoothest experience, use non-custodial BEP20 wallets such as SafePal or Trust Wallet.",
        },
        {
          q: "Where can I review the detailed reward mechanics?",
          a: "Complete structural mechanics, tier rules, and progression logic are available inside the authenticated member documentation and official whitepaper after reviewing the platform overview.",
        },
        {
          q: "Are returns or outcomes guaranteed?",
          a: "No. OQX is a decentralized software protocol. Participation outcomes depend entirely on real community activity, ecosystem growth, and individual effort.",
        },
      ],
    },
    footer: {
      quickLinksTitle: "Quick Links",
      communityTitle: "Community Links",
      copyright: "© 2026 OQX Network. All Rights Reserved.",
      disclaimerTitle: "Disclaimer:",
      disclaimerText:
        "OQX Network (One Quest Xperience) is a decentralized Web3 software interface operating on BNB Smart Chain. Nothing on this website constitutes financial, investment, tax, or legal advice. There are no guaranteed returns or fixed income promises. Participants are solely responsible for their wallet security, private keys, and independent verification of smart contracts before interacting.",
    },
  },
  hi: {
    nav: {
      architecture: "आर्किटेक्चर",
      ecosystem: "इकोसिस्टम",
      howItWorks: "कैसे काम करता है",
      transparency: "पारदर्शिता",
      faq: "सवाल-जवाब",
      connect: "वॉलेट कनेक्ट करें",
      enterDashboard: "डैशबोर्ड खोलें",
      register: "रजिस्टर करें",
    },
    hero: {
      badge: "BNB SMART CHAIN (BEP20) पर लाइव • विकेंद्रीकृत आर्किटेक्चर",
      title: "अपना इकोसिस्टम खुद संभालें। पूरी तरह ऑन-चेन सत्यापित।",
      subtitle: "नॉन-कस्टोडियल BNB Smart Chain प्रोटोकॉल। स्वचालित स्मार्ट कॉन्ट्रैक्ट। शून्य केंद्रीकृत कस्टडी।",
      primaryCta: "शुरू करें ($25 एंट्री)",
      secondaryCta: "लाइव कॉन्ट्रैक्ट देखें",
      trust: {
        blockchainLabel: "ब्लॉकचेन",
        blockchainVal: "BNB Smart Chain (BEP20)",
        walletsLabel: "समर्थित वॉलेट",
        walletsVal: "SafePal • Trust Wallet",
        participantsLabel: "कुल प्रतिभागी",
        contractLabel: "सत्यापित कॉन्ट्रैक्ट",
        viewBscScan: "BscScan पर देखें",
      },
    },
    arch: {
      eyebrow: "कोर आर्किटेक्चर",
      title: "OQX की विशिष्ट खूबियाँ",
      subtitle: "सेल्फ-कस्टडी, अपरिवर्तनीय कोड और खुली ऑन-चेन पारदर्शिता।",
      items: [
        {
          title: "100% नॉन-कस्टोडियल",
          desc: "संपत्ति हमेशा आपके SafePal या Trust Wallet में सुरक्षित रहती है।",
        },
        {
          title: "अपरिवर्तनीय कॉन्ट्रैक्ट",
          desc: "सीधे ब्लॉकचेन पर लॉक नियम — कोई एडमिन बैकडोर या बदलाव नहीं।",
        },
        {
          title: "तत्काल सेटलमेंट",
          desc: "बिना किसी कतार या मैनुअल देरी के स्वचालित ऑन-चेन निष्पादन।",
        },
        {
          title: "ओपन पारदर्शिता",
          desc: "हर रजिस्ट्रेशन और माइलस्टोन BscScan पर सार्वजनिक रूप से सत्यापित।",
        },
      ],
    },
    how: {
      eyebrow: "3-स्टेप प्रोटोकॉल फ्लो",
      title: "यह कैसे काम करता है",
      subtitle: "सीधा वॉलेट ऑनबोर्डिंग — बिना ईमेल, बिना पासवर्ड, बिना KYC।",
      steps: [
        {
          step: "स्टेप 01",
          title: "वॉलेट कनेक्ट करें",
          desc: "सत्यापित रेफरल लिंक से SafePal या Trust Wallet कनेक्ट करें।",
        },
        {
          step: "स्टेप 02",
          title: "$25 एंट्री एक्टिवेट करें",
          desc: "सीधे स्मार्ट कॉन्ट्रैक्ट के माध्यम से वन-टाइम ऑन-चेन एंट्री पूरी करें।",
        },
        {
          step: "स्टेप 03",
          title: "इकोसिस्टम अनलॉक करें",
          desc: "अपने डैशबोर्ड में लाइव टियर और NFT-आधारित माइलस्टोन ट्रैक करें।",
        },
      ],
    },
    layers: {
      eyebrow: "संरचनात्मक अवलोकन",
      title: "इकोसिस्टम लेयर्स",
      subtitle: "पारदर्शी ऑन-चेन विकास के लिए निर्मित चार मॉड्यूलर लेयर्स।",
      colLayer: "लेयर",
      colRole: "OQX इकोसिस्टम में भूमिका",
      colVis: "विज़िबिलिटी",
      rows: [
        {
          name: "एंट्री और ऑनबोर्डिंग लेयर",
          role: "वॉलेट-नेटिव रजिस्ट्रेशन जो आपकी स्थायी ऑन-चेन पहचान बनाता है।",
          visibility: "Public Flow",
        },
        {
          name: "प्लेसमेंट और स्ट्रक्चर लेयर",
          role: "निरंतर कम्युनिटी फ्लो के लिए स्वचालित संरचनात्मक प्लेसमेंट।",
          visibility: "Dashboard Only",
        },
        {
          name: "जनरेशन और कंटिन्यूटी लेयर",
          role: "सक्रिय कम्युनिटी लीडर्स के लिए दीर्घकालिक प्रगति संरचना।",
          visibility: "Member Docs",
        },
        {
          name: "NFT रॉयल्टी और रिकग्निशन लेयर",
          role: "ऑन-चेन डिजिटल बैज और कम्युनिटी टियर माइलस्टोन।",
          visibility: "Post-Connect",
        },
      ],
    },
    activity: {
      eyebrow: "लाइव ऑन-चेन प्रूफ",
      title: "रियल-टाइम ऑन-चेन एक्टिविटी",
      subtitle: "OQX पर होने वाला हर इवेंट BNB Smart Chain पर तुरंत सत्यापित किया जा सकता है।",
      colTime: "समय (UTC)",
      colWallet: "वॉलेट एड्रेस",
      colEvent: "ऑन-चेन इवेंट",
      colExplorer: "एक्सप्लोरर",
      viewTx: "Tx देखें",
      empty: "BNB Smart Chain से लाइव इवेंट्स लोड हो रहे हैं...",
    },
    security: {
      eyebrow: "पारदर्शिता और सुरक्षा",
      title: "सुरक्षा और स्वतंत्र सत्यापन",
      points: [
        {
          title: "ऑडिट-रेडी सॉलिडिटी आर्किटेक्चर",
          desc: "BNB Chain के सुरक्षा मानकों पर निर्मित, री-एंट्रेंसी और अनधिकृत एक्सेस से सुरक्षित।",
        },
        {
          title: "शून्य फंड-होल्डिंग नीति",
          desc: "कोई केंद्रीकृत ट्रेज़री नहीं; स्मार्ट-कॉन्ट्रैक्ट नियम सीधे ऑन-चेन ट्रांज़ैक्शन रूट करते हैं।",
        },
        {
          title: "भाग लेने से पहले स्वयं जाँचें",
          desc: "हर प्रतिभागी को कनेक्ट करने से पहले BscScan पर आधिकारिक कॉन्ट्रैक्ट एड्रेस और तकनीकी व्हाइटपेपर की जाँच करने के लिए प्रोत्साहित किया जाता है।",
        },
      ],
      ctaWhitepaper: "व्हाइटपेपर पढ़ें (PDF)",
      ctaBscScan: "BscScan पर कॉन्ट्रैक्ट देखें",
    },
    faq: {
      eyebrow: "अक्सर पूछे जाने वाले सवाल",
      title: "प्रोटोकॉल स्पष्टता और सामान्य प्रश्न",
      items: [
        {
          q: "क्या OQX मेरे फंड को अपने पास रखता है?",
          a: "नहीं। OQX BNB Smart Chain पर एक विकेंद्रीकृत स्मार्ट-कॉन्ट्रैक्ट इंटरफ़ेस है। यह यूज़र के डिपॉज़िट नहीं रखता और न ही आपकी प्राइवेट कीज़ को नियंत्रित करता है।",
        },
        {
          q: "कौन से वॉलेट सबसे उपयुक्त हैं?",
          a: "सबसे सुगम अनुभव के लिए SafePal या Trust Wallet जैसे नॉन-कस्टोडियल BEP20 वॉलेट का उपयोग करें।",
        },
        {
          q: "विस्तृत रिवॉर्ड मैकेनिक्स कहाँ देखे जा सकते हैं?",
          a: "संपूर्ण संरचनात्मक नियम और टियर लॉजिक प्रमाणित मेंबर डैशबोर्ड डॉक्यूमेंटेशन और आधिकारिक व्हाइटपेपर में उपलब्ध हैं।",
        },
        {
          q: "क्या कोई निश्चित रिटर्न या गारंटी है?",
          a: "नहीं। OQX एक विकेंद्रीकृत सॉफ़्टवेयर प्रोटोकॉल है। परिणाम पूरी तरह वास्तविक कम्युनिटी गतिविधि, इकोसिस्टम विकास और व्यक्तिगत प्रयास पर निर्भर करते हैं।",
        },
      ],
    },
    footer: {
      quickLinksTitle: "त्वरित लिंक",
      communityTitle: "कम्युनिटी लिंक",
      copyright: "© 2026 OQX Network. सर्वाधिकार सुरक्षित।",
      disclaimerTitle: "अस्वीकरण (Disclaimer):",
      disclaimerText:
        "OQX Network (One Quest Xperience) BNB Smart Chain पर संचालित एक विकेंद्रीकृत Web3 सॉफ़्टवेयर इंटरफ़ेस है। इस वेबसाइट की कोई भी जानकारी वित्तीय, निवेश, कर या कानूनी सलाह नहीं है। कोई गारंटीड रिटर्न या निश्चित आय का वादा नहीं है। प्रतिभागी अपने वॉलेट की सुरक्षा और स्मार्ट कॉन्ट्रैक्ट के स्वतंत्र सत्यापन के लिए स्वयं जिम्मेदार हैं।",
    },
  },
};

/* ============================================================================
   CUSTOM 3D-STYLE VECTOR VISUALS (OQX BLUEPRINT SECTION 11 — ZERO CASH/COINS)
   ============================================================================ */

function OqxLogoMark({ size = 36 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="oqxMarkGrad" x1="4" y1="4" x2="36" y2="36" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#22D3EE" />
          <stop offset="55%" stopColor="#0EA5E9" />
          <stop offset="100%" stopColor="#F59E0B" />
        </linearGradient>
      </defs>
      <polygon
        points="20,2 36,11 36,29 20,38 4,29 4,11"
        fill="rgba(11,14,20,0.9)"
        stroke="url(#oqxMarkGrad)"
        strokeWidth="2.2"
      />
      <polygon
        points="20,9 29,14.5 29,25.5 20,31 11,25.5 11,14.5"
        fill="url(#oqxMarkGrad)"
        fillOpacity="0.18"
        stroke="#22D3EE"
        strokeWidth="1.2"
      />
      <circle cx="20" cy="20" r="4.5" fill="url(#oqxMarkGrad)" />
    </svg>
  );
}

/** Giant Animated 3D Metallic OQX Emblem with Red × Blue × Gold Light Reflections */
function OqxHeroCoreVisual({
  totalParticipants,
  onOpenRegister,
  bscContractUrl,
}: {
  totalParticipants: number;
  onOpenRegister: () => void;
  bscContractUrl: string;
}) {
  return (
    <div className="relative w-full max-w-[440px] mx-auto py-4 sm:py-6 flex flex-col items-center justify-center select-none">
      {/* Bright Multi-Color Red / Blue / Gold Light-Reflection Aura */}
      <motion.div
        animate={{ scale: [1, 1.08, 1], opacity: [0.55, 0.78, 0.55] }}
        transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut" }}
        className="absolute inset-0 rounded-full blur-3xl pointer-events-none"
        style={{
          background:
            "radial-gradient(circle at 30% 35%, rgba(255,46,99,0.52), rgba(37,99,235,0.48) 52%, rgba(251,191,36,0.28) 80%, transparent 92%)",
        }}
      />

      {/* Counter-Rotating Light-Reflection Orbital Rings */}
      <div className="relative w-56 h-56 sm:w-80 sm:h-80 flex items-center justify-center">
        {/* Outer Prismatic Ring */}
        <div
          className="absolute inset-0 rounded-full p-[2px] animate-spin-slow opacity-90"
          style={{
            background:
              "conic-gradient(from 0deg, #ff2e63, #fbbf24, #38bdf8, #3b82f6, transparent 70%, #ff2e63)",
          }}
        >
          <div className="w-full h-full rounded-full bg-[var(--bg-page)]/90 backdrop-blur-xl" />
        </div>

        {/* Inner Reverse-Spinning Light Ring */}
        <div
          className="absolute inset-4 rounded-full p-[1.5px] animate-spin-reverse opacity-85"
          style={{
            background:
              "conic-gradient(from 180deg, #38bdf8, transparent 35%, #ff3b6b, #fbbf24, transparent 80%, #38bdf8)",
          }}
        >
          <div className="w-full h-full rounded-full bg-gradient-to-br from-[#1d2d5c]/80 via-[#151e3d]/85 to-[#2b173c]/80 backdrop-blur-xl" />
        </div>

        {/* Orbiting Specular Light Nodes */}
        <div className="absolute inset-0 animate-spin-slow pointer-events-none">
          <span className="absolute -top-1.5 left-1/2 -translate-x-1/2 w-3.5 h-3.5 rounded-full bg-[#ff3b6b] shadow-[0_0_18px_4px_rgba(255,59,107,0.85)]" />
          <span className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 w-3.5 h-3.5 rounded-full bg-[#38bdf8] shadow-[0_0_18px_4px_rgba(56,189,248,0.85)]" />
        </div>
        <div className="absolute inset-4 animate-spin-reverse pointer-events-none">
          <span className="absolute top-1/2 -right-1.5 -translate-y-1/2 w-3 h-3 rounded-full bg-amber-300 shadow-[0_0_16px_4px_rgba(251,191,36,0.9)]" />
        </div>

        {/* CONTINUOUS RIBBON OQX MONOGRAM WITH SNAKE-LIKE MOVING NEON LIGHT */}
        <motion.div
          animate={{ y: [0, -5, 0] }}
          transition={{ duration: 3.6, repeat: Infinity, ease: "easeInOut" }}
          className="relative z-10 flex flex-col items-center justify-center text-center px-3 w-full"
        >
          <svg
            viewBox="0 0 320 124"
            className="w-[185px] sm:w-[255px] h-auto overflow-visible"
            fill="none"
            aria-label="OQX Animated Ribbon Logo"
          >
            <defs>
              <linearGradient id="oqxSnakeGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#FF2E63" />
                <stop offset="32%" stopColor="#FBBF24" />
                <stop offset="66%" stopColor="#38BDF8" />
                <stop offset="100%" stopColor="#00FFA3" />
              </linearGradient>
              <filter id="oqxSnakeGlow" x="-30%" y="-30%" width="160%" height="160%">
                <feGaussianBlur stdDeviation="4.5" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            {/* Base Crisp White Metallic O-Q-X Continuous Ribbon Path */}
            <path
              d="M 88 78 A 34 34 0 1 1 88 46 C 98 62, 114 96, 146 96 A 34 34 0 1 0 120 42 C 138 24, 174 26, 186 58 L 210 92 C 224 106, 256 102, 274 82 M 214 42 C 230 24, 260 24, 276 44 M 182 78 L 194 98"
              stroke="rgba(255,255,255,0.28)"
              strokeWidth="10"
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            {/* Main Continuous Infinity-Wave Snake Path (O -> Q -> X) */}
            <path
              d="M 88 78 A 34 34 0 1 1 88 46 C 98 62, 114 96, 146 96 A 34 34 0 1 0 120 42 C 138 24, 174 26, 186 58 L 210 92 C 224 106, 256 102, 274 82"
              stroke="url(#oqxSnakeGrad)"
              strokeWidth="10.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              filter="url(#oqxSnakeGlow)"
              className="oqx-snake-beam"
            />

            {/* Bright White Specular Snake Head Racing Inside the Ribbon */}
            <path
              d="M 88 78 A 34 34 0 1 1 88 46 C 98 62, 114 96, 146 96 A 34 34 0 1 0 120 42 C 138 24, 174 26, 186 58 L 210 92 C 224 106, 256 102, 274 82"
              stroke="#FFFFFF"
              strokeWidth="4.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              filter="url(#oqxSnakeGlow)"
              className="oqx-snake-head"
            />

            {/* Q-Tail & X Upper Arc Highlight */}
            <path
              d="M 182 78 L 194 98 M 214 42 C 230 24, 260 24, 276 44"
              stroke="url(#oqxSnakeGrad)"
              strokeWidth="10"
              strokeLinecap="round"
              strokeLinejoin="round"
              filter="url(#oqxSnakeGlow)"
              opacity="0.92"
            />
          </svg>

          <div className="mt-2.5 text-[10px] sm:text-[11px] font-sans font-semibold tracking-[0.24em] uppercase text-slate-200/90">
            ONE QUEST XPERIENCE
          </div>
        </motion.div>
      </div>
    </div>
  );
}

/** Section 11B: 4 Custom 3D-Style Architecture Icons */
function ArchitectureIcon({ index }: { index: number }) {
  if (index === 0) {
    // Vault/Wallet protected by golden shield
    return (
      <svg viewBox="0 0 48 48" className="w-11 h-11" fill="none">
        <rect x="6" y="12" width="30" height="24" rx="6" fill="rgba(34,211,238,0.14)" stroke="#22D3EE" strokeWidth="2" />
        <rect x="24" y="20" width="12" height="8" rx="3" fill="rgba(34,211,238,0.25)" stroke="#67E8F9" strokeWidth="1.5" />
        <path d="M35 8L43 11V19C43 24.5 39.2 28.8 35 30.5C30.8 28.8 27 24.5 27 19V11L35 8Z" fill="rgba(245,158,11,0.25)" stroke="#F59E0B" strokeWidth="2" />
        <path d="M32 19L34.2 21.2L38.5 16.5" stroke="#FBBF24" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }
  if (index === 1) {
    // Locked crystal code block / unbreakable chain-link
    return (
      <svg viewBox="0 0 48 48" className="w-11 h-11" fill="none">
        <polygon points="24,5 40,14 40,34 24,43 8,34 8,14" fill="rgba(34,211,238,0.12)" stroke="#22D3EE" strokeWidth="2" />
        <rect x="17" y="21" width="14" height="11" rx="3" fill="rgba(245,158,11,0.22)" stroke="#F59E0B" strokeWidth="2" />
        <path d="M20 21V17C20 14.8 21.8 13 24 13C26.2 13 28 14.8 28 17V21" stroke="#FBBF24" strokeWidth="2" strokeLinecap="round" />
        <circle cx="24" cy="26.5" r="1.8" fill="#67E8F9" />
      </svg>
    );
  }
  if (index === 2) {
    // High-speed light wave transferring between two wallet nodes
    return (
      <svg viewBox="0 0 48 48" className="w-11 h-11" fill="none">
        <circle cx="10" cy="24" r="6" fill="rgba(34,211,238,0.2)" stroke="#22D3EE" strokeWidth="2" />
        <circle cx="38" cy="24" r="6" fill="rgba(245,158,11,0.2)" stroke="#F59E0B" strokeWidth="2" />
        <path d="M16 24H32" stroke="#00FFA3" strokeWidth="2.4" strokeLinecap="round" strokeDasharray="3 3" />
        <path d="M27 19L32 24L27 29" stroke="#00FFA3" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M14 14C20 9 28 9 34 14" stroke="#22D3EE" strokeOpacity="0.45" strokeWidth="1.5" strokeLinecap="round" />
        <path d="M14 34C20 39 28 39 34 34" stroke="#F59E0B" strokeOpacity="0.45" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    );
  }
  // Magnifying glass scanning glowing on-chain ledger
  return (
    <svg viewBox="0 0 48 48" className="w-11 h-11" fill="none">
      <rect x="7" y="9" width="24" height="30" rx="4" fill="rgba(34,211,238,0.12)" stroke="#22D3EE" strokeWidth="1.8" />
      <path d="M12 16H22M12 22H20M12 28H18" stroke="#67E8F9" strokeWidth="1.8" strokeLinecap="round" />
      <circle cx="29" cy="27" r="9" fill="rgba(11,14,20,0.88)" stroke="#F59E0B" strokeWidth="2.2" />
      <path d="M35.5 33.5L41.5 39.5" stroke="#FBBF24" strokeWidth="2.8" strokeLinecap="round" />
    </svg>
  );
}

/** Section 11C: 3-Step Studio 3D Isometric Workflow Visuals */
function StepVisual({ index }: { index: number }) {
  const meta = [
    {
      src: "/images/oqx-step1-wallet.jpg",
      alt: "Connect Self-Custody Wallet",
      tag: "SafePal • Trust Wallet",
      tagColor: "text-cyan-300 border-cyan-400/40",
    },
    {
      src: "/images/oqx-step2-activate.jpg",
      alt: "Activate $25 On-Chain Entry",
      tag: "$25 Entry • Verified On-Chain",
      tagColor: "text-[#00FFA3] border-emerald-400/40",
    },
    {
      src: "/images/oqx-step3-ecosystem.jpg",
      alt: "Unlock OQX Ecosystem & NFT Tiers",
      tag: "Live Tiers • OQX NFT",
      tagColor: "text-amber-300 border-amber-400/40",
    },
  ][index] || {
    src: "/images/oqx-step1-wallet.jpg",
    alt: "OQX Protocol Step",
    tag: "On-Chain",
    tagColor: "text-cyan-300 border-cyan-400/40",
  };

  return (
    <div className="group/img relative h-44 sm:h-48 rounded-xl overflow-hidden border border-cyan-400/20 bg-[#142038]">
      <img
        src={meta.src}
        alt={meta.alt}
        className="w-full h-full object-cover transition-transform duration-500 group-hover/img:scale-105"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-[#131E36]/80 via-transparent to-transparent pointer-events-none" />
      <span
        className={`absolute bottom-2.5 left-2.5 px-2.5 py-1 rounded-lg bg-[#0F172A]/80 backdrop-blur-md border text-[10px] font-mono font-bold ${meta.tagColor}`}
      >
        {meta.tag}
      </span>
    </div>
  );
}

/** Section 11D: Abstract Visuals for Ecosystem Layers (Zero $ or %) */
function LayerVisual({ index }: { index: number }) {
  if (index === 0) {
    // 3D metallic access pass / gateway card
    return (
      <svg viewBox="0 0 44 44" className="w-10 h-10 shrink-0" fill="none">
        <rect x="4" y="10" width="36" height="24" rx="6" fill="rgba(34,211,238,0.16)" stroke="#22D3EE" strokeWidth="1.8" />
        <rect x="10" y="17" width="8" height="6" rx="1.5" fill="#F59E0B" />
        <path d="M22 19H34M22 24H30" stroke="#67E8F9" strokeWidth="1.6" strokeLinecap="round" />
      </svg>
    );
  }
  if (index === 1) {
    // Geometric 3D honeycomb / node-grid (NO $ or %)
    return (
      <svg viewBox="0 0 44 44" className="w-10 h-10 shrink-0" fill="none">
        <polygon points="22,6 30,11 30,20 22,25 14,20 14,11" fill="rgba(34,211,238,0.16)" stroke="#22D3EE" strokeWidth="1.6" />
        <polygon points="14,20 22,25 22,34 14,39 6,34 6,25" fill="rgba(245,158,11,0.14)" stroke="#F59E0B" strokeWidth="1.6" />
        <polygon points="30,20 38,25 38,34 30,39 22,34 22,25" fill="rgba(0,255,163,0.14)" stroke="#00FFA3" strokeWidth="1.6" />
      </svg>
    );
  }
  if (index === 2) {
    // Ascending concentric orbital rings
    return (
      <svg viewBox="0 0 44 44" className="w-10 h-10 shrink-0" fill="none">
        <circle cx="22" cy="22" r="16" stroke="#22D3EE" strokeOpacity="0.4" strokeWidth="1.5" strokeDasharray="3 3" />
        <circle cx="22" cy="22" r="11" stroke="#F59E0B" strokeOpacity="0.7" strokeWidth="1.6" />
        <circle cx="22" cy="22" r="5" fill="rgba(0,255,163,0.25)" stroke="#00FFA3" strokeWidth="1.8" />
      </svg>
    );
  }
  // 4 Holographic 3D NFT Medallions (Bronze, Silver, Gold, Obsidian)
  return (
    <svg viewBox="0 0 44 44" className="w-10 h-10 shrink-0" fill="none">
      <circle cx="13" cy="22" r="7" fill="rgba(180,83,9,0.35)" stroke="#D97706" strokeWidth="1.5" />
      <circle cx="20" cy="22" r="7" fill="rgba(148,163,184,0.3)" stroke="#CBD5E1" strokeWidth="1.5" />
      <circle cx="27" cy="22" r="7" fill="rgba(245,158,11,0.3)" stroke="#FBBF24" strokeWidth="1.5" />
      <circle cx="33" cy="22" r="7" fill="rgba(15,23,42,0.85)" stroke="#22D3EE" strokeWidth="1.6" />
    </svg>
  );
}

/** Section 11E: BNB Smart Chain Shield & Code Audit Graphic */
function OqxSecurityVisual() {
  return (
    <div className="relative rounded-2xl inset-panel p-6 overflow-hidden border border-cyan-500/25">
      {/* Subtly blurred Solidity code lines behind shield */}
      <pre className="text-[10px] sm:text-[11px] font-mono text-cyan-400/25 leading-relaxed select-none pointer-events-none blur-[0.8px]">
{`// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

contract CommunityProtocol is ReentrancyGuard {
    IERC20 public immutable usdt;
    uint256 public constant ENTRY_FEE = 25e18;

    function registerById(uint256 sponsorId)
        external nonReentrant {
        _register(msg.sender, idToAddress[sponsorId]);
    }
    // 100% On-Chain • Zero Custodial Holding
}`}
      </pre>

      {/* Center High-Tech 3D Security Shield Overlay */}
      <div className="absolute inset-0 flex flex-col items-center justify-center bg-gradient-to-t from-[var(--bg-inset)] via-transparent to-transparent p-4">
        <svg viewBox="0 0 96 108" className="w-24 h-28 drop-shadow-[0_0_24px_rgba(34,211,238,0.45)]" fill="none">
          <defs>
            <linearGradient id="secShieldGrad" x1="12" y1="8" x2="84" y2="100" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#22D3EE" stopOpacity="0.35" />
              <stop offset="100%" stopColor="#0B0E14" stopOpacity="0.92" />
            </linearGradient>
          </defs>
          <path
            d="M48 6L84 20V52C84 74.5 68.5 92.8 48 100C27.5 92.8 12 74.5 12 52V20L48 6Z"
            fill="url(#secShieldGrad)"
            stroke="#22D3EE"
            strokeWidth="2.4"
          />
          {/* Golden Diamond / Block Motif at center */}
          <polygon
            points="48,28 66,46 48,64 30,46"
            fill="rgba(245,158,11,0.28)"
            stroke="#FBBF24"
            strokeWidth="2.2"
          />
          <polygon points="48,38 56,46 48,54 40,46" fill="#FBBF24" />
        </svg>
        <div className="mt-2 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/35 text-[11px] font-mono font-bold text-[#00FFA3]">
          <span className="w-2 h-2 rounded-full bg-[#00FFA3] animate-pulse" />
          Verified Solidity • {shortAddr(PROTOCOL_ADDRESS)}
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
   ANIMATED SPACE STARFIELD & FULL-PAGE ZIG-ZAG REAL CRYPTO COINS BACKDROP
   ============================================================================ */
function SpaceCoinsBackdrop() {
  const stars = [
    { top: "6%", left: "12%", size: 2, delay: 0 },
    { top: "14%", left: "28%", size: 2.5, delay: 0.7 },
    { top: "9%", left: "46%", size: 2, delay: 1.4 },
    { top: "18%", left: "67%", size: 3, delay: 0.3 },
    { top: "11%", left: "84%", size: 2, delay: 1.9 },
    { top: "27%", left: "7%", size: 2.5, delay: 1.1 },
    { top: "32%", left: "38%", size: 2, delay: 2.2 },
    { top: "24%", left: "92%", size: 3, delay: 0.5 },
    { top: "45%", left: "16%", size: 2, delay: 1.7 },
    { top: "49%", left: "54%", size: 2.5, delay: 0.9 },
    { top: "42%", left: "79%", size: 2, delay: 2.5 },
    { top: "61%", left: "8%", size: 3, delay: 0.4 },
    { top: "66%", left: "33%", size: 2, delay: 1.5 },
    { top: "58%", left: "63%", size: 2.5, delay: 2.0 },
    { top: "69%", left: "89%", size: 2, delay: 0.8 },
    { top: "78%", left: "21%", size: 2.5, delay: 1.3 },
    { top: "84%", left: "48%", size: 2, delay: 0.2 },
    { top: "81%", left: "74%", size: 3, delay: 1.8 },
    { top: "91%", left: "14%", size: 2, delay: 2.3 },
    { top: "93%", left: "61%", size: 2.5, delay: 0.6 },
    { top: "88%", left: "94%", size: 2, delay: 1.6 },
    { top: "36%", left: "87%", size: 2, delay: 1.0 },
    { top: "53%", left: "24%", size: 2.5, delay: 2.1 },
    { top: "73%", left: "41%", size: 2, delay: 0.9 },
  ];

  // 14 Real Crypto Coins (25% smaller, slower smooth full-page zig-zag paths)
  const roamingCoins: Array<{
    name: string;
    img?: string;
    svgType?: "doge" | "usdt";
    size: number;
    dur: number;
    leftPath: string[];
    topPath: string[];
    glow: string;
  }> = [
    {
      name: "Bitcoin-1",
      img: "/coins/btc.png",
      size: 54,
      dur: 50,
      leftPath: ["4%", "34%", "68%", "88%", "52%", "14%", "4%"],
      topPath: ["12%", "44%", "16%", "66%", "84%", "56%", "12%"],
      glow: "drop-shadow(0 0 14px rgba(245,158,11,0.5))",
    },
    {
      name: "Bitcoin-2",
      img: "/coins/btc.png",
      size: 46,
      dur: 58,
      leftPath: ["92%", "64%", "28%", "6%", "42%", "76%", "92%"],
      topPath: ["74%", "38%", "68%", "24%", "12%", "52%", "74%"],
      glow: "drop-shadow(0 0 12px rgba(245,158,11,0.45))",
    },
    {
      name: "Ethereum-1",
      img: "/coins/eth.png",
      size: 50,
      dur: 54,
      leftPath: ["88%", "58%", "22%", "8%", "44%", "78%", "88%"],
      topPath: ["16%", "48%", "24%", "72%", "86%", "52%", "16%"],
      glow: "drop-shadow(0 0 14px rgba(148,163,184,0.5))",
    },
    {
      name: "Ethereum-2",
      img: "/coins/eth.png",
      size: 44,
      dur: 62,
      leftPath: ["10%", "44%", "76%", "92%", "56%", "22%", "10%"],
      topPath: ["64%", "26%", "54%", "18%", "80%", "42%", "64%"],
      glow: "drop-shadow(0 0 12px rgba(148,163,184,0.45))",
    },
    {
      name: "BNB-1",
      img: "/coins/bnb.png",
      size: 54,
      dur: 52,
      leftPath: ["8%", "42%", "78%", "90%", "54%", "18%", "8%"],
      topPath: ["78%", "46%", "74%", "26%", "14%", "48%", "78%"],
      glow: "drop-shadow(0 0 14px rgba(251,191,36,0.5))",
    },
    {
      name: "BNB-2",
      img: "/coins/bnb.png",
      size: 46,
      dur: 60,
      leftPath: ["78%", "46%", "14%", "32%", "68%", "88%", "78%"],
      topPath: ["10%", "36%", "18%", "64%", "82%", "44%", "10%"],
      glow: "drop-shadow(0 0 12px rgba(251,191,36,0.45))",
    },
    {
      name: "Solana-1",
      img: "/coins/sol.png",
      size: 48,
      dur: 56,
      leftPath: ["16%", "50%", "84%", "62%", "24%", "6%", "16%"],
      topPath: ["42%", "14%", "46%", "82%", "64%", "28%", "42%"],
      glow: "drop-shadow(0 0 14px rgba(56,189,248,0.5))",
    },
    {
      name: "Solana-2",
      img: "/coins/sol.png",
      size: 42,
      dur: 64,
      leftPath: ["66%", "28%", "8%", "48%", "86%", "74%", "66%"],
      topPath: ["88%", "56%", "84%", "34%", "20%", "62%", "88%"],
      glow: "drop-shadow(0 0 12px rgba(56,189,248,0.45))",
    },
    {
      name: "Shiba-1",
      img: "/coins/shib.png",
      size: 48,
      dur: 51,
      leftPath: ["86%", "52%", "18%", "36%", "74%", "90%", "86%"],
      topPath: ["80%", "54%", "82%", "32%", "16%", "48%", "80%"],
      glow: "drop-shadow(0 0 14px rgba(251,146,60,0.5))",
    },
    {
      name: "Shiba-2",
      img: "/coins/shib.png",
      size: 42,
      dur: 59,
      leftPath: ["24%", "62%", "90%", "54%", "16%", "38%", "24%"],
      topPath: ["22%", "58%", "30%", "78%", "50%", "14%", "22%"],
      glow: "drop-shadow(0 0 12px rgba(251,146,60,0.45))",
    },
    {
      name: "Dogecoin-1",
      svgType: "doge",
      size: 50,
      dur: 55,
      leftPath: ["46%", "82%", "64%", "26%", "10%", "38%", "46%"],
      topPath: ["12%", "38%", "78%", "52%", "22%", "72%", "12%"],
      glow: "drop-shadow(0 0 14px rgba(234,179,8,0.5))",
    },
    {
      name: "Dogecoin-2",
      svgType: "doge",
      size: 42,
      dur: 63,
      leftPath: ["34%", "8%", "42%", "78%", "92%", "58%", "34%"],
      topPath: ["86%", "58%", "26%", "62%", "34%", "78%", "86%"],
      glow: "drop-shadow(0 0 12px rgba(234,179,8,0.45))",
    },
    {
      name: "USDT-1",
      svgType: "usdt",
      size: 50,
      dur: 53,
      leftPath: ["72%", "36%", "10%", "48%", "84%", "58%", "72%"],
      topPath: ["26%", "62%", "34%", "84%", "58%", "18%", "26%"],
      glow: "drop-shadow(0 0 14px rgba(16,185,129,0.5))",
    },
    {
      name: "USDT-2",
      svgType: "usdt",
      size: 44,
      dur: 61,
      leftPath: ["56%", "88%", "62%", "18%", "6%", "44%", "56%"],
      topPath: ["48%", "82%", "22%", "74%", "36%", "16%", "48%"],
      glow: "drop-shadow(0 0 12px rgba(16,185,129,0.45))",
    },
  ];

  return (
    <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden select-none">
      {/* Twinkling Deep-Space Stars */}
      {stars.map((s, i) => (
        <motion.span
          key={i}
          animate={{ opacity: [0.2, 0.95, 0.2], scale: [0.85, 1.25, 0.85] }}
          transition={{ duration: 2.8 + (i % 4) * 0.7, repeat: Infinity, delay: s.delay, ease: "easeInOut" }}
          style={{ top: s.top, left: s.left, width: s.size, height: s.size }}
          className="absolute rounded-full bg-white shadow-[0_0_8px_rgba(255,255,255,0.85)]"
        />
      ))}

      {/* 7 Real Crypto Coins Zig-Zagging Across the Entire Page */}
      {roamingCoins.map((c, idx) => (
        <motion.div
          key={c.name}
          animate={{
            left: c.leftPath,
            top: c.topPath,
            rotateY: [0, 35, -30, 28, -22, 18, 0],
            rotateZ: [0, idx % 2 === 0 ? 18 : -18, idx % 2 === 0 ? -12 : 12, 0],
          }}
          transition={{
            duration: c.dur,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          style={{
            width: c.size,
            height: c.size,
            filter: c.glow,
            perspective: 800,
          }}
          className="absolute opacity-[0.22] sm:opacity-[0.28] will-change-transform"
        >
          {c.img ? (
            <img
              src={c.img}
              alt={c.name}
              className="w-full h-full object-contain rounded-full"
            />
          ) : c.svgType === "doge" ? (
            <svg viewBox="0 0 100 100" className="w-full h-full">
              <defs>
                <radialGradient id="dogeGoldGrad" cx="32%" cy="28%" r="72%">
                  <stop offset="0%" stopColor="#FEF08A" />
                  <stop offset="40%" stopColor="#EAB308" />
                  <stop offset="85%" stopColor="#A16207" />
                  <stop offset="100%" stopColor="#713F12" />
                </radialGradient>
              </defs>
              <circle cx="50" cy="50" r="46" fill="url(#dogeGoldGrad)" stroke="#FDE047" strokeWidth="3.5" />
              <circle cx="50" cy="50" r="39" fill="none" stroke="rgba(255,255,255,0.5)" strokeWidth="1.5" strokeDasharray="3 3" />
              <circle cx="50" cy="50" r="32" fill="rgba(113,63,18,0.35)" stroke="#FACC15" strokeWidth="1.5" />
              <text x="50" y="61" textAnchor="middle" fill="#FEF9C3" fontSize="38" fontWeight="900" fontFamily="Georgia, serif">
                Ð
              </text>
              <text x="50" y="80" textAnchor="middle" fill="#FDE047" fontSize="9" fontWeight="800" letterSpacing="1.5">
                DOGE
              </text>
            </svg>
          ) : (
            <svg viewBox="0 0 100 100" className="w-full h-full">
              <defs>
                <radialGradient id="usdtEmeraldGrad" cx="32%" cy="28%" r="72%">
                  <stop offset="0%" stopColor="#6EE7B7" />
                  <stop offset="40%" stopColor="#10B981" />
                  <stop offset="85%" stopColor="#047857" />
                  <stop offset="100%" stopColor="#064E3B" />
                </radialGradient>
              </defs>
              <circle cx="50" cy="50" r="46" fill="url(#usdtEmeraldGrad)" stroke="#6EE7B7" strokeWidth="3.5" />
              <circle cx="50" cy="50" r="39" fill="none" stroke="rgba(255,255,255,0.5)" strokeWidth="1.5" strokeDasharray="3 3" />
              <circle cx="50" cy="50" r="32" fill="rgba(6,78,59,0.35)" stroke="#34D399" strokeWidth="1.5" />
              <text x="50" y="61" textAnchor="middle" fill="#ECFDF5" fontSize="38" fontWeight="900" fontFamily="system-ui, sans-serif">
                ₮
              </text>
              <text x="50" y="80" textAnchor="middle" fill="#A7F3D0" fontSize="9" fontWeight="800" letterSpacing="1.5">
                USDT
              </text>
            </svg>
          )}
        </motion.div>
      ))}
    </div>
  );
}

/* ============================================================================
   MAIN OQX PUBLIC LANDING PAGE COMPONENT
   ============================================================================ */
export function OqxLanding({
  totalParticipants,
  activityFeed,
  isConnected,
  connectedAddress,
  isConnectedRegistered,
  connectedUserId,
  walletUsdtBalance = 0,
  isWrongNetwork = false,
  verifiedSponsor = null,
  sponsorInput,
  setSponsorInput,
  loginIdInput,
  setLoginIdInput,
  loading,
  toast,
  setToast,
  justRegistered,
  onEnterDashboard,
  onRegister,
  onLoginById,
  onMintTestUsdt,
  modalOpen,
  setModalOpen,
  modalTab,
  setModalTab,
  onRequestConnect,
  onDisconnectWallet,
}: OqxLandingProps) {
  const { openConnectModal } = useConnectModal();
  const [lang, setLang] = useState<Lang>("en");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [infoModal, setInfoModal] = useState<{ title: string; body: string } | null>(null);
  const [showIdPreview, setShowIdPreview] = useState(false);

  const t = COPY[lang];

  const handlePrimaryConnectClick = () => {
    if (!isConnected) {
      onRequestConnect?.();
      if (openConnectModal) {
        openConnectModal();
      } else {
        setModalTab("connect");
        setModalOpen(true);
      }
      return;
    }
    if (isConnectedRegistered) {
      onEnterDashboard();
    } else {
      setModalTab("register");
      setModalOpen(true);
    }
  };

  const handleOpenRegister = () => {
    if (!isConnected) {
      onRequestConnect?.();
      if (openConnectModal) {
        openConnectModal();
        return;
      }
    }
    if (isConnected && isConnectedRegistered) {
      onEnterDashboard();
      return;
    }
    setModalTab("register");
    setModalOpen(true);
  };

  const openPlaceholderModal = (title: string) => {
    setInfoModal({
      title,
      body:
        lang === "hi"
          ? "यह आधिकारिक संसाधन जल्द ही लाइव किया जाएगा। आप वर्तमान में सीधे BscScan पर स्मार्ट कॉन्ट्रैक्ट की जाँच कर सकते हैं या अपने वॉलेट से जुड़कर मेंबर डैशबोर्ड देख सकते हैं।"
          : "This official OQX Network resource link will be published shortly. In the meantime, you can independently verify the live smart contract on BscScan or connect your self-custody wallet to explore the ecosystem.",
    });
  };

  const bscContractUrl = EXPLORER_BASE
    ? `${EXPLORER_BASE}/address/${PROTOCOL_ADDRESS}`
    : `https://testnet.bscscan.com/address/${PROTOCOL_ADDRESS}`;

  return (
    <div className="min-h-screen w-full max-w-[100vw] overflow-x-clip relative t-primary">
      <ScrollProgressBar />
      <OutcrowdCursor />
      <SpaceCoinsBackdrop />

      {/* =====================================================================
          0. BTITAN-STYLE LIVE ON-CHAIN ACTIVITY TICKER (TOP STRIP)
          ===================================================================== */}
      <div className="relative z-40 w-full bg-[#05020a]/95 border-b border-purple-400/15 py-2 overflow-hidden text-[11px] font-mono tracking-[0.14em] uppercase text-purple-200/80">
        <div className="animate-marquee flex items-center gap-10 px-4">
          {[
            `◆ OQX NETWORK LIVE ON BNB SMART CHAIN (BEP-20)`,
            `◆ GENESIS ID OQX123456 VERIFIED ON-CHAIN`,
            `◆ ${totalParticipants} ACTIVE ON-CHAIN PARTICIPANTS`,
            `◆ CONTRACT ${shortAddr(PROTOCOL_ADDRESS)} VERIFIED`,
            `◆ 100% NON-CUSTODIAL SMART PROTOCOL`,
            ...(activityFeed.slice(0, 4).map(
              (ev) => `◆ ${shortAddr(ev.wallet)} • ${ev.eventLabel.toUpperCase()}`
            )),
            `◆ OQX NETWORK LIVE ON BNB SMART CHAIN (BEP-20)`,
            `◆ GENESIS ID OQX123456 VERIFIED ON-CHAIN`,
            `◆ ${totalParticipants} ACTIVE ON-CHAIN PARTICIPANTS`,
            `◆ CONTRACT ${shortAddr(PROTOCOL_ADDRESS)} VERIFIED`,
          ].map((item, idx) => (
            <span key={idx} className="whitespace-nowrap text-sky-200/90 font-semibold">
              {item}
            </span>
          ))}
        </div>
      </div>

      {/* =====================================================================
          1. FLOATING PILL NAVIGATION BAR (TIGHT GAP BELOW TOP TICKER)
          ===================================================================== */}
      <header className="sticky top-1.5 z-40 px-2.5 sm:px-6 pt-1.5 w-full">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 py-2 sm:py-2.5 rounded-full oqx-nav-pill flex items-center justify-between gap-2 min-w-0">
          {/* Brand Logo: OQX */}
          <a href="#top" className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            <OqxLogoMark size={32} />
            <div className="leading-tight">
              <div className="text-base sm:text-lg font-extrabold tracking-wider t-primary flex items-center gap-1.5">
                OQX
                <span className="hidden sm:inline-flex items-center gap-1 text-[10px] font-mono font-semibold px-2 py-0.5 rounded-full bg-emerald-500/15 text-[#00FFA3] border border-emerald-500/30">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#00FFA3] animate-pulse" />
                  BEP-20 Live
                </span>
              </div>
              <div className="hidden sm:block text-[10px] font-semibold tracking-widest uppercase t-muted">
                One Quest Xperience
              </div>
            </div>
          </a>

          {/* Primary Menu Links */}
          <nav className="hidden lg:flex items-center gap-6 text-sm font-semibold t-secondary">
            <a href="#architecture" className="hover:text-cyan-400 transition">
              {t.nav.architecture}
            </a>
            <a href="#ecosystem" className="hover:text-cyan-400 transition">
              {t.nav.ecosystem}
            </a>
            <a href="#how-it-works" className="hover:text-cyan-400 transition">
              {t.nav.howItWorks}
            </a>
            <a href="#transparency" className="hover:text-cyan-400 transition">
              {t.nav.transparency}
            </a>
            <a href="#faq" className="hover:text-cyan-400 transition">
              {t.nav.faq}
            </a>
          </nav>

          {/* Right-Side Actions + EN/HI + Theme Toggle */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {/* Language Switcher EN / HI */}
            <div className="hidden sm:flex items-center rounded-xl inset-panel p-0.5 text-xs font-bold">
              <button
                onClick={() => setLang("en")}
                className={`px-2.5 py-1 rounded-lg transition ${
                  lang === "en" ? "bg-cyan-500 text-slate-950" : "t-secondary hover:t-primary"
                }`}
              >
                EN
              </button>
              <button
                onClick={() => setLang("hi")}
                className={`px-2.5 py-1 rounded-lg transition ${
                  lang === "hi" ? "bg-cyan-500 text-slate-950" : "t-secondary hover:t-primary"
                }`}
              >
                HI
              </button>
            </div>

            <ThemeToggleButton />

            {/* Single Primary CTA: Connect Wallet (Auto-routes to Dashboard if registered, else Register) */}
            <button
              onClick={handlePrimaryConnectClick}
              className="inline-flex items-center gap-1.5 px-3 sm:px-4 py-1.5 sm:py-2 rounded-xl bg-blue-600 hover:bg-blue-500 border border-sky-400/45 text-white font-bold text-[11px] sm:text-xs whitespace-nowrap shadow-[0_6px_18px_-6px_rgba(37,99,235,0.65)] transition"
            >
              <Wallet className="w-3.5 h-3.5 shrink-0" />
              {isConnected && isConnectedRegistered
                ? `${t.nav.enterDashboard}${connectedUserId ? ` (${formatOqxId(connectedUserId)})` : ""}`
                : isConnected
                ? shortAddr(connectedAddress)
                : t.nav.connect}
            </button>

            {isConnected && onDisconnectWallet && (
              <button
                onClick={onDisconnectWallet}
                className="p-2 rounded-xl inset-panel hover:border-rose-400/60 text-rose-400 transition"
                title="Disconnect Wallet"
              >
                <LogOut className="w-3.5 h-3.5" />
              </button>
            )}

            {/* Mobile Menu Toggle */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2 rounded-xl inset-panel t-primary"
              aria-label="Toggle Menu"
            >
              {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="lg:hidden border-t border-[var(--border-card)] px-4 py-4 space-y-3 bg-[var(--bg-page)]"
            >
              <div className="flex flex-col gap-2.5 text-sm font-semibold t-secondary">
                <a href="#architecture" onClick={() => setMobileMenuOpen(false)} className="hover:text-cyan-400">
                  {t.nav.architecture}
                </a>
                <a href="#ecosystem" onClick={() => setMobileMenuOpen(false)} className="hover:text-cyan-400">
                  {t.nav.ecosystem}
                </a>
                <a href="#how-it-works" onClick={() => setMobileMenuOpen(false)} className="hover:text-cyan-400">
                  {t.nav.howItWorks}
                </a>
                <a href="#transparency" onClick={() => setMobileMenuOpen(false)} className="hover:text-cyan-400">
                  {t.nav.transparency}
                </a>
                <a href="#faq" onClick={() => setMobileMenuOpen(false)} className="hover:text-cyan-400">
                  {t.nav.faq}
                </a>
              </div>
              <div className="flex items-center gap-2 pt-2 border-t border-[var(--border-card)]">
                <button
                  onClick={() => setLang(lang === "en" ? "hi" : "en")}
                  className="px-3 py-2 rounded-xl inset-panel text-xs font-bold t-primary flex items-center gap-1.5"
                >
                  <Globe className="w-3.5 h-3.5 text-cyan-400" />
                  {lang === "en" ? "हिन्दी (HI)" : "English (EN)"}
                </button>
                <button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    handlePrimaryConnectClick();
                  }}
                  className="flex-1 py-2 rounded-xl bg-blue-600 text-white text-xs font-bold"
                >
                  {isConnected ? (isConnectedRegistered ? t.nav.enterDashboard : "Complete Register") : t.nav.connect}
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      <main id="top" className="relative z-10">
        {/* =====================================================================
            2. HERO SECTION (OUTCROWD-STYLE SCROLL ZOOM & PARALLAX STAGE)
            ===================================================================== */}
        <HeroScrollStage
          className="max-w-7xl mx-auto px-4 sm:px-6 pt-3 pb-10 sm:pt-4 sm:pb-12 lg:pt-5 lg:pb-12"
          left={
            <>
              {/* Signature Equal-Width Vertical Brand Graphic: O-N-E / Q-U-E-S-T / X-P-E-R-I-E-N-C-E */}
              <div className="relative z-10 w-full max-w-[470px] flex items-stretch gap-3.5 sm:gap-5 py-1">
                {/* Left Vertical Glowing Accent Pillar with 3 O-Q-X Nodes */}
                <div className="relative flex flex-col items-center justify-between py-3 shrink-0" aria-hidden="true">
                  <div className="absolute inset-y-2 w-[3px] rounded-full bg-gradient-to-b from-[#ff2e63] via-amber-400 to-[#00FFA3] shadow-[0_0_14px_rgba(56,189,248,0.6)]" />
                  <span className="relative z-10 w-2.5 h-2.5 rounded-full bg-[#ff3b6b] ring-4 ring-[#ff3b6b]/25" />
                  <span className="relative z-10 w-2.5 h-2.5 rounded-full bg-amber-400 ring-4 ring-amber-400/25" />
                  <span className="relative z-10 w-2.5 h-2.5 rounded-full bg-[#00FFA3] ring-4 ring-emerald-400/25" />
                </div>

                {/* 3 Kinetic Stacked Brand Rows (ONE & QUEST smoothly breathe closer & wider within max XPERIENCE width + moving border lights) */}
                <h1
                  aria-label="One Quest Xperience"
                  className="flex-1 min-w-0 font-display font-black uppercase leading-none select-none drop-shadow-[0_6px_22px_rgba(7,10,26,0.92)]"
                >
                  {/* Row 1: O N E (breathes smoothly between 44% and 100% width + moving light beam on border) */}
                  <span className="block relative w-full pb-2.5 border-b border-white/10 oqx-border-beam">
                    <motion.span
                      animate={{ width: ["100%", "44%", "100%"] }}
                      transition={{ duration: 5.2, repeat: Infinity, ease: "easeInOut" }}
                      className="flex items-center justify-between text-[34px] sm:text-[50px] lg:text-[58px]"
                    >
                      {"ONE".split("").map((ch, i) => (
                        <span
                          key={i}
                          className={
                            i === 0
                              ? "oqx-letter-glow bg-gradient-to-b from-[#ff5c8a] to-[#ff2e63] bg-clip-text text-transparent drop-shadow-[0_0_18px_rgba(255,46,99,0.65)]"
                              : "oqx-letter-glow t-primary drop-shadow-[0_0_12px_rgba(255,255,255,0.28)]"
                          }
                        >
                          {ch}
                        </span>
                      ))}
                    </motion.span>
                  </span>

                  {/* Row 2: Q U E S T (counter-phase breathing between 62% and 100% width + moving light beam on border) */}
                  <span className="block relative w-full py-2.5 border-b border-white/10 oqx-border-beam oqx-border-beam-delay">
                    <motion.span
                      animate={{ width: ["62%", "100%", "62%"] }}
                      transition={{ duration: 5.2, repeat: Infinity, ease: "easeInOut" }}
                      className="flex items-center justify-between text-[34px] sm:text-[50px] lg:text-[58px]"
                    >
                      {"QUEST".split("").map((ch, i) => (
                        <span
                          key={i}
                          className={
                            i === 0
                              ? "oqx-letter-glow bg-gradient-to-b from-amber-200 to-amber-500 bg-clip-text text-transparent drop-shadow-[0_0_18px_rgba(251,191,36,0.65)]"
                              : "oqx-letter-glow bg-gradient-to-b from-white via-sky-200 to-sky-400 bg-clip-text text-transparent drop-shadow-[0_0_12px_rgba(56,189,248,0.35)]"
                          }
                        >
                          {ch}
                        </span>
                      ))}
                    </motion.span>
                  </span>

                  {/* Row 3: X P E R I E N C E (full anchor width + glowing bottom light sweep) */}
                  <span className="block relative w-full pt-2.5 pb-1.5 oqx-border-beam">
                    <span className="flex items-center justify-between w-full text-[34px] sm:text-[50px] lg:text-[58px]">
                      {"XPERIENCE".split("").map((ch, i) => (
                        <span
                          key={i}
                          className={
                            i === 0
                              ? "oqx-letter-glow bg-gradient-to-b from-[#6ee7b7] to-[#10b981] bg-clip-text text-transparent drop-shadow-[0_0_18px_rgba(16,185,129,0.7)]"
                              : "oqx-letter-glow oqx-line-emerald"
                          }
                        >
                          {ch}
                        </span>
                      ))}
                    </span>
                  </span>
                </h1>
              </div>

              {/* Short Crisp 1-Line Subtitle */}
              <p className="relative z-10 font-sans text-base sm:text-lg lg:text-xl font-medium leading-relaxed max-w-xl t-secondary">
                {lang === "en"
                  ? "Non-custodial BNB Smart Chain protocol. Zero central custody."
                  : "नॉन-कस्टोडियल BNB Smart Chain प्रोटोकॉल। शून्य केंद्रीकृत कस्टडी।"}
              </p>

              {/* Modern Luxury Pill CTAs (Magnetic Hover Pull) */}
              <div className="relative z-10 flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3.5 pt-2">
                <MagneticWrap className="w-full sm:w-auto">
                  <motion.button
                    whileHover={{ y: -2, scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={handleOpenRegister}
                    className="w-full sm:w-auto group relative overflow-hidden shimmer-overlay pl-6 pr-3 py-3 rounded-full bg-gradient-to-b from-[#3B82F6] via-[#2563EB] to-[#1D4ED8] text-white font-bold text-sm border border-sky-300/60 shadow-[0_12px_32px_-8px_rgba(37,99,235,0.85),inset_0_1px_1px_rgba(255,255,255,0.45)] transition flex items-center justify-between sm:justify-center gap-3.5"
                  >
                    <span className="inline-flex items-center gap-2 tracking-wide">
                      <Sparkles className="w-4 h-4 text-amber-300" />
                      {t.hero.primaryCta}
                    </span>
                    <span className="w-7 h-7 rounded-full bg-white/15 border border-white/25 flex items-center justify-center group-hover:translate-x-0.5 transition-transform">
                      <ArrowUpRight className="w-3.5 h-3.5 text-white rotate-45" />
                    </span>
                  </motion.button>
                </MagneticWrap>

                <MagneticWrap className="w-full sm:w-auto">
                  <motion.a
                    whileHover={{ y: -2, scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    href={bscContractUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="block w-full sm:w-auto group relative p-[1.5px] rounded-full bg-gradient-to-r from-[#ff3b6b]/70 via-amber-400/65 to-sky-400/80 shadow-[0_10px_28px_-12px_rgba(56,189,248,0.45)] transition"
                  >
                    <span className="flex items-center justify-between sm:justify-center gap-3 pl-5 pr-3.5 py-2.5 rounded-full bg-[var(--bg-inset)]/95 group-hover:bg-[var(--bg-card)] backdrop-blur-xl t-primary font-semibold text-sm transition">
                      <span className="inline-flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-[#00FFA3] animate-pulse" />
                        {t.hero.secondaryCta}
                      </span>
                      <span className="w-7 h-7 rounded-full bg-white/5 border border-white/15 flex items-center justify-center group-hover:border-sky-400/60 transition">
                        <ArrowUpRight className="w-3.5 h-3.5 text-sky-400 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                      </span>
                    </span>
                  </motion.a>
                </MagneticWrap>
              </div>

              {/* Connected Status Quick Banner (if already connected & registered) */}
              {isConnected && isConnectedRegistered && (
                <div className="inline-flex flex-wrap items-center gap-3 px-4 py-2.5 rounded-xl bg-emerald-500/15 border border-emerald-400/40 text-xs font-semibold">
                  <span className="flex items-center gap-1.5 text-[#00FFA3] font-bold">
                    <CheckCircle2 className="w-4 h-4" />
                    Wallet Connected ({shortAddr(connectedAddress)}) • {formatOqxId(connectedUserId)}
                  </span>
                  <button
                    onClick={onEnterDashboard}
                    className="px-3 py-1 rounded-lg bg-[#00FFA3] text-slate-950 font-extrabold hover:brightness-110 transition"
                  >
                    {t.nav.enterDashboard} →
                  </button>
                </div>
              )}
            </>
          }
          right={
            <OqxHeroCoreVisual
              totalParticipants={totalParticipants}
              onOpenRegister={handleOpenRegister}
              bscContractUrl={bscContractUrl}
            />
          }
        />

        {/* =====================================================================
            3. CORE ARCHITECTURE (THE OQX UNIQUE EDGE — SCROLL ZOOM)
            ===================================================================== */}
        <ScrollZoomSection id="architecture" className="max-w-7xl mx-auto px-4 sm:px-6 py-12 sm:py-14 border-t border-[var(--border-card)]">
          <div className="max-w-2xl mb-8 space-y-1.5">
            <div className="text-[11px] font-mono font-bold tracking-[0.2em] uppercase oqx-grad-gold inline-block">
              {t.arch.eyebrow}
            </div>
            <h2 className="text-2xl sm:text-4xl font-bold oqx-grad-hero">{t.arch.title}</h2>
            <p className="text-sm sm:text-base t-secondary">{t.arch.subtitle}</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {t.arch.items.map((item, idx) => {
              const archVisuals = [
                {
                  src: "/images/oqx-arch1-custody.jpg",
                  tag: "SELF-CUSTODY",
                  topBorder: "border-t-2 border-t-amber-400/90",
                  tagColor: "text-amber-300 border-amber-400/40",
                },
                {
                  src: "/images/oqx-arch2-immutable.jpg",
                  tag: "LOCKED CODE",
                  topBorder: "border-t-2 border-t-[#ff3b6b]/90",
                  tagColor: "text-rose-300 border-rose-400/40",
                },
                {
                  src: "/images/oqx-arch3-settlement.jpg",
                  tag: "INSTANT BEP-20",
                  topBorder: "border-t-2 border-t-sky-400/90",
                  tagColor: "text-sky-300 border-sky-400/40",
                },
                {
                  src: "/images/oqx-arch4-transparency.jpg",
                  tag: "OPEN LEDGER",
                  topBorder: "border-t-2 border-t-emerald-400/90",
                  tagColor: "text-emerald-300 border-emerald-400/40",
                },
              ][idx % 4];
              return (
                <motion.div
                  key={idx}
                  whileHover={{ y: -5 }}
                  className={`group/arch smart-card rounded-2xl p-4 space-y-3.5 ${archVisuals.topBorder}`}
                >
                  <div className="relative h-36 sm:h-40 rounded-xl overflow-hidden border border-white/15 bg-[#18244A]">
                    <img
                      src={archVisuals.src}
                      alt={item.title}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover/arch:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#151E3D]/80 via-transparent to-transparent pointer-events-none" />
                    <span
                      className={`absolute bottom-2 left-2 px-2 py-0.5 rounded-md bg-[#0F172A]/80 backdrop-blur-md border text-[9.5px] font-mono font-bold tracking-wider ${archVisuals.tagColor}`}
                    >
                      {archVisuals.tag}
                    </span>
                  </div>
                  <div className="px-1 space-y-1.5">
                    <h3 className="text-base font-bold t-primary">{item.title}</h3>
                    <p className="text-xs sm:text-sm t-secondary leading-relaxed">{item.desc}</p>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </ScrollZoomSection>

        {/* =====================================================================
            4. HOW IT WORKS (3-STEP USER FLOW — SCROLL ZOOM)
            ===================================================================== */}
        <ScrollZoomSection id="how-it-works" className="max-w-7xl mx-auto px-4 sm:px-6 py-12 sm:py-14 border-t border-[var(--border-card)]">
          <div className="max-w-2xl mb-8 space-y-1.5">
            <div className="text-[11px] font-mono font-bold tracking-[0.2em] uppercase oqx-grad-cyber inline-block">
              {t.how.eyebrow}
            </div>
            <h2 className="text-2xl sm:text-4xl font-bold oqx-grad-hero">{t.how.title}</h2>
            <p className="text-sm sm:text-base t-secondary">{t.how.subtitle}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {t.how.steps.map((s, idx) => (
              <motion.div
                key={idx}
                whileHover={{ y: -4 }}
                className="smart-card rounded-2xl p-5 space-y-3.5 border-t-2 border-t-cyan-400/60"
              >
                <StepVisual index={idx} />
                <div className="inline-block text-[11px] font-mono font-bold px-2.5 py-0.5 rounded-full bg-gradient-to-r from-amber-500/20 to-cyan-500/20 text-amber-300 border border-amber-400/35">
                  {s.step}
                </div>
                <h3 className="text-lg font-bold t-primary">{s.title}</h3>
                <p className="text-xs sm:text-sm t-secondary leading-relaxed">{s.desc}</p>
              </motion.div>
            ))}
          </div>
        </ScrollZoomSection>

        {/* =====================================================================
            5. ECOSYSTEM LAYERS (LUXURY 2×2 BENTO GRID — SCROLL ZOOM)
            ===================================================================== */}
        <ScrollZoomSection id="ecosystem" className="max-w-7xl mx-auto px-4 sm:px-6 py-12 sm:py-14 border-t border-[var(--border-card)]">
          <div className="max-w-3xl mb-8 space-y-1.5">
            <div className="text-[11px] font-mono font-bold tracking-[0.2em] uppercase oqx-grad-gold inline-block">
              {t.layers.eyebrow}
            </div>
            <h2 className="text-2xl sm:text-4xl font-bold oqx-grad-hero">{t.layers.title}</h2>
            <p className="text-sm sm:text-base t-secondary">{t.layers.subtitle}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {t.layers.rows.map((row, idx) => {
              const accents = [
                "border-l-4 border-l-cyan-400",
                "border-l-4 border-l-amber-400",
                "border-l-4 border-l-emerald-400",
                "border-l-4 border-l-violet-400",
              ];
              return (
                <motion.div
                  key={idx}
                  whileHover={{ y: -3 }}
                  className={`smart-card rounded-2xl p-5 flex items-start gap-4 ${accents[idx % 4]}`}
                >
                  <LayerVisual index={idx} />
                  <div className="flex-1 min-w-0 space-y-1.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="font-bold text-base t-primary">{row.name}</h3>
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-cyan-500/12 text-cyan-300 border border-cyan-400/30">
                        {row.visibility}
                      </span>
                    </div>
                    <p className="text-xs sm:text-sm t-secondary leading-relaxed">{row.role}</p>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </ScrollZoomSection>

        {/* =====================================================================
            6. LIVE ACTIVITY FEED (SOCIAL PROOF MODULE — SCROLL ZOOM)
            ===================================================================== */}
        <ScrollZoomSection className="max-w-7xl mx-auto px-4 sm:px-6 py-16 border-t border-[var(--border-card)]">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 text-xs font-mono font-bold tracking-widest uppercase text-[#00FFA3]">
                <span className="w-2 h-2 rounded-full bg-[#00FFA3] animate-pulse" />
                {t.activity.eyebrow}
              </div>
              <h2 className="text-2xl sm:text-4xl font-extrabold t-primary">{t.activity.title}</h2>
              <p className="text-sm sm:text-base t-secondary">{t.activity.subtitle}</p>
            </div>
            <a
              href={bscContractUrl}
              target="_blank"
              rel="noreferrer"
              className="text-xs font-mono font-bold text-cyan-400 hover:underline flex items-center gap-1"
            >
              {t.hero.trust.viewBscScan} <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>

          <div className="smart-card rounded-2xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-[var(--border-card)] inset-panel t-muted font-mono uppercase text-[11px]">
                    <th className="py-3.5 px-5">{t.activity.colTime}</th>
                    <th className="py-3.5 px-5">{t.activity.colWallet}</th>
                    <th className="py-3.5 px-5">{t.activity.colEvent}</th>
                    <th className="py-3.5 px-5 text-right">{t.activity.colExplorer}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-card)] font-mono">
                  {activityFeed.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="py-10 text-center font-sans t-muted">
                        {t.activity.empty}
                      </td>
                    </tr>
                  ) : (
                    activityFeed.slice(0, 8).map((row, idx) => (
                      <tr key={`${row.txHash}-${idx}`} className="hover:bg-cyan-500/5 transition">
                        <td className="py-3.5 px-5 t-secondary whitespace-nowrap">
                          <span className="inline-flex items-center gap-2">
                            <span className="w-2 h-2 rounded-full bg-[#00FFA3] animate-pulse shrink-0" />
                            {row.timestampUtc}
                          </span>
                        </td>
                        <td className="py-3.5 px-5 t-primary font-semibold whitespace-nowrap">
                          {shortAddr(row.wallet)}
                        </td>
                        <td className="py-3.5 px-5 whitespace-nowrap">
                          <span className="px-2.5 py-1 rounded-full font-sans font-bold text-xs bg-cyan-500/12 text-cyan-400 border border-cyan-500/30">
                            {row.eventLabel}
                          </span>
                        </td>
                        <td className="py-3.5 px-5 text-right whitespace-nowrap">
                          <a
                            href={`${EXPLORER_BASE || "https://testnet.bscscan.com"}/tx/${row.txHash}`}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 text-amber-400 hover:text-amber-300 font-sans font-bold text-xs"
                          >
                            {t.activity.viewTx} <ArrowUpRight className="w-3.5 h-3.5" />
                          </a>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </ScrollZoomSection>

        {/* =====================================================================
            7. SECURITY & INDEPENDENT VERIFICATION (SCROLL ZOOM)
            ===================================================================== */}
        <ScrollZoomSection id="transparency" className="max-w-7xl mx-auto px-4 sm:px-6 py-16 border-t border-[var(--border-card)]">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-6">
              <div className="space-y-2">
                <div className="text-xs font-mono font-bold tracking-widest uppercase text-amber-400">
                  {t.security.eyebrow}
                </div>
                <h2 className="text-2xl sm:text-4xl font-extrabold t-primary">{t.security.title}</h2>
              </div>

              <div className="space-y-4">
                {t.security.points.map((pt, i) => (
                  <div key={i} className="smart-card rounded-2xl p-5 flex items-start gap-3.5">
                    <div className="w-9 h-9 rounded-xl bg-cyan-500/15 border border-cyan-500/30 text-cyan-400 flex items-center justify-center shrink-0 mt-0.5">
                      <ShieldCheck className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-sm sm:text-base font-extrabold t-primary">{pt.title}</h3>
                      <p className="text-xs sm:text-sm t-secondary mt-1 leading-relaxed">{pt.desc}</p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap gap-3 pt-1">
                <button
                  onClick={() => openPlaceholderModal(t.security.ctaWhitepaper)}
                  className="px-5 py-3 rounded-xl inset-panel hover:border-amber-400/60 t-primary font-bold text-xs sm:text-sm flex items-center gap-2 transition"
                >
                  <FileText className="w-4 h-4 text-amber-400" />
                  {t.security.ctaWhitepaper}
                </button>
                <a
                  href={bscContractUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="px-5 py-3 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-extrabold text-xs sm:text-sm flex items-center gap-2 transition"
                >
                  {t.security.ctaBscScan}
                  <ArrowUpRight className="w-4 h-4" />
                </a>
              </div>
            </div>

            <div className="lg:col-span-5">
              <OqxSecurityVisual />
            </div>
          </div>
        </ScrollZoomSection>

        {/* =====================================================================
            8. FREQUENTLY ASKED QUESTIONS (MODERN 2-COLUMN SPLIT — SCROLL ZOOM)
            ===================================================================== */}
        <ScrollZoomSection id="faq" className="max-w-7xl mx-auto px-4 sm:px-6 py-14 sm:py-16 border-t border-[var(--border-card)]">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
            {/* Left Sticky Header & Quick-Verify Card */}
            <div className="lg:col-span-4 space-y-5 lg:sticky lg:top-28">
              <div className="space-y-2">
                <div className="text-[11px] font-mono font-bold tracking-[0.2em] uppercase oqx-grad-gold inline-block">
                  {t.faq.eyebrow}
                </div>
                <h2 className="text-2xl sm:text-4xl font-extrabold leading-tight oqx-grad-hero">
                  {t.faq.title}
                </h2>
                <p className="text-xs sm:text-sm t-secondary leading-relaxed">
                  {lang === "hi"
                    ? "कनेक्ट करने से पहले OQX स्मार्ट कॉन्ट्रैक्ट, वॉलेट सुरक्षा और पारदर्शिता के बारे में सब कुछ जानें।"
                    : "Clear, direct answers about self-custody, wallet support, and on-chain verification before you connect."}
                </p>
              </div>

              <div className="smart-card rounded-2xl p-5 border-t-2 border-t-[#ff3b6b]/80 space-y-3.5">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#ff2e63]/25 to-[#2563eb]/25 border border-sky-400/35 flex items-center justify-center">
                    <ShieldCheck className="w-4 h-4 text-sky-300" />
                  </div>
                  <div>
                    <div className="text-xs font-extrabold t-primary">Verify Everything On-Chain</div>
                    <div className="text-[11px] font-mono t-muted">{shortAddr(PROTOCOL_ADDRESS)}</div>
                  </div>
                </div>
                <div className="flex flex-col sm:flex-row lg:flex-col gap-2">
                  <button
                    onClick={handleOpenRegister}
                    className="w-full py-2.5 px-4 rounded-xl bg-blue-600 hover:bg-blue-500 border border-sky-400/50 text-white font-bold text-xs shadow-md transition flex items-center justify-center gap-1.5"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    {t.hero.primaryCta}
                  </button>
                  <a
                    href={bscContractUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="w-full py-2.5 px-4 rounded-xl bg-transparent hover:bg-white/5 border border-white/25 hover:border-white/50 t-primary font-medium text-xs transition flex items-center justify-center gap-1.5"
                  >
                    {t.hero.secondaryCta} <ArrowUpRight className="w-3.5 h-3.5 text-sky-400" />
                  </a>
                </div>
              </div>
            </div>

            {/* Right Interactive Numbered Accordion Cards */}
            <div className="lg:col-span-8 space-y-3.5">
              {t.faq.items.map((item, idx) => {
                const isOpen = openFaq === idx;
                const num = String(idx + 1).padStart(2, "0");
                return (
                  <motion.div
                    key={idx}
                    whileHover={{ y: -2 }}
                    className={`smart-card rounded-2xl overflow-hidden transition-all ${
                      isOpen
                        ? "border-l-4 border-l-[#ff3b6b] ring-1 ring-sky-400/35 shadow-[0_18px_42px_-16px_rgba(37,99,235,0.45)]"
                        : "border-l-4 border-l-transparent hover:border-l-sky-400/60"
                    }`}
                  >
                    <button
                      onClick={() => setOpenFaq(isOpen ? null : idx)}
                      className="w-full px-5 sm:px-6 py-4 sm:py-5 text-left flex items-center justify-between gap-4"
                    >
                      <div className="flex items-center gap-3.5 min-w-0">
                        <span
                          className={`w-8 h-8 rounded-xl font-mono text-xs font-extrabold flex items-center justify-center shrink-0 transition ${
                            isOpen
                              ? "bg-gradient-to-br from-[#ff2e63] to-[#2563eb] text-white shadow-md"
                              : "inset-panel text-sky-300"
                          }`}
                        >
                          {num}
                        </span>
                        <span className="font-bold text-sm sm:text-base t-primary leading-snug">
                          {item.q}
                        </span>
                      </div>

                      <span
                        className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 transition ${
                          isOpen
                            ? "bg-sky-500/20 text-sky-300 border border-sky-400/40"
                            : "inset-panel t-secondary"
                        }`}
                      >
                        <ChevronDown
                          className={`w-4 h-4 transition-transform duration-300 ${
                            isOpen ? "rotate-180" : ""
                          }`}
                        />
                      </span>
                    </button>
                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.22 }}
                          className="overflow-hidden"
                        >
                          <div className="px-5 sm:px-6 pb-5 pt-1 pl-16 sm:pl-[4.25rem] text-xs sm:text-sm t-secondary leading-relaxed">
                            {item.a}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </ScrollZoomSection>

        {/* =====================================================================
            9. FOOTER & LEGAL DISCLAIMER
            ===================================================================== */}
        <footer className="border-t border-[var(--border-card)] mt-8">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
              {/* Brand */}
              <div className="md:col-span-5 space-y-3">
                <div className="flex items-center gap-2.5">
                  <OqxLogoMark size={34} />
                  <div>
                    <div className="font-extrabold text-base tracking-wider t-primary">OQX Network</div>
                    <div className="text-[10px] font-mono uppercase tracking-widest t-muted">
                      One Quest Xperience • BNB Smart Chain
                    </div>
                  </div>
                </div>
                <p className="text-xs t-secondary leading-relaxed max-w-sm">
                  {t.hero.subtitle}
                </p>
              </div>

              {/* Quick Links */}
              <div className="md:col-span-3 space-y-2.5">
                <div className="text-xs font-mono font-bold uppercase tracking-wider t-primary">
                  {t.footer.quickLinksTitle}
                </div>
                <ul className="space-y-2 text-xs font-medium t-secondary">
                  <li>
                    <a href="#top" className="hover:text-cyan-400 transition">Home</a>
                  </li>
                  <li>
                    <button onClick={() => openPlaceholderModal("OQX Whitepaper (PDF)")} className="hover:text-cyan-400 transition">
                      Whitepaper
                    </button>
                  </li>
                  <li>
                    <a href={bscContractUrl} target="_blank" rel="noreferrer" className="hover:text-cyan-400 transition">
                      Smart Contract
                    </a>
                  </li>
                  <li>
                    <button onClick={() => openPlaceholderModal("Terms of Use")} className="hover:text-cyan-400 transition">
                      Terms of Use
                    </button>
                  </li>
                  <li>
                    <button onClick={() => openPlaceholderModal("Risk Notice")} className="hover:text-cyan-400 transition">
                      Risk Notice
                    </button>
                  </li>
                  <li>
                    <Link href="/admin" className="hover:text-amber-400 transition">
                      Admin Panel
                    </Link>
                  </li>
                </ul>
              </div>

              {/* Community Links */}
              <div className="md:col-span-4 space-y-2.5">
                <div className="text-xs font-mono font-bold uppercase tracking-wider t-primary">
                  {t.footer.communityTitle}
                </div>
                <ul className="space-y-2 text-xs font-medium t-secondary">
                  <li>
                    <button onClick={() => openPlaceholderModal("Official Telegram Channel")} className="hover:text-cyan-400 transition">
                      Official Telegram Channel ↗
                    </button>
                  </li>
                  <li>
                    <button onClick={() => openPlaceholderModal("Official WhatsApp Community")} className="hover:text-cyan-400 transition">
                      Official WhatsApp Community ↗
                    </button>
                  </li>
                  <li>
                    <button onClick={() => openPlaceholderModal("YouTube Guides")} className="hover:text-cyan-400 transition">
                      YouTube Guides ↗
                    </button>
                  </li>
                </ul>
              </div>
            </div>

            {/* Legal Disclaimer Box */}
            <div className="rounded-2xl p-4 sm:p-5 bg-amber-500/8 border border-amber-500/35 text-xs t-secondary leading-relaxed">
              <strong className="text-amber-400">{t.footer.disclaimerTitle}</strong>{" "}
              {t.footer.disclaimerText}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 text-xs t-muted pt-2 border-t border-[var(--border-card)]">
              <span>{t.footer.copyright}</span>
              <span className="font-mono">BNB Smart Chain (BEP-20) • {shortAddr(PROTOCOL_ADDRESS)}</span>
            </div>
          </div>
        </footer>
      </main>

      {/* =====================================================================
          WALLET-FIRST CONNECT & REGISTER MODAL
          ===================================================================== */}
      <AnimatePresence>
        {modalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setModalOpen(false)}
            className="fixed inset-0 z-50 bg-black/70 backdrop-blur-md flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              onClick={(e) => e.stopPropagation()}
              className="smart-card w-full max-w-md rounded-2xl p-6 space-y-5"
            >
              <div className="flex items-center justify-between border-b border-[var(--border-card)] pb-3.5">
                <div className="flex items-center gap-2.5">
                  <OqxLogoMark size={30} />
                  <div>
                    <h3 className="text-base font-extrabold t-primary">
                      {modalTab === "register" ? "OQX On-Chain Activation" : "Connect to OQX Dashboard"}
                    </h3>
                    <p className="text-[11px] t-muted">SafePal • Trust Wallet • MetaMask (BEP-20)</p>
                  </div>
                </div>
                <button
                  onClick={() => setModalOpen(false)}
                  className="p-1.5 rounded-lg inset-panel t-secondary hover:t-primary"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Toast inside modal */}
              {toast && (
                <div
                  className={`px-3.5 py-2.5 rounded-xl border text-xs font-semibold flex items-center justify-between gap-2 ${
                    toast.type === "error"
                      ? "bg-rose-500/15 border-rose-500/40 text-rose-400"
                      : toast.type === "success"
                      ? "bg-emerald-500/15 border-emerald-500/40 text-[#00FFA3]"
                      : "bg-cyan-500/15 border-cyan-500/40 text-cyan-400"
                  }`}
                >
                  <span className="flex items-center gap-1.5">
                    {toast.type === "error" ? <AlertCircle className="w-4 h-4 shrink-0" /> : <CheckCircle2 className="w-4 h-4 shrink-0" />}
                    {toast.msg}
                  </span>
                  <button onClick={() => setToast(null)} className="underline text-[11px] shrink-0">
                    OK
                  </button>
                </div>
              )}

              {/* Post-Registration Success State -> Click Connect & Enter Dashboard */}
              {justRegistered || (isConnected && isConnectedRegistered) ? (
                <div className="space-y-4 text-center py-2">
                  <div className="w-14 h-14 rounded-2xl bg-emerald-500/15 border border-emerald-500/40 text-[#00FFA3] flex items-center justify-center mx-auto">
                    <CheckCircle2 className="w-8 h-8" />
                  </div>
                  <div>
                    <h4 className="text-lg font-extrabold t-primary">
                      {justRegistered ? "Registration Verified On-Chain!" : "Wallet Recognized On-Chain"}
                    </h4>
                    <p className="text-xs t-secondary mt-1">
                      Connected Wallet: <span className="font-mono text-cyan-400 font-bold">{shortAddr(connectedAddress)}</span>
                      {connectedUserId ? ` • ${formatOqxId(connectedUserId)}` : ""}
                    </p>
                  </div>
                  <button
                    onClick={() => {
                      setModalOpen(false);
                      onEnterDashboard();
                    }}
                    className="w-full py-3.5 rounded-xl bg-gradient-to-r from-cyan-500 to-emerald-500 hover:brightness-110 text-slate-950 font-extrabold text-sm flex items-center justify-center gap-2 shadow-md transition"
                  >
                    <LogIn className="w-4 h-4" />
                    Connect &amp; Enter Member Dashboard
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  {/* Forsage.io × NexFi Pre-Flight Check Strip */}
                  <div className="grid grid-cols-3 gap-2 text-[11px] font-semibold">
                    <div className={`p-2.5 rounded-xl border text-center ${!isWrongNetwork && isConnected ? "bg-emerald-500/10 border-emerald-500/35 text-[#00FFA3]" : "inset-panel t-secondary"}`}>
                      <div className="font-mono font-bold">{!isWrongNetwork && isConnected ? "✓ BEP-20" : "1. Network"}</div>
                      <div className="text-[10px] opacity-80 mt-0.5">{NETWORK_LABEL}</div>
                    </div>
                    <div className={`p-2.5 rounded-xl border text-center ${isConnected && walletUsdtBalance >= 25 ? "bg-emerald-500/10 border-emerald-500/35 text-[#00FFA3]" : "inset-panel t-secondary"}`}>
                      <div className="font-mono font-bold">{isConnected && walletUsdtBalance >= 25 ? "✓ $25+ USDT" : "2. Balance"}</div>
                      <div className="text-[10px] font-mono opacity-80 mt-0.5">{isConnected ? `$${walletUsdtBalance.toFixed(0)} USDT` : "Need $25"}</div>
                    </div>
                    <div className={`p-2.5 rounded-xl border text-center ${verifiedSponsor ? "bg-emerald-500/10 border-emerald-500/35 text-[#00FFA3]" : "inset-panel t-secondary"}`}>
                      <div className="font-mono font-bold truncate">{verifiedSponsor ? `✓ ${formatOqxId(verifiedSponsor.id)}` : "3. Sponsor"}</div>
                      <div className="text-[10px] opacity-80 mt-0.5">{verifiedSponsor ? "Verified" : "Enter ID"}</div>
                    </div>
                  </div>

                  {/* Step 1: Wallet Connection Status */}
                  <div className="p-3.5 rounded-xl inset-panel space-y-2.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold t-secondary">1. Self-Custody Wallet</span>
                      {isConnected ? (
                        <span className="text-[#00FFA3] font-mono font-bold">● Connected</span>
                      ) : (
                        <span className="text-amber-400 font-semibold">Not Connected</span>
                      )}
                    </div>
                    {isConnected ? (
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-mono t-primary truncate">{connectedAddress}</span>
                        {(IS_LOCAL || IS_TESTNET) && (
                          <button
                            onClick={onMintTestUsdt}
                            disabled={loading}
                            className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-bold shrink-0 transition"
                          >
                            + Test USDT
                          </button>
                        )}
                      </div>
                    ) : (
                      <button
                        onClick={() => openConnectModal?.()}
                        className="w-full py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-extrabold text-xs flex items-center justify-center gap-2 transition"
                      >
                        <Wallet className="w-4 h-4" />
                        Connect SafePal / Trust Wallet / MetaMask
                      </button>
                    )}
                  </div>

                  {/* Step 2: Sponsor ID + Live Verification Badge */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <label className="font-bold t-secondary">2. Sponsor ID or Wallet Address</label>
                      <button
                        type="button"
                        onClick={() => setSponsorInput("OQX123456")}
                        className="text-cyan-400 hover:underline font-bold"
                      >
                        Use Genesis (OQX123456)
                      </button>
                    </div>
                    <input
                      value={sponsorInput}
                      onChange={(e) => setSponsorInput(e.target.value)}
                      placeholder="Enter Sponsor ID (e.g. OQX123456) or 0x..."
                      className="w-full inset-panel rounded-xl px-4 py-3 text-sm font-mono font-bold t-primary placeholder:opacity-55 focus:outline-none focus:border-cyan-400"
                    />
                    {verifiedSponsor ? (
                      <div className="text-[11px] px-3 py-2 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-[#00FFA3] font-semibold flex items-center justify-between gap-2">
                        <span className="flex items-center gap-1.5 truncate">
                          <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                          Sponsor: <strong className="font-mono">{formatOqxId(verifiedSponsor.id)}</strong>
                        </span>
                        <span className="font-mono text-[10px] opacity-85 shrink-0">{shortAddr(verifiedSponsor.address)}</span>
                      </div>
                    ) : (
                      <div className="text-[11px] text-rose-400 font-semibold px-1">
                        Enter a valid registered Sponsor ID (default: OQX123456).
                      </div>
                    )}
                  </div>

                  <button
                    onClick={onRegister}
                    disabled={loading || !isConnected || !verifiedSponsor}
                    className="relative overflow-hidden shimmer-overlay w-full py-3.5 rounded-xl bg-gradient-to-r from-cyan-500 via-sky-500 to-amber-500 hover:brightness-110 text-slate-950 font-extrabold text-sm shadow-md disabled:opacity-45 transition flex items-center justify-center gap-2"
                  >
                    <UserPlus className="w-4 h-4" />
                    {loading ? "Confirming On-Chain..." : "Activate On-Chain Entry ($25 USDT)"}
                  </button>

                  {/* Optional Read-Only ID Preview (collapsible for testing/verification) */}
                  <div className="pt-2 border-t border-[var(--border-card)]">
                    <button
                      type="button"
                      onClick={() => setShowIdPreview(!showIdPreview)}
                      className="text-[11px] font-semibold t-muted hover:t-primary flex items-center gap-1 mx-auto"
                    >
                      <Lock className="w-3 h-3" />
                      {showIdPreview ? "Hide ID Preview" : "Preview / Inspect Account by ID"}
                    </button>
                    {showIdPreview && (
                      <div className="mt-3 flex gap-2">
                        <input
                          value={loginIdInput}
                          onChange={(e) => setLoginIdInput(e.target.value)}
                          placeholder="User ID (e.g. OQX123456)"
                          className="flex-1 inset-panel rounded-xl px-3 py-2 text-xs font-mono font-bold t-primary focus:outline-none focus:border-cyan-400"
                        />
                        <button
                          onClick={onLoginById}
                          disabled={loading}
                          className="px-4 py-2 rounded-xl bg-slate-700 hover:bg-slate-600 text-white text-xs font-bold"
                        >
                          View
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* =====================================================================
          PLACEHOLDER RESOURCE INFO MODAL (Whitepaper / Socials / Legal)
          ===================================================================== */}
      <AnimatePresence>
        {infoModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setInfoModal(null)}
            className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              onClick={(e) => e.stopPropagation()}
              className="smart-card w-full max-w-md rounded-2xl p-6 space-y-4"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-base font-extrabold t-primary">{infoModal.title}</h3>
                <button
                  onClick={() => setInfoModal(null)}
                  className="p-1.5 rounded-lg inset-panel t-secondary hover:t-primary"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <p className="text-xs sm:text-sm t-secondary leading-relaxed">{infoModal.body}</p>
              <div className="flex justify-end gap-2 pt-2">
                <a
                  href={bscContractUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="px-4 py-2 rounded-xl bg-cyan-500 text-slate-950 font-bold text-xs"
                >
                  BscScan ↗
                </a>
                <button
                  onClick={() => setInfoModal(null)}
                  className="px-4 py-2 rounded-xl inset-panel t-primary font-bold text-xs"
                >
                  Close
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
