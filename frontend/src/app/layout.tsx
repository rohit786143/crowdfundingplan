import type { Metadata } from "next";
import { Inter, Manrope, Outfit, Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/Providers";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  weight: ["400", "500", "600", "700", "800"],
});

const manrope = Manrope({
  subsets: ["latin"],
  variable: "--font-manrope",
  weight: ["400", "500", "600", "700", "800"],
});

const outfit = Outfit({
  subsets: ["latin"],
  variable: "--font-display",
  weight: ["600", "700", "800", "900"],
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

export const metadata: Metadata = {
  title: "OQX Network — One Quest Xperience",
  description:
    "OQX Network — One Quest Xperience. A connected digital ecosystem for learning, community and Web3 exploration on BNB Smart Chain.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      data-theme="dark"
      className={`${inter.variable} ${manrope.variable} ${outfit.variable} ${jakarta.variable} ${jetbrains.variable}`}
    >
      <body className="min-h-screen font-sans antialiased selection:bg-amber-400/25 selection:text-amber-300 overflow-x-hidden">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
