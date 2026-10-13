import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { fetchAvatar } from "@/lib/avatars";
import { battleState, leadLine, shareOfA, type SideState } from "@/lib/battles";
import { getBattles, getListings } from "@/lib/data";
import { dollars } from "@/lib/format";

// Link preview for a fan war: both sides, live totals and the tug-of-war bar.

export const alt = "A fan war on claimfame.lol";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const LIME = "#d1fe17";
const fonts = Promise.all([
  readFile(join(process.cwd(), "assets/fonts/space-grotesk-latin-700-normal.woff")),
  readFile(join(process.cwd(), "assets/fonts/inter-latin-500-normal.woff")),
]);

async function photo(side: SideState): Promise<string | null> {
  const img = await fetchAvatar(side.platform, side.handle);
  // The image renderer only draws PNG, JPEG and GIF.
  if (!img || !/^image\/(png|jpe?g|gif)\b/.test(img.type)) return null;
  return `data:${img.type};base64,${Buffer.from(img.bytes).toString("base64")}`;
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [battles, listings, [bold, inter]] = await Promise.all([getBattles(), getListings(), fonts]);
  const battle = battles.find((x) => x.slug === slug) ?? battles[0];
  const { a, b } = battleState(battle, listings);
  const [pa, pb] = await Promise.all([photo(a), photo(b)]);
  const share = shareOfA(a, b);

  const side = (s: SideState, src: string | null) => (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", width: 360 }}>
      <div style={{ display: "flex", padding: 6, borderRadius: 9999, border: `6px solid ${s.color}` }}>
        {src ? (
          <img src={src} width={170} height={170} style={{ borderRadius: 9999, objectFit: "cover" }} alt="" />
        ) : (
          <div
            style={{
              display: "flex",
              width: 170,
              height: 170,
              borderRadius: 9999,
              background: s.color,
              alignItems: "center",
              justifyContent: "center",
              fontSize: 90,
              fontFamily: "SG",
              color: "#fff",
            }}
          >
            {s.label.charAt(0)}
          </div>
        )}
      </div>
      <div style={{ display: "flex", marginTop: 22, fontSize: 52, fontFamily: "SG", color: "#f2f4ee" }}>{s.label}</div>
      <div style={{ display: "flex", marginTop: 6, fontSize: 64, fontFamily: "SG", color: s.color }}>
        {dollars(s.total)}
      </div>
    </div>
  );

  return new ImageResponse(
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        width: "100%",
        height: "100%",
        background: "#0f1113",
        backgroundImage: "radial-gradient(circle at 50% 40%, rgba(209,254,23,0.12), rgba(15,17,19,0) 60%)",
        padding: "44px 60px",
        fontFamily: "IN",
        color: "#f2f4ee",
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div style={{ display: "flex", fontFamily: "SG", fontSize: 34, letterSpacing: -1.5 }}>
          claimfame<span style={{ color: LIME }}>.lol</span>
        </div>
        <div style={{ display: "flex", fontSize: 20, letterSpacing: 4, color: "#8f959a" }}>FAN WAR</div>
      </div>
      <div
        style={{ display: "flex", flex: 1, alignItems: "center", justifyContent: "space-between", padding: "0 30px" }}
      >
        {side(a, pa)}
        <div style={{ display: "flex", fontFamily: "SG", fontSize: 54, color: "#5a6065" }}>VS</div>
        {side(b, pb)}
      </div>
      <div style={{ display: "flex", height: 18, borderRadius: 9999, overflow: "hidden", background: "#1d2123" }}>
        <div style={{ display: "flex", width: `${share}%`, background: a.color }} />
        <div style={{ display: "flex", flex: 1, background: b.color }} />
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", marginTop: 16, fontSize: 26 }}>
        <span style={{ color: "#f2f4ee" }}>{leadLine(a, b)}</span>
        <span style={{ color: LIME, fontFamily: "SG" }}>Back your side → claimfame.lol</span>
      </div>
    </div>,
    {
      ...size,
      fonts: [
        { name: "SG", data: bold, weight: 700 },
        { name: "IN", data: inter, weight: 500 },
      ],
    },
  );
}
