import { NextResponse, type NextRequest } from "next/server";

const SESSION_COOKIES = ["authjs.session-token", "__Secure-authjs.session-token"];

// Quick check for a session cookie on admin pages. The real check (signature, role) runs on the server in every page and action.
export function proxy(request: NextRequest) {
  if (request.nextUrl.pathname === "/admin/login") return;
  const hasSession = SESSION_COOKIES.some((name) => request.cookies.has(name));
  if (!hasSession) return NextResponse.redirect(new URL("/admin/login", request.url));
}

export const config = { matcher: ["/admin/:path*"] };
