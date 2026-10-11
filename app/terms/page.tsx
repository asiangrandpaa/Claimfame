import type { Metadata } from "next";
import { A, DocPage, List, P, Section } from "@/components/Doc";
import { MIN_NEW } from "@/lib/rank";
import { SITE } from "@/lib/site";

export const metadata: Metadata = { title: "Terms of Service · claimfame.lol" };

// Placeholder terms written for this product. Have them reviewed before launch.

export default function TermsPage() {
  return (
    <DocPage
      eyebrow="THE FINE PRINT"
      title="Terms of Service"
      updated={SITE.lastUpdated}
      intro={
        <p>
          These terms cover your use of {SITE.name} (&quot;the site&quot;, &quot;we&quot;, &quot;us&quot;), operated by{" "}
          {SITE.operator}, an individual based in {SITE.location}. By using the site or making a payment, you agree to
          them.
        </p>
      }
    >
      <Section title="What the site is">
        <P>
          {SITE.name} is a public leaderboard of creators and businesses. Anyone can pay to place a listing on the board
          or move it up. A listing&apos;s rank is decided only by the total amount paid for it, as described in the{" "}
          <A href="/rules">Rules</A>, which are part of these terms.
        </P>
        <P>
          The site is for entertainment. A listing is not an endorsement, a ranking of quality, or a statement about the
          creator or business. We are not affiliated with Instagram, YouTube, TikTok, X, or anyone listed.
        </P>
      </Section>

      <Section title="Payments">
        <List>
          <li>
            Payments are in whole US dollars (or the local-currency equivalent shown at checkout), starting at $
            {MIN_NEW} for a new listing. Payments are processed by our payment provider; we never see or store your card
            details.
          </li>
          <li>
            What you buy is placement on the board, delivered as soon as the payment is confirmed. A rank is not
            guaranteed to last: anyone can pay more and move above it.
          </li>
          <li>
            Payments are final and non-refundable, except as set out in our <A href="/refunds">Refund Policy</A> or
            where the law requires otherwise.
          </li>
          <li>
            If a payment is reversed, disputed, or charged back, the amount is removed from the listing&apos;s total and
            its rank changes accordingly.
          </li>
        </List>
      </Section>

      <Section title="Listings">
        <List>
          <li>
            Public Instagram, YouTube, TikTok, or X profiles, and public websites, can be listed. We show the
            profile&apos;s handle and photo, or the website&apos;s name, description, and logo as published on the site,
            plus the category picked by whoever listed it first.
          </li>
          <li>
            You can list any public creator or business, including your own. You must not use the site to harass,
            impersonate, or target anyone, or to list profiles with sexual, hateful, or illegal content, or profiles of
            minors.
          </li>
          <li>
            We may hide or remove any listing at any time, including at the request of the creator or business owner,
            without refunding payments made for it. Creators can request removal on the{" "}
            <A href="/remove">removal page</A>.
          </li>
        </List>
      </Section>

      <Section title="Acceptable use">
        <P>
          Don&apos;t abuse the site: no automated scraping or bulk requests, no attempts to break or bypass its rules or
          security, no fraudulent payments, and no use of stolen payment methods.
        </P>
      </Section>

      <Section title="Disclaimers and liability">
        <P>
          The site is provided &quot;as is&quot;. We don&apos;t promise it will be uninterrupted or error-free, or that
          a listing will bring any followers, clicks, or other results. To the extent the law allows, our total
          liability to you for any claim is limited to the amount you paid us in the 30 days before the claim.
        </P>
      </Section>

      <Section title="Changes and governing law">
        <P>
          We may update these terms; the date at the top shows the latest version. Continuing to use the site means you
          accept the updated terms. These terms are governed by the laws of India, and disputes are subject to the
          courts of {SITE.jurisdiction}.
        </P>
      </Section>

      <Section title="Contact">
        <P>
          Questions about these terms? Email <A href={`mailto:${SITE.email}`}>{SITE.email}</A> or see the{" "}
          <A href="/contact">contact page</A>.
        </P>
      </Section>
    </DocPage>
  );
}
