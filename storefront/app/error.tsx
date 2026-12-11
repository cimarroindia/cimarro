"use client";

import Link from "next/link";
import { pagesConfig } from "@/config/pages";
import { Button } from "@/components/ui/button";
import { SectionHeader } from "@/components/shared/SectionHeader";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="min-h-[70vh] bg-white text-black flex items-center py-16">
      <div className="container max-w-lg flex flex-col gap-5">
        <SectionHeader
          eyebrow={pagesConfig.errorPage.eyebrow}
          title={pagesConfig.errorPage.title}
        />
        <p className="text-sm text-gray-600">
          {pagesConfig.errorPage.description}
        </p>
        <div className="flex flex-wrap gap-3 pt-2">
          <Button variant="primary" onClick={reset}>
            {pagesConfig.errorPage.retryLabel}
          </Button>
          <Link href="/">
            <Button variant="secondary">
              {pagesConfig.errorPage.homeLabel}
            </Button>
          </Link>
        </div>
      </div>
    </main>
  );
}
