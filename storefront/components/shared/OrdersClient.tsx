"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronRight, Package } from "lucide-react";
import { accountConfig } from "@/config/account";
import { getOrders } from "@/lib/api/orders";
import { formatINR } from "@/lib/format";
import type { Order } from "@/types";
import { Badge } from "@/components/ui/badge";
import { SkeletonText } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/shared/EmptyState";
import { ScrollableTabs } from "@/components/shared/ScrollableTabs";
import { SectionHeader } from "@/components/shared/SectionHeader";

/**
 * Orders history list with status filter tabs, item thumbnails, and loading/empty states.
 */
export function OrdersClient() {
  const router = useRouter();
  const [orders, setOrders] = React.useState<Order[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);
  const [statusFilter, setStatusFilter] = React.useState<string>("all");

  React.useEffect(() => {
    let cancelled = false;
    async function load() {
      setIsLoading(true);
      try {
        const res = await getOrders();
        if (!cancelled) {
          setOrders(res);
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
  }, []);

  const filtered = React.useMemo(() => {
    if (statusFilter === "all") {
      return orders;
    }
    return orders.filter((o) => o.status === statusFilter);
  }, [orders, statusFilter]);

  return (
    <main className="min-h-screen bg-white text-black py-8 md:py-12">
      <div className="container max-w-3xl flex flex-col gap-6">
        <SectionHeader
          eyebrow={accountConfig.orders.eyebrow}
          title={accountConfig.orders.title}
        />

        <ScrollableTabs
          tabs={accountConfig.orders.statusFilters}
          activeId={statusFilter}
          onChange={setStatusFilter}
          ariaLabel="Order status filter"
        />

        {isLoading ? (
          <div className="flex flex-col gap-4">
            <SkeletonText lines={4} />
            <SkeletonText lines={4} />
          </div>
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={<Package className="h-5 w-5" />}
            title={accountConfig.orders.emptyTitle}
            description={accountConfig.orders.emptyDescription}
            actionLabel={accountConfig.orders.emptyCta}
            onAction={() => router.push("/collections/all")}
          />
        ) : (
          <div className="flex flex-col gap-4">
            {filtered.map((order) => {
              const dateLabel = new Date(order.createdAt).toLocaleDateString(
                "en-IN",
                { day: "numeric", month: "short", year: "numeric" }
              );
              const badgeVariant =
                order.status === "delivered"
                  ? "new"
                  : order.status === "cancelled"
                    ? "promo"
                    : "bestseller";

              return (
                <Link
                  key={order.id}
                  href={`/orders/${order.id}`}
                  className="flex flex-col gap-3 rounded-[2px] border border-gray-200 p-4 transition-colors hover:border-black"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <p className="text-sm font-bold text-black">
                        {order.orderNumber}
                      </p>
                      <p className="text-xs text-gray-600">{dateLabel}</p>
                    </div>
                    <Badge variant={badgeVariant}>
                      {order.status.replace(/_/g, " ")}
                    </Badge>
                  </div>

                  <div className="flex items-center justify-between gap-4 border-t border-gray-100 pt-3">
                    <div className="flex items-center gap-2">
                      {order.items.slice(0, 3).map((item) => (
                        <div
                          key={`${item.productId}-${item.size}`}
                          className="relative h-14 w-11 overflow-hidden rounded-[2px] border border-gray-200 bg-gray-100"
                        >
                          <Image
                            src={item.image}
                            alt={item.name}
                            fill
                            sizes="44px"
                            className="object-cover"
                          />
                        </div>
                      ))}
                      {order.items.length > 3 && (
                        <span className="text-xs font-semibold text-gray-600">
                          +{order.items.length - 3}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-2 text-sm font-bold text-black">
                      <span>{formatINR(order.total)}</span>
                      <ChevronRight className="h-4 w-4 text-gray-500" />
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </main>
  );
}
