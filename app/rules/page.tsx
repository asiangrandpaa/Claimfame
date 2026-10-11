import type { Metadata } from "next";
import { A, DocPage, List, Section } from "@/components/Doc";
import { NICHES } from "@/lib/niches";
import { MAX_CHARGE, MIN_NEW, TOP_PREMIUM } from "@/lib/rank";

export const metadata: Metadata = { title: "Rules · claimfame.lol" };

const Em = ({ children }: { children: React.ReactNode }) => <span className="text-accent">{children}</span>;

export default function RulesPage() {
  return (
    <DocPage
      eyebrow="NO ALGORITHM. NO GATEKEEPERS."
      title="Rules"
      intro={
        <p>
          claimfame is a public leaderboard for creators. No algorithm, no follower counts, no ads. You pay to stand
          above everyone else. Rank is what&apos;s been paid, nothing else.
        </p>
      }
    >
      <Section title="The boards">
        <p className="mt-4">One payment counts on both boards. They just look at different windows of time.</p>
        <List>
          <li>
            <Em>All-time</Em> is the main board. Rank is everything ever paid for that creator. It never expires.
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
            payment counts on every board at once, so an amount that would put you within ${TOP_PREMIUM} of #1 on any of
            them isn&apos;t allowed.
          </li>
          <li>
            Already on the board? Paste the same link or @handle again and raise the rank. The new total must be at
            least $1 above the current one, and checkout only charges the difference.
          </li>
          <li>
            Anyone can list any creator. Fans can pay to push their favourite creator up. Every payment adds to that
            creator&apos;s total.
          </li>
        </List>
      </Section>

      <Section title="What you can list">
        <List>
          <li>One Instagram, YouTube, TikTok or X profile per listing. Same platform and handle means same listing.</li>
          <li>
            Chat and invite links are not allowed: Telegram, WhatsApp, Discord, and similar. The board is for creator
            profiles, not group chats.
          </li>
          <li>Profiles with sexual or adult content are not allowed.</li>
          <li>Link shorteners and other websites are not allowed. Query parameters are stripped from links.</li>
        </List>
      </Section>

      <Section title="Niches">
        <p className="mt-4">
          Every niche has its own ranking, starting at #1, using the same totals as the main board. Taking #1 in a niche
          costs at least ${TOP_PREMIUM} more than that niche&apos;s current #1. Whoever lists a creator first picks one
          of {NICHES.length} niches: {NICHES.join(", ")}. Wrong niche? <A href="/contact">Contact us</A> and we&apos;ll
          fix it.
        </p>
      </Section>

      <Section title="After you pay">
        <List>
          <li>The listing is public. Tapping it opens the creator&apos;s profile.</li>
          <li>
            A completed payment is what claims the rank. Payments are final; see the{" "}
            <A href="/refunds">Refund Policy</A> for the exceptions.
          </li>
          <li>Creators can ask to be removed from the board at any time. Removed listings are not refunded.</li>
          <li>
            Paying means you agree to the <A href="/terms">Terms of Service</A> and{" "}
            <A href="/privacy">Privacy Policy</A>.
          </li>
        </List>
      </Section>
    </DocPage>
  );
}
