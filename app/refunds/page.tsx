import type { Metadata } from "next";
import { A, DocPage, List, P, Section } from "@/components/Doc";
import { SITE } from "@/lib/site";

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
          <li>a technical error on our side charged the wrong amount.</li>
        </List>
        <P>
          Email <A href={`mailto:${SITE.email}`}>{SITE.email}</A> within 7 days of the payment with your payment ID or
          receipt. Approved refunds go back to your original payment method, usually within 5–7 business days depending
          on your bank.
        </P>
      </Section>

      <Section title="We don't refund">
        <List>
          <li>because another creator paid more and moved above your rank;</li>
          <li>if a listing is hidden or removed, including at the creator&apos;s own request;</li>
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
          If you dispute a payment with your bank, the disputed amount is removed from the listing&apos;s total while
          the dispute is open. Please contact us first; most problems are quicker to fix by email.
        </P>
      </Section>
    </DocPage>
  );
}
