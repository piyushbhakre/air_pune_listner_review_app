"use client";

import { usePathname } from "next/navigation";
import type { HeaderDisplayMode } from "./HeaderWrapperModel";

export const HIDDEN_ON: readonly string[] = ["/dashboard"];
export const TRANSPARENT_ON: readonly string[] = ["/login", "/signup"];

function matchesAnyPath(pathname: string, list: readonly string[]): boolean {
  return list.some((entry) => pathname === entry || pathname.startsWith(`${entry}/`));
}

export function useHeaderWrapper(): { mode: HeaderDisplayMode } {
  const pathname = usePathname() ?? "";

  if (matchesAnyPath(pathname, HIDDEN_ON)) {
    return { mode: "hidden" };
  }

  if (matchesAnyPath(pathname, TRANSPARENT_ON)) {
    return { mode: "transparent" };
  }

  return { mode: "default" };
}
