"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ChevronRight,
  Heart,
  HelpCircle,
  LogOut,
  MapPin,
  Package,
  Tag,
  User as UserIcon,
} from "lucide-react";
import { z } from "zod";
import { accountConfig } from "@/config/account";
import { getCurrentUser, logoutUser, updateUserProfile } from "@/lib/api/auth";
import { useAuthStore } from "@/store/auth";
import { GenderSchema, type Gender } from "@/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { SkeletonText } from "@/components/ui/skeleton";
import { AddressStep } from "@/components/cart/AddressStep";
import { BottomSheet } from "@/components/shared/BottomSheet";
import { SectionHeader } from "@/components/shared/SectionHeader";
import { useToast } from "@/components/shared/ToastProvider";

const profileSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters."),
  email: z.string().trim().email("Enter a valid email address."),
  gender: GenderSchema.optional(),
  dob: z.string().optional(),
});

const quickLinkIcons: Record<string, React.ElementType> = {
  orders: Package,
  wishlist: Heart,
  addresses: MapPin,
  profile: UserIcon,
  coupons: Tag,
  help: HelpCircle,
};

/**
 * Account Home with profile header, quick links, Profile edit, Addresses CRUD, and Logout confirmation.
 */
export function AccountClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const activeTab = searchParams.get("tab") ?? "overview";

  const user = useAuthStore((s) => s.user);
  const setUser = useAuthStore((s) => s.setUser);
  const logoutStore = useAuthStore((s) => s.logout);
  const { showToast } = useToast();

  const [isLoading, setIsLoading] = React.useState(true);
  const [logoutOpen, setLogoutOpen] = React.useState(false);

  const [name, setName] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [gender, setGender] = React.useState<Gender>("Male");
  const [dob, setDob] = React.useState("");
  const [profileErrors, setProfileErrors] = React.useState<
    Record<string, string>
  >({});
  const [isSaving, setIsSaving] = React.useState(false);

  React.useEffect(() => {
    let cancelled = false;
    async function hydrateUser() {
      setIsLoading(true);
      try {
        const current = user ?? (await getCurrentUser());
        if (!cancelled && current) {
          setUser(current);
          setName(current.name);
          setEmail(current.email);
          setGender(current.gender ?? "Male");
          setDob(current.dob ?? "");
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }
    void hydrateUser();
    return () => {
      cancelled = true;
    };
  }, [user, setUser]);

  const handleSaveProfile = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const parsed = profileSchema.safeParse({
      name,
      email,
      gender,
      dob: dob || undefined,
    });

    if (!parsed.success) {
      const next: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        next[String(issue.path[0])] = issue.message;
      }
      setProfileErrors(next);
      return;
    }

    setProfileErrors({});
    setIsSaving(true);
    try {
      const updated = await updateUserProfile(parsed.data);
      setUser(updated);
      showToast(accountConfig.profile.savedToast, "success");
    } finally {
      setIsSaving(false);
    }
  };

  const handleConfirmLogout = async () => {
    await logoutUser();
    logoutStore();
    setLogoutOpen(false);
    showToast(accountConfig.account.loggedOutToast, "default");
    router.push("/login");
  };

  if (isLoading) {
    return (
      <main className="container py-10 max-w-2xl">
        <SkeletonText lines={5} />
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-white text-black py-8 md:py-12">
      <div className="container max-w-2xl flex flex-col gap-8">
        <SectionHeader
          eyebrow={accountConfig.account.eyebrow}
          title={accountConfig.account.title}
        />

        {/* Profile Header */}
        <div className="flex items-center justify-between gap-4 rounded-[2px] border border-gray-200 bg-gray-50 p-4">
          <div className="flex items-center gap-3.5 min-w-0">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-black text-sm font-bold uppercase text-white">
              {(user?.name ?? "CM").slice(0, 2)}
            </span>
            <div className="min-w-0">
              <p className="truncate text-base font-bold text-black">
                {user?.name ?? "Guest"}
              </p>
              <p className="truncate text-xs text-gray-600">
                +91 {user?.phone} · {user?.email}
              </p>
            </div>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setLogoutOpen(true)}
            className="text-price-red shrink-0"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            <span>{accountConfig.account.logoutLabel}</span>
          </Button>
        </div>

        {/* Sub-view navigation pills */}
        {activeTab !== "overview" && (
          <div>
            <Link
              href="/account"
              className="text-xs font-semibold uppercase tracking-wider text-accent hover:underline underline-offset-4"
            >
              ← Back to Account Overview
            </Link>
          </div>
        )}

        {activeTab === "profile" ? (
          <form
            onSubmit={handleSaveProfile}
            className="flex flex-col gap-4 rounded-[2px] border border-gray-200 p-5"
          >
            <h2 className="text-base font-bold uppercase tracking-wider text-black">
              {accountConfig.profile.heading}
            </h2>
            <Input
              label={accountConfig.profile.nameLabel}
              value={name}
              onChange={(e) => setName(e.target.value)}
              error={profileErrors.name}
            />
            <Input
              label={accountConfig.profile.emailLabel}
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              error={profileErrors.email}
            />
            <div className="grid gap-4 sm:grid-cols-2">
              <Select
                label={accountConfig.profile.genderLabel}
                options={accountConfig.profile.genderOptions}
                value={gender}
                onChange={(e) => setGender(e.target.value as Gender)}
              />
              <Input
                label={accountConfig.profile.dobLabel}
                type="date"
                value={dob}
                onChange={(e) => setDob(e.target.value)}
              />
            </div>
            <Button
              type="submit"
              variant="primary"
              isLoading={isSaving}
              className="mt-2"
            >
              {accountConfig.profile.saveLabel}
            </Button>
          </form>
        ) : activeTab === "addresses" ? (
          <AddressStep onNext={() => router.push("/account")} />
        ) : (
          /* Quick Links Grid */
          <div className="grid gap-3 sm:grid-cols-2">
            {accountConfig.account.quickLinks.map((item) => {
              const Icon = quickLinkIcons[item.id] ?? Package;
              return (
                <Link
                  key={item.id}
                  href={item.href}
                  className="flex items-center justify-between gap-3 rounded-[2px] border border-gray-200 bg-white p-4 transition-colors hover:border-black"
                >
                  <div className="flex items-center gap-3">
                    <span className="flex h-10 w-10 items-center justify-center rounded-[2px] bg-gray-100 text-black">
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <div>
                      <p className="text-sm font-bold text-black">
                        {item.label}
                      </p>
                      <p className="text-xs text-gray-600">{item.description}</p>
                    </div>
                  </div>
                  <ChevronRight className="h-4 w-4 text-gray-500" />
                </Link>
              );
            })}
          </div>
        )}
      </div>

      {/* Logout Confirmation BottomSheet */}
      <BottomSheet
        open={logoutOpen}
        onClose={() => setLogoutOpen(false)}
        title={accountConfig.account.logoutConfirmTitle}
      >
        <p className="text-sm text-gray-600">
          {accountConfig.account.logoutConfirmBody}
        </p>
        <div className="mt-5 flex gap-3">
          <Button
            variant="secondary"
            className="flex-1"
            onClick={() => setLogoutOpen(false)}
          >
            {accountConfig.account.logoutCancelLabel}
          </Button>
          <Button
            variant="primary"
            className="flex-1"
            onClick={() => void handleConfirmLogout()}
          >
            {accountConfig.account.logoutLabel}
          </Button>
        </div>
      </BottomSheet>
    </main>
  );
}
