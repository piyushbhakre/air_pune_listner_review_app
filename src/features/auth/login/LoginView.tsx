"use client";

import Link from "next/link";
import AuthCardView from "../components/auth-card/AuthCardView";
import AuthTextFieldView from "../components/auth-text-field/AuthTextFieldView";
import AuthPasswordFieldView from "../components/auth-password-field/AuthPasswordFieldView";
import AuthButtonView from "../components/auth-button/AuthButtonView";
import { useLogin } from "./LoginController";

export default function LoginView() {
  const {
    credentials,
    errors,
    apiError,
    loading,
    successMessage,
    setField,
    handleSubmit,
  } = useLogin();

  return (
    <AuthCardView
      title="Welcome back"
      subtitle="Log in to rate live Akashvani programs"
      footer={
        <>
          Don&apos;t have an account?{" "}
          <Link href="/signup" className="font-semibold text-blue-700 hover:underline">
            Sign up
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-3">
        <AuthTextFieldView
          id="login-email"
          label="Email"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          value={credentials.email}
          onChange={setField("email")}
          error={errors.email}
        />
        <AuthPasswordFieldView
          id="login-password"
          label="Password"
          placeholder="Enter your password"
          value={credentials.password}
          onChange={setField("password")}
          error={errors.password}
        />

        {apiError && (
          <p
            role="alert"
            className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700"
          >
            {apiError}
          </p>
        )}

        {successMessage && (
          <p className="rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-700">
            {successMessage}
          </p>
        )}

        <AuthButtonView label="Log in" loading={loading} />
      </form>
    </AuthCardView>
  );
}
