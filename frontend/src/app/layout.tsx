import type { Metadata } from "next";
import { Outfit, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/Providers";

const outfit = Outfit({
  subsets: ["latin"],
  variable: "--font-outfit",
  weight: ["400", "500", "600", "700", "800"],
});

const jetbrains = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains",
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "BSC Protocol (BEP-20 Live) | $25 USDT Crowdfunding",
  description:
    "100% Decentralized Web3 Crypto Crowdfunding Protocol on BNB Smart Chain (BEP-20 USDT).",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${outfit.variable} ${jetbrains.variable}`}>
      <body className="min-h-screen bg-[#FFF5F8] text-[#1E1B2E] font-sans antialiased selection:bg-pink-500/20 selection:text-pink-700 overflow-x-hidden">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
