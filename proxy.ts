import { NextResponse, type NextRequest } from "next/server";

// One address per listing: /x/AxelMtn5 and /x/@axelmtn5 both forward to /x/axelmtn5 before the page renders.
// (Handles and site keys are stored lowercase without "@"; see validateHandle.)
export function proxy(request: NextRequest) {
  const [, platform, ...rest] = request.nextUrl.pathname.split("/");
  const decoded = rest.map((s) => {
    try {
      return decodeURIComponent(s);
    } catch {
      return s;
    }
  });
  const clean = decoded.map((s, i) => (i === 0 ? s.replace(/^@/, "") : s).toLowerCase());
  if (clean.join("/") === decoded.join("/")) return NextResponse.next();

  const url = request.nextUrl.clone();
  url.pathname = `/${platform}/${clean.map(encodeURIComponent).join("/")}`;
  return NextResponse.redirect(url, 308);
}

export const config = {
  matcher: ["/x/:path+", "/instagram/:path+", "/youtube/:path+", "/tiktok/:path+", "/product/:path+"],
};
