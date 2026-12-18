"use client";

import { useSyncExternalStore } from "react";
import {
  SESSION_CLEARED_EVENT,
  SESSION_STORAGE_KEY,
  apiClient,
} from "@/lib/apiClient";
import type { AccessRole } from "@/lib/auth/accessRules";
import { toAccessRole } from "@/lib/auth/accessRules";

export interface SessionUser {
  id: string;
  name: string;
  email: string;
  number?: string;
  role: AccessRole;
}

interface BackendMeResponse {
  data?: {
    id: string;
    name: string;
    email: string;
    number?: string;
  };
}

let memorySnapshot: SessionUser | null = null;
let initializedFromStorage = false;
let inflightSessionPromise: Promise<SessionUser | null> | null = null;
const listeners = new Set<() => void>();

function emitSessionChange(): void {
  listeners.forEach((listener) => listener());
}

function readFromSessionStorage(): SessionUser | null {
  if (typeof window === "undefined") return null;

  try {
    const raw = window.sessionStorage.getItem(SESSION_STORAGE_KEY);
    if (!raw) return null;

    const parsed = JSON.parse(raw) as Partial<SessionUser>;
    const role = toAccessRole(parsed.role ?? "User");
    if (
      typeof parsed.id === "string" &&
      typeof parsed.name === "string" &&
      typeof parsed.email === "string" &&
      role
    ) {
      return {
        id: parsed.id,
        name: parsed.name,
        email: parsed.email,
        number: typeof parsed.number === "string" ? parsed.number : undefined,
        role,
      };
    }
    return null;
  } catch {
    return null;
  }
}

function ensureStorageInitialized(): void {
  if (typeof window === "undefined" || initializedFromStorage) return;
  initializedFromStorage = true;
  memorySnapshot = readFromSessionStorage();

  window.addEventListener(SESSION_CLEARED_EVENT, () => {
    memorySnapshot = null;
    emitSessionChange();
  });
}

export function getSessionSnapshot(): SessionUser | null {
  ensureStorageInitialized();
  return memorySnapshot;
}

export function setSessionSnapshot(user: SessionUser): void {
  ensureStorageInitialized();
  memorySnapshot = user;

  if (typeof window !== "undefined") {
    try {
      window.sessionStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(user));
    } catch {
      // Ignore storage quota errors
    }
  }

  emitSessionChange();
}

export function clearSessionSnapshot(): void {
  ensureStorageInitialized();
  memorySnapshot = null;

  if (typeof window !== "undefined") {
    try {
      window.sessionStorage.removeItem(SESSION_STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
  }

  emitSessionChange();
}

export async function ensureSessionLoaded(): Promise<SessionUser | null> {
  const existing = getSessionSnapshot();
  if (existing) {
    return existing;
  }

  if (inflightSessionPromise) {
    return inflightSessionPromise;
  }

  inflightSessionPromise = apiClient
    .get<BackendMeResponse>("/user/auth/me", { skipAuthRedirect: true })
    .then((res) => {
      if (!res?.data?.id) {
        clearSessionSnapshot();
        return null;
      }

      const sessionUser: SessionUser = {
        id: res.data.id,
        name: res.data.name,
        email: res.data.email,
        number: res.data.number,
        role: "User",
      };

      setSessionSnapshot(sessionUser);
      return sessionUser;
    })
    .catch(() => {
      clearSessionSnapshot();
      return null;
    })
    .finally(() => {
      inflightSessionPromise = null;
    });

  return inflightSessionPromise;
}

export async function logoutSession(): Promise<void> {
  try {
    await apiClient.post("/auth/logout", undefined, { skipAuthRedirect: true });
  } catch {
    // Always clear client session even if token was already expired
  } finally {
    clearSessionSnapshot();
    if (typeof window !== "undefined") {
      window.location.replace("/login");
    }
  }
}

function subscribeSession(callback: () => void): () => void {
  ensureStorageInitialized();
  listeners.add(callback);
  return () => {
    listeners.delete(callback);
  };
}

function getServerSessionSnapshot(): SessionUser | null {
  return null;
}

export function useSessionUser(): SessionUser | null {
  return useSyncExternalStore(
    subscribeSession,
    getSessionSnapshot,
    getServerSessionSnapshot
  );
}
