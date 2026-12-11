import Link from "next/link";
import { pagesConfig } from "@/config/pages";
import { Button } from "@/components/ui/button";
import { SectionHeader } from "@/components/shared/SectionHeader";

export default function NotFound() {
  return (
    <main className="min-h-[70vh] bg-white text-black flex items-center py-16">
      <div className="container max-w-lg flex flex-col gap-5">
        <SectionHeader
          eyebrow={pagesConfig.notFound.eyebrow}
          title={pagesConfig.notFound.title}
        />
        <p className="text-sm text-gray-600">
          {pagesConfig.notFound.description}
        </p>
        <div className="flex flex-wrap gap-3 pt-2">
          <Link href="/">
            <Button variant="primary">{pagesConfig.notFound.homeLabel}</Button>
          </Link>
          <Link href="/collections/all">
            <Button variant="secondary">
              {pagesConfig.notFound.shopLabel}
            </Button>
          </Link>
        </div>
      </div>
    </main>
  );
}
