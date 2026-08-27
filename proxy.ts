import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const gated = ["/yonetim", "/sakin", "/guvenlik", "/saha", "/kurumsal"];

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const needsAuth = gated.some((p) => pathname === p || pathname.startsWith(`${p}/`));
  if (!needsAuth) return NextResponse.next();
  const session = request.cookies.get("avlu_session");
  if (!session) {
    const url = request.nextUrl.clone();
    url.pathname = "/giris";
    url.searchParams.set("next", pathname);
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
}

export const config = {
  matcher: [
    "/yonetim",
    "/yonetim/:path*",
    "/sakin",
    "/sakin/:path*",
    "/guvenlik",
    "/guvenlik/:path*",
    "/saha",
    "/saha/:path*",
    "/kurumsal",
    "/kurumsal/:path*",
  ],
};
