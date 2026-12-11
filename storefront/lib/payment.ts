import type { Order } from "@/types";
import { simulateLatency } from "./api/delay";

export interface PaymentRequest {
  amount: number;
  method: Order["paymentMethod"];
  upiId?: string;
  cardLast4?: string;
  bank?: string;
}

export interface PaymentResult {
  success: boolean;
  transactionId?: string;
  errorMessage?: string;
}

/**
 * Pluggable PaymentProvider interface so Razorpay/Cashfree can replace MockPaymentProvider.
 */
export interface PaymentProvider {
  readonly name: string;
  processPayment(request: PaymentRequest): Promise<PaymentResult>;
}

/**
 * Mock PaymentProvider implementation for local storefront checkout.
 */
export class MockPaymentProvider implements PaymentProvider {
  readonly name = "MockGateway";

  async processPayment(request: PaymentRequest): Promise<PaymentResult> {
    await simulateLatency(400, 650);

    if (
      request.method === "UPI" &&
      request.upiId?.toLowerCase().startsWith("fail@")
    ) {
      return {
        success: false,
        errorMessage: "UPI collect request was declined.",
      };
    }

    if (request.method === "CARD" && request.cardLast4 === "0000") {
      return {
        success: false,
        errorMessage: "Card authorization declined by issuer.",
      };
    }

    return {
      success: true,
      transactionId: `TXN-${Date.now()}`,
    };
  }
}

export const paymentProvider: PaymentProvider = new MockPaymentProvider();

/**
 * Validates a card number using the Luhn algorithm.
 */
export function isValidLuhn(rawNumber: string): boolean {
  const digits = rawNumber.replace(/\D/g, "");
  if (digits.length < 13 || digits.length > 19) {
    return false;
  }

  let sum = 0;
  let shouldDouble = false;

  for (let i = digits.length - 1; i >= 0; i--) {
    let digit = Number(digits[i]);
    if (shouldDouble) {
      digit *= 2;
      if (digit > 9) {
        digit -= 9;
      }
    }
    sum += digit;
    shouldDouble = !shouldDouble;
  }

  return sum % 10 === 0;
}

/**
 * Detects card network brand from leading digits.
 */
export function detectCardBrand(rawNumber: string): string {
  const digits = rawNumber.replace(/\D/g, "");
  if (/^4/.test(digits)) {
    return "VISA";
  }
  if (/^(5[1-5]|2[2-7])/.test(digits)) {
    return "MASTERCARD";
  }
  if (/^(60|65|81|82)/.test(digits)) {
    return "RUPAY";
  }
  if (/^3[47]/.test(digits)) {
    return "AMEX";
  }
  return "CARD";
}

/**
 * Formats card number in groups of 4 digits.
 */
export function formatCardNumber(raw: string): string {
  const digits = raw.replace(/\D/g, "").slice(0, 16);
  return digits.replace(/(.{4})/g, "$1 ").trim();
}

/**
 * Formats expiry date as MM/YY.
 */
export function formatCardExpiry(raw: string): string {
  const digits = raw.replace(/\D/g, "").slice(0, 4);
  if (digits.length <= 2) {
    return digits;
  }
  return `${digits.slice(0, 2)}/${digits.slice(2)}`;
}
