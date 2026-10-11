import type { Metadata, Viewport } from "next";
import { Inter, Space_Grotesk } from "next/font/google";
import { paymentsInTestMode, PREVIEW, SITE } from "@/lib/site";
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
  title: "claimfame.lol: a little fame, a lot of audacity",
  description: "A leaderboard for the internet. Back your favorite creator, claim your spot, and make a little noise.",
  // In preview, ask search engines not to index anything (robots.txt also blocks crawling).
  robots: PREVIEW ? { index: false, follow: false, googleBot: { index: false, follow: false } } : undefined,
};

export const viewport: Viewport = {
  themeColor: "#11130f",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${inter.variable} ${space.variable}`}>
      <body className="min-h-dvh">
        {PREVIEW && (
          <p className="bg-accent px-4 py-2 text-center text-xs font-medium text-accent-ink">
            <b className="font-semibold">Preview:</b> claimfame.lol is launching soon.{" "}
            {!process.env.NEXT_PUBLIC_SUPABASE_URL
              ? "Everything here is demo data, and no payments are taken."
              : paymentsInTestMode()
                ? "Payments are in test mode, so no real money is charged."
                : "Early access: payments are live."}
          </p>
        )}
        {children}
      </body>
    </html>
  );
}
