"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import { useRouter } from "next/navigation";
import { ApiClientError } from "@/lib/apiClient";
import { signupUser } from "@/lib/services/authApi";
import type { SignupErrors, SignupForm } from "./SignupModel";

export function validateSignup({
  name,
  email,
  number,
  password,
  confirmPassword,
}: SignupForm): SignupErrors {
  const errors: SignupErrors = {};
  const trimmedName = name.trim();
  const trimmedEmail = email.trim();
  const trimmedNumber = number.trim();

  if (!trimmedName) errors.name = "Name is required";
  else if (trimmedName.length > 100) errors.name = "Name must be 100 characters or fewer";

  if (!trimmedEmail) errors.email = "Email is required";
  else if (trimmedEmail.length > 255 || !/^\S+@\S+\.\S+$/.test(trimmedEmail)) {
    errors.email = "Enter a valid email";
  }

  if (!trimmedNumber) errors.number = "Number is required";
  else if (!/^\d{10}$/.test(trimmedNumber)) {
    errors.number = "Number must be a valid 10-digit mobile number";
  }

  if (!password) errors.password = "Password is required";
  else if (password.length < 8) {
    errors.password = "Password must be at least 8 characters";
  }

  if (!confirmPassword) errors.confirmPassword = "Please confirm your password";
  else if (confirmPassword !== password) {
    errors.confirmPassword = "Password and confirm password do not match";
  }

  return errors;
}

export function useSignup() {
  const router = useRouter();
  const [form, setForm] = useState<SignupForm>({
    name: "",
    email: "",
    number: "",
    password: "",
    confirmPassword: "",
  });
  const [errors, setErrors] = useState<SignupErrors>({});
  const [apiError, setApiError] = useState("");
  const [loading, setLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");

  const setField = (field: keyof SignupForm) => (value: string) => {
    setForm((prev) => ({
      ...prev,
      [field]: field === "number" ? value.replace(/\D/g, "").slice(0, 10) : value,
    }));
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
    const found = validateSignup(form);
    setErrors(found);
    setApiError("");
    setSuccessMessage("");

    if (Object.keys(found).length > 0) return;

    setLoading(true);
    try {
      const response = await signupUser(form);
      setSuccessMessage(
        `${response.message || "Account created successfully"}! Redirecting to login...`
      );
      window.setTimeout(() => {
        router.push("/login");
      }, 900);
    } catch (err) {
      if (err instanceof ApiClientError) {
        setApiError(err.message);
        if (err.status === 409) {
          const lower = err.message.toLowerCase();
          if (lower.includes("email")) {
            setErrors((prev) => ({ ...prev, email: err.message }));
          } else if (lower.includes("mobile") || lower.includes("number")) {
            setErrors((prev) => ({ ...prev, number: err.message }));
          }
        }
      } else {
        setApiError("Unable to create account right now. Please try again.");
      }
      setLoading(false);
    }
  };

  return {
    form,
    errors,
    apiError,
    loading,
    successMessage,
    setField,
    handleSubmit,
  };
}
