"use client";

import * as React from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { z } from "zod";
import { accountConfig } from "@/config/account";
import { loginWithPhone } from "@/lib/api/auth";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/store/auth";
import { Button } from "@/components/ui/button";
import { SectionHeader } from "@/components/shared/SectionHeader";
import { useToast } from "@/components/shared/ToastProvider";

const phoneSchema = z.string().regex(/^[6-9]\d{9}$/);
const MOCK_OTP = "123456";

export interface LoginFormProps {
  allowGuest?: boolean;
  onSuccess?: () => void;
}

/**
 * +91 mobile OTP login flow with 6-box auto-advance, paste support, and 30s resend timer.
 */
export function LoginForm({ allowGuest = true, onSuccess }: LoginFormProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = searchParams.get("next") ?? "/account";

  const setUser = useAuthStore((s) => s.setUser);
  const setGuest = useAuthStore((s) => s.setGuest);
  const { showToast } = useToast();

  const [step, setStep] = React.useState<"phone" | "otp">("phone");
  const [phone, setPhone] = React.useState("");
  const [phoneError, setPhoneError] = React.useState<string | undefined>();
  const [otpDigits, setOtpDigits] = React.useState<string[]>([
    "",
    "",
    "",
    "",
    "",
    "",
  ]);
  const [otpError, setOtpError] = React.useState<string | undefined>();
  const [resendTimer, setResendTimer] = React.useState(30);
  const [isLoading, setIsLoading] = React.useState(false);

  const otpRefs = React.useRef<Array<HTMLInputElement | null>>([]);

  React.useEffect(() => {
    if (step !== "otp" || resendTimer <= 0) {
      return;
    }
    const id = window.setTimeout(() => setResendTimer((t) => t - 1), 1000);
    return () => window.clearTimeout(id);
  }, [step, resendTimer]);

  const handleSendOtp = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!phoneSchema.safeParse(phone).success) {
      setPhoneError(accountConfig.login.phoneError);
      return;
    }
    setPhoneError(undefined);
    setOtpDigits(["", "", "", "", "", ""]);
    setOtpError(undefined);
    setResendTimer(30);
    setStep("otp");
    window.setTimeout(() => otpRefs.current[0]?.focus(), 30);
  };

  const handleOtpChange = (index: number, raw: string) => {
    const digit = raw.replace(/\D/g, "").slice(-1);
    const next = [...otpDigits];
    next[index] = digit;
    setOtpDigits(next);
    if (otpError) {
      setOtpError(undefined);
    }
    if (digit && index < 5) {
      otpRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpKeyDown = (
    index: number,
    e: React.KeyboardEvent<HTMLInputElement>
  ) => {
    if (e.key === "Backspace" && !otpDigits[index] && index > 0) {
      otpRefs.current[index - 1]?.focus();
    }
  };

  const handleOtpPaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    const pasted = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6);
    if (!pasted) {
      return;
    }
    e.preventDefault();
    const next = ["", "", "", "", "", ""];
    for (let i = 0; i < pasted.length; i++) {
      next[i] = pasted[i];
    }
    setOtpDigits(next);
    const focusIdx = Math.min(5, pasted.length);
    otpRefs.current[focusIdx]?.focus();
  };

  const handleVerifyOtp = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const joined = otpDigits.join("");
    if (joined !== MOCK_OTP) {
      setOtpError(accountConfig.login.otpInvalidError);
      return;
    }
    setOtpError(undefined);
    setIsLoading(true);
    try {
      const user = await loginWithPhone(phone);
      setUser(user);
      showToast(accountConfig.login.successToast, "success");
      if (onSuccess) {
        onSuccess();
      } else {
        router.push(nextPath);
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleGuest = () => {
    document.cookie = `cimarro-guest=1; path=/; max-age=86400; SameSite=Lax`;
    setGuest(true);
    if (onSuccess) {
      onSuccess();
    } else {
      router.push(nextPath.startsWith("/checkout") ? nextPath : "/");
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <SectionHeader
        eyebrow={accountConfig.login.eyebrow}
        title={accountConfig.login.title}
      />

      {step === "phone" ? (
        <form onSubmit={handleSendOtp} className="flex flex-col gap-4">
          <p className="text-sm text-gray-600">{accountConfig.login.subtitle}</p>

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="login-phone"
              className="text-xs font-semibold uppercase tracking-wider text-gray-900"
            >
              {accountConfig.login.phoneLabel}
            </label>
            <div className="flex items-center rounded-[2px] border border-gray-300 focus-within:border-black">
              <span className="inline-flex min-h-12 items-center border-r border-gray-300 bg-gray-50 px-3.5 text-sm font-semibold text-black">
                +91
              </span>
              <input
                id="login-phone"
                type="tel"
                inputMode="numeric"
                maxLength={10}
                value={phone}
                onChange={(e) => {
                  setPhone(e.target.value.replace(/\D/g, "").slice(0, 10));
                  if (phoneError) {
                    setPhoneError(undefined);
                  }
                }}
                placeholder={accountConfig.login.phonePlaceholder}
                className="min-h-12 flex-1 bg-transparent px-3.5 text-sm text-black placeholder:text-gray-600 focus:outline-none"
              />
            </div>
            {phoneError && (
              <p className="text-xs font-medium text-price-red">{phoneError}</p>
            )}
          </div>

          <Button type="submit" variant="primary" className="w-full">
            {accountConfig.login.sendOtpLabel}
          </Button>

          {allowGuest && (
            <Button
              type="button"
              variant="ghost"
              className="w-full"
              onClick={handleGuest}
            >
              {accountConfig.login.guestLabel}
            </Button>
          )}
        </form>
      ) : (
        <form onSubmit={handleVerifyOtp} className="flex flex-col gap-5">
          <div>
            <h2 className="text-base font-bold text-black">
              {accountConfig.login.otpHeading}
            </h2>
            <p className="mt-1 text-xs text-gray-600">
              {accountConfig.login.otpSubtextPrefix} {phone} ·{" "}
              <button
                type="button"
                onClick={() => setStep("phone")}
                className="font-semibold text-accent underline underline-offset-4 cursor-pointer"
              >
                {accountConfig.login.changePhoneLabel}
              </button>
            </p>
            <p className="mt-1 text-xs font-medium text-gray-600">
              {accountConfig.login.otpHint}
            </p>
          </div>

          <div className="grid grid-cols-6 gap-2">
            {otpDigits.map((digit, idx) => (
              <input
                key={idx}
                ref={(el) => {
                  otpRefs.current[idx] = el;
                }}
                type="text"
                inputMode="numeric"
                maxLength={1}
                aria-label={`OTP digit ${idx + 1}`}
                value={digit}
                onChange={(e) => handleOtpChange(idx, e.target.value)}
                onKeyDown={(e) => handleOtpKeyDown(idx, e)}
                onPaste={handleOtpPaste}
                className={cn(
                  "h-12 w-full rounded-[2px] border text-center text-base font-bold text-black focus:border-black",
                  otpError ? "border-price-red" : "border-gray-300"
                )}
              />
            ))}
          </div>
          {otpError && (
            <p className="text-xs font-medium text-price-red">{otpError}</p>
          )}

          <Button
            type="submit"
            variant="primary"
            className="w-full"
            isLoading={isLoading}
          >
            {accountConfig.login.verifyLabel}
          </Button>

          <div className="text-center text-xs text-gray-600">
            {resendTimer > 0 ? (
              <span>
                {accountConfig.login.resendPrefix} {resendTimer}s
              </span>
            ) : (
              <button
                type="button"
                onClick={() => setResendTimer(30)}
                className="font-semibold text-black underline underline-offset-4 cursor-pointer"
              >
                {accountConfig.login.resendLabel}
              </button>
            )}
          </div>
        </form>
      )}
    </div>
  );
}
