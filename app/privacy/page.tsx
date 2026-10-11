import type { Metadata } from "next";
import { A, DocPage, List, P, Section } from "@/components/Doc";
import { SITE } from "@/lib/site";

export const metadata: Metadata = { title: "Privacy Policy · claimfame.lol" };

// Placeholder policy matching what the site actually collects. Update it if that changes.

export default function PrivacyPage() {
  return (
    <DocPage
      eyebrow="YOUR DATA"
      title="Privacy Policy"
      updated={SITE.lastUpdated}
      intro={
        <p>
          This policy explains what {SITE.name}, operated by {SITE.operator} ({SITE.location}), collects and why. We
          collect as little as we can. There are no accounts, no ads, and no tracking cookies.
        </p>
      }
    >
      <Section title="If you pay">
        <List>
          <li>
            <b className="text-text">Your email address</b>, collected at checkout. We use it to send your receipt and,
            if the creator you paid for is pushed down the board, an occasional &quot;you got outbid&quot; email (at
            most one per listing per hour). Every email has a way to stop them.
          </li>
          <li>
            <b className="text-text">Payment details</b> are handled by our payment provider. We receive a payment ID,
            amount, and status, never your full card or bank details.
          </li>
          <li>Your email is never shown on the site or sold to anyone.</li>
        </List>
      </Section>

      <Section title="If you're a listed creator">
        <P>
          We show your public handle, profile link, and public profile photo, which we fetch from your public profile
          and cache. We don&apos;t collect anything that isn&apos;t already public. You can ask us to remove your
          listing at any time on the <A href="/remove">removal page</A>.
        </P>
      </Section>

      <Section title="If you just visit">
        <P>
          We don&apos;t use advertising or tracking cookies. We count visits with Vercel Web Analytics, which uses no
          cookies and doesn&apos;t identify you, and the &ldquo;online&rdquo; number counts open tabs without storing
          anything. Our hosting provider keeps standard server logs (such as IP address and browser type) for security
          and to keep the site running. If you send a removal request, we keep
          the details you give us so we can act on it.
        </P>
      </Section>

      <Section title="Who we share data with">
        <P>Only the services needed to run the site, each bound by its own privacy terms:</P>
        <List>
          <li>our payment provider, to process payments;</li>
          <li>our database and hosting providers, to store listings and serve the site;</li>
          <li>our email provider, to send receipts and outbid alerts.</li>
        </List>
        <P>We may also disclose data if the law requires it.</P>
      </Section>

      <Section title="How long we keep it">
        <P>
          Payment records are kept as long as tax and accounting law requires. Removal requests are kept for as long as
          needed to handle them. You can ask us to delete your email address from outbid alerts at any time.
        </P>
      </Section>

      <Section title="Your rights">
        <P>
          You can ask to see, correct, or delete the personal data we hold about you, as provided under India&apos;s
          Digital Personal Data Protection Act and other laws that apply to you. Email{" "}
          <A href={`mailto:${SITE.email}`}>{SITE.email}</A> and we&apos;ll respond within 30 days.
        </P>
      </Section>

      <Section title="Children">
        <P>The site is not meant for anyone under 18, and we don&apos;t knowingly collect data from children.</P>
      </Section>

      <Section title="Changes">
        <P>If we change this policy, we&apos;ll update the date at the top of this page.</P>
      </Section>
    </DocPage>
  );
}
