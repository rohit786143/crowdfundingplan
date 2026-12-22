import type { Metadata } from "next";
import { Sora, Plus_Jakarta_Sans, JetBrains_Mono, Playfair_Display } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/Providers";

const sora = Sora({
  subsets: ["latin"],
  variable: "--font-display",
  weight: ["500", "600", "700", "800"],
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
  weight: ["400", "500", "600", "700", "800"],
});

const jetbrains = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains",
  weight: ["400", "500", "600", "700"],
});

const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-accent",
  weight: ["500", "600", "700"],
  style: ["normal", "italic"],
});

export const metadata: Metadata = {
  title: "OQX — One Quest Xperience | Decentralized Web3 Ecosystem on BNB Smart Chain",
  description:
    "OQX (One Quest Xperience) is a non-custodial, smart-contract-driven Web3 community ecosystem on BNB Smart Chain (BEP20).",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      data-theme="dark"
      className={`${sora.variable} ${jakarta.variable} ${jetbrains.variable} ${playfair.variable}`}
    >
      <body className="min-h-screen font-sans antialiased selection:bg-amber-400/25 selection:text-amber-300 overflow-x-hidden">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
