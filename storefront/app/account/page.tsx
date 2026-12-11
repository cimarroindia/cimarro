import * as React from "react";
import { SkeletonText } from "@/components/ui/skeleton";
import { AccountClient } from "@/components/shared/AccountClient";

export default function AccountPage() {
  return (
    <React.Suspense
      fallback={
        <main className="container py-10 max-w-2xl">
          <SkeletonText lines={5} />
        </main>
      }
    >
      <AccountClient />
    </React.Suspense>
  );
}
