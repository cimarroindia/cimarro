"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { Check, Download, HelpCircle, PackageX, RotateCcw } from "lucide-react";
import { accountConfig } from "@/config/account";
import { cancelOrder, getOrderById } from "@/lib/api/orders";
import { formatINR } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { Order } from "@/types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { RadioGroup } from "@/components/ui/radio-group";
import { SkeletonText } from "@/components/ui/skeleton";
import { BottomSheet } from "@/components/shared/BottomSheet";
import { EmptyState } from "@/components/shared/EmptyState";
import { SectionHeader } from "@/components/shared/SectionHeader";
import { useToast } from "@/components/shared/ToastProvider";

export interface OrderDetailClientProps {
  orderId: string;
}

const statusOrder = [
  "confirmed",
  "packed",
  "shipped",
  "out_for_delivery",
  "delivered",
] as const;

/**
 * Order detail view with vertical tracking timeline, invoice download, cancel, and return/exchange sheet.
 */
export function OrderDetailClient({ orderId }: OrderDetailClientProps) {
  const { showToast } = useToast();
  const [order, setOrder] = React.useState<Order | null>(null);
  const [isLoading, setIsLoading] = React.useState(true);
  const [isCancelling, setIsCancelling] = React.useState(false);
  const [returnOpen, setReturnOpen] = React.useState(false);
  const [returnReason, setReturnReason] = React.useState<string>(
    accountConfig.orders.returnReasons[0].value
  );

  React.useEffect(() => {
    let cancelled = false;
    async function load() {
      setIsLoading(true);
      try {
        const res = await getOrderById(orderId);
        if (!cancelled) {
          setOrder(res);
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }
    void load();
    return () => {
      cancelled = true;
    };
  }, [orderId]);

  const handleDownloadInvoice = () => {
    if (!order) {
      return;
    }
    const lines = [
      `CIMARRO RETAIL PVT. LTD. — TAX INVOICE`,
      `Order: ${order.orderNumber}`,
      `Date: ${new Date(order.createdAt).toLocaleDateString("en-IN")}`,
      `Payment: ${order.paymentMethod}`,
      `----------------------------------------`,
      ...order.items.map(
        (i) => `${i.name} (${i.size}) x${i.quantity} — ${formatINR(i.price * i.quantity)}`
      ),
      `----------------------------------------`,
      `Total Paid: ${formatINR(order.total)}`,
    ].join("\n");

    const blob = new Blob([lines], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${order.orderNumber}-invoice.txt`;
    a.click();
    URL.revokeObjectURL(url);
    showToast(accountConfig.orders.invoiceDownloadedToast, "success");
  };

  const handleCancelOrder = async () => {
    if (!order) {
      return;
    }
    setIsCancelling(true);
    try {
      const updated = await cancelOrder(order.id);
      if (updated) {
        setOrder(updated);
        showToast(accountConfig.orders.cancelledToast, "default");
      }
    } finally {
      setIsCancelling(false);
    }
  };

  const handleReturnSubmit = () => {
    setReturnOpen(false);
    showToast(accountConfig.orders.returnSubmittedToast, "success");
  };

  if (isLoading) {
    return (
      <main className="container max-w-3xl py-10">
        <SkeletonText lines={6} />
      </main>
    );
  }

  if (!order) {
    return (
      <main className="container max-w-3xl py-10">
        <EmptyState
          icon={<PackageX className="h-5 w-5" />}
          title="Order not found"
          description="We could not find this order in your history."
        />
      </main>
    );
  }

  const currentStepIdx = statusOrder.indexOf(
    order.status as (typeof statusOrder)[number]
  );
  const canCancel =
    order.status !== "delivered" && order.status !== "cancelled";
  const canReturn = order.status === "delivered";

  return (
    <main className="min-h-screen bg-white text-black py-8 md:py-12">
      <div className="container max-w-3xl flex flex-col gap-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <SectionHeader
            eyebrow={accountConfig.orders.eyebrow}
            title={order.orderNumber}
          />
          <Badge variant={order.status === "cancelled" ? "promo" : "new"}>
            {order.status.replace(/_/g, " ")}
          </Badge>
        </div>

        {/* Vertical Tracking Timeline */}
        {order.status !== "cancelled" && (
          <section className="rounded-[2px] border border-gray-200 p-5">
            <ol className="flex flex-col gap-4">
              {accountConfig.orders.timelineSteps.map((step, idx) => {
                const completed = currentStepIdx >= idx;
                return (
                  <li key={step.key} className="flex items-start gap-3">
                    <span
                      className={cn(
                        "mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border text-[10px]",
                        completed
                          ? "border-black bg-black text-white"
                          : "border-gray-300 bg-white text-transparent"
                      )}
                    >
                      <Check className="h-3 w-3" strokeWidth={3} />
                    </span>
                    <div className="flex-1">
                      <p
                        className={cn(
                          "text-sm font-semibold",
                          completed ? "text-black" : "text-gray-500"
                        )}
                      >
                        {step.label}
                      </p>
                      {completed && idx === 0 && (
                        <p className="text-xs text-gray-600">
                          {new Date(order.createdAt).toLocaleString("en-IN")}
                        </p>
                      )}
                    </div>
                  </li>
                );
              })}
            </ol>
          </section>
        )}

        {/* Items */}
        <section className="divide-y divide-gray-200 rounded-[2px] border border-gray-200">
          {order.items.map((item) => (
            <div
              key={`${item.productId}-${item.size}`}
              className="flex items-center gap-3 p-4"
            >
              <div className="relative h-20 w-16 shrink-0 overflow-hidden rounded-[2px] bg-gray-100">
                <Image
                  src={item.image}
                  alt={item.name}
                  fill
                  sizes="64px"
                  className="object-cover"
                />
              </div>
              <div className="min-w-0 flex-1">
                <Link
                  href={`/product/${item.slug}`}
                  className="truncate block text-sm font-semibold text-black hover:underline underline-offset-4"
                >
                  {item.name}
                </Link>
                <p className="text-xs text-gray-600">
                  Size {item.size} · Color {item.color} · Qty {item.quantity}
                </p>
              </div>
              <span className="text-sm font-bold text-black">
                {formatINR(item.price * item.quantity)}
              </span>
            </div>
          ))}
        </section>

        {/* Address & Payment */}
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-[2px] border border-gray-200 p-4 text-xs">
            <p className="font-bold uppercase tracking-wider text-gray-600">
              Shipping Address
            </p>
            <p className="mt-1 font-semibold text-black">
              {order.shippingAddress.fullName}
            </p>
            <p className="mt-0.5 text-gray-700">
              {order.shippingAddress.line1}, {order.shippingAddress.city},{" "}
              {order.shippingAddress.state} – {order.shippingAddress.pincode}
            </p>
          </div>
          <div className="rounded-[2px] border border-gray-200 p-4 text-xs">
            <p className="font-bold uppercase tracking-wider text-gray-600">
              Payment Summary
            </p>
            <p className="mt-1 text-gray-700">
              Method: <strong className="text-black">{order.paymentMethod}</strong>
            </p>
            <p className="mt-0.5 text-gray-700">
              Total Paid:{" "}
              <strong className="text-black">{formatINR(order.total)}</strong>
            </p>
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-wrap gap-3">
          <Button variant="secondary" size="sm" onClick={handleDownloadInvoice}>
            <Download className="h-4 w-4" aria-hidden="true" />
            <span>{accountConfig.orders.downloadInvoiceLabel}</span>
          </Button>

          {canCancel && (
            <Button
              variant="secondary"
              size="sm"
              isLoading={isCancelling}
              onClick={() => void handleCancelOrder()}
            >
              {accountConfig.orders.cancelOrderLabel}
            </Button>
          )}

          {canReturn && (
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setReturnOpen(true)}
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              <span>{accountConfig.orders.returnExchangeLabel}</span>
            </Button>
          )}

          <Link href="/stores">
            <Button variant="ghost" size="sm">
              <HelpCircle className="h-4 w-4" aria-hidden="true" />
              <span>{accountConfig.orders.needHelpLabel}</span>
            </Button>
          </Link>
        </div>
      </div>

      {/* Return / Exchange Reason Sheet */}
      <BottomSheet
        open={returnOpen}
        onClose={() => setReturnOpen(false)}
        title={accountConfig.orders.returnSheetTitle}
      >
        <div className="flex flex-col gap-5">
          <RadioGroup
            name="return-reason"
            options={accountConfig.orders.returnReasons}
            value={returnReason}
            onChange={setReturnReason}
          />
          <Button
            variant="primary"
            className="w-full"
            onClick={handleReturnSubmit}
          >
            {accountConfig.orders.submitReturnLabel}
          </Button>
        </div>
      </BottomSheet>
    </main>
  );
}
