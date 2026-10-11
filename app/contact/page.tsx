import type { Metadata } from "next";
import { A, DocPage, P, Section } from "@/components/Doc";
import { SITE } from "@/lib/site";

export const metadata: Metadata = { title: "Contact · claimfame.lol" };

export default function ContactPage() {
  return (
    <DocPage
      eyebrow="SAY HI"
      title="Contact"
      intro={<p>Questions, refunds, wrong niche, or anything else: we read every message.</p>}
    >
      <Section title="Email">
        <P>
          <A href={`mailto:${SITE.email}`}>{SITE.email}</A>
          <br />
          We usually reply within 2 business days.
        </P>
      </Section>

      <Section title="Remove a profile">
        <P>
          If you&apos;re a creator and want off the board, use the <A href="/remove">removal page</A>.
        </P>
      </Section>

      <Section title="Business details">
        <P>
          {SITE.operator}
          <br />
          {SITE.address}
          <br />
          <A href={`mailto:${SITE.email}`}>{SITE.email}</A>
        </P>
      </Section>
    </DocPage>
  );
}
