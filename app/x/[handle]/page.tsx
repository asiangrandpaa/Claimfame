import { listingRoute } from "@/components/ListingPage";

// claimfame.lol/x/<handle>
const route = listingRoute<{ handle: string }>("x", (p) => p.handle);
export const generateMetadata = route.generateMetadata;
export default route.Page;
