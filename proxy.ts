import { type NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth/server";

const loginUrl = "/auth/sign-in";
const authenticate = auth?.middleware({ loginUrl });

export function proxy(request: NextRequest) {
  if (authenticate) return authenticate(request);
  return NextResponse.redirect(new URL(loginUrl, request.url));
}

export const config = {
  matcher: ["/dashboard/:path*"],
};
