import type { MetadataRoute } from "next";
import { getListings } from "@/lib/data";
import { listingPath } from "@/lib/platforms";
import { SITE } from "@/lib/site";

// Every public page Google should know about: the board, the text pages, and each listing's page.
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const pages = ["", "/faq", "/rules", "/terms", "/privacy", "/refunds", "/contact", "/remove"].map((path) => ({
    url: `${SITE.url}${path}`,
    changeFrequency: path === "" ? ("hourly" as const) : ("monthly" as const),
    priority: path === "" ? 1 : 0.5,
  }));
  const listings = (await getListings()).map((l) => ({
    url: `${SITE.url}${listingPath(l)}`,
    lastModified: l.last_claimed_at,
    changeFrequency: "daily" as const,
    priority: 0.7,
  }));
  return [...pages, ...listings];
}
