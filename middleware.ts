import { NextRequest, NextResponse } from "next/server";
import { getTokenFromRequest, verifyAuthToken } from "@/lib/auth";

export async function middleware(request: NextRequest) {
  const token = getTokenFromRequest(request);

  if (!token) {
    return handleUnauthorized(request);
  }

  try {
    await verifyAuthToken(token);
    return NextResponse.next();
  } catch {
    return handleUnauthorized(request);
  }
}

function handleUnauthorized(request: NextRequest) {
  if (request.nextUrl.pathname.startsWith("/api/")) {
    return NextResponse.json({ message: "Unauthorized." }, { status: 401 });
  }

  const loginUrl = new URL("/login", request.url);
  loginUrl.searchParams.set("from", request.nextUrl.pathname);
  return NextResponse.redirect(loginUrl);
}

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/rooms/:path*",
    "/api/protected/:path*",
    "/api/rooms/:path*",
    "/api/expenses/:path*",
    "/api/fixed-charges/:path*",
    "/api/summary/:path*"
  ]
};
