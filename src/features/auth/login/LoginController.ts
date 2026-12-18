"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import { useRouter } from "next/navigation";
import { ApiClientError } from "@/lib/apiClient";
import { loginUser } from "@/lib/services/authApi";
import type { LoginCredentials, LoginErrors } from "./LoginModel";

export function validateLogin({ email, password }: LoginCredentials): LoginErrors {
  const errors: LoginErrors = {};
  const trimmedEmail = email.trim();
  if (!trimmedEmail) errors.email = "Email is required";
  else if (!/^\S+@\S+\.\S+$/.test(trimmedEmail)) errors.email = "Enter a valid email";
  if (!password) errors.password = "Password is required";
  return errors;
}

export function useLogin() {
  const router = useRouter();
  const [credentials, setCredentials] = useState<LoginCredentials>({
    email: "",
    password: "",
  });
  const [errors, setErrors] = useState<LoginErrors>({});
  const [apiError, setApiError] = useState("");
  const [loading, setLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");

  const setField = (field: keyof LoginCredentials) => (value: string) => {
    setCredentials((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
    if (apiError) setApiError("");
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const validationErrors = validateLogin(credentials);
    setErrors(validationErrors);
    setApiError("");
    setSuccessMessage("");

    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    setLoading(true);
    try {
      const response = await loginUser(credentials);
      setSuccessMessage(response.message || "Login successful");
      router.replace("/dashboard");
      router.refresh();
    } catch (err) {
      if (err instanceof ApiClientError) {
        setApiError(err.message);
      } else {
        setApiError("Something went wrong while signing in. Please try again.");
      }
      setLoading(false);
    }
  };

  return {
    credentials,
    errors,
    apiError,
    loading,
    successMessage,
    setField,
    handleSubmit,
  };
}
