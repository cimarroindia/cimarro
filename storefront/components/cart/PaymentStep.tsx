"use client";

import * as React from "react";
import { z } from "zod";
import { checkoutConfig } from "@/config/checkout";
import {
  detectCardBrand,
  formatCardExpiry,
  formatCardNumber,
  isValidLuhn,
} from "@/lib/payment";
import { cn } from "@/lib/utils";
import { useCheckoutStore } from "@/store/checkout";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export interface PaymentStepProps {
  pincode: string;
  onBack: () => void;
  onNext: () => void;
}

const upiSchema = z.string().trim().regex(/^[\w.-]+@[\w.-]+$/);

/**
 * Checkout Step 2: Expandable payment radio options (UPI, Card with Luhn, Net Banking, COD).
 */
export function PaymentStep({ pincode, onBack, onNext }: PaymentStepProps) {
  const paymentMethod = useCheckoutStore((s) => s.paymentMethod);
  const setPaymentMethod = useCheckoutStore((s) => s.setPaymentMethod);
  const upiId = useCheckoutStore((s) => s.upiId);
  const setUpiId = useCheckoutStore((s) => s.setUpiId);
  const netBankingBank = useCheckoutStore((s) => s.netBankingBank);
  const setNetBankingBank = useCheckoutStore((s) => s.setNetBankingBank);

  const [cardNumber, setCardNumber] = React.useState("");
  const [cardExpiry, setCardExpiry] = React.useState("");
  const [cardCvv, setCardCvv] = React.useState("");
  const [cardName, setCardName] = React.useState("");
  const [error, setError] = React.useState<string | undefined>();

  const codAvailable = Number(pincode.slice(-1) || "1") % 5 !== 0;
  const cardBrand = detectCardBrand(cardNumber);

  const handleContinue = () => {
    setError(undefined);
    if (paymentMethod === "UPI") {
      if (!upiSchema.safeParse(upiId).success) {
        setError(checkoutConfig.payment.upiError);
        return;
      }
    } else if (paymentMethod === "CARD") {
      if (!isValidLuhn(cardNumber)) {
        setError("Enter a valid card number.");
        return;
      }
      if (!/^\d{2}\/\d{2}$/.test(cardExpiry)) {
        setError("Enter a valid expiry (MM/YY).");
        return;
      }
      if (cardCvv.length < 3) {
        setError("Enter a valid CVV.");
        return;
      }
      if (cardName.trim().length < 2) {
        setError("Enter cardholder name.");
        return;
      }
    } else if (paymentMethod === "COD" && !codAvailable) {
      setError(checkoutConfig.payment.codUnavailableText);
      return;
    }

    onNext();
  };

  return (
    <div className="flex flex-col gap-5">
      <h2 className="text-base font-bold uppercase tracking-wider text-black">
        {checkoutConfig.payment.heading}
      </h2>

      <div className="divide-y divide-gray-200 rounded-[2px] border border-gray-200">
        {checkoutConfig.payment.methods.map((method) => {
          const isSelected = paymentMethod === method.id;
          return (
            <div key={method.id} className="p-4">
              <label className="flex min-h-10 cursor-pointer items-center justify-between gap-3">
                <span className="flex items-center gap-3">
                  <input
                    type="radio"
                    name="checkout-payment"
                    checked={isSelected}
                    onChange={() => {
                      setPaymentMethod(method.id);
                      setError(undefined);
                    }}
                    className="h-4 w-4 accent-black"
                  />
                  <span className="text-sm font-semibold text-black">
                    {method.label}
                  </span>
                </span>
                <Badge variant="neutral">{method.badge}</Badge>
              </label>

              {isSelected && (
                <div className="mt-4 flex flex-col gap-3 pl-7">
                  {method.id === "UPI" && (
                    <>
                      <div className="flex flex-wrap gap-2">
                        {checkoutConfig.payment.upiApps.map((app) => (
                          <button
                            key={app}
                            type="button"
                            onClick={() =>
                              setUpiId(`user@${app.toLowerCase()}`)
                            }
                            className="min-h-10 rounded-[2px] border border-gray-300 bg-gray-50 px-3 text-xs font-semibold text-black hover:border-black cursor-pointer"
                          >
                            {app}
                          </button>
                        ))}
                      </div>
                      <Input
                        value={upiId}
                        onChange={(e) => {
                          setUpiId(e.target.value);
                          setError(undefined);
                        }}
                        placeholder={checkoutConfig.payment.upiPlaceholder}
                        error={error}
                      />
                    </>
                  )}

                  {method.id === "CARD" && (
                    <div className="flex flex-col gap-3">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-gray-600">Detected Network</span>
                        <Badge variant="bestseller">{cardBrand}</Badge>
                      </div>
                      <Input
                        label="Card Number"
                        inputMode="numeric"
                        value={cardNumber}
                        onChange={(e) => {
                          setCardNumber(formatCardNumber(e.target.value));
                          setError(undefined);
                        }}
                        placeholder="4532 0155 8291 0012"
                      />
                      <div className="grid grid-cols-2 gap-3">
                        <Input
                          label="Expiry (MM/YY)"
                          inputMode="numeric"
                          maxLength={5}
                          value={cardExpiry}
                          onChange={(e) =>
                            setCardExpiry(formatCardExpiry(e.target.value))
                          }
                          placeholder="08/28"
                        />
                        <Input
                          label="CVV"
                          type="password"
                          inputMode="numeric"
                          maxLength={4}
                          value={cardCvv}
                          onChange={(e) =>
                            setCardCvv(
                              e.target.value.replace(/\D/g, "").slice(0, 4)
                            )
                          }
                          placeholder="123"
                        />
                      </div>
                      <Input
                        label="Name on Card"
                        value={cardName}
                        onChange={(e) => setCardName(e.target.value)}
                        placeholder="AARAV MEHTA"
                        error={error}
                      />
                    </div>
                  )}

                  {method.id === "NETBANKING" && (
                    <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                      {checkoutConfig.payment.banks.map((bank) => (
                        <button
                          key={bank}
                          type="button"
                          onClick={() => setNetBankingBank(bank)}
                          className={cn(
                            "min-h-11 rounded-[2px] border px-3 text-xs font-semibold text-left cursor-pointer",
                            netBankingBank === bank
                              ? "border-black bg-black text-white"
                              : "border-gray-300 bg-white text-black hover:border-black"
                          )}
                        >
                          {bank}
                        </button>
                      ))}
                    </div>
                  )}

                  {method.id === "COD" && (
                    <p
                      className={cn(
                        "rounded-[2px] px-3 py-2 text-xs font-medium",
                        codAvailable
                          ? "bg-gray-50 text-gray-800"
                          : "bg-peach text-price-red"
                      )}
                    >
                      {codAvailable
                        ? checkoutConfig.payment.codAvailableText
                        : checkoutConfig.payment.codUnavailableText}
                    </p>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="flex gap-3">
        <Button variant="secondary" className="flex-1" onClick={onBack}>
          {checkoutConfig.payment.backLabel}
        </Button>
        <Button variant="primary" className="flex-1" onClick={handleContinue}>
          {checkoutConfig.payment.continueLabel}
        </Button>
      </div>
    </div>
  );
}
