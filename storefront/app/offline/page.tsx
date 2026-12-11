"use client";

import Link from "next/link";
import { WifiOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SectionHeader } from "@/components/shared/SectionHeader";

export default function OfflinePage() {
  return (
    <main className="min-h-[70vh] bg-white text-black flex items-center py-16">
      <div className="container max-w-lg flex flex-col gap-5">
        <WifiOff className="h-8 w-8 text-accent" aria-hidden="true" />
        <SectionHeader eyebrow="OFFLINE" title="No Internet Connection" />
        <p className="text-sm text-gray-600">
          You appear to be offline. Reconnect to browse the latest Cimarro
          collections and complete your order.
        </p>
        <div className="flex gap-3 pt-2">
          <Button
            variant="primary"
            onClick={() => window.location.reload()}
          >
            Retry
          </Button>
          <Link href="/">
            <Button variant="secondary">Back to Home</Button>
          </Link>
        </div>
      </div>
    </main>
  );
}
