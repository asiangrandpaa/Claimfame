import { getListings } from "@/lib/data";
import { listingPath } from "@/lib/platforms";

// Old listing links (/l/<uuid>) forward to the readable address, e.g. /x/axelmtn5.
export async function GET(req: Request, ctx: RouteContext<"/l/[id]">) {
  const { id } = await ctx.params;
  const listing = (await getListings()).find((l) => l.id === id);
  return Response.redirect(new URL(listing ? listingPath(listing) : "/", req.url), 308);
}
