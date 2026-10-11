"use client";

import { useState } from "react";
import { LuCircleAlert, LuMail } from "react-icons/lu";
import { displayHandle, parseProfile, PLATFORM_LABEL } from "@/lib/platforms";

// Requests go out as a pre-filled email to the support address, so nothing is stored on the site.

const field =
  "w-full rounded-xl border border-field-line bg-bg px-4 text-base text-text outline-none placeholder:text-faint focus:border-accent/60";

export function RemoveForm({ email }: { email: string }) {
  const [link, setLink] = useState("");
  const [contact, setContact] = useState("");
  const [reason, setReason] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = parseProfile(link);
    if (!parsed.ok) {
      return setError(
        parsed.needsPlatform ? "Paste the full profile link, like instagram.com/yourname." : parsed.error,
      );
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact.trim())) return setError("Enter an email we can reply to.");
    setError(null);
    const name = `${PLATFORM_LABEL[parsed.platform]} ${displayHandle(parsed.platform, parsed.handle)}`;
    const subject = `Removal request: ${name}`;
    const body = [`Listing: ${name}`, `Reply to: ${contact.trim()}`, "", reason.trim() || "(no reason given)"].join(
      "\n",
    );
    window.location.href = `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    setSent(true);
  };

  if (sent) {
    return (
      <div className="rounded-2xl border border-line bg-surface p-5 text-sm">
        <p className="flex items-center gap-2 font-medium text-text">
          <LuMail className="h-4 w-4 text-accent-fg" aria-hidden /> Your email app should have opened with the request.
        </p>
        <p className="mt-2 text-muted">
          Just press send. If nothing opened, email{" "}
          <a href={`mailto:${email}`} className="text-accent-fg hover:underline">
            {email}
          </a>{" "}
          with the profile or website link.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={submit} noValidate className="space-y-3 rounded-2xl border border-line bg-surface p-4 sm:p-5">
      <label className="block">
        <span className="mb-1.5 block text-sm text-text">Profile or website link</span>
        <input
          value={link}
          onChange={(e) => setLink(e.target.value)}
          placeholder="instagram.com/yourname or yoursite.com"
          inputMode="url"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          className={`${field} h-12`}
        />
      </label>
      <label className="block">
        <span className="mb-1.5 block text-sm text-text">Your email</span>
        <input
          type="email"
          value={contact}
          onChange={(e) => setContact(e.target.value)}
          placeholder="you@example.com"
          autoCapitalize="none"
          className={`${field} h-12`}
        />
      </label>
      <label className="block">
        <span className="mb-1.5 block text-sm text-text">
          Anything else? <span className="text-faint">(optional)</span>
        </span>
        <textarea
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          rows={3}
          maxLength={1000}
          className={`${field} resize-none py-3`}
        />
      </label>
      {error && (
        <p
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-danger-line bg-danger-bg px-4 py-3 text-sm text-danger"
        >
          <LuCircleAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden /> {error}
        </p>
      )}
      <button
        type="submit"
        className="h-12 w-full rounded-xl bg-accent font-semibold text-accent-ink transition hover:bg-accent-hover"
      >
        Send removal request
      </button>
    </form>
  );
}
