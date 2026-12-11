"use client";

import * as React from "react";
import { HelpCircle } from "lucide-react";
import { pagesConfig } from "@/config/pages";
import { Accordion } from "@/components/ui/accordion";
import { EmptyState } from "@/components/shared/EmptyState";
import { SearchBar } from "@/components/shared/SearchBar";
import { StaticPageLayout } from "@/components/shared/StaticPageLayout";

export default function FaqPage() {
  const [query, setQuery] = React.useState("");

  const filteredItems = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) {
      return pagesConfig.faq.items;
    }
    return pagesConfig.faq.items.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        item.content.toLowerCase().includes(q)
    );
  }, [query]);

  return (
    <StaticPageLayout
      eyebrow={pagesConfig.faq.eyebrow}
      title={pagesConfig.faq.title}
      pathname="/faq"
    >
      <SearchBar
        value={query}
        onChange={setQuery}
        placeholder={pagesConfig.faq.searchPlaceholder}
      />

      {filteredItems.length === 0 ? (
        <EmptyState
          icon={<HelpCircle className="h-5 w-5" />}
          title={pagesConfig.faq.emptyTitle}
          description={pagesConfig.faq.emptyDescription}
        />
      ) : (
        <Accordion items={filteredItems} defaultOpenId={filteredItems[0].id} />
      )}
    </StaticPageLayout>
  );
}
