import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import {
  USER_TOKEN_COOKIE,
  clearUserAuthCookies,
  setUserAuthCookies,
} from "@/lib/server/authCookies";
import { callBackend } from "@/lib/server/backendClient";

interface BackendLoginPayload {
  message?: string;
  token?: string;
  user?: {
    id: string;
    name: string;
    email: string;
    number?: string;
  };
}

async function readRawBody(request: NextRequest): Promise<string | undefined> {
  if (request.method === "GET" || request.method === "HEAD") {
    return undefined;
  }
  const text = await request.text().catch(() => "");
  return text.length > 0 ? text : undefined;
}

export async function handleBffSignup(request: NextRequest): Promise<NextResponse> {
  const body = await readRawBody(request);
  const result = await callBackend("/api/user/auth/signup", {
    method: "POST",
    body,
  });

  return NextResponse.json(result.data, { status: result.status });
}

export async function handleBffLogin(request: NextRequest): Promise<NextResponse> {
  const body = await readRawBody(request);
  const result = await callBackend<BackendLoginPayload>("/api/user/auth/login", {
    method: "POST",
    body,
  });

  if (!result.ok || !result.data?.token || !result.data?.user) {
    const errorResponse = NextResponse.json(result.data, { status: result.status });
    if (result.status === 401) {
      clearUserAuthCookies(errorResponse);
    }
    return errorResponse;
  }

  // Strip the JWT token so it is NEVER exposed to the browser
  const response = NextResponse.json(
    {
      message: result.data.message ?? "Login successful",
      user: {
        id: result.data.user.id,
        name: result.data.user.name,
        email: result.data.user.email,
        number: result.data.user.number,
        role: "User",
      },
    },
    { status: 200 }
  );

  setUserAuthCookies(response, result.data.token, "user");
  return response;
}

export async function handleBffLogout(request: NextRequest): Promise<NextResponse> {
  const token = request.cookies.get(USER_TOKEN_COOKIE)?.value;

  if (token) {
    // Revoke Bearer token in dbo.revoked_tokens on backend
    await callBackend("/api/user/auth/logout", {
      method: "POST",
      token,
    });
  }

  const response = NextResponse.json(
    { message: "Logged out successfully", role: "user" },
    { status: 200 }
  );
  clearUserAuthCookies(response);
  return response;
}

export async function handleBffUserProxy(
  request: NextRequest,
  pathSegments: string[]
): Promise<NextResponse> {
  const token = request.cookies.get(USER_TOKEN_COOKIE)?.value;

  if (!token) {
    const unauthorized = NextResponse.json(
      { message: "Authentication required. Please log in." },
      { status: 401 }
    );
    clearUserAuthCookies(unauthorized);
    return unauthorized;
  }

  const subPath = pathSegments.map((s) => encodeURIComponent(s)).join("/");
  const body = await readRawBody(request);

  const result = await callBackend(`/api/user/${subPath}`, {
    method: request.method,
    body,
    token,
    search: request.nextUrl.search,
  });

  const response = NextResponse.json(result.data, { status: result.status });

  // A backend 401 or 403 clears the auth cookies automatically
  if (result.status === 401 || result.status === 403) {
    clearUserAuthCookies(response);
  }

  return response;
}
