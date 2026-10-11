import type { Metadata, Viewport } from "next";
import { Inter, Space_Grotesk } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { PREVIEW, SITE } from "@/lib/site";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const space = Space_Grotesk({
  variable: "--font-space",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: "claimfame.lol — Pay to rank on the public leaderboard",
  description:
    "claimfame is a public leaderboard for creators and businesses. Claim your rank, back your favorite creator, and make a little noise.",
  openGraph: {
    title: "claimfame.lol — Pay to rank on the public leaderboard",
    description: "A public leaderboard for creators and businesses. Rank is what's been paid. Nothing else.",
    siteName: "claimfame.lol",
    type: "website",
  },
  // In preview, ask search engines not to index anything (robots.txt also blocks crawling).
  robots: PREVIEW ? { index: false, follow: false, googleBot: { index: false, follow: false } } : undefined,
};

export const viewport: Viewport = {
  themeColor: "#11130f",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

// Apply a saved light theme before first paint, so the page never flashes dark first.
const THEME_SCRIPT = `try{if(localStorage.getItem("theme")==="light"){document.documentElement.dataset.theme="light";document.addEventListener("DOMContentLoaded",function(){var m=document.querySelector('meta[name="theme-color"]');if(m)m.setAttribute("content","#f7f8f2")})}}catch(e){}`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // suppressHydrationWarning: the script below may set data-theme before React hydrates.
    <html lang="en" className={`${inter.variable} ${space.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body className="min-h-dvh">
        {children}
        <Analytics />
      </body>
    </html>
  );
}
