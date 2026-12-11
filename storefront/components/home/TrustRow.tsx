import { Banknote, RotateCcw, ShieldCheck, Truck } from "lucide-react";
import { homeConfig } from "@/config/home";

const trustIcons: Record<string, React.ElementType> = {
  delivery: Truck,
  returns: RotateCcw,
  cod: Banknote,
  secure: ShieldCheck,
};

/**
 * 4-item service trust strip above the footer.
 */
export function TrustRow() {
  return (
    <section className="border-t border-gray-200 bg-white py-8">
      <div className="container grid grid-cols-2 gap-4 md:grid-cols-4 md:gap-6">
        {homeConfig.trustRow.map((item) => {
          const Icon = trustIcons[item.id] ?? ShieldCheck;
          return (
            <div
              key={item.id}
              className="flex items-center gap-3 rounded-[2px] border border-gray-200 bg-gray-50 p-3.5"
            >
              <Icon className="h-5 w-5 shrink-0 text-accent" aria-hidden="true" />
              <span className="text-xs font-semibold text-black md:text-sm">
                {item.label}
              </span>
            </div>
          );
        })}
      </div>
    </section>
  );
}
