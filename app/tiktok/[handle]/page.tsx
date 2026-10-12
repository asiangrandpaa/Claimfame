import { listingRoute } from "@/components/ListingPage";

// claimfame.lol/tiktok/<handle>
const route = listingRoute<{ handle: string }>("tiktok", (p) => p.handle);
export const generateMetadata = route.generateMetadata;
export default route.Page;
