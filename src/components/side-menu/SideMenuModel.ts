import type { SessionUser } from "@/lib/auth/sessionStore";

export interface SideMenuNavItem {
  id: string;
  label: string;
  href: string;
}

export interface SideMenuProps {
  isOpen: boolean;
  onClose: () => void;
  user: SessionUser | null;
}
