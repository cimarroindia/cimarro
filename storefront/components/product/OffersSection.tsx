"use client";

import * as React from "react";
import { Check, Copy, Tag } from "lucide-react";
import { pdpConfig } from "@/config/product";
import { useToast } from "@/components/shared/ToastProvider";

/**
 * Promotional coupon/offer cards with one-tap copy-code buttons.
 */
export function OffersSection() {
  const { showToast } = useToast();
  const [copiedId, setCopiedId] = React.useState<string | null>(null);

  const handleCopy = async (id: string, code: string) => {
    try {
      await navigator.clipboard.writeText(code);
    } catch {
      // clipboard fallback ignored
    }
    setCopiedId(id);
    showToast(`${pdpConfig.copiedToast}: ${code}`, "success");
    window.setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <section className="flex flex-col gap-3">
      <h2 className="text-xs font-bold uppercase tracking-wider text-black">
        {pdpConfig.offersHeading}
      </h2>
      <div className="grid gap-2.5 sm:grid-cols-2">
        {pdpConfig.offers.map((offer) => {
          const isCopied = copiedId === offer.id;
          return (
            <div
              key={offer.id}
              className="flex items-center justify-between gap-3 rounded-[2px] border border-gray-200 bg-gray-50 p-3"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <Tag className="h-3.5 w-3.5 shrink-0 text-accent" aria-hidden="true" />
                  <span className="text-xs font-bold text-black">
                    {offer.title}
                  </span>
                </div>
                <p className="mt-0.5 text-xs text-gray-600">
                  {offer.description}
                </p>
              </div>
              <button
                type="button"
                onClick={() => void handleCopy(offer.id, offer.code)}
                className="inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-[2px] border border-dashed border-gray-400 bg-white px-2.5 text-[11px] font-bold uppercase tracking-wider text-black hover:border-black cursor-pointer"
              >
                <span>{isCopied ? pdpConfig.copiedLabel : offer.code}</span>
                {isCopied ? (
                  <Check className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                ) : (
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                )}
              </button>
            </div>
          );
        })}
      </div>
    </section>
  );
}
