import { NextResponse, type NextRequest } from "next/server";

const SESSION_COOKIE_NAME = "timtam_session";

export function proxy(request: NextRequest) {
  const hasSessionCookie = request.cookies.has(SESSION_COOKIE_NAME);
  const { pathname } = request.nextUrl;

  if (
    (pathname.startsWith("/account") || pathname.startsWith("/admin")) &&
    !hasSessionCookie
  ) {
    const loginUrl = request.nextUrl.clone();
    loginUrl.pathname = "/login";
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/account/:path*", "/admin/:path*"],
};
