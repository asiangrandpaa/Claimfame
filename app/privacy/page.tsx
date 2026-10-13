import type { Metadata } from "next";
import { A, DocPage, List, P, Section } from "@/components/Doc";
import { PAYMENT_PROVIDER, SITE } from "@/lib/site";

export const metadata: Metadata = { title: "Privacy Policy · claimfame.lol" };

// Matches what the site actually collects. Update it whenever that changes (e.g. if outbid emails are added).

export default function PrivacyPage() {
  return (
    <DocPage
      eyebrow="YOUR DATA"
      title="Privacy Policy"
      updated={SITE.lastUpdated}
      intro={
        <p>
          This policy explains what {SITE.name}, run by {SITE.operator} ({SITE.location}), collects and why. We collect
          as little as we can: there are no accounts and no ads, and the only cookies are for counting visits (see
          below).
        </p>
      }
    >
      <Section title="If you pay">
        <List>
          <li>
            <b className="text-text">Your email address.</b> {PAYMENT_PROVIDER.name} collects it at checkout and passes
            it to us with the payment confirmation. We keep it with the payment record so we can match refunds,
            disputes, and support requests to the right payment, and we use it to send rank emails about your listing:
            where it landed after you paid, and a heads-up if someone passes it (at most one every 12 hours). Every one
            has an unsubscribe link. We never show your email on the site or sell it. Your receipt comes from{" "}
            {PAYMENT_PROVIDER.name}.
          </li>
          <li>
            <b className="text-text">Payment details.</b> Card and bank details go to {PAYMENT_PROVIDER.name}, never to
            us. We receive a payment ID, the amount, and whether it succeeded, was refunded, or was disputed. See{" "}
            {PAYMENT_PROVIDER.name}&apos;s <A href={PAYMENT_PROVIDER.privacy}>privacy policy</A>.
          </li>
          <li>
            <b className="text-text">What you claimed.</b> The link you pasted, the category, and the amount. This is
            stored when you start checkout, even if you don&apos;t finish paying. It doesn&apos;t include anything about
            you.
          </li>
        </List>
      </Section>

      <Section title="If you're listed">
        <P>
          A listing shows public information: for a creator, the handle, profile link, and public profile photo; for a
          business, the website&apos;s name, one-line description, and logo as published on the site. To get these we
          read the public profile page or website, or ask a lookup service (see below). We also show the total paid,
          rank, clicks, and dates. Anyone listed can ask for removal on the <A href="/remove">removal page</A>.
        </P>
      </Section>

      <Section title="If you just visit">
        <List>
          <li>
            <b className="text-text">Visits.</b> We count visits with Vercel Web Analytics (no cookies, totals only) and
            DataFast. DataFast stores analytics cookies in your browser so a returning visitor is counted once, and
            records pages viewed, where you came from, and your country, device, and browser type. Neither identifies
            you by name, and neither is used for ads. See DataFast&apos;s{" "}
            <A href="https://datafa.st/privacy-policy">privacy policy</A>.
          </li>
          <li>
            <b className="text-text">The &ldquo;online&rdquo; and &ldquo;visitors today&rdquo; numbers.</b> Each open
            tab joins a live channel on Supabase under a random ID that changes every visit. Once a day your browser
            adds one to a daily visitor total and remembers the date it did (no ID, no cookie), so you&apos;re counted
            once.
          </li>
          <li>
            <b className="text-text">Clicks.</b> When you open a listing from the board, we add one to its click count.
            We don&apos;t record who clicked, and we skip known bots.
          </li>
          <li>
            <b className="text-text">Server logs.</b> Our hosting providers keep standard logs, such as IP address and
            browser type, for a short time for security and to keep the site running.
          </li>
          <li>
            <b className="text-text">Messages.</b> If you email us, for example to ask for a removal, we keep the
            conversation as long as needed to deal with it.
          </li>
        </List>
      </Section>

      <Section title="Who we share data with">
        <P>Only the services needed to run the site, each under its own privacy terms:</P>
        <List>
          <li>
            <A href={PAYMENT_PROVIDER.url}>{PAYMENT_PROVIDER.name}</A>, to run checkout and confirm payments;
          </li>
          <li>Vercel, to host the site and count visits;</li>
          <li>DataFast, to count visits and see where visitors come from;</li>
          <li>Supabase, to store the board and run the live &ldquo;online&rdquo; and visitor counts;</li>
          <li>
            Meta&apos;s official Instagram API, unavatar.io, Google&apos;s favicon service, and GitHub, to fetch public
            profile photos and logos for listings;
          </li>
          <li>our email providers: Resend to send rank emails, and our mailbox host to receive and answer messages.</li>
        </List>
        <P>
          Some of these services store data outside India, mainly in the United States. We don&apos;t sell personal
          data. We may disclose it if the law requires it.
        </P>
      </Section>

      <Section title="How long we keep it">
        <List>
          <li>
            Payment records, including the payer&apos;s email, are kept as long as tax and accounting law requires.
          </li>
          <li>
            Listings stay until they&apos;re removed. After that, they&apos;re hidden but kept with their payment
            history.
          </li>
          <li>Messages are kept as long as needed to handle them.</li>
        </List>
      </Section>

      <Section title="Your rights">
        <P>
          You can ask to see, correct, or delete the personal data we hold about you, or raise a complaint, under
          India&apos;s Digital Personal Data Protection Act, 2023, and any other law that applies to you, such as the
          GDPR. Email <A href={`mailto:${SITE.email}`}>{SITE.email}</A> and we&apos;ll respond within 30 days. Some
          payment records must be kept by law even if you ask us to delete them.
        </P>
      </Section>

      <Section title="Children">
        <P>The site is for adults. We don&apos;t knowingly collect data from anyone under 18.</P>
      </Section>

      <Section title="Changes">
        <P>If we change this policy, we&apos;ll update the date at the top of this page.</P>
      </Section>
    </DocPage>
  );
}
