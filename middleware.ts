import { NextResponse, type NextRequest } from "next/server";

const publicPaths = ["/login"];
const authApiPaths = ["/api/auth/login", "/api/auth/logout", "/api/auth/session"];
const MOCK_SESSION_COOKIE = "construction-erp-mock-session";
const MOCK_ROLE_COOKIE = "construction-erp-mock-role";

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const role = request.cookies.get(MOCK_ROLE_COOKIE)?.value;
  const session = request.cookies.get(MOCK_SESSION_COOKIE)?.value;

  if (pathname === "/") {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  if (authApiPaths.some((path) => pathname.startsWith(path))) {
    return NextResponse.next();
  }

  if (publicPaths.includes(pathname)) {
    if (session && role === "ADMIN") return NextResponse.redirect(new URL("/admin", request.url));
    if (session && role === "SITE_INCHARGE") return NextResponse.redirect(new URL("/site-incharge", request.url));
    if (session && role === "FOREMAN") return NextResponse.redirect(new URL("/foreman", request.url));
    return NextResponse.next();
  }

  if (!session || !role) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  if (pathname.startsWith("/admin") && role !== "ADMIN") {
    return NextResponse.redirect(new URL(role === "SITE_INCHARGE" ? "/site-incharge" : "/foreman", request.url));
  }

  if (pathname.startsWith("/site-incharge") && role !== "SITE_INCHARGE") {
    return NextResponse.redirect(new URL(role === "ADMIN" ? "/admin" : "/foreman", request.url));
  }

  if (pathname.startsWith("/foreman") && role !== "FOREMAN") {
    return NextResponse.redirect(new URL(role === "ADMIN" ? "/admin" : "/site-incharge", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)"],
};
