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
  title: "OQX — One Quest Xperience | Decentralized Web3 Ecosystem on BNB Smart Chain",
  description:
    "OQX (One Quest Xperience) is a non-custodial, smart-contract-driven Web3 community ecosystem on BNB Smart Chain (BEP20) designed for transparent participation and automated execution.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-theme="dark" className={`${outfit.variable} ${jetbrains.variable}`}>
      <body className="min-h-screen font-sans antialiased selection:bg-cyan-500/20 selection:text-cyan-400 overflow-x-hidden">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
