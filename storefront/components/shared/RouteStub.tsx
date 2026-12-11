import { SectionHeader } from "@/components/shared/SectionHeader";
import { Typography } from "@/components/shared/Typography";

export interface RouteStubProps {
  eyebrow: string;
  title: string;
  description: string;
}

/**
 * Minimal placeholder page shell for upcoming storefront routes.
 */
export function RouteStub({ eyebrow, title, description }: RouteStubProps) {
  return (
    <main className="py-10 md:py-16">
      <div className="container flex flex-col gap-4">
        <SectionHeader eyebrow={eyebrow} title={title} />
        <Typography variant="body" className="max-w-xl text-gray-600">
          {description}
        </Typography>
      </div>
    </main>
  );
}
