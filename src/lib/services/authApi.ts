"use client";

import { apiClient } from "@/lib/apiClient";
import type { SessionUser } from "@/lib/auth/sessionStore";
import { logoutSession, setSessionSnapshot } from "@/lib/auth/sessionStore";

export interface SignupRequestPayload {
  name: string;
  email: string;
  number: string;
  password: string;
  confirmPassword: string;
}

export interface SignupUserRecord {
  id: string;
  name: string;
  email: string;
  number: string;
  createdAt: string;
  updatedAt: string;
}

export interface SignupResponsePayload {
  message: string;
  data: SignupUserRecord;
}

export interface LoginRequestPayload {
  email: string;
  password: string;
}

export interface LoginResponsePayload {
  message: string;
  user: {
    id: string;
    name: string;
    email: string;
    number?: string;
    role?: string;
  };
}

export interface MeResponsePayload {
  data: {
    id: string;
    name: string;
    email: string;
    number?: string;
    createdAt: string;
    updatedAt: string;
  };
}

export async function signupUser(
  payload: SignupRequestPayload
): Promise<SignupResponsePayload> {
  return apiClient.post<SignupResponsePayload>("/auth/signup", {
    name: payload.name.trim(),
    email: payload.email.trim().toLowerCase(),
    number: payload.number.trim(),
    password: payload.password,
    confirmPassword: payload.confirmPassword,
  });
}

export async function loginUser(
  payload: LoginRequestPayload
): Promise<{ message: string; user: SessionUser }> {
  const response = await apiClient.post<LoginResponsePayload>("/auth/login", {
    email: payload.email.trim().toLowerCase(),
    password: payload.password,
  });

  const sessionUser: SessionUser = {
    id: response.user.id,
    name: response.user.name,
    email: response.user.email,
    number: response.user.number,
    role: "User",
  };

  setSessionSnapshot(sessionUser);

  return {
    message: response.message,
    user: sessionUser,
  };
}

export async function fetchCurrentUser(): Promise<SessionUser> {
  const response = await apiClient.get<MeResponsePayload>("/user/auth/me");
  const sessionUser: SessionUser = {
    id: response.data.id,
    name: response.data.name,
    email: response.data.email,
    number: response.data.number,
    role: "User",
  };
  setSessionSnapshot(sessionUser);
  return sessionUser;
}

export async function logoutUser(): Promise<void> {
  await logoutSession();
}
