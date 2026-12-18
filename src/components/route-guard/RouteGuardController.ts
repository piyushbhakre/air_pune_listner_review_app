"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { canAccessPath, getHomePathForRole } from "@/lib/auth/accessRules";
import { ensureSessionLoaded, useSessionUser } from "@/lib/auth/sessionStore";

export function useRouteGuard() {
  const router = useRouter();
  const pathname = usePathname();
  const sessionUser = useSessionUser();
  const [hasChecked, setHasChecked] = useState(false);

  useEffect(() => {
    let active = true;

    if (sessionUser) {
      if (!canAccessPath(pathname, sessionUser.role)) {
        router.replace(getHomePathForRole(sessionUser.role));
      }
      return () => {
        active = false;
      };
    }

    ensureSessionLoaded().then((loadedUser) => {
      if (!active) return;
      setHasChecked(true);

      if (!loadedUser) {
        router.replace("/login");
        return;
      }

      if (!canAccessPath(pathname, loadedUser.role)) {
        router.replace(getHomePathForRole(loadedUser.role));
      }
    });

    return () => {
      active = false;
    };
  }, [pathname, router, sessionUser]);

  const isAuthorized = Boolean(sessionUser && canAccessPath(pathname, sessionUser.role));
  const isChecking = !sessionUser && !hasChecked;

  return {
    isAuthorized,
    isChecking,
  };
}
