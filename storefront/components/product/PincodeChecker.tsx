"use client";

import * as React from "react";
import { Banknote, Truck } from "lucide-react";
import { z } from "zod";
import { pdpConfig } from "@/config/product";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const pincodeSchema = z.string().regex(/^\d{6}$/);

interface DeliveryEstimate {
  pincode: string;
  etaText: string;
  codAvailable: boolean;
}

function computeMockEstimate(pincode: string): DeliveryEstimate {
  const lastDigit = Number(pincode[5]);
  const days = 3 + (lastDigit % 3);
  const eta = new Date(Date.now() + days * 24 * 60 * 60 * 1000);
  const etaText = eta.toLocaleDateString("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short",
  });
  return {
    pincode,
    etaText,
    codAvailable: lastDigit % 5 !== 0,
  };
}

/**
 * 6-digit Indian pincode delivery & COD checker with localStorage persistence.
 */
export function PincodeChecker() {
  const [pincode, setPincode] = React.useState("");
  const [error, setError] = React.useState<string | undefined>();
  const [estimate, setEstimate] = React.useState<DeliveryEstimate | null>(null);

  React.useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const saved = window.localStorage.getItem(pdpConfig.pincode.storageKey);
        if (saved && pincodeSchema.safeParse(saved).success) {
          setPincode(saved);
          setEstimate(computeMockEstimate(saved));
        }
      } catch {
        // ignore storage errors
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  const handleCheck = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmed = pincode.trim();
    if (!pincodeSchema.safeParse(trimmed).success) {
      setError(pdpConfig.pincode.invalidError);
      setEstimate(null);
      return;
    }
    setError(undefined);
    setEstimate(computeMockEstimate(trimmed));
    try {
      window.localStorage.setItem(pdpConfig.pincode.storageKey, trimmed);
    } catch {
      // ignore storage errors
    }
  };

  return (
    <section className="flex flex-col gap-3 rounded-[2px] border border-gray-200 p-4">
      <h2 className="text-xs font-bold uppercase tracking-wider text-black">
        {pdpConfig.pincode.heading}
      </h2>

      <form onSubmit={handleCheck} className="flex items-start gap-2">
        <div className="flex-1">
          <Input
            type="text"
            inputMode="numeric"
            maxLength={6}
            value={pincode}
            onChange={(e) => {
              setPincode(e.target.value.replace(/\D/g, "").slice(0, 6));
              if (error) {
                setError(undefined);
              }
            }}
            placeholder={pdpConfig.pincode.placeholder}
            aria-label={pdpConfig.pincode.placeholder}
            error={error}
          />
        </div>
        <Button type="submit" variant="secondary" className="shrink-0">
          {pdpConfig.pincode.buttonLabel}
        </Button>
      </form>

      {estimate && (
        <div className="flex flex-col gap-1.5 text-xs text-gray-800">
          <div className="flex items-center gap-2">
            <Truck className="h-4 w-4 text-accent" aria-hidden="true" />
            <span>
              {pdpConfig.pincode.deliveryPrefix}{" "}
              <strong className="text-black">{estimate.etaText}</strong>
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Banknote className="h-4 w-4 text-accent" aria-hidden="true" />
            <span>
              {estimate.codAvailable
                ? pdpConfig.pincode.codAvailable
                : pdpConfig.pincode.codUnavailable}
            </span>
          </div>
        </div>
      )}
    </section>
  );
}
