import type { NextResponse } from "next/server";

export const USER_TOKEN_COOKIE = "air_user_token";
export const USER_ROLE_COOKIE = "air_user_role";
export const AUTH_COOKIE_MAX_AGE = 60 * 60 * 24; // 24 hours (1d JWT expiry)

const IS_PRODUCTION = process.env.NODE_ENV === "production";

export function setUserAuthCookies(
  response: NextResponse,
  token: string,
  role: string = "user"
): void {
  response.cookies.set(USER_TOKEN_COOKIE, token, {
    httpOnly: true,
    secure: IS_PRODUCTION,
    sameSite: "lax",
    path: "/",
    maxAge: AUTH_COOKIE_MAX_AGE,
  });

  response.cookies.set(USER_ROLE_COOKIE, role, {
    httpOnly: true,
    secure: IS_PRODUCTION,
    sameSite: "lax",
    path: "/",
    maxAge: AUTH_COOKIE_MAX_AGE,
  });
}

export function clearUserAuthCookies(response: NextResponse): void {
  response.cookies.set(USER_TOKEN_COOKIE, "", {
    httpOnly: true,
    secure: IS_PRODUCTION,
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });

  response.cookies.set(USER_ROLE_COOKIE, "", {
    httpOnly: true,
    secure: IS_PRODUCTION,
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
}
