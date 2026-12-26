"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { WagmiProvider } from "wagmi";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { RainbowKitProvider, darkTheme, lightTheme } from "@rainbow-me/rainbowkit";
import "@rainbow-me/rainbowkit/styles.css";
import { wagmiConfig, activeChain } from "@/lib/wagmi";
import { TOP_20_LANGUAGES, type LangCode } from "@/lib/i18n";

type ThemeMode = "dark" | "light";

const ThemeContext = createContext<{
  theme: ThemeMode;
  toggleTheme: () => void;
}>({
  theme: "dark",
  toggleTheme: () => {},
});

const LanguageContext = createContext<{
  lang: LangCode;
  setLang: (code: LangCode) => void;
  isRtl: boolean;
}>({
  lang: "en",
  setLang: () => {},
  isRtl: false,
});

export function useThemeMode() {
  return useContext(ThemeContext);
}

export function useLanguage() {
  return useContext(LanguageContext);
}

export function Providers({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(() => new QueryClient());
  const [theme, setTheme] = useState<ThemeMode>("dark");
  const [lang, setLangState] = useState<LangCode>("en");

  useEffect(() => {
    const saved = typeof window !== "undefined" ? localStorage.getItem("bsc_protocol_theme") : null;
    const initial: ThemeMode = saved === "light" ? "light" : "dark";
    setTheme(initial);
    document.documentElement.setAttribute("data-theme", initial);

    const savedLang = typeof window !== "undefined" ? localStorage.getItem("oqx_lang") : null;
    const valid = TOP_20_LANGUAGES.find((l) => l.code === savedLang);
    const initialLang: LangCode = valid ? valid.code : "en";
    setLangState(initialLang);
    document.documentElement.lang = initialLang;
    document.documentElement.dir = valid?.rtl ? "rtl" : "ltr";
  }, []);

  const setLang = (code: LangCode) => {
    const meta = TOP_20_LANGUAGES.find((l) => l.code === code);
    const next: LangCode = meta ? meta.code : "en";
    setLangState(next);
    if (typeof window !== "undefined") {
      localStorage.setItem("oqx_lang", next);
    }
    document.documentElement.lang = next;
    document.documentElement.dir = meta?.rtl ? "rtl" : "ltr";
  };

  const isRtl = Boolean(TOP_20_LANGUAGES.find((l) => l.code === lang)?.rtl);

  const toggleTheme = () => {
    setTheme((prev) => {
      const next: ThemeMode = prev === "dark" ? "light" : "dark";
      document.documentElement.setAttribute("data-theme", next);
      localStorage.setItem("bsc_protocol_theme", next);
      return next;
    });
  };

  return (
    <LanguageContext.Provider value={{ lang, setLang, isRtl }}>
      <ThemeContext.Provider value={{ theme, toggleTheme }}>
        <WagmiProvider config={wagmiConfig}>
          <QueryClientProvider client={queryClient}>
            <RainbowKitProvider
              initialChain={activeChain}
              modalSize="compact"
              showRecentTransactions={false}
              theme={
                theme === "dark"
                  ? darkTheme({
                      accentColor: "#2563EB",
                      accentColorForeground: "#FFFFFF",
                      borderRadius: "medium",
                      fontStack: "system",
                    })
                  : lightTheme({
                      accentColor: "#2563EB",
                      accentColorForeground: "#FFFFFF",
                      borderRadius: "medium",
                      fontStack: "system",
                    })
              }
            >
              {children}
            </RainbowKitProvider>
          </QueryClientProvider>
        </WagmiProvider>
      </ThemeContext.Provider>
    </LanguageContext.Provider>
  );
}
