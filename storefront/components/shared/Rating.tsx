import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

export interface RatingProps {
  value: number;
  max?: number;
  count?: number;
  className?: string;
}

/**
 * Displays star rating with numeric score and optional review count.
 */
export function Rating({ value, max = 5, count, className }: RatingProps) {
  const clamped = Math.max(0, Math.min(max, value));

  return (
    <div
      className={cn("inline-flex items-center gap-1.5 text-xs text-gray-900", className)}
      aria-label={`Rated ${clamped.toFixed(1)} out of ${max}`}
    >
      <div className="flex items-center gap-0.5" aria-hidden="true">
        {Array.from({ length: max }).map((_, idx) => {
          const filled = idx + 1 <= Math.round(clamped);
          return (
            <Star
              key={idx}
              className={cn(
                "h-3.5 w-3.5",
                filled ? "fill-black text-black" : "fill-transparent text-gray-400"
              )}
            />
          );
        })}
      </div>
      <span className="font-semibold">{clamped.toFixed(1)}</span>
      {typeof count === "number" && (
        <span className="text-gray-600">({count})</span>
      )}
    </div>
  );
}
