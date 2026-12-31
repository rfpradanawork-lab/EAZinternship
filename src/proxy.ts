import { NextRequest, NextResponse } from "next/server";
import { verify } from "@/lib/session";
export async function proxy(r: NextRequest) {
  if (!(await verify(r.cookies.get("eaz")?.value)))
    return NextResponse.redirect(new URL("/login", r.url));
}
export const config = {
  matcher: [
    "/dashboard/:path*",
    "/workspace/:path*",
    "/settings/:path*",
    "/history/:path*",
  ],
};
