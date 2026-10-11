import type { MetadataRoute } from "next";
import { PREVIEW, SITE } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  // Keep crawlers out entirely until launch.
  if (PREVIEW) return { rules: { userAgent: "*", disallow: "/" } };
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/api/", "/success"] },
    host: SITE.url,
  };
}
