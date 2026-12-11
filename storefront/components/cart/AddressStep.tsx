"use client";

import * as React from "react";
import { Check, MapPin, Pencil, Plus, Trash2 } from "lucide-react";
import { checkoutConfig } from "@/config/checkout";
import { cn } from "@/lib/utils";
import { useCheckoutStore } from "@/store/checkout";
import { AddressSchema, type Address } from "@/types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";

export interface AddressStepProps {
  onNext: () => void;
}

const emptyForm = {
  id: "",
  label: "Home",
  fullName: "",
  phone: "",
  pincode: "",
  city: "",
  state: "",
  line1: "",
  line2: "",
  isDefault: false,
};

/**
 * Checkout Step 1: Saved address cards + Zod-validated Add/Edit address form with pincode auto-fill.
 */
export function AddressStep({ onNext }: AddressStepProps) {
  const addresses = useCheckoutStore((s) => s.addresses);
  const selectedAddressId = useCheckoutStore((s) => s.selectedAddressId);
  const selectAddress = useCheckoutStore((s) => s.selectAddress);
  const addAddress = useCheckoutStore((s) => s.addAddress);
  const updateAddress = useCheckoutStore((s) => s.updateAddress);
  const deleteAddress = useCheckoutStore((s) => s.deleteAddress);
  const setDefaultAddress = useCheckoutStore((s) => s.setDefaultAddress);

  const [showForm, setShowForm] = React.useState(addresses.length === 0);
  const [editingId, setEditingId] = React.useState<string | null>(null);
  const [form, setForm] = React.useState(emptyForm);
  const [errors, setErrors] = React.useState<Record<string, string>>({});

  const openAdd = () => {
    setEditingId(null);
    setForm(emptyForm);
    setErrors({});
    setShowForm(true);
  };

  const openEdit = (addr: Address) => {
    setEditingId(addr.id);
    setForm({
      id: addr.id,
      label: addr.label,
      fullName: addr.fullName,
      phone: addr.phone,
      pincode: addr.pincode,
      city: addr.city,
      state: addr.state,
      line1: addr.line1,
      line2: addr.line2 ?? "",
      isDefault: addr.isDefault,
    });
    setErrors({});
    setShowForm(true);
  };

  const handlePincodeChange = (val: string) => {
    const clean = val.replace(/\D/g, "").slice(0, 6);
    const mapped = checkoutConfig.pincodeMap[clean];
    setForm((prev) => ({
      ...prev,
      pincode: clean,
      city: mapped?.city ?? prev.city,
      state: mapped?.state ?? prev.state,
    }));
  };

  const handleSave = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const candidate: Address = {
      id: editingId ?? `addr-${Date.now()}`,
      label: form.label,
      fullName: form.fullName.trim(),
      phone: form.phone.trim(),
      pincode: form.pincode.trim(),
      city: form.city.trim(),
      state: form.state.trim(),
      line1: form.line1.trim(),
      line2: form.line2.trim() || undefined,
      isDefault: form.isDefault,
    };

    const parsed = AddressSchema.safeParse(candidate);
    if (!parsed.success) {
      const nextErrors: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const field = String(issue.path[0] ?? "form");
        nextErrors[field] = issue.message;
      }
      setErrors(nextErrors);
      return;
    }

    if (editingId) {
      updateAddress(parsed.data);
    } else {
      addAddress(parsed.data);
    }
    setShowForm(false);
    setEditingId(null);
    setErrors({});
  };

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center justify-between">
        <h2 className="text-base font-bold uppercase tracking-wider text-black">
          {checkoutConfig.address.heading}
        </h2>
        {!showForm && (
          <Button variant="secondary" size="sm" onClick={openAdd}>
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{checkoutConfig.address.addNewLabel}</span>
          </Button>
        )}
      </div>

      {showForm ? (
        <form
          onSubmit={handleSave}
          className="flex flex-col gap-4 rounded-[2px] border border-gray-200 p-4"
        >
          <h3 className="text-sm font-bold text-black">
            {editingId
              ? checkoutConfig.address.editTitle
              : checkoutConfig.address.addTitle}
          </h3>

          <Input
            label={checkoutConfig.address.fields.fullName}
            value={form.fullName}
            onChange={(e) => setForm({ ...form, fullName: e.target.value })}
            error={errors.fullName}
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label={checkoutConfig.address.fields.phone}
              inputMode="numeric"
              maxLength={10}
              value={form.phone}
              onChange={(e) =>
                setForm({
                  ...form,
                  phone: e.target.value.replace(/\D/g, "").slice(0, 10),
                })
              }
              error={errors.phone}
            />
            <Input
              label={checkoutConfig.address.fields.pincode}
              inputMode="numeric"
              maxLength={6}
              value={form.pincode}
              onChange={(e) => handlePincodeChange(e.target.value)}
              error={errors.pincode}
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label={checkoutConfig.address.fields.city}
              value={form.city}
              onChange={(e) => setForm({ ...form, city: e.target.value })}
              error={errors.city}
            />
            <Input
              label={checkoutConfig.address.fields.state}
              value={form.state}
              onChange={(e) => setForm({ ...form, state: e.target.value })}
              error={errors.state}
            />
          </div>
          <Input
            label={checkoutConfig.address.fields.line1}
            value={form.line1}
            onChange={(e) => setForm({ ...form, line1: e.target.value })}
            error={errors.line1}
          />
          <Input
            label={checkoutConfig.address.fields.line2}
            value={form.line2}
            onChange={(e) => setForm({ ...form, line2: e.target.value })}
          />

          <div className="flex flex-col gap-1.5">
            <span className="text-xs font-semibold uppercase tracking-wider text-gray-900">
              {checkoutConfig.address.fields.type}
            </span>
            <div className="flex gap-2">
              {checkoutConfig.address.types.map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setForm({ ...form, label: t })}
                  className={cn(
                    "min-h-11 rounded-[2px] border px-4 text-xs font-semibold uppercase tracking-wider cursor-pointer",
                    form.label === t
                      ? "border-black bg-black text-white"
                      : "border-gray-300 bg-white text-black"
                  )}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          <Checkbox
            label={checkoutConfig.address.setDefaultLabel}
            checked={form.isDefault}
            onChange={(e) => setForm({ ...form, isDefault: e.target.checked })}
          />

          <div className="flex gap-3 pt-2">
            <Button
              type="button"
              variant="secondary"
              className="flex-1"
              onClick={() => setShowForm(false)}
            >
              {checkoutConfig.address.cancelLabel}
            </Button>
            <Button type="submit" variant="primary" className="flex-1">
              {checkoutConfig.address.saveAddressLabel}
            </Button>
          </div>
        </form>
      ) : (
        <div className="flex flex-col gap-3">
          {addresses.map((addr) => {
            const selected = addr.id === selectedAddressId;
            return (
              <div
                key={addr.id}
                onClick={() => selectAddress(addr.id)}
                className={cn(
                  "flex flex-col gap-2 rounded-[2px] border p-4 transition-colors cursor-pointer",
                  selected
                    ? "border-black bg-gray-50"
                    : "border-gray-200 bg-white hover:border-gray-400"
                )}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-accent" aria-hidden="true" />
                    <span className="text-sm font-bold text-black">
                      {addr.fullName}
                    </span>
                    <Badge variant="neutral">{addr.label}</Badge>
                    {addr.isDefault && (
                      <Badge variant="promo">
                        {checkoutConfig.address.defaultBadge}
                      </Badge>
                    )}
                  </div>
                  {selected && (
                    <span className="flex h-5 w-5 items-center justify-center rounded-full bg-black text-white">
                      <Check className="h-3 w-3" aria-hidden="true" />
                    </span>
                  )}
                </div>

                <p className="text-xs leading-relaxed text-gray-700">
                  {addr.line1}
                  {addr.line2 ? `, ${addr.line2}` : ""}, {addr.city},{" "}
                  {addr.state} – {addr.pincode}
                </p>
                <p className="text-xs text-gray-600">Mobile: {addr.phone}</p>

                <div
                  className="flex items-center gap-4 pt-1 text-xs"
                  onClick={(e) => e.stopPropagation()}
                >
                  <button
                    type="button"
                    onClick={() => openEdit(addr)}
                    className="inline-flex items-center gap-1 font-semibold text-black hover:text-accent cursor-pointer"
                  >
                    <Pencil className="h-3 w-3" />
                    <span>{checkoutConfig.address.editLabel}</span>
                  </button>
                  {!addr.isDefault && (
                    <button
                      type="button"
                      onClick={() => setDefaultAddress(addr.id)}
                      className="font-semibold text-gray-600 hover:text-black cursor-pointer"
                    >
                      {checkoutConfig.address.setDefaultLabel}
                    </button>
                  )}
                  {addresses.length > 1 && (
                    <button
                      type="button"
                      onClick={() => deleteAddress(addr.id)}
                      className="ml-auto inline-flex items-center gap-1 text-gray-600 hover:text-price-red cursor-pointer"
                    >
                      <Trash2 className="h-3 w-3" />
                      <span>{checkoutConfig.address.deleteLabel}</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}

          <Button
            variant="primary"
            className="mt-2 w-full"
            disabled={!selectedAddressId}
            onClick={onNext}
          >
            {checkoutConfig.address.deliverHereLabel}
          </Button>
        </div>
      )}
    </div>
  );
}
