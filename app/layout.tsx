import type { Metadata, Viewport } from "next";
import { Inter, Space_Grotesk } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import Script from "next/script";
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
  // Other sites see visits as coming from claimfame.lol (the origin only, never the page path).
  referrer: "strict-origin-when-cross-origin",
  title: "claimfame.lol — Pay to rank on the public leaderboard",
  description:
    "claimfame is a public leaderboard for creators and businesses. Claim your rank, back your favorite creator, and make a little noise.",
  openGraph: {
    title: "claimfame.lol — Pay to rank on the public leaderboard",
    description: "A public leaderboard for creators and businesses. Rank is what's been paid. Nothing else.",
    siteName: "claimfame.lol",
    type: "website",
  },
  // X shows this account on shared claimfame cards.
  twitter: { card: "summary_large_image", site: "@claimfame_", creator: "@claimfame_" },
  // In preview, ask search engines not to index anything (robots.txt also blocks crawling).
  robots: PREVIEW ? { index: false, follow: false, googleBot: { index: false, follow: false } } : undefined,
};

export const viewport: Viewport = {
  themeColor: "#0f1113",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${inter.variable} ${space.variable}`}>
      <head>
        {/* DataFast analytics (datafa.st), installed the way its Next.js guide describes. Sets analytics cookies;
            disclosed in the Privacy Policy. */}
        <Script
          data-website-id="dfid_SZd49HsauhOhuy2uY1rBn"
          data-domain="claimfame.lol"
          src="https://datafa.st/js/script.js"
          strategy="afterInteractive"
        />
      </head>
      <body className="min-h-dvh">
        {children}
        <Analytics />
      </body>
    </html>
  );
}
