import { z } from "zod";
import { CartItemSchema } from "./cart";
import { AddressSchema } from "./user";

export const OrderStatusSchema = z.enum([
  "pending",
  "confirmed",
  "packed",
  "shipped",
  "out_for_delivery",
  "delivered",
  "cancelled",
]);
export type OrderStatus = z.infer<typeof OrderStatusSchema>;

export const OrderSchema = z.object({
  id: z.string().min(1),
  orderNumber: z.string().min(1),
  userId: z.string().min(1),
  items: z.array(CartItemSchema).min(1),
  subtotal: z.number().int().nonnegative(),
  discount: z.number().int().nonnegative(),
  shippingFee: z.number().int().nonnegative(),
  total: z.number().int().nonnegative(),
  status: OrderStatusSchema,
  shippingAddress: AddressSchema,
  paymentMethod: z.enum(["UPI", "CARD", "COD", "NETBANKING"]),
  createdAt: z.string(),
  estimatedDelivery: z.string(),
});
export type Order = z.infer<typeof OrderSchema>;
