import { fetchAvatar } from "@/lib/avatars";
import { ALL_PLATFORMS, validateHandle } from "@/lib/platforms";
import type { Platform } from "@/lib/types";

// Proxies creator profile photos and business logos so the browser never depends on expiring source URLs
// or per-visitor rate limits. The CDN keeps each photo for a week.

export async function GET(_req: Request, ctx: RouteContext<"/api/avatar/[platform]/[handle]">) {
  const { platform, handle } = await ctx.params;
  if (!ALL_PLATFORMS.includes(platform as Platform)) return new Response("Not found", { status: 404 });
  const parsed = validateHandle(platform as Platform, handle);
  if (!parsed.ok) return new Response("Not found", { status: 404 });

  const avatar = await fetchAvatar(parsed.platform, parsed.handle);
  if (!avatar) {
    // Cache misses too, so a missing photo doesn't trigger a lookup on every page view.
    return new Response("No avatar", { status: 404, headers: { "Cache-Control": "public, s-maxage=3600" } });
  }
  return new Response(avatar.bytes, {
    headers: {
      "Content-Type": avatar.type,
      "Cache-Control": "public, max-age=86400, s-maxage=604800, stale-while-revalidate=2592000",
    },
  });
}
