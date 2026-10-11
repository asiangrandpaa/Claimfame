import type { Metadata } from "next";
import { A, DocPage, List, P, Section } from "@/components/Doc";
import { MAX_CHARGE, MIN_NEW, MIN_RAISE } from "@/lib/rank";
import { PAYMENT_PROVIDER, SITE } from "@/lib/site";

export const metadata: Metadata = { title: "Terms of Service · claimfame.lol" };

// Written to match how the site actually works. Keep it in sync with the Rules, Privacy and Refund pages.

export default function TermsPage() {
  return (
    <DocPage
      eyebrow="THE FINE PRINT"
      title="Terms of Service"
      updated={SITE.lastUpdated}
      intro={
        <p>
          These terms cover your use of {SITE.name} (&quot;the site&quot;, &quot;we&quot;, &quot;us&quot;), run by{" "}
          {SITE.operator}, an individual based in {SITE.location}. By using the site or paying for a listing, you agree
          to them. Before checkout you confirm this by ticking a box.
        </p>
      }
    >
      <Section title="What the site is">
        <P>
          {SITE.name} is a public leaderboard of creators and businesses. Anyone can pay to put a listing on the board
          or move it up. Rank depends only on the total amount paid for a listing, as described in the{" "}
          <A href="/rules">Rules</A>, which are part of these terms. If the Rules and these terms disagree, these terms
          win.
        </P>
        <P>
          Listings are <b className="text-text">paid placements</b>. They are not reviews, endorsements, rankings of
          quality, or statements about the person or business listed. We are not affiliated with Instagram, YouTube,
          TikTok, X, or anyone on the board.
        </P>
      </Section>

      <Section title="Who can use it">
        <List>
          <li>You must be at least 18 and able to enter a binding agreement.</li>
          <li>If you pay on behalf of a company, you confirm you&apos;re allowed to act for it.</li>
          <li>You can&apos;t use the site if the law, including sanctions rules, bars you from doing so.</li>
        </List>
      </Section>

      <Section title="Payments">
        <List>
          <li>
            Checkout is run by <A href={PAYMENT_PROVIDER.url}>{PAYMENT_PROVIDER.name}</A>. We never see or store your
            card or bank details. {PAYMENT_PROVIDER.name}&apos;s <A href={PAYMENT_PROVIDER.terms}>terms</A> and{" "}
            <A href={PAYMENT_PROVIDER.privacy}>privacy policy</A> also apply to the payment itself.
          </li>
          <li>
            Amounts are whole US dollars: ${MIN_NEW} or more for a new listing, ${MIN_RAISE} or more to raise one, and
            up to ${MAX_CHARGE.toLocaleString("en-US")} per payment. Checkout may show the price in your local currency
            and add taxes or fees. The final total is always shown before you pay.
          </li>
          <li>
            What you buy is placement on the board. It starts as soon as the payment is confirmed. A rank is never
            guaranteed to last: anyone can pay more and move above it, and the Today board resets at midnight UTC.
          </li>
          <li>
            Your rank is set when the payment is confirmed, not when you open checkout. If someone else pays while
            you&apos;re checking out, your amount still counts, but you may land at a different rank than the one you
            aimed for.
          </li>
          <li>
            Payments are final, except as set out in our <A href="/refunds">Refund Policy</A> or where the law requires
            otherwise.
          </li>
          <li>
            If a payment is refunded, reversed, or disputed, that amount comes off the listing&apos;s total and its rank
            changes to match.
          </li>
        </List>
      </Section>

      <Section title="Listings">
        <List>
          <li>
            You can list a public Instagram, YouTube, TikTok, or X profile, or a public website, app, or product. You
            can list your own, or someone you&apos;re a fan of. Fans paying to push a creator up is part of the game.
          </li>
          <li>
            For each listing we show public information: the handle and profile photo, or the website&apos;s name,
            description, and logo, plus the category picked by whoever listed it first.
          </li>
          <li>
            You must not use a listing to harass, impersonate, or mislead anyone. Don&apos;t list profiles of minors,
            sexual or adult content, gambling, scams, malware, chat or invite links, or anything illegal.
          </li>
          <li>
            Anyone listed can ask us to remove their listing on the <A href="/remove">removal page</A>. Removed listings
            stay off the board and can&apos;t be claimed again.
          </li>
        </List>
      </Section>

      <Section title="Names, logos, and photos">
        <P>
          Names, handles, logos, and profile photos on the board belong to their owners. We show them only to identify
          what&apos;s listed and where it links, never to suggest that the owner sponsors or endorses the site. The
          claimfame name, logo, and design are ours.
        </P>
        <P>
          By listing something, you let us show it and the public information we fetch for it on the board, on listing
          pages, and on share cards, for as long as it&apos;s listed.
        </P>
      </Section>

      <Section title="Our right to remove listings">
        <P>
          We may hide, re-categorize, or remove any listing at any time, with or without notice. For example, when we
          think it breaks these terms, the Rules, or the law, when the person or business listed asks us to, or when it
          creates legal or safety risk. Removal does not entitle anyone to a refund, except as set out in the{" "}
          <A href="/refunds">Refund Policy</A>.
        </P>
      </Section>

      <Section title="Acceptable use">
        <P>
          Don&apos;t abuse the site. No scraping beyond normal browsing, faking clicks, automated claims, attempts to
          break or bypass its rules or security, fraudulent payments, or stolen payment methods.
        </P>
      </Section>

      <Section title="No promises about results">
        <P>
          The site is provided &quot;as is&quot;. We don&apos;t promise it will always be available or error-free, or
          that a listing will bring followers, clicks, customers, or any other result. Click counts and visitor numbers
          show what our systems recorded; they may not be exact.
        </P>
        <P>
          Links on the board lead to other sites with their own terms. We&apos;re not responsible for them, and we
          don&apos;t check that listed businesses or their claims are genuine.
        </P>
      </Section>

      <Section title="Liability">
        <P>
          To the extent the law allows, we aren&apos;t liable for indirect or consequential losses, such as lost profits
          or lost data. Our total liability for any claim is limited to the amount you paid us for the listing concerned
          in the 3 months before the claim. Nothing here limits liability that the law says can&apos;t be limited.
        </P>
        <P>
          If your listing, your payment, or your breach of these terms leads to a claim against us, you agree to cover
          the reasonable costs that result.
        </P>
      </Section>

      <Section title="Changes">
        <P>
          We may change these terms, the Rules, prices, or minimums. The date at the top shows the latest version.
          Changes apply from that date; a payment already made stays under the terms that applied when you made it.
        </P>
      </Section>

      <Section title="Governing law">
        <P>
          These terms are governed by the laws of India, and disputes are subject to the courts of {SITE.jurisdiction}.
          If you&apos;re a consumer, you keep any protection the law of your own country gives you that can&apos;t be
          waived. If any part of these terms is unenforceable, the rest still applies.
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
