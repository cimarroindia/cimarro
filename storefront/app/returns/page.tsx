import { pagesConfig } from "@/config/pages";
import { StaticPageLayout } from "@/components/shared/StaticPageLayout";

export default function ReturnsPage() {
  return (
    <StaticPageLayout
      eyebrow={pagesConfig.returns.eyebrow}
      title={pagesConfig.returns.title}
      lead={pagesConfig.returns.lead}
      pathname="/returns"
      sections={pagesConfig.returns.sections}
    />
  );
}
