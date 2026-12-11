"use client";

import * as React from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { z } from "zod";
import { accountConfig } from "@/config/account";
import {
  loginWithEmail,
  loginWithGoogle,
  signUpWithEmail,
} from "@/lib/api/auth";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/store/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { SectionHeader } from "@/components/shared/SectionHeader";
import { useToast } from "@/components/shared/ToastProvider";

const signInSchema = z.object({
  email: z.string().trim().email("Enter a valid email address."),
  password: z.string().min(6, "Password must be at least 6 characters."),
});

const signUpSchema = signInSchema.extend({
  name: z.string().trim().min(2, "Enter your full name."),
});

export interface LoginFormProps {
  onSuccess?: () => void;
}

/**
 * Customer sign-in and sign-up form supporting Google OAuth and Email/Password only.
 */
export function LoginForm({ onSuccess }: LoginFormProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = searchParams.get("next") ?? "/account";

  const setUser = useAuthStore((s) => s.setUser);
  const { showToast } = useToast();

  const [mode, setMode] = React.useState<"signin" | "signup">("signin");
  const [name, setName] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [error, setError] = React.useState<string | null>(null);
  const [notice, setNotice] = React.useState<string | null>(null);
  const [isLoading, setIsLoading] = React.useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = React.useState(false);

  const handleGoogleAuth = async () => {
    setError(null);
    setNotice(null);
    setIsGoogleLoading(true);
    try {
      await loginWithGoogle(nextPath);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not start Google sign-in."
      );
      setIsGoogleLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setNotice(null);

    if (mode === "signin") {
      const parsed = signInSchema.safeParse({ email, password });
      if (!parsed.success) {
        setError(parsed.error.issues[0]?.message ?? "Check your credentials.");
        return;
      }

      setIsLoading(true);
      try {
        const user = await loginWithEmail(
          parsed.data.email,
          parsed.data.password
        );
        setUser(user);
        showToast(accountConfig.login.successToast, "success");
        if (onSuccess) {
          onSuccess();
        } else {
          router.push(nextPath);
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : "Sign in failed.");
      } finally {
        setIsLoading(false);
      }
      return;
    }

    const parsed = signUpSchema.safeParse({ name, email, password });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Check your details.");
      return;
    }

    setIsLoading(true);
    try {
      const result = await signUpWithEmail(
        parsed.data.name,
        parsed.data.email,
        parsed.data.password
      );
      if (result.needsEmailConfirmation) {
        setNotice(accountConfig.login.confirmEmailNotice);
        setMode("signin");
        setPassword("");
      } else if (result.user) {
        setUser(result.user);
        showToast(accountConfig.login.successToast, "success");
        if (onSuccess) {
          onSuccess();
        } else {
          router.push(nextPath);
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Sign up failed.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <SectionHeader
        eyebrow={accountConfig.login.eyebrow}
        title={accountConfig.login.title}
      />

      <p className="text-sm text-gray-600">{accountConfig.login.subtitle}</p>

      {/* Google Auth */}
      <button
        type="button"
        onClick={() => void handleGoogleAuth()}
        disabled={isGoogleLoading || isLoading}
        className="flex min-h-12 w-full items-center justify-center gap-3 rounded-[2px] border border-gray-300 bg-white px-4 text-xs font-bold uppercase tracking-[0.14em] text-black hover:border-black hover:bg-gray-50 disabled:opacity-50 cursor-pointer"
      >
        <svg
          className="h-4 w-4 shrink-0"
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <path
            fill="#4285F4"
            d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
          />
          <path
            fill="#34A853"
            d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
          />
          <path
            fill="#FBBC05"
            d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
          />
          <path
            fill="#EA4335"
            d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
          />
        </svg>
        <span>
          {isGoogleLoading ? "Redirecting..." : accountConfig.login.googleLabel}
        </span>
      </button>

      {/* Divider */}
      <div className="relative flex items-center justify-center">
        <span className="h-px w-full bg-gray-200" aria-hidden="true" />
        <span className="absolute bg-white px-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-gray-500">
          {accountConfig.login.dividerLabel}
        </span>
      </div>

      {/* Sign In / Sign Up Mode Switcher */}
      <div className="grid grid-cols-2 border border-gray-200">
        <button
          type="button"
          onClick={() => {
            setMode("signin");
            setError(null);
          }}
          className={cn(
            "min-h-11 text-xs font-bold uppercase tracking-[0.14em] cursor-pointer transition-colors",
            mode === "signin"
              ? "bg-black text-white"
              : "bg-white text-gray-600 hover:text-black"
          )}
        >
          {accountConfig.login.signInTab}
        </button>
        <button
          type="button"
          onClick={() => {
            setMode("signup");
            setError(null);
          }}
          className={cn(
            "min-h-11 text-xs font-bold uppercase tracking-[0.14em] cursor-pointer transition-colors",
            mode === "signup"
              ? "bg-black text-white"
              : "bg-white text-gray-600 hover:text-black"
          )}
        >
          {accountConfig.login.signUpTab}
        </button>
      </div>

      {notice && (
        <div
          role="status"
          className="rounded-[2px] border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs text-emerald-900"
        >
          {notice}
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="rounded-[2px] border border-price-red/30 bg-red-50 px-4 py-3 text-xs text-price-red"
        >
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        {mode === "signup" && (
          <Input
            label={accountConfig.login.nameLabel}
            type="text"
            autoComplete="name"
            placeholder={accountConfig.login.namePlaceholder}
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
        )}

        <Input
          label={accountConfig.login.emailLabel}
          type="email"
          autoComplete="email"
          placeholder={accountConfig.login.emailPlaceholder}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />

        <Input
          label={accountConfig.login.passwordLabel}
          type="password"
          autoComplete={mode === "signin" ? "current-password" : "new-password"}
          placeholder={accountConfig.login.passwordPlaceholder}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          minLength={6}
          required
        />

        <Button
          type="submit"
          variant="primary"
          size="lg"
          isLoading={isLoading}
          className="w-full"
        >
          {mode === "signin"
            ? accountConfig.login.signInButton
            : accountConfig.login.signUpButton}
        </Button>
      </form>
    </div>
  );
}
