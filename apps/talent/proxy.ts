import { NextResponse, type NextRequest } from "next/server";
import { SESSION } from "@/lib/mock-services/session";

/** Visitors see the sign-in page first. */
export function proxy(request: NextRequest) {
  if (request.cookies.get(SESSION)?.value) return;
  return NextResponse.redirect(new URL("/sign-in", request.url));
}

// Everything except the sign-in page itself and the files it needs.
export const config = { matcher: ["/((?!sign-in|_next|brand|favicon.ico).*)"] };
