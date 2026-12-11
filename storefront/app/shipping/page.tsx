import { pagesConfig } from "@/config/pages";
import { StaticPageLayout } from "@/components/shared/StaticPageLayout";

export default function ShippingPage() {
  return (
    <StaticPageLayout
      eyebrow={pagesConfig.shipping.eyebrow}
      title={pagesConfig.shipping.title}
      lead={pagesConfig.shipping.lead}
      pathname="/shipping"
      sections={pagesConfig.shipping.sections}
    />
  );
}
