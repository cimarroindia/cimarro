"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { AlertCircle, Check, ShoppingBag } from "lucide-react";
import { z } from "zod";
import { checkoutConfig } from "@/config/checkout";
import { createOrder } from "@/lib/api/orders";
import { formatINR } from "@/lib/format";
import { paymentProvider } from "@/lib/payment";
import { calculateBagPricing } from "@/lib/pricing";
import { useIsMounted } from "@/lib/hooks";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/store/auth";
import { useCartStore } from "@/store/cart";
import { useCheckoutStore } from "@/store/checkout";
import type { Order } from "@/types";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { EmptyState } from "@/components/shared/EmptyState";
import { SectionHeader } from "@/components/shared/SectionHeader";
import { AddressStep } from "./AddressStep";
import { PaymentStep } from "./PaymentStep";

const phoneSchema = z.string().regex(/^[6-9]\d{9}$/);

/**
 * 3-step mobile-first checkout (Address, Payment, Review) with auth/guest gate and success/failure states.
 */
export function CheckoutClient() {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const items = useCartStore((s) => s.items);
  const clearCart = useCartStore((s) => s.clearCart);

  const step = useCheckoutStore((s) => s.step);
  const setStep = useCheckoutStore((s) => s.setStep);
  const guestPhone = useCheckoutStore((s) => s.guestPhone);
  const setGuestPhone = useCheckoutStore((s) => s.setGuestPhone);
  const addresses = useCheckoutStore((s) => s.addresses);
  const selectedAddressId = useCheckoutStore((s) => s.selectedAddressId);
  const paymentMethod = useCheckoutStore((s) => s.paymentMethod);
  const upiId = useCheckoutStore((s) => s.upiId);
  const netBankingBank = useCheckoutStore((s) => s.netBankingBank);
  const acceptedTerms = useCheckoutStore((s) => s.acceptedTerms);
  const setAcceptedTerms = useCheckoutStore((s) => s.setAcceptedTerms);
  const resetProgress = useCheckoutStore((s) => s.resetProgress);

  const mounted = useIsMounted();
  const [phoneInput, setPhoneInput] = React.useState("");
  const [phoneError, setPhoneError] = React.useState<string | undefined>();
  const [termsError, setTermsError] = React.useState<string | undefined>();
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [placedOrder, setPlacedOrder] = React.useState<Order | null>(null);
  const [paymentFailure, setPaymentFailure] = React.useState<string | null>(null);
  const [etaPreview] = React.useState(() =>
    new Date(Date.now() + 4 * 24 * 60 * 60 * 1000).toLocaleDateString(
      "en-IN",
      { weekday: "short", day: "numeric", month: "short" }
    )
  );

  const submittingRef = React.useRef(false);

  const selectedAddress = addresses.find((a) => a.id === selectedAddressId);
  const pricing = React.useMemo(() => calculateBagPricing(items), [items]);
  const codFee = paymentMethod === "COD" ? checkoutConfig.payment.codFee : 0;
  const finalTotal = pricing.totalPayable + codFee;

  const handleGuestContinue = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!phoneSchema.safeParse(phoneInput).success) {
      setPhoneError(checkoutConfig.gate.phoneError);
      return;
    }
    setPhoneError(undefined);
    setGuestPhone(phoneInput);
  };

  const handlePlaceOrder = async () => {
    if (submittingRef.current) {
      return;
    }
    if (!acceptedTerms) {
      setTermsError(checkoutConfig.review.termsError);
      return;
    }
    if (!selectedAddress || items.length === 0) {
      return;
    }

    setTermsError(undefined);
    setPaymentFailure(null);
    submittingRef.current = true;
    setIsSubmitting(true);

    try {
      const paymentResult = await paymentProvider.processPayment({
        amount: finalTotal,
        method: paymentMethod,
        upiId: paymentMethod === "UPI" ? upiId : undefined,
        bank: paymentMethod === "NETBANKING" ? netBankingBank : undefined,
      });

      if (!paymentResult.success) {
        setPaymentFailure(
          paymentResult.errorMessage ?? checkoutConfig.failure.subtitle
        );
        return;
      }

      const order = await createOrder({
        userId: user?.id ?? `guest-${guestPhone}`,
        items: [...items],
        shippingAddress: selectedAddress,
        paymentMethod,
        extraFee: codFee,
      });

      clearCart();
      resetProgress();
      setPlacedOrder(order);
    } finally {
      submittingRef.current = false;
      setIsSubmitting(false);
    }
  };

  if (!mounted) {
    return null;
  }

  // Order Success View
  if (placedOrder) {
    const etaDate = new Date(placedOrder.estimatedDelivery).toLocaleDateString(
      "en-IN",
      { weekday: "short", day: "numeric", month: "short" }
    );

    return (
      <main className="min-h-screen bg-white text-black py-12">
        <div className="container max-w-lg flex flex-col items-center text-center gap-5">
          <motion.div
            initial={{ scale: 0.4, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: "spring", stiffness: 320, damping: 20 }}
            className="flex h-16 w-16 items-center justify-center rounded-full bg-black text-white"
          >
            <Check className="h-8 w-8 text-accent" strokeWidth={3} />
          </motion.div>

          <div>
            <h1 className="text-2xl font-bold uppercase tracking-tight">
              {checkoutConfig.success.title}
            </h1>
            <p className="mt-1 text-sm text-gray-600">
              {checkoutConfig.success.subtitle}
            </p>
          </div>

          <div className="w-full rounded-[2px] border border-gray-200 bg-gray-50 p-4 text-left text-xs flex flex-col gap-2">
            <div className="flex justify-between">
              <span className="text-gray-600">
                {checkoutConfig.success.orderIdLabel}
              </span>
              <span className="font-bold text-black">
                {placedOrder.orderNumber}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">
                {checkoutConfig.success.etaLabel}
              </span>
              <span className="font-semibold text-black">{etaDate}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Total Paid</span>
              <span className="font-bold text-black">
                {formatINR(placedOrder.total)} ({placedOrder.paymentMethod})
              </span>
            </div>
          </div>

          <div className="flex w-full flex-col gap-3 sm:flex-row">
            <Link href="/account" className="flex-1">
              <Button variant="primary" className="w-full">
                {checkoutConfig.success.trackOrderLabel}
              </Button>
            </Link>
            <Link href="/" className="flex-1">
              <Button variant="secondary" className="w-full">
                {checkoutConfig.success.continueShoppingLabel}
              </Button>
            </Link>
          </div>
        </div>
      </main>
    );
  }

  // Empty Bag Guard
  if (items.length === 0) {
    return (
      <main className="container py-12">
        <EmptyState
          icon={<ShoppingBag className="h-5 w-5" />}
          title="Your bag is empty"
          description="Add items to your bag before checking out."
          actionLabel="Explore Collection"
          onAction={() => router.push("/collections/all")}
        />
      </main>
    );
  }

  // Payment Failure View
  if (paymentFailure) {
    return (
      <main className="min-h-screen bg-white text-black py-12">
        <div className="container max-w-lg flex flex-col items-center text-center gap-5">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-peach text-price-red">
            <AlertCircle className="h-8 w-8" />
          </div>
          <div>
            <h1 className="text-2xl font-bold uppercase tracking-tight">
              {checkoutConfig.failure.title}
            </h1>
            <p className="mt-1 text-sm text-gray-600">{paymentFailure}</p>
          </div>
          <div className="flex w-full flex-col gap-3 sm:flex-row">
            <Button
              variant="primary"
              className="flex-1"
              onClick={() => {
                setPaymentFailure(null);
                void handlePlaceOrder();
              }}
            >
              {checkoutConfig.failure.retryLabel}
            </Button>
            <Button
              variant="secondary"
              className="flex-1"
              onClick={() => {
                setPaymentFailure(null);
                setStep(2);
              }}
            >
              {checkoutConfig.failure.changeMethodLabel}
            </Button>
          </div>
        </div>
      </main>
    );
  }

  // Login or Guest-with-phone Gate
  if (!user && !guestPhone) {
    return (
      <main className="min-h-screen bg-white text-black py-10">
        <div className="container max-w-md flex flex-col gap-6">
          <SectionHeader
            eyebrow={checkoutConfig.eyebrow}
            title={checkoutConfig.gate.title}
          />
          <p className="text-sm text-gray-600">{checkoutConfig.gate.subtitle}</p>
          <form onSubmit={handleGuestContinue} className="flex flex-col gap-4">
            <Input
              label={checkoutConfig.gate.phoneLabel}
              inputMode="numeric"
              maxLength={10}
              value={phoneInput}
              onChange={(e) => {
                setPhoneInput(e.target.value.replace(/\D/g, "").slice(0, 10));
                if (phoneError) {
                  setPhoneError(undefined);
                }
              }}
              placeholder={checkoutConfig.gate.phonePlaceholder}
              error={phoneError}
            />
            <Button type="submit" variant="primary" className="w-full">
              {checkoutConfig.gate.continueLabel}
            </Button>
          </form>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-white text-black py-8 md:py-12">
      <div className="container max-w-2xl flex flex-col gap-6">
        <SectionHeader
          eyebrow={checkoutConfig.eyebrow}
          title={checkoutConfig.title}
        />

        {/* 3-Step Progress Indicator */}
        <ol className="grid grid-cols-3 border border-gray-200 rounded-[2px] overflow-hidden">
          {checkoutConfig.steps.map((s) => {
            const active = step === s.id;
            const completed = step > s.id;
            return (
              <li
                key={s.id}
                className={cn(
                  "flex items-center justify-center gap-2 py-3 text-xs font-bold uppercase tracking-wider border-r last:border-r-0 border-gray-200",
                  active
                    ? "bg-black text-white"
                    : completed
                      ? "bg-peach text-black"
                      : "bg-gray-50 text-gray-600"
                )}
              >
                <span>{s.id}.</span>
                <span>{s.label}</span>
              </li>
            );
          })}
        </ol>

        {step === 1 && <AddressStep onNext={() => setStep(2)} />}

        {step === 2 && (
          <PaymentStep
            pincode={selectedAddress?.pincode ?? "400050"}
            onBack={() => setStep(1)}
            onNext={() => setStep(3)}
          />
        )}

        {step === 3 && (
          <div className="flex flex-col gap-5">
            <h2 className="text-base font-bold uppercase tracking-wider text-black">
              {checkoutConfig.review.heading}
            </h2>

            {/* Items Summary */}
            <div className="divide-y divide-gray-200 rounded-[2px] border border-gray-200">
              {items.map((item) => (
                <div
                  key={`${item.productId}-${item.size}-${item.color}`}
                  className="flex items-center gap-3 p-3"
                >
                  <div className="relative h-16 w-12 shrink-0 overflow-hidden rounded-[2px] bg-gray-100">
                    <Image
                      src={item.image}
                      alt={item.name}
                      fill
                      sizes="48px"
                      className="object-cover"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-black">
                      {item.name}
                    </p>
                    <p className="text-xs text-gray-600">
                      Size {item.size} · Qty {item.quantity}
                    </p>
                  </div>
                  <span className="text-sm font-bold text-black">
                    {formatINR(item.price * item.quantity)}
                  </span>
                </div>
              ))}
            </div>

            {/* Delivery & Payment Summary */}
            <div className="grid gap-3 sm:grid-cols-2">
              {selectedAddress && (
                <div className="rounded-[2px] border border-gray-200 p-3.5 text-xs">
                  <p className="font-bold uppercase tracking-wider text-gray-600">
                    {checkoutConfig.review.addressLabel}
                  </p>
                  <p className="mt-1 font-semibold text-black">
                    {selectedAddress.fullName}
                  </p>
                  <p className="mt-0.5 text-gray-700">
                    {selectedAddress.line1}, {selectedAddress.city} –{" "}
                    {selectedAddress.pincode}
                  </p>
                </div>
              )}

              <div className="rounded-[2px] border border-gray-200 p-3.5 text-xs">
                <p className="font-bold uppercase tracking-wider text-gray-600">
                  {checkoutConfig.review.paymentLabel}
                </p>
                <p className="mt-1 font-semibold text-black">{paymentMethod}</p>
                <p className="mt-0.5 text-gray-700">
                  {checkoutConfig.review.etaPrefix} {etaPreview}
                </p>
              </div>
            </div>

            {/* Price Breakdown */}
            <div className="rounded-[2px] border border-gray-200 p-4 text-sm flex flex-col gap-2">
              <div className="flex justify-between">
                <span className="text-gray-600">Subtotal</span>
                <span>{formatINR(pricing.sellingSubtotal)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Delivery</span>
                <span>
                  {pricing.deliveryFee === 0
                    ? "FREE"
                    : formatINR(pricing.deliveryFee)}
                </span>
              </div>
              {codFee > 0 && (
                <div className="flex justify-between">
                  <span className="text-gray-600">
                    {checkoutConfig.review.codFeeLabel}
                  </span>
                  <span>{formatINR(codFee)}</span>
                </div>
              )}
              <div className="border-t border-gray-200 pt-2 flex justify-between font-bold text-black">
                <span>Total Payable</span>
                <span>{formatINR(finalTotal)}</span>
              </div>
            </div>

            <div>
              <Checkbox
                label={checkoutConfig.review.termsLabel}
                checked={acceptedTerms}
                onChange={(e) => {
                  setAcceptedTerms(e.target.checked);
                  if (termsError) {
                    setTermsError(undefined);
                  }
                }}
              />
              {termsError && (
                <p className="text-xs font-medium text-price-red">
                  {termsError}
                </p>
              )}
            </div>

            <div className="flex gap-3">
              <Button
                variant="secondary"
                className="flex-1"
                disabled={isSubmitting}
                onClick={() => setStep(2)}
              >
                {checkoutConfig.review.backLabel}
              </Button>
              <Button
                variant="primary"
                className="flex-1"
                isLoading={isSubmitting}
                loadingText={checkoutConfig.review.placingLabel}
                onClick={() => void handlePlaceOrder()}
              >
                {checkoutConfig.review.placeOrderLabel}
              </Button>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
