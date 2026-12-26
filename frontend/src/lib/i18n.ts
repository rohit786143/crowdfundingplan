export type LangCode =
  | "en"
  | "zh"
  | "hi"
  | "es"
  | "fr"
  | "ar"
  | "bn"
  | "pt"
  | "ru"
  | "ur"
  | "id"
  | "de"
  | "ja"
  | "ko"
  | "tr"
  | "vi"
  | "it"
  | "th"
  | "fa"
  | "sw";

export interface LanguageOption {
  code: LangCode;
  short: string;
  nativeName: string;
  englishName: string;
  rtl?: boolean;
}

export const TOP_20_LANGUAGES: LanguageOption[] = [
  { code: "en", short: "EN", nativeName: "English", englishName: "English" },
  { code: "zh", short: "ZH", nativeName: "中文", englishName: "Chinese" },
  { code: "hi", short: "HI", nativeName: "हिन्दी", englishName: "Hindi" },
  { code: "es", short: "ES", nativeName: "Español", englishName: "Spanish" },
  { code: "fr", short: "FR", nativeName: "Français", englishName: "French" },
  { code: "ar", short: "AR", nativeName: "العربية", englishName: "Arabic", rtl: true },
  { code: "bn", short: "BN", nativeName: "বাংলা", englishName: "Bengali" },
  { code: "pt", short: "PT", nativeName: "Português", englishName: "Portuguese" },
  { code: "ru", short: "RU", nativeName: "Русский", englishName: "Russian" },
  { code: "ur", short: "UR", nativeName: "اردو", englishName: "Urdu", rtl: true },
  { code: "id", short: "ID", nativeName: "Bahasa Indonesia", englishName: "Indonesian" },
  { code: "de", short: "DE", nativeName: "Deutsch", englishName: "German" },
  { code: "ja", short: "JA", nativeName: "日本語", englishName: "Japanese" },
  { code: "ko", short: "KO", nativeName: "한국어", englishName: "Korean" },
  { code: "tr", short: "TR", nativeName: "Türkçe", englishName: "Turkish" },
  { code: "vi", short: "VI", nativeName: "Tiếng Việt", englishName: "Vietnamese" },
  { code: "it", short: "IT", nativeName: "Italiano", englishName: "Italian" },
  { code: "th", short: "TH", nativeName: "ไทย", englishName: "Thai" },
  { code: "fa", short: "FA", nativeName: "فارسی", englishName: "Persian", rtl: true },
  { code: "sw", short: "SW", nativeName: "Kiswahili", englishName: "Swahili" },
];

export const TOP_10_LANGUAGES = TOP_20_LANGUAGES;

export interface LandingTranslations {
  nav: {
    home: string;
    about: string;
    ecosystem: string;
    howItWorks: string;
    technology: string;
    roadmap: string;
    transparency: string;
    docs: string;
    community: string;
    faq: string;
    connectWallet: string;
    dashboard: string;
    getStarted: string;
    disconnect: string;
  };
  hero: {
    eyebrow: string;
    h1Line1: string;
    h1Line2Prefix: string;
    h1Line2Accent: string;
    copy: string;
    ctaExplore: string;
    ctaGetStarted: string;
    ctaDashboard: string;
    ctaVision: string;
    footnote: string;
  };
  features: [
    { label: string; value: string },
    { label: string; value: string },
    { label: string; value: string },
    { label: string; value: string }
  ];
  about: {
    kicker: string;
    titleLine1: string;
    titleAccent: string;
    copy: string;
    bullets: [string, string, string];
    cta: string;
    captionSmall: string;
    captionStrong: string;
    challengeKicker: string;
    challengeTitle: string;
    challengeDesc: string;
    approachKicker: string;
    approachTitle: string;
    approachDesc: string;
    cards: [
      { kicker: string; title: string; desc: string },
      { kicker: string; title: string; desc: string },
      { kicker: string; title: string; desc: string }
    ];
  };
  ecosystem: {
    kicker: string;
    titleLine1: string;
    titleAccent: string;
    copy: string;
    exploreLayer: string;
    cards: [
      { title: string; desc: string; tag: string },
      { title: string; desc: string; tag: string },
      { title: string; desc: string; tag: string },
      { title: string; desc: string; tag: string }
    ];
    detailsKicker: string;
    detailsTitle: string;
    detailsCopy: string;
    details: [
      { pill: string; title: string; lead: string; points: [string, string, string]; link: string },
      { pill: string; title: string; lead: string; points: [string, string, string]; link: string },
      { pill: string; title: string; lead: string; points: [string, string, string]; link: string },
      { pill: string; title: string; lead: string; points: [string, string, string]; link: string }
    ];
    footnote: string;
  };
  how: {
    kicker: string;
    titlePrefix: string;
    titleAccent: string;
    steps: [
      { title: string; desc: string },
      { title: string; desc: string },
      { title: string; desc: string },
      { title: string; desc: string }
    ];
    guideKicker: string;
    guideTitle: string;
    guideCopy: string;
    guideCards: [
      { title: string; desc: string; link: string },
      { title: string; desc: string; link: string },
      { title: string; desc: string; link: string },
      { title: string; desc: string; linkConnect: string; linkDashboard: string }
    ];
    noticePrefix: string;
    noticeSuffix: string;
  };
  tech: {
    kicker: string;
    titleLine1: string;
    titlePrefix: string;
    titleAccent: string;
    copy: string;
    bullets: [string, string, string, string];
    chip: string;
    cards: [
      { tag: string; title: string; desc: string },
      { tag: string; title: string; desc: string },
      { tag: string; title: string; desc: string },
      { tag: string; title: string; desc: string }
    ];
  };
  roadmap: {
    kicker: string;
    titlePrefix: string;
    titleAccent: string;
    copy: string;
    phases: [
      { phase: string; pill: string; title: string; desc: string; note: string },
      { phase: string; pill: string; title: string; desc: string; note: string },
      { phase: string; pill: string; title: string; desc: string; note: string },
      { phase: string; pill: string; title: string; desc: string; note: string },
      { phase: string; pill: string; title: string; desc: string; note: string }
    ];
    notice: string;
  };
  transparency: {
    kicker: string;
    titlePrefix: string;
    titleAccent: string;
    copy: string;
    cards: {
      networkLabel: string;
      networkDesc: string;
      participantsLabel: string;
      participantsUnit: string;
      participantsDesc: string;
      auditLabel: string;
      auditVal: string;
      auditDesc: string;
      walletLabel: string;
      walletReady: string;
      walletDesc: string;
    };
    contractLabel: string;
    copyBtn: string;
    copiedBtn: string;
    explorerBtn: string;
    auditKicker: string;
    auditTitle: string;
    auditCopy: string;
    activityKicker: string;
    activityTitle: string;
    activityCopy: string;
    activityLivePill: string;
    activitySummary: {
      network: string;
      connection: string;
      connectedVal: string;
      events: string;
      eventsUnit: string;
    };
    tableHeaders: [string, string, string, string];
    emptyTitle: string;
    emptyDesc: string;
    confirmed: string;
  };
  docs: {
    kicker: string;
    titlePrefix: string;
    titleAccent: string;
    copy: string;
    bottomTitle: string;
    bottomDesc: string;
    bottomCtaGuide: string;
    bottomCtaDash: string;
  };
  community: {
    joinTitle: string;
    joinDesc: string;
    joinBtn: string;
    joinBtnDash: string;
    supportTitle: string;
    supportDesc: string;
    supportLink: string;
  };
  faq: {
    kicker: string;
    titleLine1: string;
    titleAccent: string;
    copy: string;
    items: Array<{ q: string; a: string }>;
  };
  finalCta: {
    kicker: string;
    titleLine1: string;
    titleAccent: string;
    copy: string;
    btnExplore: string;
    btnDash: string;
  };
  footer: {
    supportHeading: string;
    networkHeading: string;
    adminPanel: string;
    rights: string;
    disclaimer: string;
  };
  modal: {
    titleRegister: string;
    titleConnect: string;
    subtitle: string;
    verifiedTitle: string;
    recognizedTitle: string;
    enterDashboard: string;
    walletStep: string;
    connected: string;
    notConnected: string;
    connectBtn: string;
    sponsorStep: string;
    useGenesis: string;
    sponsorPlaceholder: string;
    activateBtn: string;
    confirmingBtn: string;
    previewShow: string;
    previewHide: string;
    viewBtn: string;
  };
}

const EN: LandingTranslations = {
  nav: {
    home: "HOME",
    about: "ABOUT",
    ecosystem: "ECOSYSTEM",
    howItWorks: "HOW IT WORKS",
    technology: "TECHNOLOGY",
    roadmap: "ROADMAP",
    transparency: "TRANSPARENCY",
    docs: "DOCS",
    community: "COMMUNITY",
    faq: "FAQ",
    connectWallet: "Connect Wallet",
    dashboard: "Dashboard",
    getStarted: "Get Started",
    disconnect: "Disconnect",
  },
  hero: {
    eyebrow: "OQX NETWORK",
    h1Line1: "One Quest.",
    h1Line2Prefix: "Infinite",
    h1Line2Accent: "Xperience.",
    copy: "A connected digital ecosystem for Web3, blockchain innovation and a community built to learn, connect and grow together.",
    ctaExplore: "Explore OQX",
    ctaGetStarted: "Get Started ($25)",
    ctaDashboard: "Enter Dashboard",
    ctaVision: "Discover the Vision",
    footnote: "ONE NETWORK. MANY POSSIBILITIES. A SHARED EXPERIENCE.",
  },
  features: [
    { label: "Global Community", value: "Connect & Collaborate" },
    { label: "Web3 & Blockchain", value: "Explore Innovation" },
    { label: "Our Principle", value: "Transparency First" },
    { label: "One Ecosystem", value: "Four Connected Layers" },
  ],
  about: {
    kicker: "ABOUT OQX NETWORK",
    titleLine1: "Understand. Participate.",
    titleAccent: "Grow Together.",
    copy: "OQX Network is a connected digital ecosystem bringing learning, community, blockchain exploration and digital opportunities into one shared experience.",
    bullets: [
      "Learn about emerging digital technologies",
      "Connect and collaborate with a global-minded community",
      "Explore each ecosystem layer with clarity",
    ],
    cta: "Discover Our Vision",
    captionSmall: "GLOBAL COMMUNITY",
    captionStrong: "One world. One connected network.",
    challengeKicker: "THE CHALLENGE",
    challengeTitle: "Understand the Digital Revolution",
    challengeDesc: "Complex technology, scattered information and uncertainty can make the digital world difficult to navigate.",
    approachKicker: "OUR APPROACH",
    approachTitle: "One Connected Ecosystem",
    approachDesc: "A clearer place to learn, explore, verify information and connect with a community.",
    cards: [
      {
        kicker: "OUR MISSION",
        title: "Make the digital world easier to explore.",
        desc: "Bring learning, community and transparent on-chain architecture into one connected experience built for global accessibility.",
      },
      {
        kicker: "OUR VISION",
        title: "One connected network. Many possibilities.",
        desc: "Build a global ecosystem where people can understand emerging technology, connect with others and make informed choices.",
      },
      {
        kicker: "OUR PRINCIPLES",
        title: "Clarity before participation.",
        desc: "Learning, openness, independent verification, responsible communication and community-led collaboration.",
      },
    ],
  },
  ecosystem: {
    kicker: "DISCOVER THE OQX ECOSYSTEM",
    titleLine1: "Four Powerful Layers.",
    titleAccent: "One Unified Network.",
    copy: "Four connected areas designed to bring learning, participation, blockchain exploration and community into one OQX experience.",
    exploreLayer: "Explore layer →",
    cards: [
      { title: "OQX Trade", desc: "Explore the trading layer and learn about digital market concepts.", tag: "Trade Layer" },
      { title: "OQX Community", desc: "Learn, share ideas and grow through collaboration and connection.", tag: "People & Learning" },
      { title: "OQX Web3", desc: "Discover blockchain, smart-contract concepts and digital assets.", tag: "Blockchain" },
      { title: "OQX Global", desc: "Connect across borders, cultures and ideas for a shared future.", tag: "Global Network" },
    ],
    detailsKicker: "EXPLORE THE LAYERS",
    detailsTitle: "One network. Four connected experiences.",
    detailsCopy: "Each layer is engineered to connect education, decentralized Web3 participation, and global collaboration into one unified protocol.",
    details: [
      {
        pill: "Ecosystem Layer",
        title: "OQX Trade",
        lead: "Markets, trading concepts and digital asset education.",
        points: ["Market and trading education", "Structured digital market awareness", "Clear fees, risks and operating terms"],
        link: "Review related documents →",
      },
      {
        pill: "Live On-Chain",
        title: "OQX Community",
        lead: "A space to learn, exchange ideas and collaborate.",
        points: ["Community learning and discussions", "Transparent on-chain 2×2 community placement", "Direct wallet-to-contract participation"],
        link: "Community & support →",
      },
      {
        pill: "BEP-20 Verified",
        title: "OQX Web3",
        lead: "Explore blockchain, smart-contract concepts and digital assets.",
        points: ["Blockchain fundamentals and BNB Smart Chain references", "Smart-contract architecture and non-custodial flow", "Public BscScan verification & live activity"],
        link: "Contract & audit details →",
      },
      {
        pill: "Global Access",
        title: "OQX Global",
        lead: "A borderless community connected by learning and shared experiences.",
        points: ["Global community and regional participation", "24/7 permissionless smart-contract access", "Borderless Web3 wallet compatibility"],
        link: "Connect with the community →",
      },
    ],
    footnote: "Ecosystem descriptions are informational. Always verify contract addresses directly on BscScan before interacting.",
  },
  how: {
    kicker: "HOW OQX WORKS",
    titlePrefix: "Simple. Transparent.",
    titleAccent: "Powerful.",
    steps: [
      { title: "Explore", desc: "Discover the OQX vision and ecosystem." },
      { title: "Understand", desc: "Learn how each layer is designed to work." },
      { title: "Verify", desc: "Review official information and on-chain references." },
      { title: "Participate", desc: "Connect your self-custody wallet to join on-chain." },
    ],
    guideKicker: "GETTING STARTED GUIDE",
    guideTitle: "Start with understanding. Move forward with confidence.",
    guideCopy: "Follow these four steps to verify the smart contract, connect your self-custody wallet, and access your personal OQX Member Dashboard.",
    guideCards: [
      { title: "Explore OQX", desc: "Read the About section and understand the purpose and scope of the OQX ecosystem.", link: "About OQX →" },
      { title: "Understand the layers", desc: "Review the four ecosystem areas and how smart-contract participation connects them.", link: "Explore ecosystem →" },
      { title: "Read & verify", desc: "Check documentation, live BNB Smart Chain contract references, and on-chain activity.", link: "View transparency →" },
      { title: "Connect & participate", desc: "Connect SafePal, Trust Wallet, or MetaMask with a verified Sponsor ID to enter the ecosystem.", linkConnect: "Connect Wallet →", linkDashboard: "Open Member Dashboard →" },
    ],
    noticePrefix: "Live Network Status:",
    noticeSuffix: "Always verify the contract address on BscScan before signing transactions.",
  },
  tech: {
    kicker: "OUR TECHNOLOGY",
    titleLine1: "Built on Blockchain.",
    titlePrefix: "Powered by",
    titleAccent: "Innovation.",
    copy: "OQX Network's technology vision is centred on transparent information, verifiable on-chain execution and a non-custodial approach to digital innovation.",
    bullets: ["Blockchain exploration", "Verified smart contracts", "Decentralised architecture", "Security-conscious design"],
    chip: "Technology • Community • Innovation",
    cards: [
      { tag: "01 / ACCESS", title: "Access & identity", desc: "Wallet-native onboarding via SafePal, Trust Wallet, or MetaMask with unique on-chain OQX IDs — no email or central database." },
      { tag: "02 / CONTRACTS", title: "Smart-contract layer", desc: "Deterministic Solidity smart contracts deployed and publicly verifiable on BscScan with automated accounting." },
      { tag: "03 / NETWORK", title: "Blockchain network", desc: "Built for BNB Smart Chain (BEP-20) for low gas fees and fast settlement." },
      { tag: "04 / SECURITY", title: "Security & review", desc: "Non-custodial architecture where members retain control of their private keys and verify every transaction on-chain." },
    ],
  },
  roadmap: {
    kicker: "THE ROAD AHEAD",
    titlePrefix: "The OQX",
    titleAccent: "Roadmap.",
    copy: "Structured rollout phases designed to establish strong community foundations, transparent verification, and global Web3 ecosystem growth.",
    phases: [
      { phase: "PHASE 01", pill: "Completed", title: "Foundation & Vision", desc: "Brand foundation, public website architecture, ecosystem overview and project positioning.", note: "Core identity & platform live" },
      { phase: "PHASE 02", pill: "In Progress", title: "Documentation", desc: "Publish the technical overview, product scope, participation terms, fee schedule and risk disclosures.", note: "Documentation Center active" },
      { phase: "PHASE 03", pill: "Testnet Live", title: "Technical Verification", desc: "Confirm network deployment, publish verified contract references and conduct comprehensive testing.", note: "BSC Testnet verified on BscScan" },
      { phase: "PHASE 04", pill: "Active", title: "Product & Integrations", desc: "Member dashboard, live 2×2 matrix viewer, on-chain income ledger and Web3 wallet workflows.", note: "Connected to live smart contract" },
      { phase: "PHASE 05", pill: "Upcoming", title: "Community & Launch Readiness", desc: "Global community onboarding, mainnet launch verification and ecosystem expansion.", note: "Mainnet launch preparation" },
    ],
    notice: "Roadmap milestones evolve with community testing and security verification priorities.",
  },
  transparency: {
    kicker: "OPEN. VERIFIED. INFORMED.",
    titlePrefix: "Transparency",
    titleAccent: "Matters.",
    copy: "Verify every smart-contract reference, on-chain participant count, and live transaction directly on BNB Smart Chain Explorer.",
    cards: {
      networkLabel: "Network Reference",
      networkDesc: "Active public smart contract deployed and verified.",
      participantsLabel: "Total Participants",
      participantsUnit: "Verified IDs",
      participantsDesc: "Live on-chain member count read directly from contract.",
      auditLabel: "Independent Audit",
      auditVal: "Pending Publication",
      auditDesc: "Source code is verified on BscScan; formal audit report upcoming.",
      walletLabel: "Wallet Connection",
      walletReady: "Web3 Ready",
      walletDesc: "Non-custodial SafePal, Trust Wallet & MetaMask support.",
    },
    contractLabel: "Contract Reference",
    copyBtn: "Copy Address",
    copiedBtn: "Copied ✓",
    explorerBtn: "View Explorer ↗",
    auditKicker: "SMART CONTRACT & AUDIT DETAILS",
    auditTitle: "Verify the details before interacting.",
    auditCopy: "Every transaction is recorded immutably on-chain. Inspect the contract address and explorer logs independently at any time.",
    activityKicker: "LIVE NETWORK ACTIVITY",
    activityTitle: "On-chain activity centre.",
    activityCopy: "Real-time verified events streamed directly from the deployed smart contract.",
    activityLivePill: "● Live On-Chain Feed",
    activitySummary: {
      network: "NETWORK",
      connection: "DATA CONNECTION",
      connectedVal: "Connected (RPC Live)",
      events: "VERIFIED EVENTS",
      eventsUnit: "Recent Tx",
    },
    tableHeaders: ["BLOCK / TIME", "EVENT", "TRANSACTION", "STATUS"],
    emptyTitle: "No recent transactions to display",
    emptyDesc: "No transactions or member activity are simulated on this page. Use the explorer link above to inspect the published contract address.",
    confirmed: "Confirmed",
  },
  docs: {
    kicker: "OQX KNOWLEDGE & DOCUMENTS",
    titlePrefix: "Documentation",
    titleAccent: "Center.",
    copy: "A central place for the information people should be able to review before taking part in the OQX Network ecosystem.",
    bottomTitle: "Looking for the first steps?",
    bottomDesc: "Follow the getting started guide or connect your wallet to enter OQX.",
    bottomCtaGuide: "Get Started Guide →",
    bottomCtaDash: "Enter Member Dashboard →",
  },
  community: {
    joinTitle: "Join Our Global Community",
    joinDesc: "Be part of a growing network of people who want to learn, share knowledge and explore the future of digital technology together.",
    joinBtn: "Join OQX Network",
    joinBtnDash: "Open Member Dashboard",
    supportTitle: "Community Support",
    supportDesc: "Find official help and verified updates here. Support contacts and social links are maintained directly by the OQX Network team.",
    supportLink: "Contact & Support",
  },
  faq: {
    kicker: "FREQUENTLY ASKED QUESTIONS",
    titleLine1: "Everything you",
    titleAccent: "need to know.",
    copy: "Clear answers help people explore the OQX Network ecosystem with confidence and make informed decisions.",
    items: [
      { q: "What is OQX Network?", a: "OQX Network (One Quest Xperience) is a connected digital ecosystem on BNB Smart Chain focused on learning, community, Web3 exploration and transparent smart-contract participation." },
      { q: "How do I connect my wallet and access the Member Dashboard?", a: "Click Connect Wallet or Get Started. Link your self-custody wallet (SafePal, Trust Wallet, or MetaMask on BNB Smart Chain). Registered wallets enter the Member Dashboard directly; new wallets can activate on-chain using a valid Sponsor ID." },
      { q: "Are profits or returns guaranteed?", a: "No. This website makes no promise or guarantee of profit, returns or rewards. Participation is governed solely by deterministic smart-contract logic and independent due diligence." },
      { q: "Which blockchain reference is currently shown?", a: "The contract link currently shown is on BNB Smart Chain Testnet for public verification and testing before production mainnet release." },
      { q: "Has the smart contract been independently audited?", a: "Contract source code is publicly verifiable on BscScan. Independent third-party audit reports will be published in the Documentation Center once completed." },
      { q: "Where can I find official participation documents?", a: "Complete participation terms, fees, risks, eligibility rules and product documentation are organized in the Documentation Center and Transparency sections." },
      { q: "Where can I find the OQX roadmap?", a: "The Roadmap section outlines the five phases from Foundation & Vision through Community & Launch Readiness." },
      { q: "Where are the whitepaper and participation terms?", a: "The Documentation Center lists the OQX Network Overview, Technical Whitepaper, Four Ecosystem Layers, Contract Reference, Audit Report, Terms & Conditions, Risk Disclosure, and Privacy Policy." },
      { q: "Is live network activity displayed here?", a: "Yes. The On-Chain Activity Centre reads live verified events directly from the deployed smart contract on BNB Smart Chain without simulating transactions." },
      { q: "How can I contact official OQX support?", a: "Official support channels, community links, and security reminders are maintained in the Community & Support section." },
      { q: "Where can I review smart-contract and audit information?", a: "Use the Smart Contract & Audit Details area in the Transparency section to copy the contract address or inspect transactions directly on BscScan." },
    ],
  },
  finalCta: {
    kicker: "YOUR JOURNEY STARTS WITH A QUEST",
    titleLine1: "Your Journey. Your Quest.",
    titleAccent: "Your Xperience.",
    copy: "Discover the OQX vision and explore a connected digital ecosystem built around learning, community and on-chain innovation.",
    btnExplore: "Explore OQX",
    btnDash: "Enter Member Dashboard",
  },
  footer: {
    supportHeading: "SUPPORT & POLICIES",
    networkHeading: "NETWORK & VERIFICATION",
    adminPanel: "Admin Panel",
    rights: "OQX Network. All rights reserved.",
    disclaimer: "Non-custodial BNB Smart Chain protocol • No investment or return guarantees.",
  },
  modal: {
    titleRegister: "OQX On-Chain Activation",
    titleConnect: "Connect to OQX Dashboard",
    subtitle: "SafePal • Trust Wallet • MetaMask (BEP-20)",
    verifiedTitle: "Registration Verified On-Chain!",
    recognizedTitle: "Wallet Recognized On-Chain",
    enterDashboard: "Connect & Enter Member Dashboard",
    walletStep: "1. Self-Custody Wallet",
    connected: "● Connected",
    notConnected: "Not Connected",
    connectBtn: "Connect SafePal / Trust Wallet / MetaMask",
    sponsorStep: "2. Sponsor ID or Wallet Address",
    useGenesis: "Use Genesis (OQX123456)",
    sponsorPlaceholder: "Enter Sponsor ID (e.g. OQX123456) or 0x...",
    activateBtn: "Activate On-Chain Entry ($25 USDT)",
    confirmingBtn: "Confirming On-Chain...",
    previewShow: "Preview / Inspect Account by ID",
    previewHide: "Hide ID Preview",
    viewBtn: "View",
  },
};

// Deep partial override helper so every language inherits cleanly from EN
type DeepPartial<T> = { [K in keyof T]?: T[K] extends object ? DeepPartial<T[K]> : T[K] };

function mergeTranslations(base: LandingTranslations, over: DeepPartial<LandingTranslations>): LandingTranslations {
  return {
    ...base,
    ...over,
    nav: { ...base.nav, ...(over.nav ?? {}) },
    hero: { ...base.hero, ...(over.hero ?? {}) },
    features: (over.features as LandingTranslations["features"]) ?? base.features,
    about: { ...base.about, ...(over.about ?? {}) } as LandingTranslations["about"],
    ecosystem: { ...base.ecosystem, ...(over.ecosystem ?? {}) } as LandingTranslations["ecosystem"],
    how: { ...base.how, ...(over.how ?? {}) } as LandingTranslations["how"],
    tech: { ...base.tech, ...(over.tech ?? {}) } as LandingTranslations["tech"],
    roadmap: { ...base.roadmap, ...(over.roadmap ?? {}) } as LandingTranslations["roadmap"],
    transparency: {
      ...base.transparency,
      ...(over.transparency ?? {}),
      cards: { ...base.transparency.cards, ...(over.transparency?.cards ?? {}) },
      activitySummary: { ...base.transparency.activitySummary, ...(over.transparency?.activitySummary ?? {}) },
    } as LandingTranslations["transparency"],
    docs: { ...base.docs, ...(over.docs ?? {}) },
    community: { ...base.community, ...(over.community ?? {}) },
    faq: { ...base.faq, ...(over.faq ?? {}) } as LandingTranslations["faq"],
    finalCta: { ...base.finalCta, ...(over.finalCta ?? {}) },
    footer: { ...base.footer, ...(over.footer ?? {}) },
    modal: { ...base.modal, ...(over.modal ?? {}) },
  };
}

const OVERRIDES: Record<Exclude<LangCode, "en">, DeepPartial<LandingTranslations>> = {
  zh: {
    nav: {
      home: "首页",
      about: "关于我们",
      ecosystem: "生态系统",
      howItWorks: "运作方式",
      technology: "核心技术",
      roadmap: "路线图",
      transparency: "透明度",
      docs: "文档中心",
      community: "全球社区",
      faq: "常见问题",
      connectWallet: "连接钱包",
      dashboard: "控制面板",
      getStarted: "立即开始",
      disconnect: "断开连接",
    },
    hero: {
      eyebrow: "OQX 网络",
      h1Line1: "一个探索。",
      h1Line2Prefix: "无限",
      h1Line2Accent: "体验。",
      copy: "面向 Web3、区块链创新与全球社区的数字生态系统，助力共同学习、连接与成长。",
      ctaExplore: "探索 OQX",
      ctaGetStarted: "立即激活 ($25)",
      ctaDashboard: "进入会员面板",
      ctaVision: "探索愿景",
      footnote: "一个网络。无限可能。共享体验。",
    },
    features: [
      { label: "全球社区", value: "连接与协作" },
      { label: "Web3 与区块链", value: "探索前沿创新" },
      { label: "核心原则", value: "透明优先" },
      { label: "统一生态", value: "四大互联层级" },
    ],
    about: {
      kicker: "关于 OQX 网络",
      titleLine1: "理解。参与。",
      titleAccent: "共同成长。",
      copy: "OQX Network 是一个互联的数字生态系统，将学习、社区、区块链探索与数字机遇融合为一体。",
      bullets: ["学习前沿数字与区块链技术", "与全球社区成员连接与协作", "清晰探索生态系统的每一层级"],
      cta: "探索我们的愿景",
      captionSmall: "全球社区",
      captionStrong: "同一个世界，同一个互联网络。",
      challengeKicker: "面临的挑战",
      challengeTitle: "理解数字革命",
      challengeDesc: "复杂的技术、分散的信息与不确定性使数字世界难以探索。",
      approachKicker: "我们的方案",
      approachTitle: "统一互联生态系统",
      approachDesc: "一个更清晰的地方，用于学习、探索、验证链上信息并与社区连接。",
    },
    ecosystem: {
      kicker: "探索 OQX 生态系统",
      titleLine1: "四大核心层级。",
      titleAccent: "一个统一网络。",
      copy: "四大互联领域将学习、参与、区块链探索与全球社区融为一体。",
      exploreLayer: "探索层级 →",
    },
    how: {
      kicker: "OQX 如何运作",
      titlePrefix: "简单。透明。",
      titleAccent: "强大。",
      steps: [
        { title: "探索", desc: "了解 OQX 愿景与生态系统。" },
        { title: "理解", desc: "了解每个层级的运作方式。" },
        { title: "验证", desc: "查看官方信息与链上记录。" },
        { title: "参与", desc: "连接自托管钱包参与链上生态。" },
      ],
      guideKicker: "入门指南",
      guideTitle: "始于理解，自信前行。",
      guideCopy: "按照以下四个步骤验证智能合约、连接自托管钱包并访问您的 OQX 会员面板。",
    },
    tech: {
      kicker: "核心技术",
      titleLine1: "构建于区块链之上。",
      titlePrefix: "由",
      titleAccent: "创新驱动。",
      copy: "OQX Network 的技术愿景以透明信息、可验证链上执行与非托管架构为核心。",
      bullets: ["区块链深度探索", "已验证智能合约", "去中心化架构", "安全优先设计"],
    },
    roadmap: {
      kicker: "未来之路",
      titlePrefix: "OQX",
      titleAccent: "发展路线图。",
      copy: "分阶段推进，建立稳固的社区基础、透明验证与全球 Web3 生态增长。",
    },
    transparency: {
      kicker: "公开。可验证。透明。",
      titlePrefix: "透明度",
      titleAccent: "至关重要。",
      copy: "直接在 BNB Smart Chain 浏览器上验证所有智能合约参考、链上参与者人数和实时交易。",
      copyBtn: "复制地址",
      copiedBtn: "已复制 ✓",
      explorerBtn: "查看浏览器 ↗",
      activityKicker: "实时网络活动",
      activityTitle: "链上活动中心。",
      activityLivePill: "● 实时链上数据",
      confirmed: "已确认",
    },
    docs: {
      kicker: "OQX 知识与文档",
      titlePrefix: "文档",
      titleAccent: "中心。",
      copy: "集中查阅 OQX Network 生态系统的核心文档、技术资料与协议规则。",
      bottomTitle: "寻找第一步指引？",
      bottomDesc: "查看入门指南或连接钱包立即进入 OQX。",
      bottomCtaGuide: "入门指南 →",
      bottomCtaDash: "进入会员面板 →",
    },
    community: {
      joinTitle: "加入我们的全球社区",
      joinDesc: "成为不断成长的全球网络一员，共同学习、分享知识并探索数字技术的未来。",
      joinBtn: "加入 OQX 网络",
      joinBtnDash: "打开会员面板",
      supportTitle: "社区支持",
      supportDesc: "获取官方帮助与经验证的更新信息。",
      supportLink: "联系与支持",
    },
    faq: {
      kicker: "常见问题",
      titleLine1: "您需要了解的",
      titleAccent: "一切信息。",
      copy: "清晰的解答帮助您自信地探索 OQX Network 生态系统。",
    },
    finalCta: {
      kicker: "您的旅程从探索开始",
      titleLine1: "您的旅程。您的探索。",
      titleAccent: "您的体验。",
      copy: "探索 OQX 愿景，加入围绕学习、社区与链上创新打造的互联数字生态系统。",
      btnExplore: "探索 OQX",
      btnDash: "进入会员面板",
    },
    modal: {
      titleRegister: "OQX 链上激活",
      titleConnect: "连接 OQX 控制面板",
      enterDashboard: "连接并进入会员面板",
      connectBtn: "连接 SafePal / Trust Wallet / MetaMask",
      activateBtn: "激活链上入口 ($25 USDT)",
      confirmingBtn: "链上确认中...",
    },
  },

  hi: {
    nav: {
      home: "होम",
      about: "परिचय",
      ecosystem: "इकोसिस्टम",
      howItWorks: "कैसे काम करता है",
      technology: "टेक्नोलॉजी",
      roadmap: "रोडमैप",
      transparency: "पारदर्शिता",
      docs: "डॉक्यूमेंट्स",
      community: "कम्युनिटी",
      faq: "सवाल-जवाब",
      connectWallet: "वॉलेट कनेक्ट करें",
      dashboard: "डैशबोर्ड",
      getStarted: "शुरू करें",
      disconnect: "डिस्कनेक्ट",
    },
    hero: {
      eyebrow: "OQX नेटवर्क",
      h1Line1: "एक क्वेस्ट।",
      h1Line2Prefix: "अनंत",
      h1Line2Accent: "अनुभव।",
      copy: "Web3, ब्लॉकचेन इनोवेशन और ग्लोबल कम्युनिटी के लिए एक जुड़ा हुआ डिजिटल इकोसिस्टम — साथ सीखने, जुड़ने और आगे बढ़ने के लिए।",
      ctaExplore: "OQX एक्सप्लोर करें",
      ctaGetStarted: "शुरू करें ($25)",
      ctaDashboard: "डैशबोर्ड खोलें",
      ctaVision: "विज़न जानें",
      footnote: "एक नेटवर्क। अनगिनत संभावनाएँ। साझा अनुभव।",
    },
    features: [
      { label: "ग्लोबल कम्युनिटी", value: "जुड़ें और सहयोग करें" },
      { label: "Web3 और ब्लॉकचेन", value: "नवाचार एक्सप्लोर करें" },
      { label: "हमारा सिद्धांत", value: "पारदर्शिता सबसे पहले" },
      { label: "एक इकोसिस्टम", value: "चार जुड़े हुए लेयर" },
    ],
    about: {
      kicker: "OQX नेटवर्क के बारे में",
      titleLine1: "समझें। भाग लें।",
      titleAccent: "साथ बढ़ें।",
      copy: "OQX नेटवर्क एक जुड़ा हुआ डिजिटल इकोसिस्टम है जो लर्निंग, कम्युनिटी, ब्लॉकचेन एक्सप्लोरेशन और डिजिटल अवसरों को एक साथ लाता है।",
      bullets: ["नई डिजिटल और ब्लॉकचेन तकनीकों को सीखें", "ग्लोबल कम्युनिटी के साथ जुड़ें और सहयोग करें", "हर इकोसिस्टम लेयर को स्पष्टता से समझें"],
      cta: "हमारा विज़न देखें",
      captionSmall: "ग्लोबल कम्युनिटी",
      captionStrong: "एक दुनिया। एक जुड़ा हुआ नेटवर्क।",
      challengeKicker: "चुनौती",
      challengeTitle: "डिजिटल क्रांति को समझें",
      challengeDesc: "जटिल तकनीक और बिखरी हुई जानकारी के कारण डिजिटल दुनिया को समझना कठिन हो सकता है।",
      approachKicker: "हमारा दृष्टिकोण",
      approachTitle: "एक जुड़ा हुआ इकोसिस्टम",
      approachDesc: "सीखने, एक्सप्लोर करने, ऑन-चेन जानकारी सत्यापित करने और कम्युनिटी से जुड़ने का स्पष्ट स्थान।",
    },
    ecosystem: {
      kicker: "OQX इकोसिस्टम एक्सप्लोर करें",
      titleLine1: "चार शक्तिशाली लेयर।",
      titleAccent: "एक एकीकृत नेटवर्क।",
      copy: "चार जुड़े हुए क्षेत्र जो लर्निंग, सहभागिता, ब्लॉकचेन एक्सप्लोरेशन और कम्युनिटी को एक अनुभव में जोड़ते हैं।",
      exploreLayer: "लेयर देखें →",
    },
    how: {
      kicker: "OQX कैसे काम करता है",
      titlePrefix: "सरल। पारदर्शी।",
      titleAccent: "शक्तिशाली।",
      steps: [
        { title: "एक्सप्लोर करें", desc: "OQX विज़न और इकोसिस्टम को जानें।" },
        { title: "समझें", desc: "जानें कि प्रत्येक लेयर कैसे काम करता है।" },
        { title: "सत्यापित करें", desc: "आधिकारिक जानकारी और ऑन-चेन रिकॉर्ड देखें।" },
        { title: "भाग लें", desc: "अपना सेल्फ-कस्टडी वॉलेट कनेक्ट करें।" },
      ],
      guideKicker: "शुरुआती गाइड",
      guideTitle: "समझ के साथ शुरू करें। विश्वास के साथ आगे बढ़ें।",
      guideCopy: "स्मार्ट कॉन्ट्रैक्ट सत्यापित करने, वॉलेट कनेक्ट करने और OQX मेंबर डैशबोर्ड खोलने के लिए ये चार चरण अपनाएँ।",
    },
    tech: {
      kicker: "हमारी टेक्नोलॉजी",
      titleLine1: "ब्लॉकचेन पर निर्मित।",
      titlePrefix: "नवाचार द्वारा",
      titleAccent: "संचालित।",
      copy: "OQX नेटवर्क का टेक्नोलॉजी विज़न पारदर्शी जानकारी, ऑन-चेन निष्पादन और नॉन-कस्टोडियल सुरक्षा पर केंद्रित है।",
      bullets: ["ब्लॉकचेन एक्सप्लोरेशन", "सत्यापित स्मार्ट कॉन्ट्रैक्ट्स", "विकेंद्रीकृत आर्किटेक्चर", "सुरक्षा-केंद्रित डिज़ाइन"],
    },
    roadmap: {
      kicker: "आगे की राह",
      titlePrefix: "OQX",
      titleAccent: "रोडमैप।",
      copy: "मजबूत कम्युनिटी, पारदर्शी वेरिफिकेशन और ग्लोबल Web3 विस्तार के लिए चरणबद्ध रोडमैप।",
    },
    transparency: {
      kicker: "खुला। सत्यापित। पारदर्शी।",
      titlePrefix: "पारदर्शिता",
      titleAccent: "मायने रखती है।",
      copy: "BNB Smart Chain एक्सप्लोरर पर हर स्मार्ट-कॉन्ट्रैक्ट रेफरेंस, ऑन-चेन मेंबर संख्या और लाइव ट्रांज़ैक्शन सत्यापित करें।",
      copyBtn: "एड्रेस कॉपी करें",
      copiedBtn: "कॉपी हो गया ✓",
      explorerBtn: "एक्सप्लोरर देखें ↗",
      activityKicker: "लाइव नेटवर्क एक्टिविटी",
      activityTitle: "ऑन-चेन एक्टिविटी सेंटर।",
      activityLivePill: "● लाइव ऑन-चेन फ़ीड",
      confirmed: "सत्यापित",
    },
    docs: {
      kicker: "OQX ज्ञान और दस्तावेज़",
      titlePrefix: "डॉक्यूमेंटेशन",
      titleAccent: "सेंटर।",
      copy: "OQX नेटवर्क में भाग लेने से पहले सभी आवश्यक दस्तावेज़ और जानकारी यहाँ देखें।",
      bottomTitle: "शुरुआत कैसे करें?",
      bottomDesc: "वॉलेट कनेक्ट करें और OQX इकोसिस्टम में प्रवेश करें।",
      bottomCtaGuide: "शुरुआती गाइड →",
      bottomCtaDash: "मेंबर डैशबोर्ड खोलें →",
    },
    community: {
      joinTitle: "हमारी ग्लोबल कम्युनिटी से जुड़ें",
      joinDesc: "ऐसे लोगों के बढ़ते नेटवर्क का हिस्सा बनें जो साथ सीखना और डिजिटल भविष्य का निर्माण करना चाहते हैं।",
      joinBtn: "OQX नेटवर्क से जुड़ें",
      joinBtnDash: "मेंबर डैशबोर्ड खोलें",
      supportTitle: "कम्युनिटी सपोर्ट",
      supportDesc: "आधिकारिक सहायता और सत्यापित अपडेट यहाँ प्राप्त करें।",
      supportLink: "संपर्क और सहायता",
    },
    faq: {
      kicker: "अक्सर पूछे जाने वाले प्रश्न",
      titleLine1: "वह सब कुछ जो",
      titleAccent: "आपको जानना चाहिए।",
      copy: "स्पष्ट उत्तर आपको पूरे विश्वास के साथ OQX नेटवर्क को समझने में मदद करते हैं।",
    },
    finalCta: {
      kicker: "आपकी यात्रा एक क्वेस्ट से शुरू होती है",
      titleLine1: "आपकी यात्रा। आपका क्वेस्ट।",
      titleAccent: "आपका अनुभव।",
      copy: "OQX विज़न को जानें और लर्निंग, कम्युनिटी व ऑन-चेन इनोवेशन से जुड़े इकोसिस्टम का हिस्सा बनें।",
      btnExplore: "OQX एक्सप्लोर करें",
      btnDash: "मेंबर डैशबोर्ड खोलें",
    },
    modal: {
      titleRegister: "OQX ऑन-चेन एक्टिवेशन",
      titleConnect: "OQX डैशबोर्ड से जुड़ें",
      enterDashboard: "कनेक्ट करें और डैशबोर्ड खोलें",
      connectBtn: "SafePal / Trust Wallet / MetaMask कनेक्ट करें",
      activateBtn: "ऑन-चेन एंट्री एक्टिवेट करें ($25 USDT)",
      confirmingBtn: "ऑन-चेन पुष्टि हो रही है...",
    },
  },

  es: {
    nav: {
      home: "INICIO",
      about: "ACERCA",
      ecosystem: "ECOSISTEMA",
      howItWorks: "CÓMO FUNCIONA",
      technology: "TECNOLOGÍA",
      roadmap: "HOJA DE RUTA",
      transparency: "TRANSPARENCIA",
      docs: "DOCS",
      community: "COMUNIDAD",
      faq: "FAQ",
      connectWallet: "Conectar Wallet",
      dashboard: "Panel",
      getStarted: "Comenzar",
      disconnect: "Desconectar",
    },
    hero: {
      eyebrow: "RED OQX",
      h1Line1: "Una Misión.",
      h1Line2Prefix: "Experiencia",
      h1Line2Accent: "Infinita.",
      copy: "Un ecosistema digital conectado para Web3, innovación blockchain y una comunidad creada para aprender, conectar y crecer juntos.",
      ctaExplore: "Explorar OQX",
      ctaGetStarted: "Comenzar ($25)",
      ctaDashboard: "Entrar al Panel",
      ctaVision: "Descubrir la Visión",
      footnote: "UNA RED. MUCHAS POSIBILIDADES. UNA EXPERIENCIA COMPARTIDA.",
    },
    features: [
      { label: "Comunidad Global", value: "Conectar y Colaborar" },
      { label: "Web3 y Blockchain", value: "Explorar Innovación" },
      { label: "Nuestro Principio", value: "Transparencia Primero" },
      { label: "Un Ecosistema", value: "Cuatro Capas Conectadas" },
    ],
    about: {
      kicker: "SOBRE OQX NETWORK",
      titleLine1: "Comprende. Participa.",
      titleAccent: "Crece Juntos.",
      copy: "OQX Network es un ecosistema digital conectado que une aprendizaje, comunidad, exploración blockchain y oportunidades digitales.",
      cta: "Descubrir Nuestra Visión",
    },
    ecosystem: {
      kicker: "DESCUBRE EL ECOSISTEMA OQX",
      titleLine1: "Cuatro Capas Poderosas.",
      titleAccent: "Una Red Unificada.",
      exploreLayer: "Explorar capa →",
    },
    how: {
      kicker: "CÓMO FUNCIONA OQX",
      titlePrefix: "Simple. Transparente.",
      titleAccent: "Poderoso.",
    },
    tech: {
      kicker: "NUESTRA TECNOLOGÍA",
      titleLine1: "Construido en Blockchain.",
      titlePrefix: "Impulsado por la",
      titleAccent: "Innovación.",
    },
    roadmap: {
      kicker: "EL CAMINO POR DELANTE",
      titlePrefix: "Hoja de Ruta",
      titleAccent: "OQX.",
    },
    transparency: {
      kicker: "ABIERTO. VERIFICADO. INFORMADO.",
      titlePrefix: "La Transparencia",
      titleAccent: "Importa.",
      copyBtn: "Copiar Dirección",
      copiedBtn: "Copiado ✓",
      explorerBtn: "Ver Explorador ↗",
      activityTitle: "Centro de actividad on-chain.",
      confirmed: "Confirmado",
    },
    docs: {
      kicker: "CONOCIMIENTO Y DOCUMENTOS OQX",
      titlePrefix: "Centro de",
      titleAccent: "Documentación.",
    },
    community: {
      joinTitle: "Únete a Nuestra Comunidad Global",
      joinBtn: "Unirse a OQX Network",
      joinBtnDash: "Abrir Panel de Miembro",
      supportTitle: "Soporte Comunitario",
      supportLink: "Contacto y Soporte",
    },
    faq: {
      kicker: "PREGUNTAS FRECUENTES",
      titleLine1: "Todo lo que",
      titleAccent: "necesitas saber.",
    },
    finalCta: {
      kicker: "TU VIAJE COMIENZA CON UNA MISIÓN",
      titleLine1: "Tu Viaje. Tu Misión.",
      titleAccent: "Tu Experiencia.",
      btnExplore: "Explorar OQX",
      btnDash: "Entrar al Panel",
    },
    modal: {
      titleRegister: "Activación On-Chain OQX",
      titleConnect: "Conectar al Panel OQX",
      enterDashboard: "Conectar y Entrar al Panel",
      activateBtn: "Activar Entrada On-Chain ($25 USDT)",
    },
  },

  fr: {
    nav: {
      home: "ACCUEIL",
      about: "À PROPOS",
      ecosystem: "ÉCOSYSTÈME",
      howItWorks: "FONCTIONNEMENT",
      technology: "TECHNOLOGIE",
      roadmap: "FEUILLE DE ROUTE",
      transparency: "TRANSPARENCE",
      docs: "DOCS",
      community: "COMMUNAUTÉ",
      faq: "FAQ",
      connectWallet: "Connecter Wallet",
      dashboard: "Tableau de bord",
      getStarted: "Commencer",
      disconnect: "Déconnecter",
    },
    hero: {
      eyebrow: "RÉSEAU OQX",
      h1Line1: "Une Quête.",
      h1Line2Prefix: "Expérience",
      h1Line2Accent: "Infinie.",
      copy: "Un écosystème numérique connecté pour le Web3, l'innovation blockchain et une communauté conçue pour apprendre et grandir ensemble.",
      ctaExplore: "Explorer OQX",
      ctaGetStarted: "Commencer ($25)",
      ctaDashboard: "Ouvrir le Tableau",
      ctaVision: "Découvrir la Vision",
      footnote: "UN RÉSEAU. INFINIES POSSIBILITÉS. UNE EXPÉRIENCE PARTAGÉE.",
    },
    features: [
      { label: "Communauté Mondiale", value: "Connecter & Collaborer" },
      { label: "Web3 & Blockchain", value: "Explorer l'Innovation" },
      { label: "Notre Principe", value: "Transparence d'Abord" },
      { label: "Un Écosystème", value: "Quatre Couches Connectées" },
    ],
    about: {
      kicker: "À PROPOS D'OQX NETWORK",
      titleLine1: "Comprendre. Participer.",
      titleAccent: "Grandir Ensemble.",
      cta: "Découvrir Notre Vision",
    },
    ecosystem: {
      kicker: "DÉCOUVREZ L'ÉCOSYSTÈME OQX",
      titleLine1: "Quatre Couches Puissantes.",
      titleAccent: "Un Réseau Unifié.",
      exploreLayer: "Explorer la couche →",
    },
    how: {
      kicker: "COMMENT FONCTIONNE OQX",
      titlePrefix: "Simple. Transparent.",
      titleAccent: "Puissant.",
    },
    tech: {
      kicker: "NOTRE TECHNOLOGIE",
      titleLine1: "Construit sur la Blockchain.",
      titlePrefix: "Propulsé par",
      titleAccent: "l'Innovation.",
    },
    roadmap: {
      kicker: "LA VOIE À SUIVRE",
      titlePrefix: "Feuille de Route",
      titleAccent: "OQX.",
    },
    transparency: {
      kicker: "OUVERT. VÉRIFIÉ. INFORMÉ.",
      titlePrefix: "La Transparence",
      titleAccent: "Compte.",
      copyBtn: "Copier l'adresse",
      copiedBtn: "Copié ✓",
      explorerBtn: "Voir l'explorateur ↗",
      confirmed: "Confirmé",
    },
    docs: {
      kicker: "CONNAISSANCES & DOCUMENTS OQX",
      titlePrefix: "Centre de",
      titleAccent: "Documentation.",
    },
    community: {
      joinTitle: "Rejoignez Notre Communauté Mondiale",
      joinBtn: "Rejoindre OQX Network",
      joinBtnDash: "Ouvrir le Tableau",
      supportTitle: "Support Communautaire",
      supportLink: "Contact & Support",
    },
    faq: {
      kicker: "QUESTIONS FRÉQUENTES",
      titleLine1: "Tout ce que vous",
      titleAccent: "devez savoir.",
    },
    finalCta: {
      kicker: "VOTRE VOYAGE COMMENCE PAR UNE QUÊTE",
      titleLine1: "Votre Voyage. Votre Quête.",
      titleAccent: "Votre Expérience.",
      btnExplore: "Explorer OQX",
      btnDash: "Ouvrir le Tableau",
    },
    modal: {
      titleRegister: "Activation On-Chain OQX",
      titleConnect: "Connexion au Tableau OQX",
      enterDashboard: "Connecter & Ouvrir le Tableau",
      activateBtn: "Activer l'Entrée On-Chain ($25 USDT)",
    },
  },

  ar: {
    nav: {
      home: "الرئيسية",
      about: "حول",
      ecosystem: "النظام البيئي",
      howItWorks: "كيف يعمل",
      technology: "التقنية",
      roadmap: "خارطة الطريق",
      transparency: "الشفافية",
      docs: "المستندات",
      community: "المجتمع",
      faq: "الأسئلة",
      connectWallet: "ربط المحفظة",
      dashboard: "لوحة التحكم",
      getStarted: "ابدأ الآن",
      disconnect: "قطع الاتصال",
    },
    hero: {
      eyebrow: "شبكة OQX",
      h1Line1: "مهمة واحدة.",
      h1Line2Prefix: "تجربة",
      h1Line2Accent: "لا نهائية.",
      copy: "نظام رقمي متكامل لـ Web3 وابتكار البلوكشين ومجتمع عالمي مبني للتعلم والتواصل والنمو معاً.",
      ctaExplore: "استكشف OQX",
      ctaGetStarted: "ابدأ الآن ($25)",
      ctaDashboard: "دخول لوحة التحكم",
      ctaVision: "اكتشف الرؤية",
      footnote: "شبكة واحدة. إمكانيات لا حصر لها. تجربة مشتركة.",
    },
    features: [
      { label: "مجتمع عالمي", value: "تواصل وتعاون" },
      { label: "Web3 والبلوكشين", value: "استكشف الابتكار" },
      { label: "مبدؤنا", value: "الشفافية أولاً" },
      { label: "نظام واحد", value: "أربع طبقات مترابطة" },
    ],
    about: {
      kicker: "حول شبكة OQX",
      titleLine1: "افهم. شارك.",
      titleAccent: "انمُ معنا.",
      cta: "اكتشف رؤيتنا",
    },
    ecosystem: {
      kicker: "اكتشف نظام OQX",
      titleLine1: "أربع طبقات قوية.",
      titleAccent: "شبكة واحدة موحدة.",
      exploreLayer: "استكشف الطبقة ←",
    },
    how: {
      kicker: "كيف تعمل OQX",
      titlePrefix: "بسيط. شفاف.",
      titleAccent: "قوي.",
    },
    tech: {
      kicker: "تقنيتنا",
      titleLine1: "مبني على البلوكشين.",
      titlePrefix: "مدعوم بـ",
      titleAccent: "الابتكار.",
    },
    roadmap: {
      kicker: "الطريق للأمام",
      titlePrefix: "خارطة طريق",
      titleAccent: "OQX.",
    },
    transparency: {
      kicker: "مفتوح. موثق. شفاف.",
      titlePrefix: "الشفافية",
      titleAccent: "مهمة.",
      copyBtn: "نسخ العنوان",
      copiedBtn: "تم النسخ ✓",
      explorerBtn: "عرض المستكشف ↗",
      confirmed: "مؤكد",
    },
    docs: {
      kicker: "المعرفة والمستندات",
      titlePrefix: "مركز",
      titleAccent: "التوثيق.",
    },
    community: {
      joinTitle: "انضم إلى مجتمعنا العالمي",
      joinBtn: "انضم إلى شبكة OQX",
      joinBtnDash: "افتح لوحة الأعضاء",
      supportTitle: "دعم المجتمع",
      supportLink: "التواصل والدعم",
    },
    faq: {
      kicker: "الأسئلة الشائعة",
      titleLine1: "كل ما تحتاج",
      titleAccent: "لمعرفته.",
    },
    finalCta: {
      kicker: "رحلتك تبدأ بمهمة",
      titleLine1: "رحلتك. مهمتك.",
      titleAccent: "تجربتك.",
      btnExplore: "استكشف OQX",
      btnDash: "دخول لوحة الأعضاء",
    },
    modal: {
      titleRegister: "تفعيل OQX على السلسلة",
      titleConnect: "الاتصال بلوحة OQX",
      enterDashboard: "اتصل وادخل لوحة الأعضاء",
      activateBtn: "تفعيل الدخول ($25 USDT)",
    },
  },

  bn: {
    nav: {
      home: "হোম",
      about: "আমাদের সম্পর্কে",
      ecosystem: "ইকোসিস্টেম",
      howItWorks: "কিভাবে কাজ করে",
      technology: "প্রযুক্তি",
      roadmap: "রোডম্যাপ",
      transparency: "স্বচ্ছতা",
      docs: "ডকুমেন্টস",
      community: "কমিউনিটি",
      faq: "প্রশ্নোত্তর",
      connectWallet: "ওয়ালেট সংযুক্ত করুন",
      dashboard: "ড্যাশবোর্ড",
      getStarted: "শুরু করুন",
      disconnect: "সংযোগ বিচ্ছিন্ন",
    },
    hero: {
      eyebrow: "OQX নেটওয়ার্ক",
      h1Line1: "একটি কোয়েস্ট।",
      h1Line2Prefix: "অসীম",
      h1Line2Accent: "অভিজ্ঞতা।",
      copy: "Web3, ব্লকচেইন উদ্ভাবন এবং গ্লোবাল কমিউনিটির জন্য একটি সংযুক্ত ডিজিটাল ইকোসিস্টেম — একসাথে শেখা ও এগিয়ে যাওয়ার জন্য।",
      ctaExplore: "OQX দেখুন",
      ctaGetStarted: "শুরু করুন ($25)",
      ctaDashboard: "ড্যাশবোর্ড খুলুন",
      ctaVision: "ভিশন জানুন",
      footnote: "একটি নেটওয়ার্ক। অগণিত সম্ভাবনা। সম্মিলিত অভিজ্ঞতা।",
    },
    features: [
      { label: "গ্লোবাল কমিউনিটি", value: "সংযোগ ও সহযোগিতা" },
      { label: "Web3 ও ব্লকচেইন", value: "উদ্ভাবন অন্বেষণ" },
      { label: "আমাদের নীতি", value: "স্বচ্ছতাই প্রথম" },
      { label: "একটি ইকোসিস্টেম", value: "চারটি সংযুক্ত স্তর" },
    ],
    about: {
      kicker: "OQX নেটওয়ার্ক সম্পর্কে",
      titleLine1: "বুঝুন। অংশ নিন।",
      titleAccent: "একসাথে এগোন।",
      cta: "আমাদের ভিশন দেখুন",
    },
    ecosystem: {
      kicker: "OQX ইকোসিস্টেম আবিষ্কার করুন",
      titleLine1: "চারটি শক্তিশালী স্তর।",
      titleAccent: "একটি ঐক্যবদ্ধ নেটওয়ার্ক।",
      exploreLayer: "স্তর দেখুন →",
    },
    how: {
      kicker: "OQX কিভাবে কাজ করে",
      titlePrefix: "সহজ। স্বচ্ছ।",
      titleAccent: "শক্তিশালী।",
    },
    tech: {
      kicker: "আমাদের প্রযুক্তি",
      titleLine1: "ব্লকচেইনে নির্মিত।",
      titlePrefix: "উদ্ভাবনে",
      titleAccent: "পরিচালিত।",
    },
    roadmap: {
      kicker: "সামনের পথ",
      titlePrefix: "OQX",
      titleAccent: "রোডম্যাপ।",
    },
    transparency: {
      kicker: "উন্মুক্ত। যাচাইকৃত। স্বচ্ছ।",
      titlePrefix: "স্বচ্ছতা",
      titleAccent: "গুরুত্বপূর্ণ।",
      copyBtn: "ঠিকানা কপি করুন",
      copiedBtn: "কপি হয়েছে ✓",
      explorerBtn: "এক্সপ্লোরার দেখুন ↗",
      confirmed: "নিশ্চিত",
    },
    docs: {
      kicker: "OQX জ্ঞান ও নথি",
      titlePrefix: "ডকুমেন্টেশন",
      titleAccent: "সেন্টার।",
    },
    community: {
      joinTitle: "আমাদের গ্লোবাল কমিউনিটিতে যোগ দিন",
      joinBtn: "OQX নেটওয়ার্কে যোগ দিন",
      joinBtnDash: "মেম্বার ড্যাশবোর্ড খুলুন",
      supportTitle: "কমিউনিটি সাপোর্ট",
      supportLink: "যোগাযোগ ও সহায়তা",
    },
    faq: {
      kicker: "সাধারণ প্রশ্নাবলী",
      titleLine1: "আপনার যা জানা",
      titleAccent: "প্রয়োজন।",
    },
    finalCta: {
      kicker: "আপনার যাত্রা একটি কোয়েস্ট দিয়ে শুরু",
      titleLine1: "আপনার যাত্রা। আপনার কোয়েস্ট।",
      titleAccent: "আপনার অভিজ্ঞতা।",
      btnExplore: "OQX দেখুন",
      btnDash: "মেম্বার ড্যাশবোর্ড খুলুন",
    },
    modal: {
      titleRegister: "OQX অন-চেইন অ্যাক্টিভেশন",
      titleConnect: "OQX ড্যাশবোর্ডে সংযুক্ত হন",
      enterDashboard: "সংযুক্ত হন এবং ড্যাশবোর্ড খুলুন",
      activateBtn: "অন-চেইন এন্ট্রি সক্রিয় করুন ($25 USDT)",
    },
  },

  pt: {
    nav: {
      home: "INÍCIO",
      about: "SOBRE",
      ecosystem: "ECOSSISTEMA",
      howItWorks: "COMO FUNCIONA",
      technology: "TECNOLOGIA",
      roadmap: "ROTEIRO",
      transparency: "TRANSPARÊNCIA",
      docs: "DOCS",
      community: "COMUNIDADE",
      faq: "FAQ",
      connectWallet: "Conectar Carteira",
      dashboard: "Painel",
      getStarted: "Começar",
      disconnect: "Desconectar",
    },
    hero: {
      eyebrow: "REDE OQX",
      h1Line1: "Uma Missão.",
      h1Line2Prefix: "Experiência",
      h1Line2Accent: "Infinita.",
      copy: "Um ecossistema digital conectado para Web3, inovação blockchain e uma comunidade criada para aprender, conectar e crescer juntos.",
      ctaExplore: "Explorar OQX",
      ctaGetStarted: "Começar ($25)",
      ctaDashboard: "Entrar no Painel",
      ctaVision: "Descobrir a Visão",
      footnote: "UMA REDE. MUITAS POSSIBILIDADES. UMA EXPERIÊNCIA COMPARTILHADA.",
    },
    features: [
      { label: "Comunidade Global", value: "Conectar e Colaborar" },
      { label: "Web3 e Blockchain", value: "Explorar Inovação" },
      { label: "Nosso Princípio", value: "Transparência Primeiro" },
      { label: "Um Ecossistema", value: "Quatro Camadas Conectadas" },
    ],
    about: {
      kicker: "SOBRE A OQX NETWORK",
      titleLine1: "Entenda. Participe.",
      titleAccent: "Cresça Junto.",
      cta: "Descobrir Nossa Visão",
    },
    ecosystem: {
      kicker: "DESCUBRA O ECOSSISTEMA OQX",
      titleLine1: "Quatro Camadas Poderosas.",
      titleAccent: "Uma Rede Unificada.",
      exploreLayer: "Explorar camada →",
    },
    how: {
      kicker: "COMO A OQX FUNCIONA",
      titlePrefix: "Simples. Transparente.",
      titleAccent: "Poderoso.",
    },
    tech: {
      kicker: "NOSSA TECNOLOGIA",
      titleLine1: "Construído em Blockchain.",
      titlePrefix: "Impulsionado pela",
      titleAccent: "Inovação.",
    },
    roadmap: {
      kicker: "O CAMINHO À FRENTE",
      titlePrefix: "Roteiro",
      titleAccent: "OQX.",
    },
    transparency: {
      kicker: "ABERTO. VERIFICADO. INFORMADO.",
      titlePrefix: "Transparência",
      titleAccent: "Importa.",
      copyBtn: "Copiar Endereço",
      copiedBtn: "Copiado ✓",
      explorerBtn: "Ver Explorador ↗",
      confirmed: "Confirmado",
    },
    docs: {
      kicker: "CONHECIMENTO E DOCUMENTOS OQX",
      titlePrefix: "Central de",
      titleAccent: "Documentação.",
    },
    community: {
      joinTitle: "Junte-se à Nossa Comunidade Global",
      joinBtn: "Entrar na OQX Network",
      joinBtnDash: "Abrir Painel de Membro",
      supportTitle: "Suporte Comunitário",
      supportLink: "Contato e Suporte",
    },
    faq: {
      kicker: "PERGUNTAS FREQUENTES",
      titleLine1: "Tudo o que você",
      titleAccent: "precisa saber.",
    },
    finalCta: {
      kicker: "SUA JORNADA COMEÇA COM UMA MISSÃO",
      titleLine1: "Sua Jornada. Sua Missão.",
      titleAccent: "Sua Experiência.",
      btnExplore: "Explorar OQX",
      btnDash: "Entrar no Painel",
    },
    modal: {
      titleRegister: "Ativação On-Chain OQX",
      titleConnect: "Conectar ao Painel OQX",
      enterDashboard: "Conectar e Entrar no Painel",
      activateBtn: "Ativar Entrada On-Chain ($25 USDT)",
    },
  },

  ru: {
    nav: {
      home: "ГЛАВНАЯ",
      about: "О НАС",
      ecosystem: "ЭКОСИСТЕМА",
      howItWorks: "КАК РАБОТАЕТ",
      technology: "ТЕХНОЛОГИИ",
      roadmap: "ДОРОЖНАЯ КАРТА",
      transparency: "ПРОЗРАЧНОСТЬ",
      docs: "ДОКУМЕНТЫ",
      community: "СООБЩЕСТВО",
      faq: "FAQ",
      connectWallet: "Подключить кошелёк",
      dashboard: "Кабинет",
      getStarted: "Начать",
      disconnect: "Отключить",
    },
    hero: {
      eyebrow: "СЕТЬ OQX",
      h1Line1: "Один Путь.",
      h1Line2Prefix: "Безграничный",
      h1Line2Accent: "Опыт.",
      copy: "Единая цифровая экосистема для Web3, блокчейн-инноваций и глобального сообщества для обучения, общения и совместного роста.",
      ctaExplore: "Изучить OQX",
      ctaGetStarted: "Начать ($25)",
      ctaDashboard: "Войти в кабинет",
      ctaVision: "Узнать видение",
      footnote: "ОДНА СЕТЬ. МНОЖЕСТВО ВОЗМОЖНОСТЕЙ. ОБЩИЙ ОПЫТ.",
    },
    features: [
      { label: "Глобальное сообщество", value: "Общение и сотрудничество" },
      { label: "Web3 и блокчейн", value: "Исследуйте инновации" },
      { label: "Наш принцип", value: "Прозрачность прежде всего" },
      { label: "Единая экосистема", value: "Четыре связанных уровня" },
    ],
    about: {
      kicker: "О СЕТИ OQX",
      titleLine1: "Понимайте. Участвуйте.",
      titleAccent: "Растите вместе.",
      cta: "Узнать наше видение",
    },
    ecosystem: {
      kicker: "ОТКРОЙТЕ ЭКОСИСТЕМУ OQX",
      titleLine1: "Четыре мощных уровня.",
      titleAccent: "Одна единая сеть.",
      exploreLayer: "Подробнее →",
    },
    how: {
      kicker: "КАК РАБОТАЕТ OQX",
      titlePrefix: "Просто. Прозрачно.",
      titleAccent: "Мощно.",
    },
    tech: {
      kicker: "НАШИ ТЕХНОЛОГИИ",
      titleLine1: "Построено на блокчейне.",
      titlePrefix: "На базе",
      titleAccent: "инноваций.",
    },
    roadmap: {
      kicker: "ПУТЬ ВПЕРЁД",
      titlePrefix: "Дорожная карта",
      titleAccent: "OQX.",
    },
    transparency: {
      kicker: "ОТКРЫТО. ПРОВЕРЕНО. ЧЕСТНО.",
      titlePrefix: "Прозрачность",
      titleAccent: "имеет значение.",
      copyBtn: "Копировать адрес",
      copiedBtn: "Скопировано ✓",
      explorerBtn: "Открыть в обозревателе ↗",
      confirmed: "Подтверждено",
    },
    docs: {
      kicker: "ЗНАНИЯ И ДОКУМЕНТЫ OQX",
      titlePrefix: "Центр",
      titleAccent: "документации.",
    },
    community: {
      joinTitle: "Присоединяйтесь к глобальному сообществу",
      joinBtn: "Присоединиться к OQX",
      joinBtnDash: "Открыть кабинет",
      supportTitle: "Поддержка сообщества",
      supportLink: "Контакты и поддержка",
    },
    faq: {
      kicker: "ЧАСТЫЕ ВОПРОСЫ",
      titleLine1: "Всё, что вам",
      titleAccent: "нужно знать.",
    },
    finalCta: {
      kicker: "ВАШ ПУТЬ НАЧИНАЕТСЯ С ШАГА",
      titleLine1: "Ваш путь. Ваша цель.",
      titleAccent: "Ваш опыт.",
      btnExplore: "Изучить OQX",
      btnDash: "Войти в кабинет",
    },
    modal: {
      titleRegister: "Ончейн-активация OQX",
      titleConnect: "Вход в кабинет OQX",
      enterDashboard: "Подключить и войти в кабинет",
      activateBtn: "Активировать вход ($25 USDT)",
    },
  },

  ur: {
    nav: {
      home: "ہوم",
      about: "تعارف",
      ecosystem: "ایکو سسٹم",
      howItWorks: "طریقہ کار",
      technology: "ٹیکنالوجی",
      roadmap: "روڈ میپ",
      transparency: "شفافیت",
      docs: "دستاویزات",
      community: "کمیونٹی",
      faq: "سوالات",
      connectWallet: "والٹ کنیکٹ کریں",
      dashboard: "ڈیش بورڈ",
      getStarted: "شروع کریں",
      disconnect: "منقطع کریں",
    },
    hero: {
      eyebrow: "OQX نیٹ ورک",
      h1Line1: "ایک سفر۔",
      h1Line2Prefix: "لامحدود",
      h1Line2Accent: "تجربہ۔",
      copy: "Web3، بلاک چین جدت اور عالمی کمیونٹی کے لیے ایک مربوط ڈیجیٹل ایکو سسٹم — مل کر سیکھنے، جڑنے اور آگے بڑھنے کے لیے۔",
      ctaExplore: "OQX دریافت کریں",
      ctaGetStarted: "شروع کریں ($25)",
      ctaDashboard: "ڈیش بورڈ کھولیں",
      ctaVision: "وژن جانیں",
      footnote: "ایک نیٹ ورک۔ بے شمار امکانات۔ مشترکہ تجربہ۔",
    },
    features: [
      { label: "عالمی کمیونٹی", value: "جڑیں اور تعاون کریں" },
      { label: "Web3 اور بلاک چین", value: "جدت دریافت کریں" },
      { label: "ہمارا اصول", value: "شفافیت اولین ترجیح" },
      { label: "ایک ایکو سسٹم", value: "چار مربوط پرتیں" },
    ],
    about: {
      kicker: "OQX نیٹ ورک کے بارے میں",
      titleLine1: "سمجھیں۔ شامل ہوں۔",
      titleAccent: "مل کر بڑھیں۔",
      cta: "ہمارا وژن دیکھیں",
    },
    ecosystem: {
      kicker: "OQX ایکو سسٹم دریافت کریں",
      titleLine1: "چار طاقتور پرتیں۔",
      titleAccent: "ایک متحد نیٹ ورک۔",
      exploreLayer: "پرت دیکھیں ←",
    },
    how: {
      kicker: "OQX کیسے کام کرتا ہے",
      titlePrefix: "سادہ۔ شفاف۔",
      titleAccent: "طاقتور۔",
    },
    tech: {
      kicker: "ہماری ٹیکنالوجی",
      titleLine1: "بلاک چین پر مبنی۔",
      titlePrefix: "جدت سے",
      titleAccent: "چلتا ہے۔",
    },
    roadmap: {
      kicker: "آگے کا راستہ",
      titlePrefix: "OQX",
      titleAccent: "روڈ میپ۔",
    },
    transparency: {
      kicker: "کھلا۔ تصدیق شدہ۔ شفاف۔",
      titlePrefix: "شفافیت",
      titleAccent: "اہم ہے۔",
      copyBtn: "ایڈریس کاپی کریں",
      copiedBtn: "کاپی ہو گیا ✓",
      explorerBtn: "ایکسپلورر دیکھیں ↗",
      confirmed: "تصدیق شدہ",
    },
    docs: {
      kicker: "OQX علم اور دستاویزات",
      titlePrefix: "دستاویزات کا",
      titleAccent: "مرکز۔",
    },
    community: {
      joinTitle: "ہماری عالمی کمیونٹی میں شامل ہوں",
      joinBtn: "OQX نیٹ ورک میں شامل ہوں",
      joinBtnDash: "ممبر ڈیش بورڈ کھولیں",
      supportTitle: "کمیونٹی سپورٹ",
      supportLink: "رابطہ اور مدد",
    },
    faq: {
      kicker: "اکثر پوچھے گئے سوالات",
      titleLine1: "ہر وہ چیز جو",
      titleAccent: "آپ کو جاننی چاہیے۔",
    },
    finalCta: {
      kicker: "آپ کا سفر ایک جستجو سے شروع ہوتا ہے",
      titleLine1: "آپ کا سفر۔ آپ کی جستجو۔",
      titleAccent: "آپ کا تجربہ۔",
      btnExplore: "OQX دریافت کریں",
      btnDash: "ممبر ڈیش بورڈ کھولیں",
    },
    modal: {
      titleRegister: "OQX آن چین ایکٹیویشن",
      titleConnect: "OQX ڈیش بورڈ سے جڑیں",
      enterDashboard: "کنیکٹ کریں اور ڈیش بورڈ کھولیں",
      activateBtn: "آن چین انٹری ایکٹیویٹ کریں ($25 USDT)",
    },
  },

  id: {
    nav: {
      home: "BERANDA",
      about: "TENTANG",
      ecosystem: "EKOSISTEM",
      howItWorks: "CARA KERJA",
      technology: "TEKNOLOGI",
      roadmap: "PETA JALAN",
      transparency: "TRANSPARANSI",
      docs: "DOKUMEN",
      community: "KOMUNITAS",
      faq: "FAQ",
      connectWallet: "Hubungkan Dompet",
      dashboard: "Dasbor",
      getStarted: "Mulai",
      disconnect: "Putuskan",
    },
    hero: {
      eyebrow: "JARINGAN OQX",
      h1Line1: "Satu Pencarian.",
      h1Line2Prefix: "Pengalaman",
      h1Line2Accent: "Tanpa Batas.",
      copy: "Ekosistem digital terhubung untuk Web3, inovasi blockchain, dan komunitas global yang dibangun untuk belajar, terhubung, dan tumbuh bersama.",
      ctaExplore: "Jelajahi OQX",
      ctaGetStarted: "Mulai ($25)",
      ctaDashboard: "Masuk Dasbor",
      ctaVision: "Temukan Visi",
      footnote: "SATU JARINGAN. BANYAK KEMUNGKINAN. PENGALAMAN BERSAMA.",
    },
    features: [
      { label: "Komunitas Global", value: "Terhubung & Berkolaborasi" },
      { label: "Web3 & Blockchain", value: "Jelajahi Inovasi" },
      { label: "Prinsip Kami", value: "Transparansi Utama" },
      { label: "Satu Ekosistem", value: "Empat Lapisan Terhubung" },
    ],
    about: {
      kicker: "TENTANG JARINGAN OQX",
      titleLine1: "Pahami. Berpartisipasi.",
      titleAccent: "Tumbuh Bersama.",
      cta: "Temukan Visi Kami",
    },
    ecosystem: {
      kicker: "JELAJAHI EKOSISTEM OQX",
      titleLine1: "Empat Lapisan Kuat.",
      titleAccent: "Satu Jaringan Terpadu.",
      exploreLayer: "Jelajahi lapisan →",
    },
    how: {
      kicker: "CARA KERJA OQX",
      titlePrefix: "Sederhana. Transparan.",
      titleAccent: "Kuat.",
    },
    tech: {
      kicker: "TEKNOLOGI KAMI",
      titleLine1: "Dibangun di Atas Blockchain.",
      titlePrefix: "Didukung oleh",
      titleAccent: "Inovasi.",
    },
    roadmap: {
      kicker: "JALAN KE DEPAN",
      titlePrefix: "Peta Jalan",
      titleAccent: "OQX.",
    },
    transparency: {
      kicker: "TERBUKA. TERVERIFIKASI. TERINFORMASI.",
      titlePrefix: "Transparansi",
      titleAccent: "Itu Penting.",
      copyBtn: "Salin Alamat",
      copiedBtn: "Disalin ✓",
      explorerBtn: "Lihat Explorer ↗",
      confirmed: "Dikonfirmasi",
    },
    docs: {
      kicker: "PENGETAHUAN & DOKUMEN OQX",
      titlePrefix: "Pusat",
      titleAccent: "Dokumentasi.",
    },
    community: {
      joinTitle: "Bergabung dengan Komunitas Global Kami",
      joinBtn: "Gabung Jaringan OQX",
      joinBtnDash: "Buka Dasbor Anggota",
      supportTitle: "Dukungan Komunitas",
      supportLink: "Kontak & Dukungan",
    },
    faq: {
      kicker: "PERTANYAAN YANG SERING DIAJUKAN",
      titleLine1: "Semua yang",
      titleAccent: "perlu Anda ketahui.",
    },
    finalCta: {
      kicker: "PERJALANAN ANDA DIMULAI DENGAN PENCARIAN",
      titleLine1: "Perjalanan Anda. Pencarian Anda.",
      titleAccent: "Pengalaman Anda.",
      btnExplore: "Jelajahi OQX",
      btnDash: "Masuk Dasbor Anggota",
    },
    modal: {
      titleRegister: "Aktivasi On-Chain OQX",
      titleConnect: "Hubungkan ke Dasbor OQX",
      enterDashboard: "Hubungkan & Masuk Dasbor",
      activateBtn: "Aktifkan Entri On-Chain ($25 USDT)",
    },
  },

  de: {
    nav: {
      home: "STARTSEITE",
      about: "ÜBER UNS",
      ecosystem: "ÖKOSYSTEM",
      howItWorks: "SO FUNKTIONIERT ES",
      technology: "TECHNOLOGIE",
      roadmap: "ROADMAP",
      transparency: "TRANSPARENZ",
      docs: "DOKUMENTE",
      community: "COMMUNITY",
      faq: "FAQ",
      connectWallet: "Wallet verbinden",
      dashboard: "Dashboard",
      getStarted: "Jetzt starten",
      disconnect: "Trennen",
    },
    hero: {
      eyebrow: "OQX NETZWERK",
      h1Line1: "Eine Quest.",
      h1Line2Prefix: "Unendliche",
      h1Line2Accent: "Erfahrung.",
      copy: "Ein vernetztes digitales Ökosystem für Web3, Blockchain-Innovation und eine globale Community zum gemeinsamen Lernen, Vernetzen und Wachsen.",
      ctaExplore: "OQX entdecken",
      ctaGetStarted: "Starten ($25)",
      ctaDashboard: "Zum Dashboard",
      ctaVision: "Vision entdecken",
      footnote: "EIN NETZWERK. VIELE MÖGLICHKEITEN. EINE GEMEINSAME ERFAHRUNG.",
    },
    features: [
      { label: "Globale Community", value: "Vernetzen & Zusammenarbeiten" },
      { label: "Web3 & Blockchain", value: "Innovation entdecken" },
      { label: "Unser Prinzip", value: "Transparenz zuerst" },
      { label: "Ein Ökosystem", value: "Vier vernetzte Ebenen" },
    ],
    about: {
      kicker: "ÜBER OQX NETWORK",
      titleLine1: "Verstehen. Teilnehmen.",
      titleAccent: "Gemeinsam wachsen.",
      cta: "Unsere Vision entdecken",
    },
    ecosystem: {
      kicker: "DAS OQX ÖKOSYSTEM ENTDECKEN",
      titleLine1: "Vier starke Ebenen.",
      titleAccent: "Ein vereintes Netzwerk.",
      exploreLayer: "Ebene erkunden →",
    },
    how: {
      kicker: "WIE OQX FUNKTIONIERT",
      titlePrefix: "Einfach. Transparent.",
      titleAccent: "Leistungsstark.",
    },
    tech: {
      kicker: "UNSERE TECHNOLOGIE",
      titleLine1: "Auf Blockchain gebaut.",
      titlePrefix: "Angetrieben von",
      titleAccent: "Innovation.",
    },
    roadmap: {
      kicker: "DER WEG NACH VORN",
      titlePrefix: "Die OQX",
      titleAccent: "Roadmap.",
    },
    transparency: {
      kicker: "OFFEN. VERIFIZIERT. INFORMIERT.",
      titlePrefix: "Transparenz",
      titleAccent: "zählt.",
      copyBtn: "Adresse kopieren",
      copiedBtn: "Kopiert ✓",
      explorerBtn: "Explorer öffnen ↗",
      confirmed: "Bestätigt",
    },
    docs: {
      kicker: "OQX WISSEN & DOKUMENTE",
      titlePrefix: "Dokumentations-",
      titleAccent: "Zentrum.",
    },
    community: {
      joinTitle: "Tritt unserer globalen Community bei",
      joinBtn: "OQX Network beitreten",
      joinBtnDash: "Mitglieder-Dashboard öffnen",
      supportTitle: "Community-Support",
      supportLink: "Kontakt & Support",
    },
    faq: {
      kicker: "HÄUFIG GESTELLTE FRAGEN",
      titleLine1: "Alles, was Sie",
      titleAccent: "wissen müssen.",
    },
    finalCta: {
      kicker: "DEINE REISE BEGINNT MIT EINER QUEST",
      titleLine1: "Deine Reise. Deine Quest.",
      titleAccent: "Deine Erfahrung.",
      btnExplore: "OQX entdecken",
      btnDash: "Mitglieder-Dashboard öffnen",
    },
    modal: {
      titleRegister: "OQX On-Chain Aktivierung",
      titleConnect: "Mit OQX Dashboard verbinden",
      enterDashboard: "Verbinden & Dashboard öffnen",
      activateBtn: "On-Chain Zugang aktivieren ($25 USDT)",
    },
  },

  ja: {
    nav: {
      home: "ホーム",
      about: "概要",
      ecosystem: "エコシステム",
      howItWorks: "仕組み",
      technology: "テクノロジー",
      roadmap: "ロードマップ",
      transparency: "透明性",
      docs: "ドキュメント",
      community: "コミュニティ",
      faq: "よくある質問",
      connectWallet: "ウォレット接続",
      dashboard: "ダッシュボード",
      getStarted: "始める",
      disconnect: "切断",
    },
    hero: {
      eyebrow: "OQX ネットワーク",
      h1Line1: "ひとつの探求。",
      h1Line2Prefix: "無限の",
      h1Line2Accent: "体験。",
      copy: "Web3、ブロックチェーン革新、そして共に学び、つながり、成長するグローバルコミュニティのためのデジタルエコシステム。",
      ctaExplore: "OQX を探索",
      ctaGetStarted: "今すぐ開始 ($25)",
      ctaDashboard: "ダッシュボードへ",
      ctaVision: "ビジョンを見る",
      footnote: "ひとつのネットワーク。無限の可能性。共有される体験。",
    },
    features: [
      { label: "グローバルコミュニティ", value: "つながりと共創" },
      { label: "Web3 & ブロックチェーン", value: "革新を探索" },
      { label: "基本原則", value: "透明性ファースト" },
      { label: "統合エコシステム", value: "4つの連携レイヤー" },
    ],
    about: {
      kicker: "OQX ネットワークについて",
      titleLine1: "理解し、参加し、",
      titleAccent: "共に成長する。",
      cta: "ビジョンを見る",
    },
    ecosystem: {
      kicker: "OQX エコシステムを探索",
      titleLine1: "4つの強力なレイヤー。",
      titleAccent: "ひとつの統合ネットワーク。",
      exploreLayer: "レイヤーを見る →",
    },
    how: {
      kicker: "OQX の仕組み",
      titlePrefix: "シンプル。透明。",
      titleAccent: "パワフル。",
    },
    tech: {
      kicker: "テクノロジー",
      titleLine1: "ブロックチェーン基盤。",
      titlePrefix: "革新が",
      titleAccent: "動かす。",
    },
    roadmap: {
      kicker: "今後の展望",
      titlePrefix: "OQX",
      titleAccent: "ロードマップ。",
    },
    transparency: {
      kicker: "オープン。検証済み。透明。",
      titlePrefix: "透明性が",
      titleAccent: "重要です。",
      copyBtn: "アドレスをコピー",
      copiedBtn: "コピー済み ✓",
      explorerBtn: "エクスプローラー ↗",
      confirmed: "確認済み",
    },
    docs: {
      kicker: "OQX ナレッジ＆ドキュメント",
      titlePrefix: "ドキュメント",
      titleAccent: "センター。",
    },
    community: {
      joinTitle: "グローバルコミュニティに参加",
      joinBtn: "OQX ネットワークに参加",
      joinBtnDash: "メンバーダッシュボードを開く",
      supportTitle: "コミュニティサポート",
      supportLink: "お問い合わせ＆サポート",
    },
    faq: {
      kicker: "よくある質問",
      titleLine1: "知っておくべき",
      titleAccent: "すべてのこと。",
    },
    finalCta: {
      kicker: "あなたの旅は探求から始まる",
      titleLine1: "あなたの旅。あなたの探求。",
      titleAccent: "あなたの体験。",
      btnExplore: "OQX を探索",
      btnDash: "ダッシュボードへ",
    },
    modal: {
      titleRegister: "OQX オンチェーン有効化",
      titleConnect: "OQX ダッシュボードに接続",
      enterDashboard: "接続してダッシュボードへ",
      activateBtn: "オンチェーン参加を有効化 ($25 USDT)",
    },
  },

  ko: {
    nav: {
      home: "홈",
      about: "소개",
      ecosystem: "생태계",
      howItWorks: "작동 방식",
      technology: "기술",
      roadmap: "로드맵",
      transparency: "투명성",
      docs: "문서",
      community: "커뮤니티",
      faq: "자주 묻는 질문",
      connectWallet: "지갑 연결",
      dashboard: "대시보드",
      getStarted: "시작하기",
      disconnect: "연결 해제",
    },
    hero: {
      eyebrow: "OQX 네트워크",
      h1Line1: "하나의 퀘스트.",
      h1Line2Prefix: "무한한",
      h1Line2Accent: "경험.",
      copy: "Web3, 블록체인 혁신, 그리고 함께 배우고 연결하며 성장하는 글로벌 커뮤니티를 위한 연결된 디지털 생태계입니다.",
      ctaExplore: "OQX 탐색하기",
      ctaGetStarted: "시작하기 ($25)",
      ctaDashboard: "대시보드 입장",
      ctaVision: "비전 보기",
      footnote: "하나의 네트워크. 수많은 가능성. 공유된 경험.",
    },
    features: [
      { label: "글로벌 커뮤니티", value: "연결 및 협업" },
      { label: "Web3 & 블록체인", value: "혁신 탐색" },
      { label: "핵심 원칙", value: "투명성 최우선" },
      { label: "통합 생태계", value: "4개의 연결된 레이어" },
    ],
    about: {
      kicker: "OQX 네트워크 소개",
      titleLine1: "이해하고, 참여하고,",
      titleAccent: "함께 성장하세요.",
      cta: "비전 알아보기",
    },
    ecosystem: {
      kicker: "OQX 생태계 탐색",
      titleLine1: "네 개의 강력한 레이어.",
      titleAccent: "하나의 통합 네트워크.",
      exploreLayer: "레이어 보기 →",
    },
    how: {
      kicker: "OQX 작동 방식",
      titlePrefix: "간단함. 투명함.",
      titleAccent: "강력함.",
    },
    tech: {
      kicker: "핵심 기술",
      titleLine1: "블록체인 기반.",
      titlePrefix: "혁신으로",
      titleAccent: "구동됩니다.",
    },
    roadmap: {
      kicker: "앞으로의 길",
      titlePrefix: "OQX",
      titleAccent: "로드맵.",
    },
    transparency: {
      kicker: "개방. 검증. 투명.",
      titlePrefix: "투명성이",
      titleAccent: "핵심입니다.",
      copyBtn: "주소 복사",
      copiedBtn: "복사됨 ✓",
      explorerBtn: "익스플로러 보기 ↗",
      confirmed: "확인됨",
    },
    docs: {
      kicker: "OQX 지식 및 문서",
      titlePrefix: "문서",
      titleAccent: "센터.",
    },
    community: {
      joinTitle: "글로벌 커뮤니티에 참여하세요",
      joinBtn: "OQX 네트워크 참여",
      joinBtnDash: "멤버 대시보드 열기",
      supportTitle: "커뮤니티 지원",
      supportLink: "문의 및 지원",
    },
    faq: {
      kicker: "자주 묻는 질문",
      titleLine1: "알아야 할",
      titleAccent: "모든 것.",
    },
    finalCta: {
      kicker: "당신의 여정은 퀘스트로 시작됩니다",
      titleLine1: "당신의 여정. 당신의 퀘스트.",
      titleAccent: "당신의 경험.",
      btnExplore: "OQX 탐색하기",
      btnDash: "멤버 대시보드 입장",
    },
    modal: {
      titleRegister: "OQX 온체인 활성화",
      titleConnect: "OQX 대시보드 연결",
      enterDashboard: "연결 후 대시보드 입장",
      activateBtn: "온체인 입장 활성화 ($25 USDT)",
    },
  },

  tr: {
    nav: {
      home: "ANA SAYFA",
      about: "HAKKINDA",
      ecosystem: "EKOSİSTEM",
      howItWorks: "NASIL ÇALIŞIR",
      technology: "TEKNOLOJİ",
      roadmap: "YOL HARİTASI",
      transparency: "ŞEFFAFLIK",
      docs: "BELGELER",
      community: "TOPLULUK",
      faq: "SSS",
      connectWallet: "Cüzdan Bağla",
      dashboard: "Panel",
      getStarted: "Başla",
      disconnect: "Bağlantıyı Kes",
    },
    hero: {
      eyebrow: "OQX AĞI",
      h1Line1: "Tek Arayış.",
      h1Line2Prefix: "Sonsuz",
      h1Line2Accent: "Deneyim.",
      copy: "Web3, blokzincir inovasyonu ve birlikte öğrenmek, bağlanmak ve büyümek için kurulmuş küresel bir topluluk için bağlantılı dijital ekosistem.",
      ctaExplore: "OQX'i Keşfet",
      ctaGetStarted: "Başla ($25)",
      ctaDashboard: "Panele Gir",
      ctaVision: "Vizyonu Keşfet",
      footnote: "TEK AĞ. BİRÇOK OLASILIK. ORTAK BİR DENEYİM.",
    },
    features: [
      { label: "Küresel Topluluk", value: "Bağlan ve İş Birliği Yap" },
      { label: "Web3 ve Blokzincir", value: "İnovasyonu Keşfet" },
      { label: "İlkemiz", value: "Önce Şeffaflık" },
      { label: "Tek Ekosistem", value: "Dört Bağlantılı Katman" },
    ],
    about: {
      kicker: "OQX AĞI HAKKINDA",
      titleLine1: "Anla. Katıl.",
      titleAccent: "Birlikte Büyü.",
      cta: "Vizyonumuzu Keşfet",
    },
    ecosystem: {
      kicker: "OQX EKOSİSTEMİNİ KEŞFET",
      titleLine1: "Dört Güçlü Katman.",
      titleAccent: "Tek Birleşik Ağ.",
      exploreLayer: "Katmanı keşfet →",
    },
    how: {
      kicker: "OQX NASIL ÇALIŞIR",
      titlePrefix: "Basit. Şeffaf.",
      titleAccent: "Güçlü.",
    },
    tech: {
      kicker: "TEKNOLOJİMİZ",
      titleLine1: "Blokzincir Üzerine Kurulu.",
      titlePrefix: "Gücünü",
      titleAccent: "İnovasyondan Alır.",
    },
    roadmap: {
      kicker: "ÖNÜMÜZDEKİ YOL",
      titlePrefix: "OQX",
      titleAccent: "Yol Haritası.",
    },
    transparency: {
      kicker: "AÇIK. DOĞRULANMIŞ. ŞEFFAF.",
      titlePrefix: "Şeffaflık",
      titleAccent: "Önemlidir.",
      copyBtn: "Adresi Kopyala",
      copiedBtn: "Kopyalandı ✓",
      explorerBtn: "Gezgini Aç ↗",
      confirmed: "Onaylandı",
    },
    docs: {
      kicker: "OQX BİLGİ VE BELGELER",
      titlePrefix: "Dokümantasyon",
      titleAccent: "Merkezi.",
    },
    community: {
      joinTitle: "Küresel Topluluğumuza Katılın",
      joinBtn: "OQX Ağına Katıl",
      joinBtnDash: "Üye Panelini Aç",
      supportTitle: "Topluluk Desteği",
      supportLink: "İletişim ve Destek",
    },
    faq: {
      kicker: "SIKÇA SORULAN SORULAR",
      titleLine1: "Bilmeniz gereken",
      titleAccent: "her şey.",
    },
    finalCta: {
      kicker: "YOLCULUĞUNUZ BİR ARAYIŞLA BAŞLAR",
      titleLine1: "Yolculuğunuz. Arayışınız.",
      titleAccent: "Deneyiminiz.",
      btnExplore: "OQX'i Keşfet",
      btnDash: "Üye Paneline Gir",
    },
    modal: {
      titleRegister: "OQX Zincir Üstü Aktivasyon",
      titleConnect: "OQX Paneline Bağlan",
      enterDashboard: "Bağlan ve Panele Gir",
      activateBtn: "Zincir Üstü Girişi Etkinleştir ($25 USDT)",
    },
  },

  vi: {
    nav: {
      home: "TRANG CHỦ",
      about: "GIỚI THIỆU",
      ecosystem: "HỆ SINH THÁI",
      howItWorks: "CÁCH HOẠT ĐỘNG",
      technology: "CÔNG NGHỆ",
      roadmap: "LỘ TRÌNH",
      transparency: "MINH BẠCH",
      docs: "TÀI LIỆU",
      community: "CỘNG ĐỒNG",
      faq: "HỎI ĐÁP",
      connectWallet: "Kết nối ví",
      dashboard: "Bảng điều khiển",
      getStarted: "Bắt đầu",
      disconnect: "Ngắt kết nối",
    },
    hero: {
      eyebrow: "MẠNG LƯỚI OQX",
      h1Line1: "Một Hành Trình.",
      h1Line2Prefix: "Trải Nghiệm",
      h1Line2Accent: "Vô Tận.",
      copy: "Hệ sinh thái số kết nối cho Web3, đổi mới blockchain và cộng đồng toàn cầu cùng nhau học hỏi, kết nối và phát triển.",
      ctaExplore: "Khám phá OQX",
      ctaGetStarted: "Bắt đầu ($25)",
      ctaDashboard: "Vào bảng điều khiển",
      ctaVision: "Khám phá tầm nhìn",
      footnote: "MỘT MẠNG LƯỚI. NHIỀU KHẢ NĂNG. TRẢI NGHIỆM CHUNG.",
    },
    features: [
      { label: "Cộng đồng toàn cầu", value: "Kết nối & Hợp tác" },
      { label: "Web3 & Blockchain", value: "Khám phá đổi mới" },
      { label: "Nguyên tắc cốt lõi", value: "Minh bạch hàng đầu" },
      { label: "Một hệ sinh thái", value: "Bốn lớp kết nối" },
    ],
    about: {
      kicker: "VỀ MẠNG LƯỚI OQX",
      titleLine1: "Hiểu rõ. Tham gia.",
      titleAccent: "Cùng phát triển.",
      cta: "Khám phá tầm nhìn",
    },
    ecosystem: {
      kicker: "KHÁM PHÁ HỆ SINH THÁI OQX",
      titleLine1: "Bốn lớp mạnh mẽ.",
      titleAccent: "Một mạng lưới thống nhất.",
      exploreLayer: "Khám phá lớp →",
    },
    how: {
      kicker: "CÁCH OQX HOẠT ĐỘNG",
      titlePrefix: "Đơn giản. Minh bạch.",
      titleAccent: "Mạnh mẽ.",
    },
    tech: {
      kicker: "CÔNG NGHỆ CỦA CHÚNG TÔI",
      titleLine1: "Xây dựng trên Blockchain.",
      titlePrefix: "Thúc đẩy bởi",
      titleAccent: "Đổi mới.",
    },
    roadmap: {
      kicker: "CHẶNG ĐƯỜNG PHÍA TRƯỚC",
      titlePrefix: "Lộ trình",
      titleAccent: "OQX.",
    },
    transparency: {
      kicker: "MỞ. ĐÃ XÁC MINH. MINH BẠCH.",
      titlePrefix: "Minh bạch",
      titleAccent: "là cốt lõi.",
      copyBtn: "Sao chép địa chỉ",
      copiedBtn: "Đã sao chép ✓",
      explorerBtn: "Xem Explorer ↗",
      confirmed: "Đã xác nhận",
    },
    docs: {
      kicker: "KIẾN THỨC & TÀI LIỆU OQX",
      titlePrefix: "Trung tâm",
      titleAccent: "Tài liệu.",
    },
    community: {
      joinTitle: "Tham gia Cộng đồng Toàn cầu",
      joinBtn: "Tham gia Mạng lưới OQX",
      joinBtnDash: "Mở bảng điều khiển",
      supportTitle: "Hỗ trợ cộng đồng",
      supportLink: "Liên hệ & Hỗ trợ",
    },
    faq: {
      kicker: "CÂU HỎI THƯỜNG GẶP",
      titleLine1: "Mọi điều bạn",
      titleAccent: "cần biết.",
    },
    finalCta: {
      kicker: "HÀNH TRÌNH CỦA BẠN BẮT ĐẦU TỪ MỘT KHÁM PHÁ",
      titleLine1: "Hành trình của bạn. Sứ mệnh của bạn.",
      titleAccent: "Trải nghiệm của bạn.",
      btnExplore: "Khám phá OQX",
      btnDash: "Vào bảng điều khiển",
    },
    modal: {
      titleRegister: "Kích hoạt On-Chain OQX",
      titleConnect: "Kết nối Bảng điều khiển OQX",
      enterDashboard: "Kết nối & Vào bảng điều khiển",
      activateBtn: "Kích hoạt tham gia On-Chain ($25 USDT)",
    },
  },

  it: {
    nav: {
      home: "HOME",
      about: "CHI SIAMO",
      ecosystem: "ECOSISTEMA",
      howItWorks: "COME FUNZIONA",
      technology: "TECNOLOGIA",
      roadmap: "ROADMAP",
      transparency: "TRASPARENZA",
      docs: "DOCUMENTI",
      community: "COMMUNITY",
      faq: "FAQ",
      connectWallet: "Connetti Wallet",
      dashboard: "Dashboard",
      getStarted: "Inizia",
      disconnect: "Disconnetti",
    },
    hero: {
      eyebrow: "RETE OQX",
      h1Line1: "Una Ricerca.",
      h1Line2Prefix: "Esperienza",
      h1Line2Accent: "Infinita.",
      copy: "Un ecosistema digitale connesso per Web3, innovazione blockchain e una community globale costruita per imparare, connettersi e crescere insieme.",
      ctaExplore: "Esplora OQX",
      ctaGetStarted: "Inizia ($25)",
      ctaDashboard: "Apri Dashboard",
      ctaVision: "Scopri la Visione",
      footnote: "UNA RETE. MOLTE POSSIBILITÀ. UN'ESPERIENZA CONDIVISA.",
    },
    features: [
      { label: "Community Globale", value: "Connetti e Collabora" },
      { label: "Web3 e Blockchain", value: "Esplora l'Innovazione" },
      { label: "Il Nostro Principio", value: "Trasparenza Prima di Tutto" },
      { label: "Un Ecosistema", value: "Quattro Livelli Connessi" },
    ],
    about: {
      kicker: "INFORMAZIONI SU OQX NETWORK",
      titleLine1: "Comprendi. Partecipa.",
      titleAccent: "Cresci Insieme.",
      cta: "Scopri la Nostra Visione",
    },
    ecosystem: {
      kicker: "SCOPRI L'ECOSISTEMA OQX",
      titleLine1: "Quattro Livelli Potenti.",
      titleAccent: "Una Rete Unificata.",
      exploreLayer: "Esplora livello →",
    },
    how: {
      kicker: "COME FUNZIONA OQX",
      titlePrefix: "Semplice. Trasparente.",
      titleAccent: "Potente.",
    },
    tech: {
      kicker: "LA NOSTRA TECNOLOGIA",
      titleLine1: "Costruita su Blockchain.",
      titlePrefix: "Alimentata da",
      titleAccent: "Innovazione.",
    },
    roadmap: {
      kicker: "LA STRADA AVANTI",
      titlePrefix: "La Roadmap",
      titleAccent: "OQX.",
    },
    transparency: {
      kicker: "APERTO. VERIFICATO. INFORMATO.",
      titlePrefix: "La Trasparenza",
      titleAccent: "Conta.",
      copyBtn: "Copia Indirizzo",
      copiedBtn: "Copiato ✓",
      explorerBtn: "Vedi Explorer ↗",
      confirmed: "Confermato",
    },
    docs: {
      kicker: "CONOSCENZA E DOCUMENTI OQX",
      titlePrefix: "Centro",
      titleAccent: "Documentazione.",
    },
    community: {
      joinTitle: "Unisciti alla Nostra Community Globale",
      joinBtn: "Unisciti a OQX Network",
      joinBtnDash: "Apri Dashboard Membri",
      supportTitle: "Supporto Community",
      supportLink: "Contatti e Supporto",
    },
    faq: {
      kicker: "DOMANDE FREQUENTI",
      titleLine1: "Tutto ciò che",
      titleAccent: "devi sapere.",
    },
    finalCta: {
      kicker: "IL TUO VIAGGIO INIZIA CON UNA RICERCA",
      titleLine1: "Il Tuo Viaggio. La Tua Ricerca.",
      titleAccent: "La Tua Esperienza.",
      btnExplore: "Esplora OQX",
      btnDash: "Apri Dashboard Membri",
    },
    modal: {
      titleRegister: "Attivazione On-Chain OQX",
      titleConnect: "Connetti alla Dashboard OQX",
      enterDashboard: "Connetti e Apri Dashboard",
      activateBtn: "Attiva Ingresso On-Chain ($25 USDT)",
    },
  },

  th: {
    nav: {
      home: "หน้าแรก",
      about: "เกี่ยวกับเรา",
      ecosystem: "ระบบนิเวศ",
      howItWorks: "วิธีการทำงาน",
      technology: "เทคโนโลยี",
      roadmap: "แผนงาน",
      transparency: "ความโปร่งใส",
      docs: "เอกสาร",
      community: "ชุมชน",
      faq: "คำถามที่พบบ่อย",
      connectWallet: "เชื่อมต่อกระเป๋าเงิน",
      dashboard: "แดชบอร์ด",
      getStarted: "เริ่มต้นใช้งาน",
      disconnect: "ยกเลิกการเชื่อมต่อ",
    },
    hero: {
      eyebrow: "เครือข่าย OQX",
      h1Line1: "หนึ่งภารกิจ",
      h1Line2Prefix: "ประสบการณ์",
      h1Line2Accent: "ไร้ขีดจำกัด",
      copy: "ระบบนิเวศดิจิทัลที่เชื่อมโยงสำหรับ Web3 นวัตกรรมบล็อกเชน และชุมชนระดับโลกที่สร้างขึ้นเพื่อเรียนรู้ เชื่อมต่อ และเติบโตไปด้วยกัน",
      ctaExplore: "สำรวจ OQX",
      ctaGetStarted: "เริ่มต้น ($25)",
      ctaDashboard: "เข้าสู่แดชบอร์ด",
      ctaVision: "ค้นพบวิสัยทัศน์",
      footnote: "หนึ่งเครือข่าย หลายความเป็นไปได้ ประสบการณ์ร่วมกัน",
    },
    features: [
      { label: "ชุมชนระดับโลก", value: "เชื่อมต่อและร่วมมือ" },
      { label: "Web3 และบล็อกเชน", value: "สำรวจนวัตกรรม" },
      { label: "หลักการของเรา", value: "ความโปร่งใสมาก่อน" },
      { label: "หนึ่งระบบนิเวศ", value: "สี่เลเยอร์ที่เชื่อมโยงกัน" },
    ],
    about: {
      kicker: "เกี่ยวกับเครือข่าย OQX",
      titleLine1: "เข้าใจ มีส่วนร่วม",
      titleAccent: "เติบโตไปด้วยกัน",
      cta: "ค้นพบวิสัยทัศน์ของเรา",
    },
    ecosystem: {
      kicker: "สำรวจระบบนิเวศ OQX",
      titleLine1: "สี่เลเยอร์อันทรงพลัง",
      titleAccent: "หนึ่งเครือข่ายเดียว",
      exploreLayer: "สำรวจเลเยอร์ →",
    },
    how: {
      kicker: "วิธีการทำงานของ OQX",
      titlePrefix: "เรียบง่าย โปร่งใส",
      titleAccent: "ทรงพลัง",
    },
    tech: {
      kicker: "เทคโนโลยีของเรา",
      titleLine1: "สร้างบนบล็อกเชน",
      titlePrefix: "ขับเคลื่อนด้วย",
      titleAccent: "นวัตกรรม",
    },
    roadmap: {
      kicker: "เส้นทางข้างหน้า",
      titlePrefix: "แผนงาน",
      titleAccent: "OQX",
    },
    transparency: {
      kicker: "เปิดกว้าง ตรวจสอบได้ โปร่งใส",
      titlePrefix: "ความโปร่งใส",
      titleAccent: "คือสิ่งสำคัญ",
      copyBtn: "คัดลอกที่อยู่",
      copiedBtn: "คัดลอกแล้ว ✓",
      explorerBtn: "ดูบน Explorer ↗",
      confirmed: "ยืนยันแล้ว",
    },
    docs: {
      kicker: "ความรู้และเอกสาร OQX",
      titlePrefix: "ศูนย์รวม",
      titleAccent: "เอกสาร",
    },
    community: {
      joinTitle: "เข้าร่วมชุมชนระดับโลกของเรา",
      joinBtn: "เข้าร่วมเครือข่าย OQX",
      joinBtnDash: "เปิดแดชบอร์ดสมาชิก",
      supportTitle: "การสนับสนุนชุมชน",
      supportLink: "ติดต่อและช่วยเหลือ",
    },
    faq: {
      kicker: "คำถามที่พบบ่อย",
      titleLine1: "ทุกสิ่งที่คุณ",
      titleAccent: "ควรรู้",
    },
    finalCta: {
      kicker: "การเดินทางของคุณเริ่มต้นด้วยการค้นหา",
      titleLine1: "การเดินทางของคุณ ภารกิจของคุณ",
      titleAccent: "ประสบการณ์ของคุณ",
      btnExplore: "สำรวจ OQX",
      btnDash: "เข้าสู่แดชบอร์ดสมาชิก",
    },
    modal: {
      titleRegister: "เปิดใช้งาน OQX บนเชน",
      titleConnect: "เชื่อมต่อแดชบอร์ด OQX",
      enterDashboard: "เชื่อมต่อและเข้าสู่แดชบอร์ด",
      activateBtn: "เปิดใช้งานบนเชน ($25 USDT)",
    },
  },

  fa: {
    nav: {
      home: "خانه",
      about: "درباره ما",
      ecosystem: "اکوسیستم",
      howItWorks: "نحوه عملکرد",
      technology: "فناوری",
      roadmap: "نقشه راه",
      transparency: "شفافیت",
      docs: "مستندات",
      community: "جامعه",
      faq: "سوالات متداول",
      connectWallet: "اتصال کیف پول",
      dashboard: "داشبورد",
      getStarted: "شروع کنید",
      disconnect: "قطع اتصال",
    },
    hero: {
      eyebrow: "شبکه OQX",
      h1Line1: "یک جستجو.",
      h1Line2Prefix: "تجربه‌ای",
      h1Line2Accent: "بی‌نهایت.",
      copy: "یک اکوسیستم دیجیتال متصل برای وب۳، نوآوری بلاکچین و جامعه‌ای جهانی برای یادگیری، ارتباط و رشد مشترک.",
      ctaExplore: "کاوش در OQX",
      ctaGetStarted: "شروع کنید ($25)",
      ctaDashboard: "ورود به داشبورد",
      ctaVision: "کشف چشم‌انداز",
      footnote: "یک شبکه. امکانات بی‌شمار. یک تجربه مشترک.",
    },
    features: [
      { label: "جامعه جهانی", value: "ارتباط و همکاری" },
      { label: "وب۳ و بلاکچین", value: "کشف نوآوری" },
      { label: "اصل ما", value: "شفافیت در اولویت" },
      { label: "یک اکوسیستم", value: "چهار لایه متصل" },
    ],
    about: {
      kicker: "درباره شبکه OQX",
      titleLine1: "بفهمید. مشارکت کنید.",
      titleAccent: "با هم رشد کنید.",
      cta: "چشم‌انداز ما را ببینید",
    },
    ecosystem: {
      kicker: "اکوسیستم OQX را کشف کنید",
      titleLine1: "چهار لایه قدرتمند.",
      titleAccent: "یک شبکه یکپارچه.",
      exploreLayer: "مشاهده لایه ←",
    },
    how: {
      kicker: "OQX چگونه کار می‌کند",
      titlePrefix: "ساده. شفاف.",
      titleAccent: "قدرتمند.",
    },
    tech: {
      kicker: "فناوری ما",
      titleLine1: "ساخته‌شده بر بلاکچین.",
      titlePrefix: "با نیروی",
      titleAccent: "نوآوری.",
    },
    roadmap: {
      kicker: "مسیر پیش رو",
      titlePrefix: "نقشه راه",
      titleAccent: "OQX.",
    },
    transparency: {
      kicker: "باز. تاییدشده. شفاف.",
      titlePrefix: "شفافیت",
      titleAccent: "مهم است.",
      copyBtn: "کپی آدرس",
      copiedBtn: "کپی شد ✓",
      explorerBtn: "مشاهده اکسپلورر ↗",
      confirmed: "تایید شد",
    },
    docs: {
      kicker: "دانش و مستندات OQX",
      titlePrefix: "مرکز",
      titleAccent: "مستندات.",
    },
    community: {
      joinTitle: "به جامعه جهانی ما بپیوندید",
      joinBtn: "عضویت در شبکه OQX",
      joinBtnDash: "باز کردن داشبورد اعضا",
      supportTitle: "پشتیبانی جامعه",
      supportLink: "تماس و پشتیبانی",
    },
    faq: {
      kicker: "سوالات متداول",
      titleLine1: "هر آنچه باید",
      titleAccent: "بدانید.",
    },
    finalCta: {
      kicker: "سفر شما با یک جستجو آغاز می‌شود",
      titleLine1: "سفر شما. جستجوی شما.",
      titleAccent: "تجربه شما.",
      btnExplore: "کاوش در OQX",
      btnDash: "ورود به داشبورد اعضا",
    },
    modal: {
      titleRegister: "فعال‌سازی آن‌چین OQX",
      titleConnect: "اتصال به داشبورد OQX",
      enterDashboard: "اتصال و ورود به داشبورد",
      activateBtn: "فعال‌سازی ورود آن‌چین ($25 USDT)",
    },
  },

  sw: {
    nav: {
      home: "NYUMBANI",
      about: "KUHUSU",
      ecosystem: "MFUMO",
      howItWorks: "INAVYOFANYA KAZI",
      technology: "TEKNOLOJIA",
      roadmap: "RAMANI YA NJIA",
      transparency: "UWAZI",
      docs: "NYARAKA",
      community: "JAMII",
      faq: "MASWALI",
      connectWallet: "Unganisha Pochi",
      dashboard: "Dashibodi",
      getStarted: "Anza Sasa",
      disconnect: "Tenganisha",
    },
    hero: {
      eyebrow: "MTANDAO WA OQX",
      h1Line1: "Safari Moja.",
      h1Line2Prefix: "Uzoefu",
      h1Line2Accent: "Usio na Kikomo.",
      copy: "Mfumo wa kidijitali uliounganishwa kwa Web3, ubunifu wa blockchain na jamii ya kimataifa iliyojengwa kujifunza, kuungana na kukua pamoja.",
      ctaExplore: "Chunguza OQX",
      ctaGetStarted: "Anza ($25)",
      ctaDashboard: "Ingia Dashibodi",
      ctaVision: "Gundua Maono",
      footnote: "MTANDAO MMOJA. UWEZEKANO MWINGI. UZOEFU WA PAMOJA.",
    },
    features: [
      { label: "Jamii ya Kimataifa", value: "Ungana na Shirikiana" },
      { label: "Web3 & Blockchain", value: "Chunguza Ubunifu" },
      { label: "Kanuni Yetu", value: "Uwazi Kwanza" },
      { label: "Mfumo Mmoja", value: "Tabaka Nne Zilizounganishwa" },
    ],
    about: {
      kicker: "KUHUSU MTANDAO WA OQX",
      titleLine1: "Elewa. Shiriki.",
      titleAccent: "Kua Pamoja.",
      cta: "Gundua Maono Yetu",
    },
    ecosystem: {
      kicker: "GUNDUA MFUMO WA OQX",
      titleLine1: "Tabaka Nne Zenye Nguvu.",
      titleAccent: "Mtandao Mmoja Uliounganishwa.",
      exploreLayer: "Chunguza tabaka →",
    },
    how: {
      kicker: "OQX INAVYOFANYA KAZI",
      titlePrefix: "Rahisi. Uwazi.",
      titleAccent: "Yenye Nguvu.",
    },
    tech: {
      kicker: "TEKNOLOJIA YETU",
      titleLine1: "Imejengwa Juu ya Blockchain.",
      titlePrefix: "Inaendeshwa na",
      titleAccent: "Ubunifu.",
    },
    roadmap: {
      kicker: "NJIA ILIYOKO MBELE",
      titlePrefix: "Ramani ya",
      titleAccent: "OQX.",
    },
    transparency: {
      kicker: "WAZI. IMETHIBITISHWA. YA KUELEWEKA.",
      titlePrefix: "Uwazi",
      titleAccent: "Ni Muhimu.",
      copyBtn: "Nakili Anwani",
      copiedBtn: "Imenakiliwa ✓",
      explorerBtn: "Tazama Explorer ↗",
      confirmed: "Imethibitishwa",
    },
    docs: {
      kicker: "MAARIFA NA NYARAKA ZA OQX",
      titlePrefix: "Kituo cha",
      titleAccent: "Nyaraka.",
    },
    community: {
      joinTitle: "Jiunge na Jamii Yetu ya Kimataifa",
      joinBtn: "Jiunge na Mtandao wa OQX",
      joinBtnDash: "Fungua Dashibodi ya Wanachama",
      supportTitle: "Msaada wa Jamii",
      supportLink: "Mawasiliano na Msaada",
    },
    faq: {
      kicker: "MASWALI YANAYOULIZWA MARA KWA MARA",
      titleLine1: "Kila kitu unachohitaji",
      titleAccent: "kujua.",
    },
    finalCta: {
      kicker: "SAFARI YAKO INAANZA NA HATUA MOJA",
      titleLine1: "Safari Yako. Lengo Lako.",
      titleAccent: "Uzoefu Wako.",
      btnExplore: "Chunguza OQX",
      btnDash: "Ingia Dashibodi ya Wanachama",
    },
    modal: {
      titleRegister: "Uanzishaji wa On-Chain OQX",
      titleConnect: "Unganisha na Dashibodi ya OQX",
      enterDashboard: "Unganisha & Ingia Dashibodi",
      activateBtn: "Washa Kiingilio cha On-Chain ($25 USDT)",
    },
  },
};

export function getTranslations(lang: LangCode): LandingTranslations {
  if (lang === "en") return EN;
  return mergeTranslations(EN, OVERRIDES[lang]);
}
