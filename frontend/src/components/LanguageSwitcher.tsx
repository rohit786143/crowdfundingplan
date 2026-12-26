"use client";

import React, { useEffect, useRef, useState } from "react";
import { Check, ChevronDown, Globe } from "lucide-react";
import { TOP_10_LANGUAGES, type LangCode } from "@/lib/i18n";
import { useLanguage } from "@/components/Providers";

interface LanguageSwitcherProps {
  compact?: boolean;
}

export function LanguageSwitcher({ compact = false }: LanguageSwitcherProps) {
  const { lang, setLang } = useLanguage();
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const current = TOP_10_LANGUAGES.find((l) => l.code === lang) ?? TOP_10_LANGUAGES[0];

  useEffect(() => {
    const onClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onClickOutside);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onClickOutside);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  const handleSelect = (code: LangCode) => {
    setLang(code);
    setOpen(false);
  };

  return (
    <div ref={containerRef} className="relative" dir="ltr">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label="Select Language"
        className={`inline-flex items-center gap-1.5 rounded-full border border-[rgba(132,132,211,0.35)] bg-[rgba(12,15,32,0.88)] hover:border-[rgba(0,201,244,0.65)] text-[#f7f8ff] font-bold transition cursor-pointer ${
          compact ? "px-2.5 py-1.5 text-[10px]" : "px-3 py-2 text-[11px]"
        }`}
      >
        <Globe className="w-3.5 h-3.5 text-[#65d7ff] shrink-0" />
        <span>{current.short}</span>
        <ChevronDown
          className={`w-3 h-3 text-[#b2b5c9] transition-transform ${open ? "rotate-180" : ""}`}
        />
      </button>

      {open && (
        <div
          role="listbox"
          aria-label="Languages"
          style={{
            backgroundColor: "#0b0e1f",
            borderColor: "rgba(132, 132, 211, 0.42)",
          }}
          className="absolute right-0 mt-2 w-56 max-h-80 overflow-y-auto rounded-2xl border shadow-[0_24px_60px_rgba(0,0,0,0.85)] p-1.5 z-[300]"
        >
          <div className="px-2.5 py-1.5 text-[9px] font-extrabold tracking-[0.16em] uppercase text-[#858aa6]">
            Select Language (Top 10)
          </div>
          {TOP_10_LANGUAGES.map((item) => {
            const active = item.code === lang;
            return (
              <button
                key={item.code}
                type="button"
                role="option"
                aria-selected={active}
                onClick={() => handleSelect(item.code)}
                className={`w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-xl text-left transition cursor-pointer ${
                  active
                    ? "bg-gradient-to-r from-[#ff3299]/20 via-[#9a3cff]/25 to-[#05c9ef]/20 border border-[#9a3cff]/45 text-white"
                    : "hover:bg-white/[0.06] text-[#d5d8ea] border border-transparent"
                }`}
              >
                <div className="flex items-center gap-2 min-w-0">
                  <span className="inline-flex items-center justify-center w-6 h-5 rounded-md bg-white/[0.07] text-[9px] font-mono font-extrabold text-[#7edfff] shrink-0">
                    {item.short}
                  </span>
                  <div className="min-w-0">
                    <div className="text-xs font-bold leading-tight truncate">{item.nativeName}</div>
                    <div className="text-[9px] text-[#858aa6] leading-tight">
                      {item.englishName}
                    </div>
                  </div>
                </div>
                {active && <Check className="w-3.5 h-3.5 text-[#61e6c2] shrink-0" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
