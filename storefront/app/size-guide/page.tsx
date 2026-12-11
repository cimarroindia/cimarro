import { pagesConfig } from "@/config/pages";
import { pdpConfig } from "@/config/product";
import { cn } from "@/lib/utils";
import { StaticPageLayout } from "@/components/shared/StaticPageLayout";

export default function SizeGuidePage() {
  return (
    <StaticPageLayout
      eyebrow={pagesConfig.sizeGuide.eyebrow}
      title={pagesConfig.sizeGuide.title}
      lead={pagesConfig.sizeGuide.lead}
      pathname="/size-guide"
    >
      <div className="overflow-x-auto rounded-[2px] border border-gray-200">
        <table className="w-full border-collapse text-left text-xs">
          <thead>
            <tr className="border-b border-gray-300 bg-gray-50">
              {pdpConfig.sizeChart.headers.map((head) => (
                <th
                  key={head}
                  className="px-4 py-3 font-bold uppercase tracking-wider text-black"
                >
                  {head}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {pdpConfig.sizeChart.rows.map((row) => (
              <tr key={row[0]}>
                {row.map((cell, idx) => (
                  <td
                    key={idx}
                    className={cn(
                      "px-4 py-3",
                      idx === 0 ? "font-semibold text-black" : "text-gray-700"
                    )}
                  >
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </StaticPageLayout>
  );
}
