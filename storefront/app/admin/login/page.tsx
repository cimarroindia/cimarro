"use client";

import * as React from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { SectionHeader } from "@/components/shared/SectionHeader";
import { useToast } from "@/components/shared/ToastProvider";

function AdminLoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = searchParams.get("next") ?? "/admin";
  const { showToast } = useToast();

  const [password, setPassword] = React.useState("");
  const [error, setError] = React.useState<string | undefined>();
  const [isLoading, setIsLoading] = React.useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(undefined);
    setIsLoading(true);
    try {
      const res = await fetch("/api/admin/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error ?? "Invalid admin password.");
        return;
      }
      showToast("Signed in to Cimarro Admin", "success");
      router.push(nextPath);
      router.refresh();
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="flex flex-col gap-5 rounded-[2px] border border-gray-200 bg-white p-6 shadow-subtle"
    >
      <div className="flex items-center gap-3">
        <span className="flex h-10 w-10 items-center justify-center rounded-[2px] bg-black text-white">
          <Lock className="h-4 w-4 text-accent" aria-hidden="true" />
        </span>
        <div>
          <SectionHeader eyebrow="PROTECTED" title="Admin Sign In" />
        </div>
      </div>

      <p className="text-xs text-gray-600">
        Enter your <code className="font-mono">ADMIN_PASSWORD</code> from{" "}
        <code className="font-mono">.env.local</code> to manage categories,
        catalogs, inventory, and reviews.
      </p>

      <Input
        label="Admin Password"
        type="password"
        required
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        placeholder="Enter admin password"
        error={error}
      />

      <Button type="submit" variant="primary" isLoading={isLoading}>
        Sign In to Admin
      </Button>
    </form>
  );
}

export default function AdminLoginPage() {
  return (
    <main className="min-h-[75vh] bg-gray-50 text-black flex items-center py-12">
      <div className="container max-w-md">
        <React.Suspense fallback={null}>
          <AdminLoginForm />
        </React.Suspense>
      </div>
    </main>
  );
}
