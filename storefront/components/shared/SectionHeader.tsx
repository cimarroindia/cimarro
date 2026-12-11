import { cn } from "@/lib/utils";

export interface SectionHeaderProps {
  eyebrow: string;
  title: string;
  fullRule?: boolean;
  className?: string;
}

/**
 * Two-line editorial section header: light small eyebrow above bold uppercase title + 2px accent rule.
 */
export function SectionHeader({
  eyebrow,
  title,
  fullRule = false,
  className,
}: SectionHeaderProps) {
  return (
    <div className={cn("flex w-full flex-col items-start gap-1", className)}>
      <span className="text-xs font-light uppercase tracking-[0.18em] text-gray-700">
        {eyebrow}
      </span>
      <h2 className="text-2xl md:text-3xl font-bold uppercase tracking-tight text-black leading-none">
        {title}
      </h2>
      <span
        className={cn(
          "mt-1.5 h-[2px] bg-accent",
          fullRule ? "w-full" : "w-10"
        )}
        aria-hidden="true"
      />
    </div>
  );
}
