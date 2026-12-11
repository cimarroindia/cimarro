"use client";

import * as React from "react";
import { Banknote, RotateCcw, ShieldCheck, Truck } from "lucide-react";
import { homeConfig } from "@/config/home";
import { useLiquidGlass } from "@/lib/hooks";

const trustIcons: Record<string, React.ElementType> = {
  delivery: Truck,
  returns: RotateCcw,
  cod: Banknote,
  secure: ShieldCheck,
};

function TrustCard({
  id,
  label,
}: {
  id: string;
  label: string;
}) {
  const cardRef = React.useRef<HTMLDivElement>(null);
  useLiquidGlass(cardRef, { scale: -60, chroma: 4 });
  const Icon = trustIcons[id] ?? ShieldCheck;

  return (
    <div
      ref={cardRef}
      className="liquid-glass flex items-center gap-3 rounded-[2px] p-3.5"
    >
      <Icon className="h-5 w-5 shrink-0 text-accent" aria-hidden="true" />
      <span className="text-xs font-semibold text-black md:text-sm">
        {label}
      </span>
    </div>
  );
}

/**
 * 4-item service trust strip above the footer.
 */
export function TrustRow() {
  return (
    <section className="border-t border-gray-200 bg-white py-8">
      <div className="container grid grid-cols-2 gap-4 md:grid-cols-4 md:gap-6">
        {homeConfig.trustRow.map((item) => (
          <TrustCard key={item.id} id={item.id} label={item.label} />
        ))}
      </div>
    </section>
  );
}
