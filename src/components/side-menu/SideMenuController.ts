"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { logoutSession } from "@/lib/auth/sessionStore";
import type { SideMenuNavItem } from "./SideMenuModel";

export const DEFAULT_SIDE_MENU_ITEMS: SideMenuNavItem[] = [
  { id: "dashboard", label: "Live Broadcast & Review", href: "/dashboard" },
];

export function useSideMenu(isOpen: boolean, onClose: () => void) {
  const router = useRouter();
  const pathname = usePathname();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose]);

  const handleNavigate = (href: string) => {
    onClose();
    router.push(href);
  };

  const handleLogout = async () => {
    if (isLoggingOut) return;
    setIsLoggingOut(true);
    await logoutSession();
  };

  return {
    pathname,
    menuItems: DEFAULT_SIDE_MENU_ITEMS,
    isLoggingOut,
    handleNavigate,
    handleLogout,
  };
}
