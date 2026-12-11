import ordersData from "@/data/orders.json";
import type { Address, CartItem, Order } from "@/types";
import { simulateLatency } from "./delay";

const ORDERS_STORAGE_KEY = "cimarro-orders";
const baseOrders = ordersData as Order[];

function readStoredOrders(): Order[] {
  if (typeof window === "undefined") {
    return baseOrders;
  }
  try {
    const raw = window.localStorage.getItem(ORDERS_STORAGE_KEY);
    if (!raw) {
      return baseOrders;
    }
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed) ? (parsed as Order[]) : baseOrders;
  } catch {
    return baseOrders;
  }
}

function writeStoredOrders(next: Order[]): void {
  if (typeof window === "undefined") {
    return;
  }
  try {
    window.localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // ignore storage errors
  }
}

export interface CreateOrderInput {
  userId: string;
  items: CartItem[];
  shippingAddress: Address;
  paymentMethod: Order["paymentMethod"];
  extraFee?: number;
  couponDiscount?: number;
}

/**
 * Fetches orders for the current user.
 */
export async function getOrders(userId?: string): Promise<Order[]> {
  await simulateLatency();
  const all = readStoredOrders();
  if (!userId) {
    return all;
  }
  return all.filter((o) => o.userId === userId);
}

/**
 * Fetches a single order by ID or order number.
 */
export async function getOrderById(idOrNumber: string): Promise<Order | null> {
  await simulateLatency();
  const all = readStoredOrders();
  return (
    all.find((o) => o.id === idOrNumber || o.orderNumber === idOrNumber) ??
    null
  );
}

/**
 * Creates a new mock order and persists it locally.
 */
export async function createOrder(input: CreateOrderInput): Promise<Order> {
  await simulateLatency();
  const subtotal = input.items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );
  const mrpTotal = input.items.reduce(
    (sum, item) => sum + item.mrp * item.quantity,
    0
  );
  const couponDiscount = input.couponDiscount ?? 0;
  const discount = Math.max(0, mrpTotal - subtotal) + couponDiscount;
  const afterCoupon = Math.max(0, subtotal - couponDiscount);
  const shippingFee = afterCoupon >= 999 ? 0 : 99;
  const extraFee = input.extraFee ?? 0;
  const now = new Date();
  const eta = new Date(now.getTime() + 4 * 24 * 60 * 60 * 1000);

  const newOrder: Order = {
    id: `ord-${Date.now()}`,
    orderNumber: `CMR-2026-${Math.floor(1000 + Math.random() * 9000)}`,
    userId: input.userId,
    items: input.items,
    subtotal,
    discount,
    shippingFee: shippingFee + extraFee,
    total: afterCoupon + shippingFee + extraFee,
    status: "confirmed",
    shippingAddress: input.shippingAddress,
    paymentMethod: input.paymentMethod,
    createdAt: now.toISOString(),
    estimatedDelivery: eta.toISOString(),
  };

  const current = readStoredOrders();
  writeStoredOrders([newOrder, ...current]);
  return newOrder;
}

/**
 * Cancels an order by ID and persists the updated status.
 */
export async function cancelOrder(orderId: string): Promise<Order | null> {
  await simulateLatency();
  const current = readStoredOrders();
  let updatedOrder: Order | null = null;
  const next = current.map((o) => {
    if (o.id === orderId) {
      updatedOrder = { ...o, status: "cancelled" };
      return updatedOrder;
    }
    return o;
  });
  writeStoredOrders(next);
  return updatedOrder;
}
