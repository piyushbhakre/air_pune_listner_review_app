export type AccessRole = "User";

export const PUBLIC_AUTH_PATHS = ["/login", "/signup"] as const;
export const PROTECTED_USER_PATHS = ["/dashboard"] as const;

export function toAccessRole(rawRole?: string | null): AccessRole | null {
  if (!rawRole) return null;
  const normalized = rawRole.trim().toLowerCase();
  if (normalized === "user" || normalized === "listener") {
    return "User";
  }
  return null;
}

export function isPublicAuthPath(pathname: string): boolean {
  return PUBLIC_AUTH_PATHS.some(
    (publicPath) => pathname === publicPath || pathname.startsWith(`${publicPath}/`)
  );
}

export function getHomePathForRole(role: AccessRole): string {
  switch (role) {
    case "User":
      return "/dashboard";
  }
}

export function canAccessPath(pathname: string, role: AccessRole | null): boolean {
  if (isPublicAuthPath(pathname)) {
    return true;
  }

  if (!role) {
    return false;
  }

  if (role === "User") {
    return PROTECTED_USER_PATHS.some(
      (allowed) => pathname === allowed || pathname.startsWith(`${allowed}/`)
    );
  }

  return false;
}
