import { listingRoute } from "@/components/ListingPage";

// claimfame.lol/youtube/<handle>
const route = listingRoute<{ handle: string }>("youtube", (p) => p.handle);
export const generateMetadata = route.generateMetadata;
export default route.Page;
