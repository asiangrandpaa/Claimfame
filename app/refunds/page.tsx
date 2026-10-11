import type { Metadata } from "next";
import { A, DocPage, List, P, Section } from "@/components/Doc";
import { PAYMENT_PROVIDER, SITE } from "@/lib/site";

export const metadata: Metadata = { title: "Refund Policy · claimfame.lol" };

export default function RefundsPage() {
  return (
    <DocPage
      eyebrow="REFUNDS & CANCELLATIONS"
      title="Refund Policy"
      updated={SITE.lastUpdated}
      intro={
        <p>
          Placement on the board is delivered the moment your payment is confirmed, so payments are final. There are a
          few cases where we&apos;ll always refund you.
        </p>
      }
    >
      <Section title="We'll refund you if">
        <List>
          <li>you were charged more than once for the same claim;</li>
          <li>you were charged but the payment never reached the board;</li>
          <li>a technical error on our side charged the wrong amount;</li>
          <li>we removed a listing by mistake.</li>
        </List>
        <P>
          Email <A href={`mailto:${SITE.email}`}>{SITE.email}</A> within 7 days of the payment with your receipt from{" "}
          {PAYMENT_PROVIDER.name}. Approved refunds are paid through {PAYMENT_PROVIDER.name} to your original payment
          method, usually within 5–10 business days depending on your bank. If you paid in another currency, the amount
          you get back may differ slightly because of exchange rates. A refunded amount comes off the listing&apos;s
          total.
        </P>
      </Section>

      <Section title="We don't refund">
        <List>
          <li>because someone else paid more and moved above your rank, or the Today board reset;</li>
          <li>
            if a listing is removed because it broke the <A href="/rules">Rules</A> or <A href="/terms">Terms</A>, or at
            the request of the person or business listed;
          </li>
          <li>if the listing didn&apos;t bring the clicks or attention you hoped for;</li>
          <li>if you change your mind after the payment is confirmed.</li>
        </List>
      </Section>

      <Section title="Cancellations">
        <P>
          There&apos;s nothing to cancel: there are no subscriptions or recurring charges. Each payment is a one-time
          charge.
        </P>
      </Section>

      <Section title="Chargebacks">
        <P>
          If you dispute a payment with your bank, the disputed amount comes off the listing&apos;s total while the
          dispute is open, and goes back on if the dispute is resolved in our favour. Please email us first; most
          problems are quicker to fix that way.
        </P>
      </Section>
    </DocPage>
  );
}
