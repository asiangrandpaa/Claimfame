import { listingRoute } from "@/components/ListingPage";

// claimfame.lol/product/<site>, with product paths kept: /product/github.com/vercel/next.js
const route = listingRoute<{ key: string[] }>("website", (p) => p.key.join("/"));
export const generateMetadata = route.generateMetadata;
export default route.Page;
