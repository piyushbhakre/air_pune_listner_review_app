import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import {
   canAccessPath,
  getHomePathForRole,
  isPublicAuthPath,
  toAccessRole,
} from "@/lib/auth/accessRules";
import { USER_ROLE_COOKIE, USER_TOKEN_COOKIE } from "@/lib/server/authCookies";

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get(USER_TOKEN_COOKIE)?.value;
  const rawRole = request.cookies.get(USER_ROLE_COOKIE)?.value ?? (token ? "user" : null);
  const role = token ? toAccessRole(rawRole) : null;

  if (pathname === "/") {
    const destination = role ? getHomePathForRole(role) : "/login";
    return NextResponse.redirect(new URL(destination, request.url));
  }

  if (isPublicAuthPath(pathname)) {
    if (role) {
      return NextResponse.redirect(new URL(getHomePathForRole(role), request.url));
    }
    return NextResponse.next();
  }

  if (!role || !canAccessPath(pathname, role)) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!api|_next/static|_next/image|images|favicon\\.ico|manifest\\.json|.*\\.(?:png|svg|jpg|jpeg|gif|webp|ico)$).*)",
  ],
};
