import { cookies } from "next/headers";

export const ADMIN_COOKIE_NAME = "cimarro-admin";

export function getExpectedAdminToken(): string {
  const secret = process.env.ADMIN_PASSWORD ?? "cimarro-admin-2026";
  return Buffer.from(`cimarro:${secret}`).toString("base64url");
}

export async function isAdminAuthenticated(): Promise<boolean> {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
  return Boolean(token && token === getExpectedAdminToken());
}
