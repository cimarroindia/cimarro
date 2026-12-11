import { z } from "zod";
import userData from "@/data/user.json";
import { AddressSchema, type Address } from "@/types";
import { apiRequest, USE_MOCK_API } from "./client";
import { simulateLatency } from "./delay";

const mockAddresses = [...(userData.addresses as Address[])];

export async function getAddresses(): Promise<Address[]> {
  if (!USE_MOCK_API) {
    return apiRequest<Address[]>("/addresses", {
      responseSchema: z.array(AddressSchema),
    });
  }
  await simulateLatency(150, 250);
  return mockAddresses;
}

export async function createAddress(address: Address): Promise<Address> {
  if (!USE_MOCK_API) {
    return apiRequest<Address, Address>("/addresses", {
      method: "POST",
      body: address,
      requestSchema: AddressSchema,
      responseSchema: AddressSchema,
    });
  }
  await simulateLatency(150, 250);
  mockAddresses.unshift(address);
  return address;
}

export async function updateAddressById(
  id: string,
  patch: Address
): Promise<Address> {
  if (!USE_MOCK_API) {
    return apiRequest<Address, Address>(`/addresses/${id}`, {
      method: "PATCH",
      body: patch,
      requestSchema: AddressSchema,
      responseSchema: AddressSchema,
    });
  }
  await simulateLatency(150, 250);
  return patch;
}

export async function deleteAddressById(id: string): Promise<void> {
  if (!USE_MOCK_API) {
    await apiRequest(`/addresses/${id}`, { method: "DELETE" });
    return;
  }
  await simulateLatency(150, 250);
}
