import { pagesConfig } from "@/config/pages";
import { StaticPageLayout } from "@/components/shared/StaticPageLayout";

export default function PrivacyPage() {
  return (
    <StaticPageLayout
      eyebrow={pagesConfig.privacy.eyebrow}
      title={pagesConfig.privacy.title}
      lead={pagesConfig.privacy.lead}
      pathname="/privacy"
      sections={pagesConfig.privacy.sections}
    />
  );
}
