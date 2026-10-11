import type { Metadata } from "next";
import { DocPage, P, Section } from "@/components/Doc";
import { RemoveForm } from "@/components/RemoveForm";
import { SITE } from "@/lib/site";

export const metadata: Metadata = { title: "Remove my profile · claimfame.lol" };

export default function RemovePage() {
  return (
    <DocPage
      eyebrow="YOUR PROFILE. YOUR CALL."
      title="Remove my profile"
      intro={
        <p>
          Listed without asking and don&apos;t want to be? Tell us which profile, and we&apos;ll take it off the board.
        </p>
      }
    >
      <div className="mt-8">
        <RemoveForm email={SITE.email} />
      </div>
      <Section title="What happens next">
        <P>
          We check that the request comes from the creator (we may ask you to message us from that account) and hide the
          listing, usually within 2 business days. Once hidden, it no longer appears on the board or on share cards.
        </P>
      </Section>
    </DocPage>
  );
}
