import type { Address } from "@/types";

const ADDRESSES_STORAGE_KEY = "cimarro-addresses";

function readStoredAddresses(): Address[] {
  if (typeof window === "undefined") {
    return [];
  }
  try {
    const raw = window.localStorage.getItem(ADDRESSES_STORAGE_KEY);
    if (!raw) {
      return [];
    }
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed) ? (parsed as Address[]) : [];
  } catch {
    return [];
  }
}

function writeStoredAddresses(next: Address[]): void {
  if (typeof window === "undefined") {
    return;
  }
  try {
    window.localStorage.setItem(ADDRESSES_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // ignore storage errors
  }
}

export async function getAddresses(): Promise<Address[]> {
  return readStoredAddresses();
}

export async function createAddress(address: Address): Promise<Address> {
  const current = readStoredAddresses();
  const next = address.isDefault
    ? [address, ...current.map((a) => ({ ...a, isDefault: false }))]
    : [address, ...current];
  writeStoredAddresses(next);
  return address;
}

export async function updateAddressById(
  id: string,
  patch: Address
): Promise<Address> {
  const current = readStoredAddresses();
  const next = current.map((a) => (a.id === id ? patch : a));
  writeStoredAddresses(next);
  return patch;
}

export async function deleteAddressById(id: string): Promise<void> {
  const current = readStoredAddresses();
  writeStoredAddresses(current.filter((a) => a.id !== id));
}
