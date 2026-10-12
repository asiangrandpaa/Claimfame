import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { fetchAvatar } from "@/lib/avatars";
import { getRankedListing } from "@/lib/data";
import { listingName, PLATFORM_LABEL } from "@/lib/platforms";
import type { Platform } from "@/lib/types";

// 1080×1920 story card: photo or logo, name, niche rank (big), overall rank, site URL.

const LIME = "#d3fb65";
const BG = "#11130f";
const INK = "#1c2510";
const SITE = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://claimfame.lol")
  .replace(/^https?:\/\//, "")
  .replace(/\/$/, "");

const fonts = Promise.all([
  readFile(join(process.cwd(), "assets/fonts/space-grotesk-latin-700-normal.woff")),
  readFile(join(process.cwd(), "assets/fonts/space-grotesk-latin-500-normal.woff")),
  readFile(join(process.cwd(), "assets/fonts/inter-latin-500-normal.woff")),
]);

type Avatar = { src: string; small: boolean };

const toDataUrl = (bytes: ArrayBuffer, type: string) => `data:${type};base64,${Buffer.from(bytes).toString("base64")}`;

/** Load the avatar as a data URL so a slow or missing image can't break the card. */
async function loadAvatar(listing: {
  platform: Platform;
  handle: string;
  avatar_url: string | null;
}): Promise<Avatar | null> {
  // Real listings point at our photo proxy; resolve it directly instead of calling ourselves over HTTP.
  if (!listing.avatar_url) return null;
  if (listing.avatar_url.startsWith("/api/avatar/")) {
    const avatar = await fetchAvatar(listing.platform, listing.handle);
    // The card renderer only draws PNG, JPEG and GIF; anything else (e.g. a .ico logo) falls back to the letter.
    if (!avatar || !/^image\/(png|jpe?g|gif)\b/.test(avatar.type)) return null;
    return { src: toDataUrl(avatar.bytes, avatar.type), small: avatar.small };
  }
  try {
    const res = await fetch(listing.avatar_url, { signal: AbortSignal.timeout(4000) });
    const type = res.headers.get("content-type") ?? "";
    if (!res.ok || !type.startsWith("image/") || type.includes("svg")) return null;
    return { src: toDataUrl(await res.arrayBuffer(), type), small: false };
  } catch {
    return null;
  }
}

function LogoMark({ size }: { size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64">
      <rect width="64" height="64" rx="17" fill={LIME} />
      <path d="M11 31H23V51H11V31ZM26 20L34 13H40V51H26V42H31V24H26V20ZM43 36H54V51H43V36Z" fill={BG} />
    </svg>
  );
}

export async function GET(_req: Request, ctx: RouteContext<"/api/card/[listingId]">) {
  const { listingId } = await ctx.params;
  const listing = await getRankedListing(listingId);
  if (!listing) return new Response("Not found", { status: 404 });

  const [[spaceBold, spaceMedium, interMedium], avatar] = await Promise.all([fonts, loadAvatar(listing)]);
  // Instagram only exposes 100×100 photos, so show those smaller to keep them sharp.
  const photo = avatar?.small ? 300 : 380;
  const initial =
    listing.handle
      .replace(/[^a-z0-9]/gi, "")
      .charAt(0)
      .toUpperCase() || "?";
  const name = listingName(listing);
  const handleSize = name.length > 26 ? 54 : name.length > 18 ? 64 : name.length > 13 ? 76 : 88;
  // Business logos are rounded squares; creator photos are circles.
  const business = listing.platform === "website";
  const radius = (size: number) => (business ? Math.round(size * 0.22) : 9999);
  const rankText = `#${listing.nicheRank}`;
  const rankSize = rankText.length > 4 ? 250 : rankText.length > 3 ? 300 : 340;

  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        background: BG,
        backgroundImage: `radial-gradient(circle at 50% 30%, rgba(211,251,101,0.16), rgba(17,19,15,0) 55%)`,
        color: "#f1f2e9",
        fontFamily: "Space Grotesk",
        // Keep content clear of Instagram's story header and reply bar.
        padding: "190px 90px 210px",
      }}
    >
      {/* Brand */}
      <div style={{ display: "flex", alignItems: "center", gap: 22 }}>
        <LogoMark size={64} />
        <div style={{ display: "flex", fontSize: 52, fontWeight: 700, letterSpacing: -2.5 }}>
          claimfame<span style={{ color: LIME }}>.lol</span>
        </div>
      </div>

      {/* Avatar */}
      <div style={{ display: "flex", position: "relative", marginTop: 100 }}>
        <div
          style={{
            display: "flex",
            width: photo + 40,
            height: photo + 40,
            borderRadius: radius(photo + 40),
            // Creators get the lime ring; business logos show as they are (many have their own shape and colours).
            border: business ? "8px solid transparent" : `8px solid ${LIME}`,
            padding: 12,
            background: business ? "transparent" : "#1e2e14",
          }}
        >
          {avatar ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={avatar.src}
              width={photo}
              height={photo}
              style={{ borderRadius: radius(photo), objectFit: "cover" }}
              alt=""
            />
          ) : (
            <div
              style={{
                display: "flex",
                width: photo,
                height: photo,
                borderRadius: radius(photo),
                background: "#2d3a22",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 200,
                fontWeight: 700,
                color: LIME,
              }}
            >
              {initial}
            </div>
          )}
        </div>
        {/* Crown */}
        <svg
          width="130"
          height="117"
          viewBox="0 0 50 45"
          style={{ position: "absolute", top: -70, right: -24, transform: "rotate(14deg)" }}
        >
          <path
            d="m5 24-2-15 13 8L25 3l8 14 14-8-4 23-35 2M12 41l29-2"
            fill="none"
            stroke={LIME}
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>

      {/* Handle + platform */}
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", marginTop: 36 }}>
        <div style={{ display: "flex", fontSize: handleSize, fontWeight: 700, letterSpacing: -3 }}>{name}</div>
        <div style={{ display: "flex", fontSize: 34, color: "#93988b", fontFamily: "Inter", marginTop: 10 }}>
          {business ? listing.handle : `on ${PLATFORM_LABEL[listing.platform]}`}
        </div>
      </div>

      {/* Rank */}
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", marginTop: 12, marginBottom: 56 }}>
        <div
          style={{
            display: "flex",
            fontSize: rankSize,
            fontWeight: 700,
            color: LIME,
            letterSpacing: -16,
            lineHeight: 1,
          }}
        >
          {rankText}
        </div>
        <div
          style={{
            display: "flex",
            fontSize: listing.niche.length > 22 ? 40 : 48,
            fontWeight: 500,
            letterSpacing: -1.5,
            marginTop: 0,
          }}
        >
          in {listing.niche}
        </div>
        <div
          style={{
            display: "flex",
            marginTop: 28,
            border: "2px solid #3b462b",
            background: "#1b2415",
            borderRadius: 9999,
            padding: "12px 30px",
            fontSize: 30,
            fontFamily: "Inter",
            color: "#c4d2ad",
            alignItems: "center",
            gap: 12,
          }}
        >
          <span style={{ color: LIME, fontFamily: "Space Grotesk", fontWeight: 700 }}>#{listing.rank}</span>
          overall on claimfame.lol
        </div>
      </div>

      {/* CTA */}
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", marginTop: "auto", gap: 22 }}>
        <div
          style={{
            display: "flex",
            background: LIME,
            color: INK,
            borderRadius: 9999,
            padding: "24px 52px",
            fontSize: 40,
            fontWeight: 700,
            letterSpacing: -1,
          }}
        >
          Claim yours → {SITE}
        </div>
        <div style={{ display: "flex", fontSize: 28, color: "#606956", fontFamily: "Inter" }}>
          A little fame. A lot of audacity.
        </div>
      </div>
    </div>,
    {
      width: 1080,
      height: 1920,
      fonts: [
        { name: "Space Grotesk", data: spaceBold, weight: 700, style: "normal" },
        { name: "Space Grotesk", data: spaceMedium, weight: 500, style: "normal" },
        { name: "Inter", data: interMedium, weight: 500, style: "normal" },
      ],
      // Ranks change, so keep it fresh, but let the CDN absorb repeat hits (generation is CPU-heavy).
      headers: { "Cache-Control": "public, max-age=60, s-maxage=300, stale-while-revalidate=86400" },
    },
  );
}
