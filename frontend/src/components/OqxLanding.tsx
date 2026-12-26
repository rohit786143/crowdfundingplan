"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { useConnectModal } from "@rainbow-me/rainbowkit";
import { type Address } from "viem";
import {
  AlertCircle,
  CheckCircle2,
  Lock,
  LogIn,
  LogOut,
  UserPlus,
  Wallet,
  X,
} from "lucide-react";
import {
  EXPLORER_BASE,
  IS_LOCAL,
  IS_TESTNET,
  NETWORK_LABEL,
  PROTOCOL_ADDRESS,
  formatOqxId,
  shortAddr,
} from "@/lib/protocol";
import "@/app/oqx-landing.css";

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

const NAV_LINKS = [
  { href: "#home", label: "HOME" },
  { href: "#about", label: "ABOUT" },
  { href: "#ecosystem", label: "ECOSYSTEM" },
  { href: "#how-it-works", label: "HOW IT WORKS" },
  { href: "#technology", label: "TECHNOLOGY" },
  { href: "#roadmap", label: "ROADMAP" },
  { href: "#transparency", label: "TRANSPARENCY" },
  { href: "#docs", label: "DOCS" },
  { href: "#community", label: "COMMUNITY" },
  { href: "#faq", label: "FAQ" },
];

const FAQ_ITEMS = [
  {
    q: "What is OQX Network?",
    a: "OQX Network (One Quest Xperience) is a connected digital ecosystem on BNB Smart Chain focused on learning, community, Web3 exploration and transparent smart-contract participation.",
  },
  {
    q: "How do I connect my wallet and access the Member Dashboard?",
    a: "Click Connect Wallet or Get Started. Link your self-custody wallet (SafePal, Trust Wallet, or MetaMask on BNB Smart Chain). Registered wallets enter the Member Dashboard directly; new wallets can activate on-chain using a valid Sponsor ID.",
  },
  {
    q: "Are profits or returns guaranteed?",
    a: "No. This website makes no promise or guarantee of profit, returns or rewards. Participation is governed solely by deterministic smart-contract logic and independent due diligence.",
  },
  {
    q: "Which blockchain reference is currently shown?",
    a: "The contract link currently shown is on BNB Smart Chain Testnet for public verification and testing before production mainnet release.",
  },
  {
    q: "Has the smart contract been independently audited?",
    a: "Contract source code is publicly verifiable on BscScan. Independent third-party audit reports will be published in the Documentation Center once completed.",
  },
  {
    q: "Where can I find official participation documents?",
    a: "Complete participation terms, fees, risks, eligibility rules and product documentation are organized in the Documentation Center and Transparency sections.",
  },
  {
    q: "Where can I find the OQX roadmap?",
    a: "The Roadmap section outlines the five phases from Foundation & Vision through Community & Launch Readiness.",
  },
  {
    q: "Where are the whitepaper and participation terms?",
    a: "The Documentation Center lists the OQX Network Overview, Technical Whitepaper, Four Ecosystem Layers, Contract Reference, Audit Report, Terms & Conditions, Risk Disclosure, and Privacy Policy.",
  },
  {
    q: "Is live network activity displayed here?",
    a: "Yes. The On-Chain Activity Centre reads live verified events directly from the deployed smart contract on BNB Smart Chain without simulating transactions.",
  },
  {
    q: "How can I contact official OQX support?",
    a: "Official support channels, community links, and security reminders are maintained in the Community & Support section.",
  },
  {
    q: "Where can I review smart-contract and audit information?",
    a: "Use the Smart Contract & Audit Details area in the Transparency section to copy the contract address or inspect transactions directly on BscScan.",
  },
];

export function OqxLanding({
  totalParticipants,
  activityFeed,
  isConnected,
  connectedAddress,
  isConnectedRegistered,
  connectedUserId,
  walletUsdtBalance = 0,
  isWrongNetwork = false,
  verifiedSponsor,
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
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("home");
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [copiedAddr, setCopiedAddr] = useState(false);
  const [showBackTop, setShowBackTop] = useState(false);
  const [showIdPreview, setShowIdPreview] = useState(false);

  const bscContractUrl = `${EXPLORER_BASE}/address/${PROTOCOL_ADDRESS}`;
  const currentYear = new Date().getFullYear();

  const handlePrimaryConnectClick = () => {
    setMenuOpen(false);
    if (!isConnected) {
      if (onRequestConnect) {
        onRequestConnect();
      } else {
        openConnectModal?.();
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

  const handleCopyContract = async () => {
    try {
      await navigator.clipboard.writeText(PROTOCOL_ADDRESS);
      setCopiedAddr(true);
      setTimeout(() => setCopiedAddr(false), 1800);
    } catch {
      setCopiedAddr(false);
    }
  };

  // Scroll reveal + active nav scroll-spy + back-to-top visibility
  useEffect(() => {
    const onScroll = () => setShowBackTop(window.scrollY > 500);
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    const revealEls = document.querySelectorAll(".oqx-ref-page .reveal");
    const revealObs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("in-view");
            revealObs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08 }
    );
    revealEls.forEach((el) => revealObs.observe(el));

    const sections = document.querySelectorAll(".oqx-ref-page main section[id]");
    const activeObs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && entry.target.id) {
            setActiveSection(entry.target.id);
          }
        });
      },
      { rootMargin: "-35% 0px -55% 0px" }
    );
    sections.forEach((section) => activeObs.observe(section));

    return () => {
      window.removeEventListener("scroll", onScroll);
      revealObs.disconnect();
      activeObs.disconnect();
    };
  }, []);

  const headerCtaLabel = !isConnected
    ? "Connect Wallet"
    : isConnectedRegistered
    ? connectedUserId
      ? formatOqxId(connectedUserId)
      : "Dashboard"
    : "Get Started";

  return (
    <div className="oqx-ref-page">
      {/* =====================================================================
          STICKY HEADER
          ===================================================================== */}
      <header className="site-header">
        <div className="container header-inner">
          <a aria-label="OQX Network home" className="brand" href="#home">
            <img alt="OQX logo" src="/images/ref/oqx-brand.png" />
            <span className="brand-network">NETWORK</span>
            <span className="brand-tagline">ONE QUEST XPERIENCE</span>
          </a>

          <nav
            aria-label="Main navigation"
            className={`main-nav ${menuOpen ? "open" : ""}`}
            id="mainNav"
          >
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className={activeSection === link.href.slice(1) ? "active" : ""}
                onClick={() => setMenuOpen(false)}
              >
                {link.label}
              </a>
            ))}
            <div className="mobile-nav-cta">
              <button
                type="button"
                onClick={handlePrimaryConnectClick}
                className="btn btn-primary btn-sm"
                style={{ flex: 1 }}
              >
                {headerCtaLabel} <span>→</span>
              </button>
              {isConnected && onDisconnectWallet && (
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    onDisconnectWallet();
                  }}
                  className="btn btn-outline btn-sm"
                  aria-label="Disconnect wallet"
                >
                  Disconnect
                </button>
              )}
            </div>
          </nav>

          <div className="header-actions">
            <button
              type="button"
              onClick={handlePrimaryConnectClick}
              className="btn btn-primary btn-sm"
            >
              {headerCtaLabel}
              <span>→</span>
            </button>
            {isConnected && onDisconnectWallet && (
              <button
                type="button"
                onClick={onDisconnectWallet}
                className="disconnect-btn"
                title="Disconnect Wallet"
                aria-label="Disconnect Wallet"
              >
                <LogOut className="w-3.5 h-3.5" />
              </button>
            )}
            <button
              type="button"
              aria-expanded={menuOpen}
              aria-label="Open navigation"
              className="menu-toggle"
              id="menuToggle"
              onClick={() => setMenuOpen((prev) => !prev)}
            >
              {menuOpen ? "×" : "☰"}
            </button>
          </div>
        </div>
      </header>

      <main>
        {/* =====================================================================
            HERO SECTION
            ===================================================================== */}
        <section className="hero" id="home">
          <picture className="hero-art">
            <source media="(max-width: 560px)" srcSet="/images/ref/hero-mobile.webp" />
            <img
              className="hero-art-img"
              alt="OQX futuristic AI mascot presenting a digital globe"
              src="/images/ref/hero-desktop.webp"
            />
          </picture>
          <div aria-hidden="true" className="hero-orbit" />
          <div className="container">
            <div className="hero-content reveal in-view">
              <div className="eyebrow">OQX NETWORK</div>
              <h1>
                <span>One Quest.</span>
                <span>
                  Infinite <span className="gradient-text">Xperience.</span>
                </span>
              </h1>
              <p className="hero-copy">
                A connected digital ecosystem for Web3, blockchain innovation and a community built
                to learn, connect and grow together.
              </p>
              <div className="hero-actions">
                <button
                  type="button"
                  onClick={handlePrimaryConnectClick}
                  className="btn btn-primary"
                >
                  {isConnected && isConnectedRegistered
                    ? "Enter Dashboard"
                    : isConnected
                    ? "Get Started ($25)"
                    : "Explore OQX"}
                  <span>→</span>
                </button>
                <a className="btn btn-outline" href="#about">
                  <span>▶</span> Discover the Vision
                </a>
              </div>
              <p className="hero-footnote">ONE NETWORK. MANY POSSIBILITIES. A SHARED EXPERIENCE.</p>
            </div>
          </div>
        </section>

        {/* =====================================================================
            FLOATING 4-ITEM FEATURE BAR
            ===================================================================== */}
        <div className="feature-wrap">
          <div className="container">
            <div className="feature-bar reveal">
              <div className="feature-item">
                <div className="feature-icon">
                  <svg viewBox="0 0 32 32">
                    <circle cx="12" cy="10" r="4" />
                    <circle cx="23" cy="11" r="3" />
                    <path d="M3 26c0-5 4-8 9-8s9 3 9 8M20 19c4-.5 8 2 9 6" />
                  </svg>
                </div>
                <div>
                  <div className="feature-label">Global Community</div>
                  <div className="feature-value">Connect &amp; Collaborate</div>
                </div>
              </div>

              <div className="feature-item">
                <div className="feature-icon">
                  <svg viewBox="0 0 32 32">
                    <path d="M16 3 28 10v12L16 29 4 22V10z" />
                    <path d="m4 10 12 7 12-7M16 17v12" />
                  </svg>
                </div>
                <div>
                  <div className="feature-label">Web3 &amp; Blockchain</div>
                  <div className="feature-value">Explore Innovation</div>
                </div>
              </div>

              <div className="feature-item">
                <div className="feature-icon">
                  <svg viewBox="0 0 32 32">
                    <path d="M16 3 27 7v8c0 7-5 11-11 14C10 26 5 22 5 15V7z" />
                    <path d="m10 16 4 4 8-9" />
                  </svg>
                </div>
                <div>
                  <div className="feature-label">Our Principle</div>
                  <div className="feature-value">Transparency First</div>
                </div>
              </div>

              <div className="feature-item">
                <div className="feature-icon">
                  <svg viewBox="0 0 32 32">
                    <circle cx="16" cy="16" r="12" />
                    <path d="M4 16h24M16 4c4 4 5 8 5 12s-1 8-5 12c-4-4-5-8-5-12s1-8 5-12z" />
                  </svg>
                </div>
                <div>
                  <div className="feature-label">One Ecosystem</div>
                  <div className="feature-value">Four Connected Layers</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* =====================================================================
            ABOUT SECTION
            ===================================================================== */}
        <section className="section about-section" id="about">
          <div className="container">
            <div className="about-grid">
              <div className="about-copy reveal">
                <div className="section-kicker">ABOUT OQX NETWORK</div>
                <h2 className="section-title">
                  Understand. Participate.
                  <br />
                  <span className="gradient-text">Grow Together.</span>
                </h2>
                <p className="section-copy">
                  OQX Network is a connected digital ecosystem bringing learning, community,
                  blockchain exploration and digital opportunities into one shared experience.
                </p>
                <ul className="check-list">
                  <li>Learn about emerging digital technologies</li>
                  <li>Connect and collaborate with a global-minded community</li>
                  <li>Explore each ecosystem layer with clarity</li>
                </ul>
                <a className="btn btn-primary" href="#ecosystem">
                  Discover Our Vision <span>→</span>
                </a>
              </div>
              <div className="about-visual reveal">
                <img
                  alt="A glowing digital Earth surrounded by connected network nodes, representing the OQX global community"
                  src="/images/ref/about-globe.webp"
                />
                <div className="visual-caption">
                  <small>GLOBAL COMMUNITY</small>
                  <strong>One world. One connected network.</strong>
                </div>
              </div>
            </div>

            <div className="challenge-row reveal">
              <div>
                <div className="section-kicker">THE CHALLENGE</div>
                <h3>Understand the Digital Revolution</h3>
                <p>
                  Complex technology, scattered information and uncertainty can make the digital
                  world difficult to navigate.
                </p>
              </div>
              <div aria-hidden="true" className="challenge-arrow">
                →
              </div>
              <div>
                <div className="section-kicker">OUR APPROACH</div>
                <h3>One Connected Ecosystem</h3>
                <p>
                  A clearer place to learn, explore, verify information and connect with a
                  community.
                </p>
              </div>
            </div>

            <div
              aria-label="OQX mission vision and principles"
              className="about-more-grid reveal"
            >
              <article className="mini-info-card">
                <span className="mini-card-kicker">OUR MISSION</span>
                <h3>Make the digital world easier to explore.</h3>
                <p>
                  Bring learning, community and transparent on-chain architecture into one connected
                  experience built for global accessibility.
                </p>
              </article>
              <article className="mini-info-card">
                <span className="mini-card-kicker">OUR VISION</span>
                <h3>One connected network. Many possibilities.</h3>
                <p>
                  Build a global ecosystem where people can understand emerging technology, connect
                  with others and make informed choices.
                </p>
              </article>
              <article className="mini-info-card">
                <span className="mini-card-kicker">OUR PRINCIPLES</span>
                <h3>Clarity before participation.</h3>
                <p>
                  Learning, openness, independent verification, responsible communication and
                  community-led collaboration.
                </p>
              </article>
            </div>
          </div>
        </section>

        {/* =====================================================================
            ECOSYSTEM SECTION
            ===================================================================== */}
        <section className="section ecosystem-section" id="ecosystem">
          <div className="container">
            <div className="center-heading reveal">
              <div className="section-kicker">DISCOVER THE OQX ECOSYSTEM</div>
              <h2 className="section-title">
                Four Powerful Layers.
                <br />
                <span className="gradient-text">One Unified Network.</span>
              </h2>
              <p>
                Four connected areas designed to bring learning, participation, blockchain
                exploration and community into one OQX experience.
              </p>
            </div>

            <div className="ecosystem-grid">
              <article className="eco-card reveal">
                <div className="eco-icon">
                  <svg viewBox="0 0 40 40">
                    <path d="m20 4 15 8-15 8-15-8z" />
                    <path d="M9 17v10l11 6 11-6V17M15 30V20m10 10V20" />
                  </svg>
                </div>
                <h3>OQX Trade</h3>
                <p>Explore the trading layer and learn about digital market concepts.</p>
                <span className="eco-tag">Trade Layer</span>
                <a className="eco-explore" href="#trade-detail">
                  Explore layer →
                </a>
              </article>

              <article className="eco-card reveal">
                <div className="eco-icon">
                  <svg viewBox="0 0 40 40">
                    <circle cx="15" cy="13" r="5" />
                    <circle cx="28" cy="15" r="4" />
                    <path d="M4 34c0-7 4-11 11-11s11 4 11 11M25 24c6-.5 10 3 11 9" />
                  </svg>
                </div>
                <h3>OQX Community</h3>
                <p>Learn, share ideas and grow through collaboration and connection.</p>
                <span className="eco-tag">People &amp; Learning</span>
                <a className="eco-explore" href="#community-detail">
                  Explore layer →
                </a>
              </article>

              <article className="eco-card reveal">
                <div className="eco-icon">
                  <svg viewBox="0 0 40 40">
                    <path d="m20 3 15 9v16l-15 9L5 28V12z" />
                    <path d="m5 12 15 9 15-9M20 21v16" />
                  </svg>
                </div>
                <h3>OQX Web3</h3>
                <p>Discover blockchain, smart-contract concepts and digital assets.</p>
                <span className="eco-tag">Blockchain</span>
                <a className="eco-explore" href="#web3-detail">
                  Explore layer →
                </a>
              </article>

              <article className="eco-card reveal">
                <div className="eco-icon">
                  <svg viewBox="0 0 40 40">
                    <circle cx="20" cy="20" r="16" />
                    <path d="M4 20h32M20 4c5 5 7 10 7 16s-2 11-7 16c-5-5-7-10-7-16s2-11 7-16z" />
                    <path d="M8 10h24M8 30h24" />
                  </svg>
                </div>
                <h3>OQX Global</h3>
                <p>Connect across borders, cultures and ideas for a shared future.</p>
                <span className="eco-tag">Global Network</span>
                <a className="eco-explore" href="#global-detail">
                  Explore layer →
                </a>
              </article>
            </div>

            <div className="ecosystem-details-wrap" id="ecosystem-details">
              <div className="subsection-heading reveal">
                <div className="section-kicker">EXPLORE THE LAYERS</div>
                <h3>One network. Four connected experiences.</h3>
                <p>
                  Each layer is engineered to connect education, decentralized Web3 participation,
                  and global collaboration into one unified protocol.
                </p>
              </div>
              <div className="detail-grid">
                <article className="detail-card reveal" id="trade-detail">
                  <div className="detail-top">
                    <span className="detail-index">01</span>
                    <span className="status-pill draft">Ecosystem Layer</span>
                  </div>
                  <h3>OQX Trade</h3>
                  <p className="detail-lead">
                    Markets, trading concepts and digital asset education.
                  </p>
                  <ul>
                    <li>Market and trading education</li>
                    <li>Structured digital market awareness</li>
                    <li>Clear fees, risks and operating terms</li>
                  </ul>
                  <a className="panel-link" href="#docs">
                    Review related documents →
                  </a>
                </article>

                <article className="detail-card reveal" id="community-detail">
                  <div className="detail-top">
                    <span className="detail-index">02</span>
                    <span className="status-pill live">Live On-Chain</span>
                  </div>
                  <h3>OQX Community</h3>
                  <p className="detail-lead">A space to learn, exchange ideas and collaborate.</p>
                  <ul>
                    <li>Community learning and discussions</li>
                    <li>Transparent on-chain 2×2 community placement</li>
                    <li>Direct wallet-to-contract participation</li>
                  </ul>
                  <a className="panel-link" href="#community">
                    Community &amp; support →
                  </a>
                </article>

                <article className="detail-card reveal" id="web3-detail">
                  <div className="detail-top">
                    <span className="detail-index">03</span>
                    <span className="status-pill live">BEP-20 Verified</span>
                  </div>
                  <h3>OQX Web3</h3>
                  <p className="detail-lead">
                    Explore blockchain, smart-contract concepts and digital assets.
                  </p>
                  <ul>
                    <li>Blockchain fundamentals and BNB Smart Chain references</li>
                    <li>Smart-contract architecture and non-custodial flow</li>
                    <li>Public BscScan verification &amp; live activity</li>
                  </ul>
                  <a className="panel-link" href="#contract-audit">
                    Contract &amp; audit details →
                  </a>
                </article>

                <article className="detail-card reveal" id="global-detail">
                  <div className="detail-top">
                    <span className="detail-index">04</span>
                    <span className="status-pill draft">Global Access</span>
                  </div>
                  <h3>OQX Global</h3>
                  <p className="detail-lead">
                    A borderless community connected by learning and shared experiences.
                  </p>
                  <ul>
                    <li>Global community and regional participation</li>
                    <li>24/7 permissionless smart-contract access</li>
                    <li>Borderless Web3 wallet compatibility</li>
                  </ul>
                  <a className="panel-link" href="#community">
                    Connect with the community →
                  </a>
                </article>
              </div>
            </div>

            <p
              style={{
                textAlign: "center",
                color: "#858aa6",
                fontSize: "10px",
                margin: "18px 0 0",
              }}
            >
              Ecosystem descriptions are informational. Always verify contract addresses directly on
              BscScan before interacting.
            </p>
          </div>
        </section>

        {/* =====================================================================
            HOW IT WORKS SECTION
            ===================================================================== */}
        <section className="section how-section" id="how-it-works">
          <div className="container">
            <div className="how-title reveal">
              <div className="section-kicker">HOW OQX WORKS</div>
              <h2>
                Simple. Transparent. <span className="gradient-text">Powerful.</span>
              </h2>
            </div>

            <div className="steps-grid">
              <div className="step reveal">
                <div className="step-number">1</div>
                <div>
                  <h3>Explore</h3>
                  <p>Discover the OQX vision and ecosystem.</p>
                </div>
              </div>
              <div className="step reveal">
                <div className="step-number">2</div>
                <div>
                  <h3>Understand</h3>
                  <p>Learn how each layer is designed to work.</p>
                </div>
              </div>
              <div className="step reveal">
                <div className="step-number">3</div>
                <div>
                  <h3>Verify</h3>
                  <p>Review official information and on-chain references.</p>
                </div>
              </div>
              <div className="step reveal">
                <div className="step-number">4</div>
                <div>
                  <h3>Participate</h3>
                  <p>Connect your self-custody wallet to join on-chain.</p>
                </div>
              </div>
            </div>

            <div className="getting-started-wrap" id="getting-started">
              <div className="subsection-heading reveal">
                <div className="section-kicker">GETTING STARTED GUIDE</div>
                <h3>Start with understanding. Move forward with confidence.</h3>
                <p>
                  Follow these four steps to verify the smart contract, connect your self-custody
                  wallet, and access your personal OQX Member Dashboard.
                </p>
              </div>

              <div className="guide-grid">
                <article className="guide-card reveal">
                  <span className="guide-number">01</span>
                  <h4>Explore OQX</h4>
                  <p>
                    Read the About section and understand the purpose and scope of the OQX
                    ecosystem.
                  </p>
                  <a href="#about">About OQX →</a>
                </article>
                <article className="guide-card reveal">
                  <span className="guide-number">02</span>
                  <h4>Understand the layers</h4>
                  <p>
                    Review the four ecosystem areas and how smart-contract participation connects
                    them.
                  </p>
                  <a href="#ecosystem">Explore ecosystem →</a>
                </article>
                <article className="guide-card reveal">
                  <span className="guide-number">03</span>
                  <h4>Read &amp; verify</h4>
                  <p>
                    Check documentation, live BNB Smart Chain contract references, and on-chain
                    activity.
                  </p>
                  <a href="#transparency">View transparency →</a>
                </article>
                <article className="guide-card reveal">
                  <span className="guide-number">04</span>
                  <h4>Connect &amp; participate</h4>
                  <p>
                    Connect SafePal, Trust Wallet, or MetaMask with a verified Sponsor ID to enter
                    the ecosystem.
                  </p>
                  <button
                    type="button"
                    onClick={handlePrimaryConnectClick}
                    className="guide-link"
                  >
                    {isConnected && isConnectedRegistered
                      ? "Open Member Dashboard →"
                      : "Connect Wallet →"}
                  </button>
                </article>
              </div>

              <p className="inline-notice">
                <strong>Live Network Status:</strong> Currently active on{" "}
                <strong>{NETWORK_LABEL}</strong> ({totalParticipants} verified{" "}
                {totalParticipants === 1 ? "participant" : "participants"} on-chain). Always verify
                the contract address on BscScan before signing transactions.
              </p>
            </div>
          </div>
        </section>

        {/* =====================================================================
            TECHNOLOGY SECTION
            ===================================================================== */}
        <section className="section technology-section" id="technology">
          <div className="container">
            <div className="tech-grid">
              <div className="tech-copy reveal">
                <div className="section-kicker">OUR TECHNOLOGY</div>
                <h2 className="section-title">
                  Built on Blockchain.
                  <br />
                  Powered by <span className="gradient-text">Innovation.</span>
                </h2>
                <p>
                  OQX Network&apos;s technology vision is centred on transparent information,
                  verifiable on-chain execution and a non-custodial approach to digital innovation.
                </p>
                <div className="tech-list">
                  <div className="tech-item">
                    <span>✓</span> Blockchain exploration
                  </div>
                  <div className="tech-item">
                    <span>✓</span> Verified smart contracts
                  </div>
                  <div className="tech-item">
                    <span>✓</span> Decentralised architecture
                  </div>
                  <div className="tech-item">
                    <span>✓</span> Security-conscious design
                  </div>
                </div>
              </div>
              <div className="tech-visual reveal">
                <img
                  alt="OQX digital mascot in a futuristic network environment"
                  src="/images/ref/tech-mascot.webp"
                />
                <div className="tech-chip">Technology • Community • Innovation</div>
              </div>
            </div>

            <div className="tech-detail-grid reveal">
              <article className="tech-detail-card">
                <span>01 / ACCESS</span>
                <h3>Access &amp; identity</h3>
                <p>
                  Wallet-native onboarding via SafePal, Trust Wallet, or MetaMask with unique
                  on-chain OQX IDs — no email or central database.
                </p>
              </article>
              <article className="tech-detail-card">
                <span>02 / CONTRACTS</span>
                <h3>Smart-contract layer</h3>
                <p>
                  Deterministic Solidity smart contracts deployed and publicly verifiable on BscScan
                  with automated accounting.
                </p>
              </article>
              <article className="tech-detail-card">
                <span>03 / NETWORK</span>
                <h3>Blockchain network</h3>
                <p>
                  Built for BNB Smart Chain (BEP-20) for low gas fees and fast settlement. Current
                  active deployment: {NETWORK_LABEL}.
                </p>
              </article>
              <article className="tech-detail-card">
                <span>04 / SECURITY</span>
                <h3>Security &amp; review</h3>
                <p>
                  Non-custodial architecture where members retain control of their private keys and
                  verify every transaction on-chain.
                </p>
              </article>
            </div>
          </div>
        </section>

        {/* =====================================================================
            ROADMAP SECTION
            ===================================================================== */}
        <section className="section roadmap-section" id="roadmap">
          <div className="container">
            <div className="center-heading reveal">
              <div className="section-kicker">THE ROAD AHEAD</div>
              <h2 className="section-title">
                The OQX <span className="gradient-text">Roadmap.</span>
              </h2>
              <p>
                Structured rollout phases designed to establish strong community foundations,
                transparent verification, and global Web3 ecosystem growth.
              </p>
            </div>

            <div className="roadmap-grid">
              <article className="roadmap-card reveal">
                <span className="roadmap-phase">PHASE 01</span>
                <span className="status-pill live">Completed</span>
                <h3>Foundation &amp; Vision</h3>
                <p>
                  Brand foundation, public website architecture, ecosystem overview and project
                  positioning.
                </p>
                <small>Core identity &amp; platform live</small>
              </article>

              <article className="roadmap-card reveal">
                <span className="roadmap-phase">PHASE 02</span>
                <span className="status-pill draft">In Progress</span>
                <h3>Documentation</h3>
                <p>
                  Publish the technical overview, product scope, participation terms, fee schedule
                  and risk disclosures.
                </p>
                <small>Documentation Center active</small>
              </article>

              <article className="roadmap-card reveal">
                <span className="roadmap-phase">PHASE 03</span>
                <span className="status-pill live">Testnet Live</span>
                <h3>Technical Verification</h3>
                <p>
                  Confirm network deployment, publish verified contract references and conduct
                  comprehensive testing.
                </p>
                <small>BSC Testnet verified on BscScan</small>
              </article>

              <article className="roadmap-card reveal">
                <span className="roadmap-phase">PHASE 04</span>
                <span className="status-pill draft">Active</span>
                <h3>Product &amp; Integrations</h3>
                <p>
                  Member dashboard, live 2×2 matrix viewer, on-chain income ledger and Web3 wallet
                  workflows.
                </p>
                <small>Connected to live smart contract</small>
              </article>

              <article className="roadmap-card reveal">
                <span className="roadmap-phase">PHASE 05</span>
                <span className="status-pill pending">Upcoming</span>
                <h3>Community &amp; Launch Readiness</h3>
                <p>
                  Global community onboarding, mainnet launch verification and ecosystem expansion.
                </p>
                <small>Mainnet launch preparation</small>
              </article>
            </div>

            <p className="inline-notice">
              Roadmap milestones evolve with community testing and security verification priorities.
            </p>
          </div>
        </section>

        {/* =====================================================================
            TRANSPARENCY & LIVE ON-CHAIN ACTIVITY SECTION
            ===================================================================== */}
        <section className="section transparency-section" id="transparency">
          <div className="container">
            <div className="transparency-head reveal">
              <div className="section-kicker">OPEN. VERIFIED. INFORMED.</div>
              <h2 className="section-title">
                Transparency <span className="gradient-text">Matters.</span>
              </h2>
              <p>
                Verify every smart-contract reference, on-chain participant count, and live
                transaction directly on BNB Smart Chain Explorer.
              </p>
            </div>

            <div className="transparency-grid">
              <div className="transparency-card reveal">
                <small>Network Reference</small>
                <strong className="live-accent">{NETWORK_LABEL}</strong>
                <p>Active public smart contract deployed and verified.</p>
              </div>
              <div className="transparency-card reveal">
                <small>Total Participants</small>
                <strong className="live-accent">{totalParticipants} Verified IDs</strong>
                <p>Live on-chain member count read directly from contract.</p>
              </div>
              <div className="transparency-card reveal">
                <small>Independent Audit</small>
                <strong className="pending">Pending Publication</strong>
                <p>Source code is verified on BscScan; formal audit report upcoming.</p>
              </div>
              <div className="transparency-card reveal">
                <small>Wallet Connection</small>
                <strong className="live-accent">
                  {isConnected ? shortAddr(connectedAddress) : "Web3 Ready"}
                </strong>
                <p>Non-custodial SafePal, Trust Wallet &amp; MetaMask support.</p>
              </div>
            </div>

            <div className="contract-box reveal">
              <div className="contract-meta">
                <small>{NETWORK_LABEL} Contract Reference</small>
                <div className="contract-address" id="contractAddress">
                  {PROTOCOL_ADDRESS}
                </div>
              </div>
              <div className="contract-actions">
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  id="copyAddress"
                  onClick={handleCopyContract}
                >
                  {copiedAddr ? "Copied ✓" : "Copy Address"}
                </button>
                <a
                  className="btn btn-primary btn-sm"
                  href={bscContractUrl}
                  rel="noopener noreferrer"
                  target="_blank"
                >
                  View Explorer ↗
                </a>
              </div>
            </div>

            <div className="verification-wrap" id="contract-audit">
              <div className="subsection-heading reveal">
                <div className="section-kicker">SMART CONTRACT &amp; AUDIT DETAILS</div>
                <h3>Verify the details before interacting.</h3>
                <p>
                  Every transaction is recorded immutably on-chain. Inspect the contract address and
                  explorer logs independently at any time.
                </p>
              </div>
              <div className="audit-grid">
                <article className="audit-card">
                  <small>Network</small>
                  <strong>{NETWORK_LABEL}</strong>
                  <p>BEP-20 compatible smart-contract execution.</p>
                </article>
                <article className="audit-card">
                  <small>Contract address</small>
                  <strong className="mono-small">{PROTOCOL_ADDRESS}</strong>
                  <p>Publicly verifiable on BscScan Explorer.</p>
                </article>
                <article className="audit-card">
                  <small>Genesis Root ID</small>
                  <strong>OQX123456</strong>
                  <p>Unique 6-digit OQX IDs assigned automatically on-chain.</p>
                </article>
                <article className="audit-card">
                  <small>Custody Model</small>
                  <strong>100% Non-Custodial</strong>
                  <p>Users interact directly from their personal Web3 wallets.</p>
                </article>
                <article className="audit-card">
                  <small>Audit report</small>
                  <strong className="status-pending">Pending Publication</strong>
                  <p>Third-party security review report will be linked here.</p>
                </article>
                <article className="audit-card">
                  <small>Source Verification</small>
                  <strong>Verified on Explorer</strong>
                  <p>Contract ABI and transactions are publicly inspectable.</p>
                </article>
              </div>
            </div>

            {/* LIVE ON-CHAIN ACTIVITY FEED */}
            <div className="activity-wrap" id="live-activity">
              <div className="activity-heading">
                <div>
                  <div className="section-kicker">LIVE NETWORK ACTIVITY</div>
                  <h3>On-chain activity centre.</h3>
                  <p>
                    Real-time verified events streamed directly from the deployed smart contract on{" "}
                    {NETWORK_LABEL}.
                  </p>
                </div>
                <span className="status-pill live">● Live On-Chain Feed</span>
              </div>

              <div className="activity-summary">
                <div>
                  <small>NETWORK</small>
                  <strong>{NETWORK_LABEL}</strong>
                </div>
                <div>
                  <small>DATA CONNECTION</small>
                  <strong className="status-live">Connected (RPC Live)</strong>
                </div>
                <div>
                  <small>VERIFIED EVENTS</small>
                  <strong>{activityFeed.length} Recent Tx</strong>
                </div>
              </div>

              <div className="activity-table-wrap">
                <table className="activity-table">
                  <thead>
                    <tr>
                      <th>BLOCK / TIME</th>
                      <th>EVENT</th>
                      <th>TRANSACTION</th>
                      <th>STATUS</th>
                    </tr>
                  </thead>
                  <tbody>
                    {activityFeed.length === 0 ? (
                      <tr>
                        <td colSpan={4}>
                          <div className="empty-activity">
                            <span>◎</span>
                            <strong>No recent transactions to display</strong>
                            <p>
                              No transactions or member activity are simulated on this page. Use the
                              explorer link above to inspect the published contract address.
                            </p>
                          </div>
                        </td>
                      </tr>
                    ) : (
                      activityFeed.slice(0, 10).map((row, idx) => (
                        <tr key={`${row.txHash}-${idx}`}>
                          <td className="tx-cell">
                            <div style={{ fontWeight: 700, color: "#f7f8ff" }}>
                              #{row.blockNumber.toString()}
                            </div>
                            <div style={{ fontSize: "9px", color: "#858aa6" }}>
                              {row.timestampUtc}
                            </div>
                          </td>
                          <td className="tx-cell">
                            <div style={{ fontWeight: 700 }}>{row.eventLabel}</div>
                            <div
                              style={{
                                fontSize: "9px",
                                color: "#9ba2c0",
                                fontFamily: "var(--font-jetbrains), monospace",
                              }}
                            >
                              {shortAddr(row.wallet)}
                            </div>
                          </td>
                          <td className="tx-cell">
                            <a
                              href={`${EXPLORER_BASE}/tx/${row.txHash}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="tx-link"
                            >
                              {shortAddr(row.txHash)} ↗
                            </a>
                          </td>
                          <td className="tx-cell">
                            <span className="status-pill live">Confirmed</span>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </section>

        {/* =====================================================================
            DOCUMENTATION CENTER
            ===================================================================== */}
        <section className="section docs-section" id="docs">
          <div className="container">
            <div className="center-heading reveal">
              <div className="section-kicker">OQX KNOWLEDGE &amp; DOCUMENTS</div>
              <h2 className="section-title">
                Documentation <span className="gradient-text">Center.</span>
              </h2>
              <p>
                A central place for the information people should be able to review before taking
                part in the OQX Network ecosystem.
              </p>
            </div>

            <div className="docs-grid">
              <article className="doc-card reveal">
                <span className="doc-icon">▤</span>
                <div className="doc-type">PROJECT OVERVIEW</div>
                <h3>OQX Network Overview</h3>
                <p>Purpose, vision, ecosystem scope and current development status.</p>
                <span className="status-pill draft">Available</span>
                <a href="#about">Read overview →</a>
              </article>

              <article className="doc-card reveal">
                <span className="doc-icon">▤</span>
                <div className="doc-type">TECHNICAL DOCUMENT</div>
                <h3>Technical Whitepaper</h3>
                <p>Architecture, components, network design and technical specifications.</p>
                <span className="status-pill pending">Upload pending</span>
                <span className="doc-action-muted">Document link to be added</span>
              </article>

              <article className="doc-card reveal">
                <span className="doc-icon">◇</span>
                <div className="doc-type">ECOSYSTEM GUIDE</div>
                <h3>Four Ecosystem Layers</h3>
                <p>Detailed scope and availability of Trade, Community, Web3 and Global.</p>
                <span className="status-pill draft">Page content available</span>
                <a href="#ecosystem-details">Explore layers →</a>
              </article>

              <article className="doc-card reveal">
                <span className="doc-icon">⌘</span>
                <div className="doc-type">SMART CONTRACT</div>
                <h3>Contract Reference</h3>
                <p>Published smart-contract address and public BscScan explorer reference.</p>
                <span className="status-pill live">Live Reference</span>
                <a href="#contract-audit">View details →</a>
              </article>

              <article className="doc-card reveal">
                <span className="doc-icon">✓</span>
                <div className="doc-type">SECURITY</div>
                <h3>Independent Audit Report</h3>
                <p>Auditor identity, scope, findings, severity and remediation status.</p>
                <span className="status-pill pending">Pending</span>
                <span className="doc-action-muted">Report link to be added</span>
              </article>

              <article className="doc-card reveal" id="terms">
                <span className="doc-icon">≡</span>
                <div className="doc-type">PARTICIPATION</div>
                <h3>Terms &amp; Conditions</h3>
                <p>Eligibility, fees, obligations and on-chain participation conditions.</p>
                <span className="status-pill pending">Pending publication</span>
                <span className="doc-action-muted">Official terms to be added</span>
              </article>

              <article className="doc-card reveal" id="risk-disclosure">
                <span className="doc-icon">!</span>
                <div className="doc-type">IMPORTANT INFORMATION</div>
                <h3>Risk Disclosure</h3>
                <p>Technical, market, operational and regulatory risks explained clearly.</p>
                <span className="status-pill pending">Pending publication</span>
                <span className="doc-action-muted">Risk notice to be added</span>
              </article>

              <article className="doc-card reveal" id="privacy">
                <span className="doc-icon">▣</span>
                <div className="doc-type">PRIVACY &amp; SUPPORT</div>
                <h3>Privacy Policy</h3>
                <p>Non-custodial wallet interaction, data handling and support details.</p>
                <span className="status-pill pending">Pending publication</span>
                <span className="doc-action-muted">Policy link to be added</span>
              </article>
            </div>

            <div className="docs-bottom reveal">
              <div>
                <strong>Looking for the first steps?</strong>
                <p>Follow the getting started guide or connect your wallet to enter OQX.</p>
              </div>
              <button
                type="button"
                onClick={handlePrimaryConnectClick}
                className="btn btn-primary btn-sm"
              >
                {isConnected && isConnectedRegistered
                  ? "Enter Member Dashboard →"
                  : "Get Started Guide →"}
              </button>
            </div>
          </div>
        </section>

        {/* =====================================================================
            COMMUNITY SECTION
            ===================================================================== */}
        <section className="section community-transparency" id="community">
          <div className="container">
            <div className="dual-grid">
              <article className="info-panel reveal">
                <div className="panel-icon">
                  <svg viewBox="0 0 48 48">
                    <circle cx="17" cy="15" r="6" />
                    <circle cx="33" cy="17" r="5" />
                    <path d="M4 41c0-9 5-14 13-14s13 5 13 14M29 29c8-1 14 4 15 12" />
                  </svg>
                </div>
                <h3>Join Our Global Community</h3>
                <p>
                  Be part of a growing network of people who want to learn, share knowledge and
                  explore the future of digital technology together.
                </p>
                <button
                  type="button"
                  onClick={handlePrimaryConnectClick}
                  className="btn btn-primary btn-sm"
                >
                  {isConnected && isConnectedRegistered
                    ? "Open Member Dashboard"
                    : "Join OQX Network"}{" "}
                  <span>→</span>
                </button>
              </article>

              <article className="info-panel reveal">
                <div className="panel-icon">
                  <svg viewBox="0 0 48 48">
                    <path d="M24 4 40 10v12c0 10-7 17-16 22C15 39 8 32 8 22V10z" />
                    <path d="m16 24 6 6 11-13" />
                  </svg>
                </div>
                <h3>Community Support</h3>
                <p>
                  Find official help and verified updates here. Support contacts and social links
                  are maintained directly by the OQX Network team.
                </p>
                <ul className="transparency-points">
                  <li>Official support email — to be published</li>
                  <li>Telegram / X / YouTube — official links pending</li>
                  <li>Community guidelines — transparency first</li>
                </ul>
                <a className="panel-link" href="#contact">
                  Contact &amp; Support<span> →</span>
                </a>
              </article>
            </div>

            <div className="support-grid reveal" id="contact">
              <article className="support-card">
                <span className="support-symbol">◎</span>
                <h3>Official Announcements</h3>
                <p>
                  Project news, maintenance notices and milestone updates from verified OQX
                  channels.
                </p>
                <span className="status-pill pending">Official links to be added</span>
              </article>
              <article className="support-card">
                <span className="support-symbol">✧</span>
                <h3>Community &amp; Learning</h3>
                <p>
                  Guides, community discussions, educational sessions and shared learning resources.
                </p>
                <span className="status-pill draft">Content area ready</span>
              </article>
              <article className="support-card">
                <span className="support-symbol">?</span>
                <h3>Help Desk</h3>
                <p>
                  Official support email, ticket process, response hours and escalation contact for
                  members.
                </p>
                <span className="status-pill pending">Contact details pending</span>
              </article>
              <article className="support-card">
                <span className="support-symbol">⌑</span>
                <h3>Security First</h3>
                <p>
                  Never share a private key, recovery phrase, wallet password or one-time security
                  code with anyone.
                </p>
                <span className="status-pill draft">Safety reminder</span>
              </article>
            </div>
          </div>
        </section>

        {/* =====================================================================
            FAQ SECTION
            ===================================================================== */}
        <section className="section faq-section" id="faq">
          <div className="container">
            <div className="faq-grid">
              <div className="faq-intro reveal">
                <div className="section-kicker">FREQUENTLY ASKED QUESTIONS</div>
                <h2 className="section-title">
                  Everything you
                  <br />
                  <span className="gradient-text">need to know.</span>
                </h2>
                <p>
                  Clear answers help people explore the OQX Network ecosystem with confidence and
                  make informed decisions.
                </p>
              </div>

              <div className="faq-list reveal">
                {FAQ_ITEMS.map((item, idx) => {
                  const isOpen = openFaq === idx;
                  return (
                    <div key={idx} className={`faq-item ${isOpen ? "open" : ""}`}>
                      <button
                        type="button"
                        aria-expanded={isOpen}
                        className="faq-question"
                        onClick={() => setOpenFaq(isOpen ? null : idx)}
                      >
                        {item.q}
                        <span className="faq-plus">+</span>
                      </button>
                      <div className="faq-answer">{item.a}</div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* =====================================================================
            FINAL CTA SECTION
            ===================================================================== */}
        <section className="final-cta">
          <div className="container">
            <div className="cta-panel reveal">
              <div className="section-kicker" style={{ justifyContent: "center" }}>
                YOUR JOURNEY STARTS WITH A QUEST
              </div>
              <h2>
                Your Journey. Your Quest.
                <br />
                <span className="gradient-text">Your Xperience.</span>
              </h2>
              <p>
                Discover the OQX vision and explore a connected digital ecosystem built around
                learning, community and on-chain innovation.
              </p>
              <button
                type="button"
                onClick={handlePrimaryConnectClick}
                className="btn btn-primary"
              >
                {isConnected && isConnectedRegistered
                  ? "Enter Member Dashboard"
                  : "Explore OQX"}{" "}
                <span>→</span>
              </button>
            </div>
          </div>
        </section>
      </main>

      {/* =====================================================================
          FOOTER
          ===================================================================== */}
      <footer className="site-footer">
        <div className="container">
          <div className="footer-top">
            <a aria-label="OQX Network home" className="brand footer-brand" href="#home">
              <img alt="OQX logo" src="/images/ref/oqx-brand.png" />
              <span className="brand-network">NETWORK</span>
              <span className="brand-tagline">ONE QUEST XPERIENCE</span>
            </a>
            <nav aria-label="Footer navigation" className="footer-links">
              <a href="#home">Home</a>
              <a href="#about">About</a>
              <a href="#ecosystem">Ecosystem</a>
              <a href="#how-it-works">How It Works</a>
              <a href="#technology">Technology</a>
              <a href="#roadmap">Roadmap</a>
              <a href="#transparency">Transparency</a>
              <a href="#docs">Documentation</a>
              <a href="#community">Community</a>
              <a href="#faq">FAQ</a>
            </nav>
          </div>

          <div className="footer-extra">
            <div>
              <strong>SUPPORT &amp; POLICIES</strong>
              <a href="#contact">Contact &amp; Support</a>
              <a href="#privacy">Privacy Policy</a>
              <a href="#terms">Terms &amp; Conditions</a>
              <a href="#risk-disclosure">Risk Disclosure</a>
            </div>
            <div>
              <strong>NETWORK &amp; VERIFICATION</strong>
              <a href="#contract-audit">Smart Contract &amp; Audit</a>
              <a href="#live-activity">Live Network Activity</a>
              <a href={bscContractUrl} rel="noopener noreferrer" target="_blank">
                BscScan Explorer ↗
              </a>
              <Link href="/admin">Admin Panel</Link>
            </div>
          </div>

          <div className="footer-bottom">
            <span>© {currentYear} OQX Network. All rights reserved.</span>
            <span>
              Non-custodial BNB Smart Chain protocol • No investment or return guarantees.
            </span>
          </div>
        </div>
      </footer>

      {/* BACK TO TOP BUTTON */}
      <button
        type="button"
        aria-label="Back to top"
        className={`back-top ${showBackTop ? "visible" : ""}`}
        id="backTop"
        onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
      >
        ↑
      </button>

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
            className="fixed inset-0 z-[200] bg-black/75 backdrop-blur-md flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md rounded-2xl p-6 space-y-5 border border-[rgba(132,132,211,0.3)] bg-[#0d1020] text-[#f7f8ff] shadow-[0_24px_70px_rgba(0,0,0,0.65)]"
            >
              <div className="flex items-center justify-between border-b border-white/10 pb-3.5">
                <div className="flex items-center gap-2.5">
                  <img
                    src="/images/ref/oqx-brand.png"
                    alt="OQX"
                    className="h-8 w-auto object-contain"
                  />
                  <div>
                    <h3 className="text-base font-extrabold text-white">
                      {modalTab === "register"
                        ? "OQX On-Chain Activation"
                        : "Connect to OQX Dashboard"}
                    </h3>
                    <p className="text-[11px] text-[#858aa6]">
                      SafePal • Trust Wallet • MetaMask (BEP-20)
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="p-1.5 rounded-lg bg-white/5 border border-white/10 text-[#b2b5c9] hover:text-white"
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
                      ? "bg-emerald-500/15 border-emerald-500/40 text-[#61e6c2]"
                      : "bg-cyan-500/15 border-cyan-500/40 text-cyan-300"
                  }`}
                >
                  <span className="flex items-center gap-1.5">
                    {toast.type === "error" ? (
                      <AlertCircle className="w-4 h-4 shrink-0" />
                    ) : (
                      <CheckCircle2 className="w-4 h-4 shrink-0" />
                    )}
                    {toast.msg}
                  </span>
                  <button
                    type="button"
                    onClick={() => setToast(null)}
                    className="underline text-[11px] shrink-0"
                  >
                    OK
                  </button>
                </div>
              )}

              {/* Post-Registration Success State -> Enter Member Dashboard */}
              {justRegistered || (isConnected && isConnectedRegistered) ? (
                <div className="space-y-4 text-center py-2">
                  <div className="w-14 h-14 rounded-2xl bg-emerald-500/15 border border-emerald-500/40 text-[#61e6c2] flex items-center justify-center mx-auto">
                    <CheckCircle2 className="w-8 h-8" />
                  </div>
                  <div>
                    <h4 className="text-lg font-extrabold text-white">
                      {justRegistered
                        ? "Registration Verified On-Chain!"
                        : "Wallet Recognized On-Chain"}
                    </h4>
                    <p className="text-xs text-[#b2b5c9] mt-1">
                      Connected Wallet:{" "}
                      <span className="font-mono text-[#00c9f4] font-bold">
                        {shortAddr(connectedAddress)}
                      </span>
                      {connectedUserId ? ` • ${formatOqxId(connectedUserId)}` : ""}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setModalOpen(false);
                      onEnterDashboard();
                    }}
                    className="btn btn-primary w-full"
                    style={{ width: "100%", padding: "14px 20px" }}
                  >
                    <LogIn className="w-4 h-4" />
                    Connect &amp; Enter Member Dashboard
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  {/* Pre-Flight Check Strip */}
                  <div className="grid grid-cols-3 gap-2 text-[11px] font-semibold">
                    <div
                      className={`p-2.5 rounded-xl border text-center ${
                        !isWrongNetwork && isConnected
                          ? "bg-emerald-500/10 border-emerald-500/35 text-[#61e6c2]"
                          : "bg-white/5 border-white/10 text-[#b2b5c9]"
                      }`}
                    >
                      <div className="font-mono font-bold">
                        {!isWrongNetwork && isConnected ? "✓ BEP-20" : "1. Network"}
                      </div>
                      <div className="text-[10px] opacity-80 mt-0.5 truncate">{NETWORK_LABEL}</div>
                    </div>
                    <div
                      className={`p-2.5 rounded-xl border text-center ${
                        isConnected && walletUsdtBalance >= 25
                          ? "bg-emerald-500/10 border-emerald-500/35 text-[#61e6c2]"
                          : "bg-white/5 border-white/10 text-[#b2b5c9]"
                      }`}
                    >
                      <div className="font-mono font-bold">
                        {isConnected && walletUsdtBalance >= 25 ? "✓ $25+ USDT" : "2. Balance"}
                      </div>
                      <div className="text-[10px] font-mono opacity-80 mt-0.5">
                        {isConnected ? `$${walletUsdtBalance.toFixed(0)} USDT` : "Need $25"}
                      </div>
                    </div>
                    <div
                      className={`p-2.5 rounded-xl border text-center ${
                        verifiedSponsor
                          ? "bg-emerald-500/10 border-emerald-500/35 text-[#61e6c2]"
                          : "bg-white/5 border-white/10 text-[#b2b5c9]"
                      }`}
                    >
                      <div className="font-mono font-bold truncate">
                        {verifiedSponsor ? `✓ ${formatOqxId(verifiedSponsor.id)}` : "3. Sponsor"}
                      </div>
                      <div className="text-[10px] opacity-80 mt-0.5">
                        {verifiedSponsor ? "Verified" : "Enter ID"}
                      </div>
                    </div>
                  </div>

                  {/* Step 1: Wallet Connection Status */}
                  <div className="p-3.5 rounded-xl bg-white/[0.04] border border-white/10 space-y-2.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-[#b2b5c9]">1. Self-Custody Wallet</span>
                      {isConnected ? (
                        <span className="text-[#61e6c2] font-mono font-bold">● Connected</span>
                      ) : (
                        <span className="text-amber-400 font-semibold">Not Connected</span>
                      )}
                    </div>
                    {isConnected ? (
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-mono text-white truncate">
                          {connectedAddress}
                        </span>
                        {(IS_LOCAL || IS_TESTNET) && (
                          <button
                            type="button"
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
                        type="button"
                        onClick={() => openConnectModal?.()}
                        className="btn btn-primary w-full"
                        style={{ width: "100%", padding: "11px 16px" }}
                      >
                        <Wallet className="w-4 h-4" />
                        Connect SafePal / Trust Wallet / MetaMask
                      </button>
                    )}
                  </div>

                  {/* Step 2: Sponsor ID + Live Verification Badge */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <label className="font-bold text-[#b2b5c9]">
                        2. Sponsor ID or Wallet Address
                      </label>
                      <button
                        type="button"
                        onClick={() => setSponsorInput("OQX123456")}
                        className="text-[#00c9f4] hover:underline font-bold"
                      >
                        Use Genesis (OQX123456)
                      </button>
                    </div>
                    <input
                      value={sponsorInput}
                      onChange={(e) => setSponsorInput(e.target.value)}
                      placeholder="Enter Sponsor ID (e.g. OQX123456) or 0x..."
                      className="w-full rounded-xl px-4 py-3 text-sm font-mono font-bold text-white bg-white/[0.04] border border-white/15 placeholder:text-white/35 focus:outline-none focus:border-[#00c9f4]"
                    />
                    {verifiedSponsor ? (
                      <div className="text-[11px] px-3 py-2 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-[#61e6c2] font-semibold flex items-center justify-between gap-2">
                        <span className="flex items-center gap-1.5 truncate">
                          <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                          Sponsor:{" "}
                          <strong className="font-mono">{formatOqxId(verifiedSponsor.id)}</strong>
                        </span>
                        <span className="font-mono text-[10px] opacity-85 shrink-0">
                          {shortAddr(verifiedSponsor.address)}
                        </span>
                      </div>
                    ) : (
                      <div className="text-[11px] text-rose-400 font-semibold px-1">
                        Enter a valid registered Sponsor ID (default: OQX123456).
                      </div>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={onRegister}
                    disabled={loading || !isConnected || !verifiedSponsor}
                    className="btn btn-primary w-full disabled:opacity-45"
                    style={{ width: "100%", padding: "14px 20px" }}
                  >
                    <UserPlus className="w-4 h-4" />
                    {loading ? "Confirming On-Chain..." : "Activate On-Chain Entry ($25 USDT)"}
                  </button>

                  {/* Optional Read-Only ID Preview */}
                  <div className="pt-2 border-t border-white/10">
                    <button
                      type="button"
                      onClick={() => setShowIdPreview(!showIdPreview)}
                      className="text-[11px] font-semibold text-[#858aa6] hover:text-white flex items-center gap-1 mx-auto"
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
                          className="flex-1 rounded-xl px-3 py-2 text-xs font-mono font-bold text-white bg-white/[0.04] border border-white/15 focus:outline-none focus:border-[#00c9f4]"
                        />
                        <button
                          type="button"
                          onClick={onLoginById}
                          disabled={loading}
                          className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold"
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
    </div>
  );
}
