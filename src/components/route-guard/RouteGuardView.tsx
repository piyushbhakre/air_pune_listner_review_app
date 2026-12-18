"use client";

import type { RouteGuardProps } from "./RouteGuardModel";
import { useRouteGuard } from "./RouteGuardController";

export default function RouteGuardView({ children }: RouteGuardProps) {
  const { isAuthorized, isChecking } = useRouteGuard();

  if (isChecking || !isAuthorized) {
    return (
      <div
        className="flex min-h-dvh w-full flex-col items-center justify-center gap-3 px-4"
        style={{ backgroundColor: "#f8fafc", color: "#0f172a" }}
      >
        <div
          className="h-9 w-9 animate-spin rounded-full border-3 border-blue-200 border-t-blue-700"
          aria-hidden="true"
        />
        <p className="text-sm font-semibold text-slate-600">
          Verifying listener session...
        </p>
      </div>
    );
  }

  return <>{children}</>;
}
