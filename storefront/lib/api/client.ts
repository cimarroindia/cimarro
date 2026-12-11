import { z } from "zod";

export class ApiError extends Error {
  readonly status: number;
  readonly code: string;
  readonly details?: unknown;

  constructor(
    message: string,
    status: number,
    code = "API_ERROR",
    details?: unknown
  ) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:4000/v1";

export const USE_MOCK_API =
  process.env.NEXT_PUBLIC_USE_MOCK_API !== "false";

function getAuthToken(): string | null {
  if (typeof window === "undefined") {
    return null;
  }
  try {
    return window.localStorage.getItem("cimarro-access-token");
  } catch {
    return null;
  }
}

export interface ApiRequestOptions<TResponse, TBody = unknown> {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  body?: TBody;
  requestSchema?: z.ZodType<TBody>;
  responseSchema?: z.ZodType<TResponse>;
  retries?: number;
  headers?: Record<string, string>;
  signal?: AbortSignal;
}

/**
 * Centralized REST API client with bearer auth, retries, typed ApiError, and Zod validation.
 */
export async function apiRequest<TResponse, TBody = unknown>(
  path: string,
  options: ApiRequestOptions<TResponse, TBody> = {}
): Promise<TResponse> {
  const {
    method = "GET",
    body,
    requestSchema,
    responseSchema,
    retries = method === "GET" ? 2 : 0,
    headers = {},
    signal,
  } = options;

  let serializedBody: string | undefined;
  if (body !== undefined) {
    const validatedBody = requestSchema ? requestSchema.parse(body) : body;
    serializedBody = JSON.stringify(validatedBody);
  }

  const token = getAuthToken();
  const url = `${API_BASE_URL}${path.startsWith("/") ? path : `/${path}`}`;

  let lastError: unknown;

  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const response = await fetch(url, {
        method,
        signal,
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
          ...headers,
        },
        body: serializedBody,
      });

      const contentType = response.headers.get("content-type") ?? "";
      const payload = contentType.includes("application/json")
        ? ((await response.json()) as unknown)
        : null;

      if (!response.ok) {
        const errObj =
          payload && typeof payload === "object"
            ? (payload as { message?: string; code?: string; details?: unknown })
            : {};
        const apiErr = new ApiError(
          errObj.message ?? `Request failed with status ${response.status}`,
          response.status,
          errObj.code ?? "HTTP_ERROR",
          errObj.details
        );

        if (response.status >= 500 && attempt < retries) {
          await new Promise((r) => setTimeout(r, 200 * 2 ** attempt));
          continue;
        }
        throw apiErr;
      }

      return responseSchema
        ? responseSchema.parse(payload)
        : (payload as TResponse);
    } catch (err) {
      lastError = err;
      if (err instanceof ApiError && err.status < 500) {
        throw err;
      }
      if (attempt < retries) {
        await new Promise((r) => setTimeout(r, 200 * 2 ** attempt));
        continue;
      }
    }
  }

  if (lastError instanceof ApiError) {
    throw lastError;
  }
  throw new ApiError(
    lastError instanceof Error ? lastError.message : "Network request failed",
    0,
    "NETWORK_ERROR"
  );
}
