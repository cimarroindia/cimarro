import * as React from "react";
import { Breadcrumb } from "@/components/shared/Breadcrumb";
import { SectionHeader } from "@/components/shared/SectionHeader";
import { Typography } from "@/components/shared/Typography";

export interface StaticSection {
  readonly heading: string;
  readonly body: string;
}

export interface StaticPageLayoutProps {
  eyebrow: string;
  title: string;
  lead?: string;
  pathname: string;
  sections?: readonly StaticSection[];
  children?: React.ReactNode;
}

/**
 * Shared editorial layout for static policy, info, and utility pages.
 */
export function StaticPageLayout({
  eyebrow,
  title,
  lead,
  pathname,
  sections,
  children,
}: StaticPageLayoutProps) {
  return (
    <main className="min-h-screen bg-white text-black py-8 md:py-12">
      <div className="container max-w-3xl flex flex-col gap-6">
        <Breadcrumb
          items={[
            { label: "Home", href: "/" },
            { label: title, href: pathname },
          ]}
        />

        <SectionHeader eyebrow={eyebrow} title={title} />

        {lead && (
          <Typography variant="body" className="text-gray-700">
            {lead}
          </Typography>
        )}

        {sections && sections.length > 0 && (
          <div className="divide-y divide-gray-200 border-y border-gray-200">
            {sections.map((sec) => (
              <section key={sec.heading} className="py-5">
                <h2 className="text-sm font-bold uppercase tracking-wider text-black">
                  {sec.heading}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-gray-700">
                  {sec.body}
                </p>
              </section>
            ))}
          </div>
        )}

        {children}
      </div>
    </main>
  );
}
