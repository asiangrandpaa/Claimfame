import type { Metadata } from "next";
import Link from "next/link";
import { DocPage } from "@/components/Doc";
import { MAX_CHARGE, MIN_NEW, MIN_RAISE, TOP_PREMIUM } from "@/lib/rank";
import { PAYMENT_PROVIDER, SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "FAQ · claimfame.lol",
  description: `How ${SITE.name} works: what a rank costs, how #1 is decided, what you can list, and how payments and refunds work.`,
};

type Faq = { q: string; a: string; links: { href: string; label: string }[] };

// Answers are plain text so the same words feed the page and the FAQ structured data for search engines.
const FAQS: Faq[] = [
  {
    q: `What is ${SITE.name}?`,
    a: `A public leaderboard for creators and businesses where rank is simply what's been paid. No algorithm, no follower counts, no ads. Paste a profile or website, pay, and sit above everyone who paid less.`,
    links: [
      { href: "/", label: "The board" },
      { href: "/rules", label: "Rules" },
    ],
  },
  {
    q: "How does it work?",
    a: `Paste an Instagram, YouTube, TikTok, or X profile, or any website link. Pick a category, choose your amount, and pay. When the payment is confirmed, the listing goes live at the rank that amount reaches.`,
    links: [
      { href: "/", label: "Claim a rank" },
      { href: "/rules", label: "Rules" },
    ],
  },
  {
    q: "How much does a rank cost?",
    a: `A new listing starts at $${MIN_NEW}, in whole US dollars, up to $${MAX_CHARGE.toLocaleString("en-US")} per payment. Taking #1 costs at least $${TOP_PREMIUM} more than the current #1. Paying less still gets you on the board at whatever rank your amount reaches. Checkout may show your local currency and add taxes or fees, and the final total is always shown before you pay.`,
    links: [{ href: "/rules", label: "How ranking works" }],
  },
  {
    q: "How do I get #1?",
    a: `Pay at least $${TOP_PREMIUM} more than whoever is #1 on that board. On All-time, that's the highest total ever paid for a listing. On Today, it's the most anyone has paid since midnight UTC. Every category also has its own #1, so you can lead a category without leading the whole board.`,
    links: [
      { href: "/", label: "All-time #1" },
      { href: "/?tab=today", label: "Today's #1" },
    ],
  },
  {
    q: "What's the difference between All-time, Today, and categories?",
    a: `They're different views of the same payments. All-time counts everything ever paid for a listing and never expires. Today counts only what's been paid since midnight UTC and resets every day. Categories rank each niche from #1 using the same totals. One payment counts on all of them at once.`,
    links: [
      { href: "/", label: "All-time" },
      { href: "/?tab=today", label: "Today" },
      { href: "/rules", label: "Categories" },
    ],
  },
  {
    q: "What are fan wars?",
    a: `Head-to-head battles like Messi vs Ronaldo or Virat vs Rohit. Each side is a listing on the board, so backing a side is a normal claim: your dollars add to that person's total and rank, and the side with more backing leads. They're fan-made, and nobody listed is involved with claimfame.`,
    links: [{ href: "/vs", label: "Fan wars" }],
  },
  {
    q: "Can I raise my rank later?",
    a: `Yes. Paste the same link again and choose a higher total. It has to be at least $${MIN_RAISE} above where you are now, and checkout only charges the difference, never the full amount again.`,
    links: [{ href: "/rules", label: "Rules" }],
  },
  {
    q: "Can I list someone else?",
    a: `Yes. Fans can pay to push their favourite creator or business up, and every payment adds to that listing's total. Being listed doesn't mean the creator or business is involved with claimfame. Anyone listed can ask to be removed, and removed listings aren't refunded, so keep that in mind before paying for someone else.`,
    links: [
      { href: "/remove", label: "Remove a listing" },
      { href: "/terms", label: "Terms" },
    ],
  },
  {
    q: "What can I list?",
    a: `Public Instagram, YouTube, TikTok, and X profiles, and any website, app, or product. On sites that host many products, like GitHub, the App Store, or Product Hunt, each product is its own listing. Not allowed: chat and invite links (Telegram, WhatsApp, Discord and similar), link shorteners, adult content, gambling, scams, impersonation, and anything illegal. Tracking codes are stripped from links.`,
    links: [{ href: "/rules", label: "What you can list" }],
  },
  {
    q: "How do categories work?",
    a: `Whoever lists something first picks its category, and that category sticks. Creators and businesses each have their own list. Each category ranks from #1, and taking a category's #1 costs at least $${TOP_PREMIUM} more than its current leader. If a listing is in the wrong category, email us and we'll fix it.`,
    links: [
      { href: "/rules", label: "All categories" },
      { href: "/contact", label: "Contact" },
    ],
  },
  {
    q: "How do I pay?",
    a: `Checkout is run by ${PAYMENT_PROVIDER.name}. Before you go there, you confirm the rank and price and agree to the Terms. Your card or bank details go to ${PAYMENT_PROVIDER.name}, never to us, and your receipt comes from them. No account needed.`,
    links: [
      { href: "/privacy", label: "Privacy Policy" },
      { href: "/terms", label: "Terms" },
    ],
  },
  {
    q: "Are payments refundable?",
    a: `Payments are final. Being outranked, the Today board resetting, or fewer clicks than you hoped for don't qualify for a refund. We will refund you if you were charged twice, if your payment never reached the board, if we charged the wrong amount, or if we removed a listing by mistake. Email us within 7 days.`,
    links: [{ href: "/refunds", label: "Refund Policy" }],
  },
  {
    q: "What happens if someone else pays while I'm checking out?",
    a: `Your rank is set when your payment is confirmed. If someone paid more in the meantime, your amount still counts in full; you just land wherever that amount reaches at that moment, which may be a spot lower than you aimed for.`,
    links: [{ href: "/terms", label: "Terms" }],
  },
  {
    q: "What do I get after paying?",
    a: `Your listing goes live on the board with its own page showing its ranks, clicks, and when it was listed. You also get a rank card to share, showing your category rank and your overall rank.`,
    links: [{ href: "/", label: "See the board" }],
  },
  {
    q: "Do ranks expire?",
    a: `All-time ranks never expire; only someone paying more can move you down. Today's ranks reset at midnight UTC every day.`,
    links: [
      { href: "/", label: "All-time" },
      { href: "/?tab=today", label: "Today" },
    ],
  },
  {
    q: "Are the clicks and the online count real?",
    a: `Yes. The online count is the number of tabs open on the site right now. A click is counted each time someone opens a listing from the board, and known bots and link previews are skipped. We don't record who clicked.`,
    links: [{ href: "/privacy", label: "Privacy Policy" }],
  },
  {
    q: "Who runs claimfame?",
    a: `${SITE.operator}, an individual based in ${SITE.location}. No investors, no ads, no data sales.`,
    links: [
      { href: "/contact", label: "Contact" },
      { href: "/terms", label: "Terms" },
    ],
  },
  {
    q: "How do I contact you or report a listing?",
    a: `Email ${SITE.email} for questions, refunds, category fixes, or to report a listing. If you're listed and want off the board, use the removal page.`,
    links: [
      { href: "/contact", label: "Contact" },
      { href: "/remove", label: "Remove a listing" },
      { href: "/privacy", label: "Privacy Policy" },
    ],
  },
];

const structuredData = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: FAQS.map((f) => ({
    "@type": "Question",
    name: f.q,
    acceptedAnswer: { "@type": "Answer", text: f.a },
  })),
};

export default function FaqPage() {
  return (
    <DocPage
      eyebrow="GOOD QUESTIONS"
      title="FAQ"
      intro={
        <p>
          Everything people ask before they claim a spot. If anything here disagrees with the{" "}
          <Link href="/rules" className="text-accent-fg hover:underline">
            Rules
          </Link>{" "}
          or{" "}
          <Link href="/terms" className="text-accent-fg hover:underline">
            Terms
          </Link>
          , those win.
        </p>
      }
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, "\\u003c") }}
      />
      <ol className="mt-10 border-t border-line">
        {FAQS.map((f, i) => (
          <li key={f.q} id={`q${i + 1}`} className="scroll-mt-24 border-b border-line py-7">
            <h2 className="flex gap-3 font-display text-xl font-medium tracking-tight text-text">
              <span className="num mt-[3px] shrink-0 text-sm text-accent-fg/70">{String(i + 1).padStart(2, "0")}</span>
              {f.q}
            </h2>
            <p className="mt-3 pl-8">{f.a}</p>
            <p className="mt-3 flex flex-wrap gap-x-2 pl-8 text-sm">
              {f.links.map((l, j) => (
                <span key={l.href + l.label} className="flex gap-2">
                  {j > 0 && <span className="text-faint">·</span>}
                  <Link href={l.href} className="text-accent-fg hover:underline">
                    {l.label}
                  </Link>
                </span>
              ))}
            </p>
          </li>
        ))}
      </ol>
    </DocPage>
  );
}
