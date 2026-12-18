"use client";

import Link from "next/link";
import AuthCardView from "../components/auth-card/AuthCardView";
import AuthTextFieldView from "../components/auth-text-field/AuthTextFieldView";
import AuthPasswordFieldView from "../components/auth-password-field/AuthPasswordFieldView";
import AuthButtonView from "../components/auth-button/AuthButtonView";
import { useSignup } from "./SignupController";

export default function SignupView() {
  const {
    form,
    errors,
    apiError,
    loading,
    successMessage,
    setField,
    handleSubmit,
  } = useSignup();

  return (
    <AuthCardView
      title="Create account"
      subtitle="Register as an AIR listener"
      footer={
        <>
          Already have an account?{" "}
          <Link href="/login" className="font-semibold text-blue-700 hover:underline">
            Log in
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-3">
        <AuthTextFieldView
          id="signup-name"
          label="Name"
          autoComplete="name"
          maxLength={100}
          placeholder="Your full name"
          value={form.name}
          onChange={setField("name")}
          error={errors.name}
        />
        <AuthTextFieldView
          id="signup-email"
          label="Email"
          type="email"
          autoComplete="email"
          maxLength={255}
          placeholder="you@example.com"
          value={form.email}
          onChange={setField("email")}
          error={errors.email}
        />
        <AuthTextFieldView
          id="signup-number"
          label="Mobile Number"
          type="tel"
          inputMode="numeric"
          maxLength={10}
          autoComplete="tel"
          placeholder="10-digit mobile number"
          value={form.number}
          onChange={setField("number")}
          error={errors.number}
        />
        <AuthPasswordFieldView
          id="signup-password"
          label="Password"
          autoComplete="new-password"
          placeholder="At least 8 characters"
          value={form.password}
          onChange={setField("password")}
          error={errors.password}
        />
        <AuthPasswordFieldView
          id="signup-confirm-password"
          label="Confirm password"
          autoComplete="new-password"
          placeholder="Re-enter your password"
          value={form.confirmPassword}
          onChange={setField("confirmPassword")}
          error={errors.confirmPassword}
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

        <AuthButtonView label="Sign up" loading={loading} />
      </form>
    </AuthCardView>
  );
}
