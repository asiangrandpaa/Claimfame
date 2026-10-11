import type { Metadata } from "next";
import { DocPage, P, Section } from "@/components/Doc";
import { RemoveForm } from "@/components/RemoveForm";
import { SITE } from "@/lib/site";

export const metadata: Metadata = { title: "Remove a listing · claimfame.lol" };

export default function RemovePage() {
  return (
    <DocPage
      eyebrow="YOUR PROFILE. YOUR CALL."
      title="Remove a listing"
      intro={
        <p>
          Listed without asking and don&apos;t want to be? Tell us which profile or website, and we&apos;ll take it off
          the board.
        </p>
      }
    >
      <div className="mt-8">
        <RemoveForm email={SITE.email} />
      </div>
      <Section title="What happens next">
        <P>
          We check that the request comes from the creator or business (we may ask you to message us from that account
          or an email on that domain) and hide the listing, usually within 2 business days. Once hidden, it no longer
          appears on the board, its listing page, or share cards, and nobody can pay to put it back.
        </P>
      </Section>
    </DocPage>
  );
}
