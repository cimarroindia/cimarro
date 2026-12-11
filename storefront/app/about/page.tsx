import { pagesConfig } from "@/config/pages";
import { StaticPageLayout } from "@/components/shared/StaticPageLayout";

export default function AboutPage() {
  return (
    <StaticPageLayout
      eyebrow={pagesConfig.about.eyebrow}
      title={pagesConfig.about.title}
      lead={pagesConfig.about.lead}
      pathname="/about"
      sections={pagesConfig.about.sections}
    />
  );
}
