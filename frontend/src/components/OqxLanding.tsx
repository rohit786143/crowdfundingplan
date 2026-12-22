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
        "OQX is a non-custodial, smart-contract-driven Web3 community ecosystem designed for transparent participation, automated execution, and zero centralized fund custody.",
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
      subtitle:
        "Engineered around self-custody, immutable on-chain logic, and open verification — built for an international Web3 community.",
      items: [
        {
          title: "100% Non-Custodial Flow",
          desc: "Assets remain in personal self-custody wallets (SafePal or Trust Wallet). OQX never operates as a central bank or custodial holding vault.",
        },
        {
          title: "Immutable Smart-Contract Execution",
          desc: "Core protocol rules are deployed directly on-chain, removing admin backdoors, manual approvals, and discretionary rule changes.",
        },
        {
          title: "Instant & Automated Settlement",
          desc: "Eligible on-chain interactions execute autonomously within the same transaction flow, eliminating withdrawal queues and manual delays.",
        },
        {
          title: "Open-Source Transparency",
          desc: "Every registration, placement event, and ecosystem milestone can be independently inspected on public block explorers.",
        },
      ],
    },
    how: {
      eyebrow: "3-STEP USER FLOW",
      title: "How It Works",
      subtitle: "Wallet-native onboarding with zero email, zero password, and zero centralized KYC custody.",
      steps: [
        {
          step: "Step 01",
          title: "Connect a Self-Custody Wallet",
          desc: "Link a compatible BEP20 wallet (SafePal or Trust Wallet) through a verified referral link. No email, password, or centralized KYC vault is required to interact with the protocol interface.",
        },
        {
          step: "Step 02",
          title: "Activate Your On-Chain Entry",
          desc: "Complete a one-time entry activation starting at $25 directly via the smart contract. Position and referral attribution are permanently recorded on-chain.",
        },
        {
          step: "Step 03",
          title: "Expand & Unlock Ecosystem Layers",
          desc: "Track your community ecosystem in real time inside your decentralized dashboard and unlock advanced ecosystem tiers and NFT-linked recognition as your community grows.",
        },
      ],
    },
    layers: {
      eyebrow: "CONCEPTUAL OVERVIEW",
      title: "Ecosystem Layers",
      subtitle:
        "This matrix explains the structural layers of OQX without exposing internal percentages, claim splits, or binary formulas on the public website.",
      colLayer: "Layer",
      colRole: "Role in the OQX Ecosystem",
      colVis: "Visibility",
      rows: [
        {
          name: "Entry & Onboarding Layer",
          role: "Wallet-native registration that anchors your permanent referral link and on-chain identity.",
          visibility: "Public Flow",
        },
        {
          name: "Placement & Structure Layer",
          role: "Automated structural placement separating who invited you from where you sit for continuous community flow.",
          visibility: "Dashboard Only",
        },
        {
          name: "Generation & Continuity Layer",
          role: "Long-term ecosystem progression rewards designed to support active community leaders and team building.",
          visibility: "Member Docs",
        },
        {
          name: "NFT Royalty & Recognition Layer",
          role: "On-chain digital collectibles and milestone badges tied to ecosystem participation and community tiers.",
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
      subtitle:
        "OQX एक नॉन-कस्टोडियल, स्मार्ट-कॉन्ट्रैक्ट आधारित Web3 कम्युनिटी इकोसिस्टम है जिसे पारदर्शी भागीदारी, स्वचालित निष्पादन और शून्य केंद्रीकृत फंड कस्टडी के लिए डिज़ाइन किया गया है।",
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
      subtitle: "सेल्फ-कस्टडी, अपरिवर्तनीय स्मार्ट कॉन्ट्रैक्ट और खुली ब्लॉकचेन पारदर्शिता पर आधारित।",
      items: [
        {
          title: "100% नॉन-कस्टोडियल फ्लो",
          desc: "आपकी संपत्ति आपके निजी सेल्फ-कस्टडी वॉलेट (SafePal या Trust Wallet) में रहती है। OQX कभी किसी केंद्रीकृत बैंक या कस्टोडियल वॉल्ट की तरह काम नहीं करता।",
        },
        {
          title: "अपरिवर्तनीय स्मार्ट-कॉन्ट्रैक्ट निष्पादन",
          desc: "प्रोटोकॉल के मुख्य नियम सीधे ब्लॉकचेन पर डिप्लॉय किए जाते हैं, जिससे एडमिन बैकडोर या मैनुअल बदलाव की संभावना खत्म हो जाती है।",
        },
        {
          title: "तत्काल और स्वचालित सेटलमेंट",
          desc: "पात्र ऑन-चेन इंटरैक्शन उसी ट्रांज़ैक्शन फ्लो में अपने आप निष्पादित होते हैं, बिना किसी मैनुअल देरी या कतार के।",
        },
        {
          title: "ओपन-सोर्स पारदर्शिता",
          desc: "हर रजिस्ट्रेशन, प्लेसमेंट इवेंट और इकोसिस्टम माइलस्टोन को पब्लिक ब्लॉक एक्सप्लोरर पर स्वतंत्र रूप से जाँचा जा सकता है।",
        },
      ],
    },
    how: {
      eyebrow: "3-स्टेप यूज़र फ्लो",
      title: "यह कैसे काम करता है",
      subtitle: "बिना ईमेल, बिना पासवर्ड और बिना किसी केंद्रीकृत KYC के सीधा वॉलेट-आधारित ऑनबोर्डिंग।",
      steps: [
        {
          step: "स्टेप 01",
          title: "सेल्फ-कस्टडी वॉलेट कनेक्ट करें",
          desc: "सत्यापित रेफरल लिंक के माध्यम से BEP20 वॉलेट (SafePal या Trust Wallet) कनेक्ट करें। इसके लिए किसी ईमेल या पासवर्ड की आवश्यकता नहीं है।",
        },
        {
          step: "स्टेप 02",
          title: "अपनी ऑन-चेन एंट्री एक्टिवेट करें",
          desc: "सीधे स्मार्ट कॉन्ट्रैक्ट के माध्यम से $25 से शुरू होने वाली वन-टाइम एंट्री एक्टिवेट करें। आपकी पोज़िशन और रेफरल स्थायी रूप से ऑन-चेन दर्ज हो जाते हैं।",
        },
        {
          step: "स्टेप 03",
          title: "इकोसिस्टम लेयर्स को एक्सप्लोर करें",
          desc: "अपने विकेंद्रीकृत डैशबोर्ड के अंदर रियल-टाइम में अपने कम्युनिटी इकोसिस्टम को ट्रैक करें और उन्नत टियर व NFT-आधारित पहचान अनलॉक करें।",
        },
      ],
    },
    layers: {
      eyebrow: "अवधारणात्मक अवलोकन",
      title: "इकोसिस्टम लेयर्स",
      subtitle:
        "यह मैट्रिक्स पब्लिक वेबसाइट पर किसी भी आंतरिक प्रतिशत या फॉर्मूले को दिखाए बिना OQX की संरचनात्मक लेयर्स को समझाता है।",
      colLayer: "लेयर",
      colRole: "OQX इकोसिस्टम में भूमिका",
      colVis: "विज़िबिलिटी",
      rows: [
        {
          name: "एंट्री और ऑनबोर्डिंग लेयर",
          role: "वॉलेट-नेटिव रजिस्ट्रेशन जो आपके स्थायी रेफरल लिंक और ऑन-चेन पहचान को सुरक्षित करता है।",
          visibility: "Public Flow",
        },
        {
          name: "प्लेसमेंट और स्ट्रक्चर लेयर",
          role: "स्वचालित संरचनात्मक प्लेसमेंट जो निरंतर कम्युनिटी फ्लो को व्यवस्थित करता है।",
          visibility: "Dashboard Only",
        },
        {
          name: "जनरेशन और कंटिन्यूटी लेयर",
          role: "सक्रिय कम्युनिटी लीडर्स और टीम निर्माण का समर्थन करने के लिए दीर्घकालिक प्रगति संरचना।",
          visibility: "Member Docs",
        },
        {
          name: "NFT रॉयल्टी और रिकग्निशन लेयर",
          role: "इकोसिस्टम भागीदारी और कम्युनिटी टियर से जुड़े ऑन-चेन डिजिटल बैज और माइलस्टोन।",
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

/** Section 11A: 3D Glowing Decentralized Node & Core */
function OqxHeroCoreVisual() {
  const outerNodes = [
    { cx: 52, cy: 76, label: "Wallet 01", color: "#22D3EE" },
    { cx: 348, cy: 72, label: "Wallet 02", color: "#F59E0B" },
    { cx: 36, cy: 204, label: "Node 03", color: "#00FFA3" },
    { cx: 364, cy: 204, label: "Node 04", color: "#22D3EE" },
    { cx: 68, cy: 326, label: "SafePal", color: "#F59E0B" },
    { cx: 332, cy: 326, label: "Trust", color: "#00FFA3" },
  ];

  return (
    <div className="relative w-full max-w-[400px] mx-auto smart-card rounded-3xl p-4 sm:p-5 border border-cyan-400/35 overflow-hidden shadow-[0_20px_60px_-20px_rgba(34,211,238,0.35)]">
      {/* Top Telemetry Bar inside Hero Core Card */}
      <div className="relative z-10 flex items-center justify-between text-[10px] font-mono font-bold pb-2 mb-1 border-b border-cyan-400/20">
        <span className="inline-flex items-center gap-1.5 text-[#00FFA3]">
          <span className="w-1.5 h-1.5 rounded-full bg-[#00FFA3] animate-pulse" />
          ON-CHAIN CORE ACTIVE
        </span>
        <span className="text-cyan-300">BEP-20 • 0% CUSTODY</span>
      </div>

      {/* Ambient Cyan/Gold Glow */}
      <div
        className="absolute inset-6 rounded-full blur-3xl opacity-45 pointer-events-none"
        style={{
          background:
            "radial-gradient(circle at 40% 40%, rgba(34,211,238,0.5), rgba(251,191,36,0.28) 55%, transparent 75%)",
        }}
      />

      <div className="relative w-full aspect-square max-h-[305px] mx-auto flex items-center justify-center">
      <svg viewBox="0 0 400 400" className="w-full h-full relative z-10 overflow-visible">
        <defs>
          <linearGradient id="fiberCyan" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#22D3EE" />
            <stop offset="100%" stopColor="#F59E0B" />
          </linearGradient>
          <radialGradient id="coreSphere" cx="35%" cy="30%" r="70%">
            <stop offset="0%" stopColor="#67E8F9" stopOpacity="0.95" />
            <stop offset="45%" stopColor="#0284C7" stopOpacity="0.7" />
            <stop offset="100%" stopColor="#0B0E14" stopOpacity="0.95" />
          </radialGradient>
        </defs>

        {/* Orbital Rings */}
        <circle
          cx="200"
          cy="200"
          r="152"
          fill="none"
          stroke="rgba(34,211,238,0.16)"
          strokeWidth="1"
          strokeDasharray="4 6"
          className="origin-center animate-spin-slow"
        />
        <circle
          cx="200"
          cy="200"
          r="112"
          fill="none"
          stroke="rgba(245,158,11,0.2)"
          strokeWidth="1.2"
          strokeDasharray="8 6"
          className="origin-center animate-spin-reverse"
        />

        {/* Fiber-Optic Lines from Core to Surrounding Wallet Nodes */}
        {outerNodes.map((n, idx) => (
          <g key={idx}>
            <line
              x1="200"
              y1="200"
              x2={n.cx}
              y2={n.cy}
              stroke="url(#fiberCyan)"
              strokeOpacity="0.28"
              strokeWidth="1.5"
            />
            <line
              x1="200"
              y1="200"
              x2={n.cx}
              y2={n.cy}
              stroke={n.color}
              strokeWidth="2"
              className="animate-flow-dash"
            />
            {/* Wallet Node */}
            <circle cx={n.cx} cy={n.cy} r="22" fill="rgba(11,14,20,0.92)" stroke={n.color} strokeWidth="1.5" />
            <circle cx={n.cx} cy={n.cy} r="4.5" fill={n.color} />
            <text
              x={n.cx}
              y={n.cy + 34}
              textAnchor="middle"
              fill="currentColor"
              className="t-muted font-mono"
              fontSize="9.5"
              fontWeight="600"
            >
              {n.label}
            </text>
          </g>
        ))}

        {/* Central 3D Crystal Cube / Hexagon Core */}
        <g className="animate-float-icon">
          <polygon
            points="200,122 268,161 268,239 200,278 132,239 132,161"
            fill="url(#coreSphere)"
            stroke="url(#fiberCyan)"
            strokeWidth="2.4"
          />
          <polygon
            points="200,122 268,161 200,200 132,161"
            fill="rgba(34,211,238,0.22)"
            stroke="rgba(103,232,249,0.5)"
            strokeWidth="1"
          />
          <polygon
            points="200,200 268,161 268,239 200,278"
            fill="rgba(245,158,11,0.12)"
            stroke="rgba(245,158,11,0.35)"
            strokeWidth="1"
          />
          <text
            x="200"
            y="206"
            textAnchor="middle"
            fill="#FFFFFF"
            fontSize="26"
            fontWeight="800"
            letterSpacing="3"
          >
            OQX
          </text>
          <text
            x="200"
            y="224"
            textAnchor="middle"
            fill="#67E8F9"
            fontSize="8.5"
            fontWeight="700"
            letterSpacing="1.6"
          >
            BEP-20 CORE
          </text>
        </g>
      </svg>
      </div>

      {/* Bottom Live Protocol Tags */}
      <div className="relative z-10 grid grid-cols-3 gap-1.5 pt-2 mt-1 border-t border-cyan-400/20 text-center text-[10px] font-mono font-bold">
        <div className="py-1 rounded-lg bg-cyan-500/12 text-cyan-300">Immutable</div>
        <div className="py-1 rounded-lg bg-emerald-500/12 text-[#00FFA3]">Verified</div>
        <div className="py-1 rounded-lg bg-amber-500/12 text-amber-300">Non-Custodial</div>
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

/** Section 11C: 3-Step Isometric Workflow Visuals */
function StepVisual({ index }: { index: number }) {
  if (index === 0) {
    return (
      <div className="h-28 rounded-xl inset-panel flex items-center justify-center relative overflow-hidden">
        <svg viewBox="0 0 180 90" className="w-40 h-20" fill="none">
          <rect x="64" y="10" width="52" height="70" rx="10" fill="rgba(34,211,238,0.12)" stroke="#22D3EE" strokeWidth="2" />
          <rect x="72" y="20" width="36" height="42" rx="4" fill="rgba(11,14,20,0.85)" stroke="rgba(148,163,184,0.25)" />
          <circle cx="90" cy="40" r="10" fill="rgba(245,158,11,0.2)" stroke="#F59E0B" strokeWidth="1.8" />
          <path d="M86 40L89 43L95 37" stroke="#00FFA3" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          <rect x="14" y="34" width="40" height="22" rx="6" fill="rgba(34,211,238,0.15)" stroke="#22D3EE" strokeWidth="1.2" />
          <text x="34" y="48" textAnchor="middle" fill="#67E8F9" fontSize="8" fontWeight="700">SafePal</text>
          <rect x="126" y="34" width="40" height="22" rx="6" fill="rgba(245,158,11,0.15)" stroke="#F59E0B" strokeWidth="1.2" />
          <text x="146" y="48" textAnchor="middle" fill="#FBBF24" fontSize="8" fontWeight="700">Trust</text>
        </svg>
      </div>
    );
  }
  if (index === 1) {
    return (
      <div className="h-28 rounded-xl inset-panel flex items-center justify-center relative overflow-hidden">
        <svg viewBox="0 0 180 90" className="w-44 h-20" fill="none">
          <rect x="34" y="18" width="112" height="54" rx="12" fill="rgba(34,211,238,0.1)" stroke="#22D3EE" strokeWidth="1.8" />
          <path d="M18 32H34M18 45H34M18 58H34M146 32H162M146 45H162M146 58H162" stroke="#F59E0B" strokeWidth="2" strokeLinecap="round" />
          <text x="90" y="42" textAnchor="middle" fill="#FFFFFF" fontSize="13" fontWeight="800">$25 Entry</text>
          <text x="90" y="58" textAnchor="middle" fill="#00FFA3" fontSize="8.5" fontWeight="700">VERIFIED ON-CHAIN</text>
        </svg>
      </div>
    );
  }
  return (
    <div className="h-28 rounded-xl inset-panel flex items-center justify-center relative overflow-hidden">
      <svg viewBox="0 0 180 90" className="w-44 h-20" fill="none">
        <line x1="90" y1="36" x2="46" y2="68" stroke="#22D3EE" strokeWidth="1.6" strokeDasharray="3 3" />
        <line x1="90" y1="36" x2="134" y2="68" stroke="#22D3EE" strokeWidth="1.6" strokeDasharray="3 3" />
        <line x1="90" y1="36" x2="90" y2="72" stroke="#F59E0B" strokeWidth="1.6" />
        <circle cx="46" cy="68" r="8" fill="rgba(34,211,238,0.2)" stroke="#22D3EE" strokeWidth="1.5" />
        <circle cx="90" cy="72" r="8" fill="rgba(0,255,163,0.2)" stroke="#00FFA3" strokeWidth="1.5" />
        <circle cx="134" cy="68" r="8" fill="rgba(34,211,238,0.2)" stroke="#22D3EE" strokeWidth="1.5" />
        <polygon points="90,10 112,22 112,42 90,54 68,42 68,22" fill="rgba(245,158,11,0.22)" stroke="#F59E0B" strokeWidth="2" />
        <text x="90" y="35" textAnchor="middle" fill="#FBBF24" fontSize="8.5" fontWeight="800">OQX NFT</text>
      </svg>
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
    <div className="min-h-screen relative t-primary bg-dotted-mesh">
      {/* Subtle Bright Drifting Cyan / Sky / Gold Particles */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
        <div
          className="absolute -top-36 -left-24 w-[560px] h-[560px] rounded-full blur-3xl opacity-35"
          style={{ background: "radial-gradient(circle, rgba(34,211,238,0.48), transparent 70%)" }}
        />
        <div
          className="absolute top-[38%] -right-24 w-[520px] h-[520px] rounded-full blur-3xl opacity-30"
          style={{ background: "radial-gradient(circle, rgba(251,191,36,0.34), transparent 70%)" }}
        />
        <div
          className="absolute bottom-0 left-[25%] w-[480px] h-[480px] rounded-full blur-3xl opacity-25"
          style={{ background: "radial-gradient(circle, rgba(56,189,248,0.35), transparent 70%)" }}
        />
      </div>

      {/* =====================================================================
          1. NAVIGATION BAR (HEADER)
          ===================================================================== */}
      <header className="sticky top-0 z-40 app-header">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between gap-3">
          {/* Brand Logo: OQX */}
          <a href="#top" className="flex items-center gap-2.5 shrink-0">
            <OqxLogoMark size={36} />
            <div className="leading-tight">
              <div className="text-lg font-extrabold tracking-wider t-primary flex items-center gap-1.5">
                OQX
                <span className="hidden sm:inline-flex items-center gap-1 text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-emerald-500/15 text-[#00FFA3] border border-emerald-500/30">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#00FFA3] animate-pulse" />
                  {NETWORK_LABEL}
                </span>
              </div>
              <div className="text-[10px] font-semibold tracking-widest uppercase t-muted">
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
          <div className="flex items-center gap-2">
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

            {/* Secondary CTA: Register */}
            <button
              onClick={handleOpenRegister}
              className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl inset-panel hover:border-amber-400/60 t-primary text-xs font-bold transition"
            >
              <UserPlus className="w-3.5 h-3.5 text-amber-400" />
              {t.nav.register}
            </button>

            {/* Primary CTA: Connect Wallet / Enter Dashboard */}
            <button
              onClick={handlePrimaryConnectClick}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-sky-500 hover:from-cyan-400 hover:to-sky-400 text-slate-950 font-extrabold text-xs shadow-md transition"
            >
              <Wallet className="w-3.5 h-3.5" />
              {isConnected && isConnectedRegistered
                ? `${t.nav.enterDashboard}${connectedUserId ? ` (${formatOqxId(connectedUserId)})` : ""}`
                : isConnected
                ? shortAddr(connectedAddress)
                : t.nav.connect}
            </button>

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
                    handleOpenRegister();
                  }}
                  className="flex-1 py-2 rounded-xl inset-panel text-xs font-bold t-primary"
                >
                  {t.nav.register}
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      <main id="top" className="relative z-10">
        {/* =====================================================================
            2. HERO SECTION (ABOVE THE FOLD) + TRUST STRIP
            ===================================================================== */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-3 pb-10 sm:pt-4 sm:pb-12 lg:pt-5 lg:pb-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
            {/* Left Copy */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
              className="lg:col-span-7 space-y-4 sm:space-y-5 pt-1"
            >
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full inset-panel border border-cyan-400/40 text-[11px] font-mono font-bold tracking-wide text-cyan-300 shadow-[0_0_18px_rgba(34,211,238,0.18)]">
                <span className="w-2 h-2 rounded-full bg-[#00FFA3] animate-pulse" />
                {t.hero.badge}
              </div>

              <h1 className="text-3xl sm:text-5xl lg:text-[54px] font-extrabold tracking-tight leading-[1.08] t-primary">
                {lang === "en" ? (
                  <>
                    Own Your Ecosystem.{" "}
                    <span className="bg-gradient-to-r from-cyan-300 via-sky-300 to-amber-300 bg-clip-text text-transparent">
                      Verified Entirely On-Chain.
                    </span>
                  </>
                ) : (
                  t.hero.title
                )}
              </h1>

              <p className="text-sm sm:text-base lg:text-lg t-secondary leading-relaxed max-w-2xl">
                {t.hero.subtitle}
              </p>

              {/* Quick Feature Pills */}
              <div className="flex flex-wrap gap-2 text-[11px] font-mono font-bold">
                <span className="px-3 py-1 rounded-full bg-cyan-500/12 border border-cyan-400/30 text-cyan-300">
                  ✓ 100% Non-Custodial
                </span>
                <span className="px-3 py-1 rounded-full bg-emerald-500/12 border border-emerald-400/30 text-[#00FFA3]">
                  ✓ Instant Smart-Contract Settlement
                </span>
                <span className="px-3 py-1 rounded-full bg-amber-500/12 border border-amber-400/30 text-amber-300">
                  ✓ Zero Central Custody
                </span>
              </div>

              {/* Hero CTAs */}
              <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 pt-1">
                <button
                  onClick={handleOpenRegister}
                  className="relative overflow-hidden shimmer-overlay px-6 py-3.5 rounded-xl bg-gradient-to-r from-cyan-400 via-sky-400 to-amber-400 text-slate-950 font-extrabold text-sm shadow-lg hover:brightness-110 transition flex items-center justify-center gap-2"
                >
                  <Sparkles className="w-4 h-4" />
                  {t.hero.primaryCta}
                </button>

                <a
                  href={bscContractUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="px-5 py-3.5 rounded-xl inset-panel hover:border-cyan-400/60 t-primary font-bold text-sm transition flex items-center justify-center gap-2"
                >
                  {t.hero.secondaryCta}
                  <ArrowUpRight className="w-4 h-4 text-cyan-400" />
                </a>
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
            </motion.div>

            {/* Right Visual: 3D Glowing Decentralized Node & Core */}
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.55 }}
              className="lg:col-span-5"
            >
              <OqxHeroCoreVisual />
            </motion.div>
          </div>

          {/* Trust Strip (Live On-Chain Indicators — No Payout Promises) */}
          <div className="mt-7 lg:mt-8 grid grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="smart-card rounded-2xl p-4">
              <div className="text-[11px] font-bold uppercase tracking-wider t-muted">
                {t.hero.trust.blockchainLabel}
              </div>
              <div className="text-sm font-extrabold t-primary mt-1 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-amber-400" />
                {t.hero.trust.blockchainVal}
              </div>
            </div>

            <div className="smart-card rounded-2xl p-4">
              <div className="text-[11px] font-bold uppercase tracking-wider t-muted">
                {t.hero.trust.walletsLabel}
              </div>
              <div className="text-sm font-extrabold t-primary mt-1">{t.hero.trust.walletsVal}</div>
            </div>

            <div className="smart-card rounded-2xl p-4">
              <div className="text-[11px] font-bold uppercase tracking-wider t-muted">
                {t.hero.trust.participantsLabel}
              </div>
              <div className="text-lg font-extrabold font-mono text-cyan-400 mt-0.5 tabular-nums">
                <AnimatedCounter value={totalParticipants} decimals={0} />
              </div>
            </div>

            <a
              href={bscContractUrl}
              target="_blank"
              rel="noreferrer"
              className="smart-card rounded-2xl p-4 group block"
            >
              <div className="text-[11px] font-bold uppercase tracking-wider t-muted flex items-center justify-between">
                <span>{t.hero.trust.contractLabel}</span>
                <ArrowUpRight className="w-3.5 h-3.5 text-cyan-400 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition" />
              </div>
              <div className="text-sm font-extrabold font-mono text-amber-400 mt-1">
                {shortAddr(PROTOCOL_ADDRESS)}
              </div>
            </a>
          </div>
        </section>

        {/* =====================================================================
            3. CORE ARCHITECTURE (THE OQX UNIQUE EDGE)
            ===================================================================== */}
        <section id="architecture" className="max-w-7xl mx-auto px-4 sm:px-6 py-16 border-t border-[var(--border-card)]">
          <div className="max-w-2xl mb-10 space-y-2">
            <div className="text-xs font-mono font-bold tracking-widest uppercase text-cyan-400">
              {t.arch.eyebrow}
            </div>
            <h2 className="text-2xl sm:text-4xl font-extrabold t-primary">{t.arch.title}</h2>
            <p className="text-sm sm:text-base t-secondary">{t.arch.subtitle}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {t.arch.items.map((item, idx) => (
              <motion.div
                key={idx}
                whileHover={{ y: -4 }}
                className="smart-card rounded-2xl p-6 space-y-4 flex flex-col justify-between"
              >
                <div className="space-y-4">
                  <div className="w-14 h-14 rounded-2xl inset-panel flex items-center justify-center">
                    <ArchitectureIcon index={idx} />
                  </div>
                  <h3 className="text-base font-extrabold t-primary">{item.title}</h3>
                  <p className="text-xs sm:text-sm t-secondary leading-relaxed">{item.desc}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </section>

        {/* =====================================================================
            4. HOW IT WORKS (3-STEP USER FLOW)
            ===================================================================== */}
        <section id="how-it-works" className="max-w-7xl mx-auto px-4 sm:px-6 py-16 border-t border-[var(--border-card)]">
          <div className="max-w-2xl mb-10 space-y-2">
            <div className="text-xs font-mono font-bold tracking-widest uppercase text-amber-400">
              {t.how.eyebrow}
            </div>
            <h2 className="text-2xl sm:text-4xl font-extrabold t-primary">{t.how.title}</h2>
            <p className="text-sm sm:text-base t-secondary">{t.how.subtitle}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {t.how.steps.map((s, idx) => (
              <motion.div
                key={idx}
                whileHover={{ y: -4 }}
                className="smart-card rounded-2xl p-6 space-y-4"
              >
                <StepVisual index={idx} />
                <div className="inline-block text-[11px] font-mono font-bold px-2.5 py-0.5 rounded-full bg-cyan-500/15 text-cyan-400 border border-cyan-500/30">
                  {s.step}
                </div>
                <h3 className="text-lg font-extrabold t-primary">{s.title}</h3>
                <p className="text-xs sm:text-sm t-secondary leading-relaxed">{s.desc}</p>
              </motion.div>
            ))}
          </div>
        </section>

        {/* =====================================================================
            5. ECOSYSTEM LAYERS (CONCEPTUAL OVERVIEW ONLY)
            ===================================================================== */}
        <section id="ecosystem" className="max-w-7xl mx-auto px-4 sm:px-6 py-16 border-t border-[var(--border-card)]">
          <div className="max-w-3xl mb-10 space-y-2">
            <div className="text-xs font-mono font-bold tracking-widest uppercase text-cyan-400">
              {t.layers.eyebrow}
            </div>
            <h2 className="text-2xl sm:text-4xl font-extrabold t-primary">{t.layers.title}</h2>
            <p className="text-sm sm:text-base t-secondary">{t.layers.subtitle}</p>
          </div>

          <div className="smart-card rounded-2xl overflow-hidden">
            <div className="hidden md:grid grid-cols-12 gap-4 px-6 py-3.5 border-b border-[var(--border-card)] text-[11px] font-mono font-bold uppercase tracking-wider t-muted inset-panel">
              <div className="col-span-4">{t.layers.colLayer}</div>
              <div className="col-span-6">{t.layers.colRole}</div>
              <div className="col-span-2 text-right">{t.layers.colVis}</div>
            </div>

            <div className="divide-y divide-[var(--border-card)]">
              {t.layers.rows.map((row, idx) => (
                <div
                  key={idx}
                  className="grid grid-cols-1 md:grid-cols-12 gap-4 px-6 py-5 items-center hover:bg-cyan-500/5 transition"
                >
                  <div className="md:col-span-4 flex items-center gap-3.5">
                    <LayerVisual index={idx} />
                    <span className="font-extrabold text-sm sm:text-base t-primary">{row.name}</span>
                  </div>
                  <div className="md:col-span-6 text-xs sm:text-sm t-secondary leading-relaxed">
                    {row.role}
                  </div>
                  <div className="md:col-span-2 md:text-right">
                    <span className="inline-flex items-center px-3 py-1 rounded-full text-[11px] font-mono font-bold bg-cyan-500/10 text-cyan-400 border border-cyan-500/30">
                      {row.visibility}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* =====================================================================
            6. LIVE ACTIVITY FEED (SOCIAL PROOF MODULE)
            ===================================================================== */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16 border-t border-[var(--border-card)]">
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
        </section>

        {/* =====================================================================
            7. SECURITY & INDEPENDENT VERIFICATION
            ===================================================================== */}
        <section id="transparency" className="max-w-7xl mx-auto px-4 sm:px-6 py-16 border-t border-[var(--border-card)]">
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
        </section>

        {/* =====================================================================
            8. FREQUENTLY ASKED QUESTIONS (FRONT-END SAFE)
            ===================================================================== */}
        <section id="faq" className="max-w-4xl mx-auto px-4 sm:px-6 py-16 border-t border-[var(--border-card)]">
          <div className="text-center mb-10 space-y-2">
            <div className="text-xs font-mono font-bold tracking-widest uppercase text-cyan-400">
              {t.faq.eyebrow}
            </div>
            <h2 className="text-2xl sm:text-4xl font-extrabold t-primary">{t.faq.title}</h2>
          </div>

          <div className="space-y-3">
            {t.faq.items.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={idx} className="smart-card rounded-2xl overflow-hidden">
                  <button
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="w-full px-6 py-4 text-left flex items-center justify-between gap-4"
                  >
                    <span className="font-bold text-sm sm:text-base t-primary">{item.q}</span>
                    <ChevronDown
                      className={`w-4 h-4 text-cyan-400 shrink-0 transition-transform ${
                        isOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="overflow-hidden"
                      >
                        <div className="px-6 pb-5 text-xs sm:text-sm t-secondary leading-relaxed border-t border-[var(--border-card)] pt-3.5">
                          {item.a}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </section>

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
