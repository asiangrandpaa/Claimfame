import type { Metadata } from "next";
import { A, DocPage, List, Section } from "@/components/Doc";
import { BUSINESS_CATEGORIES, CREATOR_NICHES } from "@/lib/niches";
import { MAX_CHARGE, MIN_NEW, TOP_PREMIUM } from "@/lib/rank";

export const metadata: Metadata = { title: "Rules · claimfame.lol" };

const Em = ({ children }: { children: React.ReactNode }) => <span className="text-accent-fg">{children}</span>;

export default function RulesPage() {
  return (
    <DocPage
      eyebrow="NO ALGORITHM. NO GATEKEEPERS."
      title="Rules"
      intro={
        <p>
          claimfame is a public leaderboard for creators and businesses. No algorithm, no follower counts, no ads. You
          pay to stand above everyone else. Rank is what&apos;s been paid, nothing else.
        </p>
      }
    >
      <Section title="The boards">
        <p className="mt-4">One payment counts on both boards. They just look at different windows of time.</p>
        <List>
          <li>
            <Em>All-time</Em> is the main board. Rank is everything ever paid for that listing. It never expires.
          </li>
          <li>
            <Em>Today</Em> is the current UTC day, midnight to midnight. Rank is what was paid since midnight UTC. The
            board resets when the next day starts.
          </li>
        </List>
      </Section>

      <Section title="How ranking works">
        <List>
          <li>
            Payments are whole US dollars, $1 at a time, up to ${MAX_CHARGE.toLocaleString("en-US")} per payment. A new
            listing starts at ${MIN_NEW}. Ranks already on the board keep their amount until they raise or get
            outranked.
          </li>
          <li>
            Taking #1 costs at least ${TOP_PREMIUM} more than the current #1. Paying less still puts you on the board at
            whatever rank that amount reaches. Equal amounts stay in the order they were placed, so the older listing
            keeps the higher rank.
          </li>
          <li>
            Taking today&apos;s #1 costs at least ${TOP_PREMIUM} more than the most anyone spent since midnight UTC. One
            payment counts on every board at once: All-time, Today, and its category.
          </li>
          <li>
            Already on the board? Paste the same link or @handle again and raise the rank. The new total must be at
            least $1 above the current one, and checkout only charges the difference.
          </li>
          <li>
            Anyone can list any public creator or business. Fans can pay to push their favourite up. Every payment adds
            to that listing&apos;s total. Being listed doesn&apos;t mean the creator or business is involved with
            claimfame or endorses it.
          </li>
        </List>
      </Section>

      <Section title="What you can list">
        <List>
          <li>
            A creator profile (Instagram, YouTube, TikTok or X) or a business: any product, app, or website. Same
            profile or same site means same listing.
          </li>
          <li>
            On sites that host many products, like GitHub, the App Store, or Product Hunt, each product is its own
            listing.
          </li>
          <li>
            Chat and invite links are not allowed: Telegram, WhatsApp, Discord, and similar. The board is for profiles
            and products, not group chats.
          </li>
          <li>
            Sexual or adult content, gambling, scams, malware, impersonation, profiles of minors, and anything illegal
            are not allowed.
          </li>
          <li>Link shorteners are not allowed. Query parameters and tracking codes are stripped from links.</li>
          <li>
            Listings marked <b className="text-text">Complimentary</b> were placed free by claimfame. They rank by their
            amount like any listing, but nobody paid for them, so they don&apos;t count toward paid totals.
          </li>
        </List>
      </Section>

      <Section title="Categories">
        <p className="mt-4">
          Every category has its own ranking, starting at #1, using the same totals as the main board. Taking #1 in a
          category costs at least ${TOP_PREMIUM} more than that category&apos;s current #1. Whoever lists something
          first picks its category. Wrong category? <A href="/contact">Contact us</A> and we&apos;ll fix it.
        </p>
        <p className="mt-4">
          <b className="text-text">Creators:</b> {CREATOR_NICHES.join(", ")}.
        </p>
        <p className="mt-4">
          <b className="text-text">Businesses:</b> {BUSINESS_CATEGORIES.join(", ")}.
        </p>
      </Section>

      <Section title="After you pay">
        <List>
          <li>
            The listing is public. Tapping it opens the creator&apos;s profile or the business&apos;s website. Your rank
            is set when the payment is confirmed, so if someone else pays first, you may land a spot lower.
          </li>
          <li>
            A completed payment is what claims the rank. Payments are final; see the{" "}
            <A href="/refunds">Refund Policy</A> for the exceptions.
          </li>
          <li>
            Anyone listed can ask to be removed at any time. Removed listings stay off the board, can&apos;t be claimed
            again, and aren&apos;t refunded.
          </li>
          <li>
            Paying means you agree to the <A href="/terms">Terms of Service</A> and{" "}
            <A href="/privacy">Privacy Policy</A>.
          </li>
        </List>
      </Section>
    </DocPage>
  );
}
