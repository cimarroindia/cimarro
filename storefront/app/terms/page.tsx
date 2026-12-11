import { pagesConfig } from "@/config/pages";
import { StaticPageLayout } from "@/components/shared/StaticPageLayout";

export default function TermsPage() {
  return (
    <StaticPageLayout
      eyebrow={pagesConfig.terms.eyebrow}
      title={pagesConfig.terms.title}
      lead={pagesConfig.terms.lead}
      pathname="/terms"
      sections={pagesConfig.terms.sections}
    />
  );
}
