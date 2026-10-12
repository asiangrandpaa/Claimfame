import { listingRoute } from "@/components/ListingPage";

// claimfame.lol/instagram/<handle>
const route = listingRoute<{ handle: string }>("instagram", (p) => p.handle);
export const generateMetadata = route.generateMetadata;
export default route.Page;
