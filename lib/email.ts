import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { envKey } from "./env";
import { SITE } from "./site";

// Sending email through Resend (resend.com). Without RESEND_API_KEY nothing is sent, so the site
// works the same with or without it. Every email carries a one-click unsubscribe link.

const FROM = process.env.EMAIL_FROM?.trim() || "claimfame.lol <hello@claimfame.lol>";

/** Signs an address so /api/unsubscribe links can't be forged for someone else. */
function secret() {
  return envKey("EMAIL_SECRET") ?? envKey("SUPABASE_SERVICE_ROLE_KEY") ?? "dev";
}
export function unsubscribeToken(email: string): string {
  return createHmac("sha256", secret()).update(email.toLowerCase()).digest("base64url").slice(0, 32);
}
export function validUnsubscribe(email: string, token: string): boolean {
  const a = Buffer.from(unsubscribeToken(email));
  const b = Buffer.from(token);
  return a.length === b.length && timingSafeEqual(a, b);
}
export function unsubscribeUrl(email: string): string {
  const e = email.toLowerCase();
  return `${SITE.url}/api/unsubscribe?e=${encodeURIComponent(e)}&t=${unsubscribeToken(e)}`;
}

export function emailEnabled(): boolean {
  return Boolean(envKey("RESEND_API_KEY"));
}

export async function sendEmail(to: string, subject: string, html: string, text: string): Promise<boolean> {
  const key = envKey("RESEND_API_KEY");
  if (!key) return false;
  const unsubscribe = unsubscribeUrl(to);
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: FROM,
        to: [to],
        reply_to: SITE.email,
        subject,
        html,
        text: `${text}\n\nUnsubscribe: ${unsubscribe}`,
        headers: { "List-Unsubscribe": `<${unsubscribe}>`, "List-Unsubscribe-Post": "List-Unsubscribe=One-Click" },
      }),
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) console.error(`Resend ${res.status}: ${await res.text()}`);
    return res.ok;
  } catch (e) {
    console.error("Sending email failed", e);
    return false;
  }
}

const esc = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

/** The shared email layout: dark card, lime headline number, one or two buttons, unsubscribe footer. */
export function emailHtml({
  to,
  eyebrow,
  title,
  body,
  buttons,
  image,
}: {
  to: string;
  eyebrow: string;
  title: string;
  body: string;
  buttons: { label: string; href: string; primary?: boolean }[];
  image?: { src: string; alt: string };
}): string {
  const btn = (b: { label: string; href: string; primary?: boolean }) =>
    `<a href="${esc(b.href)}" style="display:inline-block;margin:6px 6px 0 0;padding:13px 20px;border-radius:12px;font-weight:600;font-size:15px;text-decoration:none;${
      b.primary ? "background:#d1fe17;color:#0f1113" : "background:#1d2123;color:#f2f4ee;border:1px solid #2c3134"
    }">${esc(b.label)}</a>`;
  return `<!doctype html><html><body style="margin:0;background:#0f1113;font-family:-apple-system,Segoe UI,Inter,Arial,sans-serif;color:#f2f4ee">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#0f1113;padding:28px 12px"><tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;background:#16191b;border:1px solid #2c3134;border-radius:20px;padding:28px">
<tr><td style="font-size:20px;font-weight:700;letter-spacing:-0.5px;color:#f2f4ee">claimfame<span style="color:#d1fe17">.lol</span></td></tr>
<tr><td style="padding-top:22px;font-size:11px;letter-spacing:2px;color:#8f959a">${esc(eyebrow)}</td></tr>
<tr><td style="padding-top:8px;font-size:26px;line-height:1.25;font-weight:700;color:#f2f4ee">${title}</td></tr>
<tr><td style="padding-top:12px;font-size:15px;line-height:1.6;color:#c9cdc4">${body}</td></tr>
${image ? `<tr><td style="padding-top:18px"><img src="${esc(image.src)}" alt="${esc(image.alt)}" width="200" style="display:block;border-radius:14px;border:1px solid #2c3134"></td></tr>` : ""}
<tr><td style="padding-top:18px">${buttons.map(btn).join("")}</td></tr>
</table>
<p style="max-width:520px;margin:16px auto 0;font-size:12px;line-height:1.6;color:#5a6065">You're getting this because you claimed a spot on claimfame.lol. <a href="${esc(unsubscribeUrl(to))}" style="color:#8f959a">Unsubscribe</a></p>
</td></tr></table></body></html>`;
}

export { esc as escapeHtml };
