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
import { getTranslations } from "@/lib/i18n";
import { useLanguage } from "@/components/Providers";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { NetworkNodesBg } from "@/components/NetworkNodesBg";
import { HeroGlobeSpinner } from "@/components/HeroGlobeSpinner";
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
  const { lang } = useLanguage();
  const t = getTranslations(lang);
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("home");
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [copiedAddr, setCopiedAddr] = useState(false);
  const [showBackTop, setShowBackTop] = useState(false);
  const [showIdPreview, setShowIdPreview] = useState(false);

  const navLinks = [
    { href: "#home", label: t.nav.home },
    { href: "#about", label: t.nav.about },
    { href: "#ecosystem", label: t.nav.ecosystem },
    { href: "#how-it-works", label: t.nav.howItWorks },
    { href: "#technology", label: t.nav.technology },
    { href: "#roadmap", label: t.nav.roadmap },
    { href: "#transparency", label: t.nav.transparency },
    { href: "#docs", label: t.nav.docs },
    { href: "#community", label: t.nav.community },
    { href: "#faq", label: t.nav.faq },
  ];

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

  // Explore OQX button -> Login flow (Direct Dashboard if registered, otherwise Login modal with Wallet + User ID login)
  const handleExploreLogin = () => {
    setMenuOpen(false);
    if (isConnected && isConnectedRegistered) {
      onEnterDashboard();
      return;
    }
    setShowIdPreview(true);
    setModalTab("connect");
    setModalOpen(true);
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
    ? t.nav.connectWallet
    : isConnectedRegistered
    ? connectedUserId
      ? formatOqxId(connectedUserId)
      : t.nav.dashboard
    : t.nav.getStarted;

  return (
    <div className="oqx-ref-page">
      <NetworkNodesBg />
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
            {navLinks.map((link) => (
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
                  {t.nav.disconnect}
                </button>
              )}
            </div>
          </nav>

          <div className="header-actions">
            <LanguageSwitcher compact />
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
                title={t.nav.disconnect}
                aria-label={t.nav.disconnect}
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
          <div className="hero-art">
            <div className="hero-art-stage">
              <picture style={{ width: "100%", height: "100%", display: "block" }}>
                <source media="(max-width: 560px)" srcSet="/images/ref/hero-mobile-clean.webp" />
                <img
                  className="hero-art-img"
                  alt="OQX futuristic AI mascot presenting a digital globe"
                  src="/images/ref/hero-desktop-clean.webp"
                />
              </picture>
              <HeroGlobeSpinner />
            </div>
          </div>
          <div aria-hidden="true" className="hero-orbit" />
          <div className="container">
            <div className="hero-content reveal in-view">
              <div className="eyebrow">{t.hero.eyebrow}</div>
              <h1>
                <span>{t.hero.h1Line1}</span>
                <span>
                  {t.hero.h1Line2Prefix}{" "}
                  <span className="gradient-text">{t.hero.h1Line2Accent}</span>
                </span>
              </h1>
              <p className="hero-copy">{t.hero.copy}</p>
              <div className="hero-actions">
                <button
                  type="button"
                  onClick={handleExploreLogin}
                  className="btn btn-primary"
                >
                  {isConnected && isConnectedRegistered
                    ? t.hero.ctaDashboard
                    : t.hero.ctaExplore}
                  <span>→</span>
                </button>
                <a className="btn btn-outline" href="#about">
                  <span>▶</span> {t.hero.ctaVision}
                </a>
              </div>
              <p className="hero-footnote">{t.hero.footnote}</p>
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
                  <div className="feature-label">{t.features[0].label}</div>
                  <div className="feature-value">{t.features[0].value}</div>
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
                  <div className="feature-label">{t.features[1].label}</div>
                  <div className="feature-value">{t.features[1].value}</div>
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
                  <div className="feature-label">{t.features[2].label}</div>
                  <div className="feature-value">{t.features[2].value}</div>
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
                  <div className="feature-label">{t.features[3].label}</div>
                  <div className="feature-value">{t.features[3].value}</div>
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
                <div className="section-kicker">{t.about.kicker}</div>
                <h2 className="section-title">
                  {t.about.titleLine1}
                  <br />
                  <span className="gradient-text">{t.about.titleAccent}</span>
                </h2>
                <p className="section-copy">{t.about.copy}</p>
                <ul className="check-list">
                  {t.about.bullets.map((b, i) => (
                    <li key={i}>{b}</li>
                  ))}
                </ul>
                <a className="btn btn-primary" href="#ecosystem">
                  {t.about.cta} <span>→</span>
                </a>
              </div>
              <div className="about-visual reveal">
                <img
                  alt="A glowing digital Earth surrounded by connected network nodes, representing the OQX global community"
                  src="/images/ref/about-globe-v2.jpg"
                />
                <div className="visual-caption">
                  <small>{t.about.captionSmall}</small>
                  <strong>{t.about.captionStrong}</strong>
                </div>
              </div>
            </div>

            <div className="challenge-row reveal">
              <div>
                <div className="section-kicker">{t.about.challengeKicker}</div>
                <h3>{t.about.challengeTitle}</h3>
                <p>{t.about.challengeDesc}</p>
              </div>
              <div aria-hidden="true" className="challenge-arrow">
                →
              </div>
              <div>
                <div className="section-kicker">{t.about.approachKicker}</div>
                <h3>{t.about.approachTitle}</h3>
                <p>{t.about.approachDesc}</p>
              </div>
            </div>

            <div
              aria-label="OQX mission vision and principles"
              className="about-more-grid reveal"
            >
              {t.about.cards.map((c, idx) => (
                <article key={idx} className="mini-info-card">
                  <span className="mini-card-kicker">{c.kicker}</span>
                  <h3>{c.title}</h3>
                  <p>{c.desc}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* =====================================================================
            ECOSYSTEM SECTION
            ===================================================================== */}
        <section className="section ecosystem-section" id="ecosystem">
          <div className="container">
            <div className="center-heading reveal">
              <div className="section-kicker">{t.ecosystem.kicker}</div>
              <h2 className="section-title">
                {t.ecosystem.titleLine1}
                <br />
                <span className="gradient-text">{t.ecosystem.titleAccent}</span>
              </h2>
              <p>{t.ecosystem.copy}</p>
            </div>

            <div className="ecosystem-grid">
              <article className="eco-card reveal">
                <div className="eco-icon">
                  <svg viewBox="0 0 40 40">
                    <path d="m20 4 15 8-15 8-15-8z" />
                    <path d="M9 17v10l11 6 11-6V17M15 30V20m10 10V20" />
                  </svg>
                </div>
                <h3>{t.ecosystem.cards[0].title}</h3>
                <p>{t.ecosystem.cards[0].desc}</p>
                <span className="eco-tag">{t.ecosystem.cards[0].tag}</span>
                <a className="eco-explore" href="#trade-detail">
                  {t.ecosystem.exploreLayer}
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
                <h3>{t.ecosystem.cards[1].title}</h3>
                <p>{t.ecosystem.cards[1].desc}</p>
                <span className="eco-tag">{t.ecosystem.cards[1].tag}</span>
                <a className="eco-explore" href="#community-detail">
                  {t.ecosystem.exploreLayer}
                </a>
              </article>

              <article className="eco-card reveal">
                <div className="eco-icon">
                  <svg viewBox="0 0 40 40">
                    <path d="m20 3 15 9v16l-15 9L5 28V12z" />
                    <path d="m5 12 15 9 15-9M20 21v16" />
                  </svg>
                </div>
                <h3>{t.ecosystem.cards[2].title}</h3>
                <p>{t.ecosystem.cards[2].desc}</p>
                <span className="eco-tag">{t.ecosystem.cards[2].tag}</span>
                <a className="eco-explore" href="#web3-detail">
                  {t.ecosystem.exploreLayer}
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
                <h3>{t.ecosystem.cards[3].title}</h3>
                <p>{t.ecosystem.cards[3].desc}</p>
                <span className="eco-tag">{t.ecosystem.cards[3].tag}</span>
                <a className="eco-explore" href="#global-detail">
                  {t.ecosystem.exploreLayer}
                </a>
              </article>
            </div>

            <div className="ecosystem-details-wrap" id="ecosystem-details">
              <div className="subsection-heading reveal">
                <div className="section-kicker">{t.ecosystem.detailsKicker}</div>
                <h3>{t.ecosystem.detailsTitle}</h3>
                <p>{t.ecosystem.detailsCopy}</p>
              </div>
              <div className="detail-grid">
                {[
                  { id: "trade-detail", href: "#docs", pillClass: "draft" },
                  { id: "community-detail", href: "#community", pillClass: "live" },
                  { id: "web3-detail", href: "#contract-audit", pillClass: "live" },
                  { id: "global-detail", href: "#community", pillClass: "draft" },
                ].map((meta, idx) => {
                  const d = t.ecosystem.details[idx];
                  return (
                    <article key={meta.id} className="detail-card reveal" id={meta.id}>
                      <div className="detail-top">
                        <span className="detail-index">0{idx + 1}</span>
                        <span className={`status-pill ${meta.pillClass}`}>{d.pill}</span>
                      </div>
                      <h3>{d.title}</h3>
                      <p className="detail-lead">{d.lead}</p>
                      <ul>
                        {d.points.map((pt, pIdx) => (
                          <li key={pIdx}>{pt}</li>
                        ))}
                      </ul>
                      <a className="panel-link" href={meta.href}>
                        {d.link}
                      </a>
                    </article>
                  );
                })}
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
              {t.ecosystem.footnote}
            </p>
          </div>
        </section>

        {/* =====================================================================
            HOW IT WORKS SECTION
            ===================================================================== */}
        <section className="section how-section" id="how-it-works">
          <div className="container">
            <div className="how-title reveal">
              <div className="section-kicker">{t.how.kicker}</div>
              <h2>
                {t.how.titlePrefix}{" "}
                <span className="gradient-text">{t.how.titleAccent}</span>
              </h2>
            </div>

            <div className="steps-grid">
              {t.how.steps.map((st, idx) => (
                <div key={idx} className="step reveal">
                  <div className="step-number">{idx + 1}</div>
                  <div>
                    <h3>{st.title}</h3>
                    <p>{st.desc}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="getting-started-wrap" id="getting-started">
              <div className="subsection-heading reveal">
                <div className="section-kicker">{t.how.guideKicker}</div>
                <h3>{t.how.guideTitle}</h3>
                <p>{t.how.guideCopy}</p>
              </div>

              <div className="guide-grid">
                <article className="guide-card reveal">
                  <span className="guide-number">01</span>
                  <h4>{t.how.guideCards[0].title}</h4>
                  <p>{t.how.guideCards[0].desc}</p>
                  <a href="#about">{t.how.guideCards[0].link}</a>
                </article>
                <article className="guide-card reveal">
                  <span className="guide-number">02</span>
                  <h4>{t.how.guideCards[1].title}</h4>
                  <p>{t.how.guideCards[1].desc}</p>
                  <a href="#ecosystem">{t.how.guideCards[1].link}</a>
                </article>
                <article className="guide-card reveal">
                  <span className="guide-number">03</span>
                  <h4>{t.how.guideCards[2].title}</h4>
                  <p>{t.how.guideCards[2].desc}</p>
                  <a href="#transparency">{t.how.guideCards[2].link}</a>
                </article>
                <article className="guide-card reveal">
                  <span className="guide-number">04</span>
                  <h4>{t.how.guideCards[3].title}</h4>
                  <p>{t.how.guideCards[3].desc}</p>
                  <button
                    type="button"
                    onClick={handlePrimaryConnectClick}
                    className="guide-link"
                  >
                    {isConnected && isConnectedRegistered
                      ? t.how.guideCards[3].linkDashboard
                      : t.how.guideCards[3].linkConnect}
                  </button>
                </article>
              </div>

              <p className="inline-notice">
                <strong>{t.how.noticePrefix}</strong> {NETWORK_LABEL} ({totalParticipants}{" "}
                {t.transparency.cards.participantsUnit}). {t.how.noticeSuffix}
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
                <div className="section-kicker">{t.tech.kicker}</div>
                <h2 className="section-title">
                  {t.tech.titleLine1}
                  <br />
                  {t.tech.titlePrefix}{" "}
                  <span className="gradient-text">{t.tech.titleAccent}</span>
                </h2>
                <p>{t.tech.copy}</p>
                <div className="tech-list">
                  {t.tech.bullets.map((b, idx) => (
                    <div key={idx} className="tech-item">
                      <span>✓</span> {b}
                    </div>
                  ))}
                </div>
              </div>
              <div className="tech-visual reveal">
                <img
                  alt="OQX digital mascot in a futuristic network environment"
                  src="/images/ref/tech-mascot.webp"
                />
                <div className="tech-chip">{t.tech.chip}</div>
              </div>
            </div>

            <div className="tech-detail-grid reveal">
              {t.tech.cards.map((card, idx) => (
                <article key={idx} className="tech-detail-card">
                  <span>{card.tag}</span>
                  <h3>{card.title}</h3>
                  <p>{card.desc}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* =====================================================================
            ROADMAP SECTION
            ===================================================================== */}
        <section className="section roadmap-section" id="roadmap">
          <div className="container">
            <div className="center-heading reveal">
              <div className="section-kicker">{t.roadmap.kicker}</div>
              <h2 className="section-title">
                {t.roadmap.titlePrefix}{" "}
                <span className="gradient-text">{t.roadmap.titleAccent}</span>
              </h2>
              <p>{t.roadmap.copy}</p>
            </div>

            <div className="roadmap-grid">
              {t.roadmap.phases.map((p, idx) => {
                const pillStyle =
                  idx === 0 || idx === 2 ? "live" : idx === 4 ? "pending" : "draft";
                return (
                  <article key={idx} className="roadmap-card reveal">
                    <span className="roadmap-phase">{p.phase}</span>
                    <span className={`status-pill ${pillStyle}`}>{p.pill}</span>
                    <h3>{p.title}</h3>
                    <p>{p.desc}</p>
                    <small>{p.note}</small>
                  </article>
                );
              })}
            </div>

            <p className="inline-notice">{t.roadmap.notice}</p>
          </div>
        </section>

        {/* =====================================================================
            TRANSPARENCY & LIVE ON-CHAIN ACTIVITY SECTION
            ===================================================================== */}
        <section className="section transparency-section" id="transparency">
          <div className="container">
            <div className="transparency-head reveal">
              <div className="section-kicker">{t.transparency.kicker}</div>
              <h2 className="section-title">
                {t.transparency.titlePrefix}{" "}
                <span className="gradient-text">{t.transparency.titleAccent}</span>
              </h2>
              <p>{t.transparency.copy}</p>
            </div>

            <div className="transparency-grid">
              <div className="transparency-card reveal">
                <small>{t.transparency.cards.networkLabel}</small>
                <strong className="live-accent">{NETWORK_LABEL}</strong>
                <p>{t.transparency.cards.networkDesc}</p>
              </div>
              <div className="transparency-card reveal">
                <small>{t.transparency.cards.participantsLabel}</small>
                <strong className="live-accent">
                  {totalParticipants} {t.transparency.cards.participantsUnit}
                </strong>
                <p>{t.transparency.cards.participantsDesc}</p>
              </div>
              <div className="transparency-card reveal">
                <small>{t.transparency.cards.auditLabel}</small>
                <strong className="pending">{t.transparency.cards.auditVal}</strong>
                <p>{t.transparency.cards.auditDesc}</p>
              </div>
              <div className="transparency-card reveal">
                <small>{t.transparency.cards.walletLabel}</small>
                <strong className="live-accent">
                  {isConnected ? shortAddr(connectedAddress) : t.transparency.cards.walletReady}
                </strong>
                <p>{t.transparency.cards.walletDesc}</p>
              </div>
            </div>

            <div className="contract-box reveal">
              <div className="contract-meta">
                <small>
                  {NETWORK_LABEL} {t.transparency.contractLabel}
                </small>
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
                  {copiedAddr ? t.transparency.copiedBtn : t.transparency.copyBtn}
                </button>
                <a
                  className="btn btn-primary btn-sm"
                  href={bscContractUrl}
                  rel="noopener noreferrer"
                  target="_blank"
                >
                  {t.transparency.explorerBtn}
                </a>
              </div>
            </div>

            <div className="verification-wrap" id="contract-audit">
              <div className="subsection-heading reveal">
                <div className="section-kicker">{t.transparency.auditKicker}</div>
                <h3>{t.transparency.auditTitle}</h3>
                <p>{t.transparency.auditCopy}</p>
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
                  <strong className="status-pending">{t.transparency.cards.auditVal}</strong>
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
                  <div className="section-kicker">{t.transparency.activityKicker}</div>
                  <h3>{t.transparency.activityTitle}</h3>
                  <p>{t.transparency.activityCopy}</p>
                </div>
                <span className="status-pill live">{t.transparency.activityLivePill}</span>
              </div>

              <div className="activity-summary">
                <div>
                  <small>{t.transparency.activitySummary.network}</small>
                  <strong>{NETWORK_LABEL}</strong>
                </div>
                <div>
                  <small>{t.transparency.activitySummary.connection}</small>
                  <strong className="status-live">
                    {t.transparency.activitySummary.connectedVal}
                  </strong>
                </div>
                <div>
                  <small>{t.transparency.activitySummary.events}</small>
                  <strong>
                    {activityFeed.length} {t.transparency.activitySummary.eventsUnit}
                  </strong>
                </div>
              </div>

              <div className="activity-table-wrap">
                <table className="activity-table">
                  <thead>
                    <tr>
                      {t.transparency.tableHeaders.map((h, i) => (
                        <th key={i}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {activityFeed.length === 0 ? (
                      <tr>
                        <td colSpan={4}>
                          <div className="empty-activity">
                            <span>◎</span>
                            <strong>{t.transparency.emptyTitle}</strong>
                            <p>{t.transparency.emptyDesc}</p>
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
                            <span className="status-pill live">{t.transparency.confirmed}</span>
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
              <div className="section-kicker">{t.docs.kicker}</div>
              <h2 className="section-title">
                {t.docs.titlePrefix}{" "}
                <span className="gradient-text">{t.docs.titleAccent}</span>
              </h2>
              <p>{t.docs.copy}</p>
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
                <strong>{t.docs.bottomTitle}</strong>
                <p>{t.docs.bottomDesc}</p>
              </div>
              <button
                type="button"
                onClick={handlePrimaryConnectClick}
                className="btn btn-primary btn-sm"
              >
                {isConnected && isConnectedRegistered
                  ? t.docs.bottomCtaDash
                  : t.docs.bottomCtaGuide}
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
                <h3>{t.community.joinTitle}</h3>
                <p>{t.community.joinDesc}</p>
                <button
                  type="button"
                  onClick={handlePrimaryConnectClick}
                  className="btn btn-primary btn-sm"
                >
                  {isConnected && isConnectedRegistered
                    ? t.community.joinBtnDash
                    : t.community.joinBtn}{" "}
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
                <h3>{t.community.supportTitle}</h3>
                <p>{t.community.supportDesc}</p>
                <ul className="transparency-points">
                  <li>Official support email — to be published</li>
                  <li>Telegram / X / YouTube — official links pending</li>
                  <li>Community guidelines — transparency first</li>
                </ul>
                <a className="panel-link" href="#contact">
                  {t.community.supportLink}
                  <span> →</span>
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
                <div className="section-kicker">{t.faq.kicker}</div>
                <h2 className="section-title">
                  {t.faq.titleLine1}
                  <br />
                  <span className="gradient-text">{t.faq.titleAccent}</span>
                </h2>
                <p>{t.faq.copy}</p>
              </div>

              <div className="faq-list reveal">
                {t.faq.items.map((item, idx) => {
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
                {t.finalCta.kicker}
              </div>
              <h2>
                {t.finalCta.titleLine1}
                <br />
                <span className="gradient-text">{t.finalCta.titleAccent}</span>
              </h2>
              <p>{t.finalCta.copy}</p>
              <button
                type="button"
                onClick={handlePrimaryConnectClick}
                className="btn btn-primary"
              >
                {isConnected && isConnectedRegistered
                  ? t.finalCta.btnDash
                  : t.finalCta.btnExplore}{" "}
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
              {navLinks.map((link) => (
                <a key={link.href} href={link.href}>
                  {link.label}
                </a>
              ))}
            </nav>
          </div>

          <div className="footer-extra">
            <div>
              <strong>{t.footer.supportHeading}</strong>
              <a href="#contact">{t.community.supportLink}</a>
              <a href="#privacy">Privacy Policy</a>
              <a href="#terms">Terms &amp; Conditions</a>
              <a href="#risk-disclosure">Risk Disclosure</a>
            </div>
            <div>
              <strong>{t.footer.networkHeading}</strong>
              <a href="#contract-audit">Smart Contract &amp; Audit</a>
              <a href="#live-activity">Live Network Activity</a>
              <a href={bscContractUrl} rel="noopener noreferrer" target="_blank">
                BscScan Explorer ↗
              </a>
              <Link href="/admin">{t.footer.adminPanel}</Link>
            </div>
          </div>

          <div className="footer-bottom">
            <span>
              © {currentYear} {t.footer.rights}
            </span>
            <span>{t.footer.disclaimer}</span>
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
                      {modalTab === "register" ? t.modal.titleRegister : t.modal.titleConnect}
                    </h3>
                    <p className="text-[11px] text-[#858aa6]">{t.modal.subtitle}</p>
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
                      {justRegistered ? t.modal.verifiedTitle : t.modal.recognizedTitle}
                    </h4>
                    <p className="text-xs text-[#b2b5c9] mt-1">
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
                    {t.modal.enterDashboard}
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
                      <span className="font-bold text-[#b2b5c9]">{t.modal.walletStep}</span>
                      {isConnected ? (
                        <span className="text-[#61e6c2] font-mono font-bold">
                          {t.modal.connected}
                        </span>
                      ) : (
                        <span className="text-amber-400 font-semibold">{t.modal.notConnected}</span>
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
                        {t.modal.connectBtn}
                      </button>
                    )}
                  </div>

                  {/* Step 2: Sponsor ID + Live Verification Badge */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <label className="font-bold text-[#b2b5c9]">{t.modal.sponsorStep}</label>
                      <button
                        type="button"
                        onClick={() => setSponsorInput("OQX123456")}
                        className="text-[#00c9f4] hover:underline font-bold"
                      >
                        {t.modal.useGenesis}
                      </button>
                    </div>
                    <input
                      value={sponsorInput}
                      onChange={(e) => setSponsorInput(e.target.value)}
                      placeholder={t.modal.sponsorPlaceholder}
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
                    {loading ? t.modal.confirmingBtn : t.modal.activateBtn}
                  </button>

                  {/* Optional Read-Only ID Preview */}
                  <div className="pt-2 border-t border-white/10">
                    <button
                      type="button"
                      onClick={() => setShowIdPreview(!showIdPreview)}
                      className="text-[11px] font-semibold text-[#858aa6] hover:text-white flex items-center gap-1 mx-auto"
                    >
                      <Lock className="w-3 h-3" />
                      {showIdPreview ? t.modal.previewHide : t.modal.previewShow}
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
                          {t.modal.viewBtn}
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
