import { Check, Minus } from "lucide-react";
import {
  type Cell,
  COMPARISON_CHECKED_ON,
  COMPARISON_ROWS,
  VENDOR_NAMES,
  type Vendor,
} from "@/lib/competitors";
import { cn } from "@/lib/utils";

function CellValue({ value, highlight }: { value: Cell; highlight: boolean }) {
  if (value === true) {
    return (
      <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
        <Check aria-hidden className="h-3 w-3" strokeWidth={3} />
        <span className="sr-only">Yes</span>
      </span>
    );
  }
  if (value === false) {
    return (
      <span className="inline-flex text-muted-foreground/60">
        <Minus aria-hidden className="h-4 w-4" />
        <span className="sr-only">No</span>
      </span>
    );
  }
  return (
    <span
      className={cn(
        "text-sm leading-snug",
        highlight ? "text-foreground" : "text-muted-foreground",
      )}
    >
      {value}
    </span>
  );
}

/**
 * Feature comparison table. Pass `vendors` to narrow it to a head-to-head.
 * Orgaflow's column is always first and highlighted.
 */
export function ComparisonTable({
  vendors = ["orgaflow", "freshbooks", "quickbooks", "jobber"],
  caption = "Orgaflow compared with FreshBooks, QuickBooks Online, and Jobber",
}: {
  vendors?: Vendor[];
  caption?: string;
}) {
  return (
    <div>
      <div className="relative overflow-x-auto rounded-2xl border border-border bg-card shadow-card">
        <table className="w-full min-w-[640px] border-separate border-spacing-0 text-left">
          <caption className="sr-only">{caption}</caption>
          <thead>
            <tr>
              <th
                scope="col"
                className="w-[32%] border-b border-border bg-muted/40 py-4 pl-5 pr-4 align-bottom text-sm font-medium text-muted-foreground"
              >
                Feature
              </th>
              {vendors.map((vendor) => {
                const us = vendor === "orgaflow";
                return (
                  <th
                    key={vendor}
                    scope="col"
                    className={cn(
                      "border-b border-border bg-muted/40 px-4 py-4 align-bottom text-sm font-semibold",
                      us && "!bg-primary text-primary-foreground",
                    )}
                  >
                    {us ? (
                      <span className="mb-1 block text-[0.6875rem] font-medium text-primary-foreground/75">
                        Best for client work
                      </span>
                    ) : null}
                    {VENDOR_NAMES[vendor]}
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {COMPARISON_ROWS.map((row, rowIndex) => {
              const last = rowIndex === COMPARISON_ROWS.length - 1;
              return (
                <tr key={row.feature}>
                  <th
                    scope="row"
                    className={cn(
                      "py-3.5 pl-5 pr-4 align-top text-sm font-medium text-foreground",
                      !last && "border-b border-border",
                    )}
                  >
                    {row.feature}
                    {row.hint ? (
                      <span className="block text-xs font-normal text-muted-foreground">
                        {row.hint}
                      </span>
                    ) : null}
                  </th>
                  {vendors.map((vendor) => {
                    const us = vendor === "orgaflow";
                    return (
                      <td
                        key={vendor}
                        className={cn(
                          "px-4 py-3.5 align-top",
                          !last && "border-b border-border",
                          us && "bg-accent/50",
                        )}
                      >
                        <CellValue value={row.values[vendor]} highlight={us} />
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p className="mt-5 max-w-3xl text-xs leading-relaxed text-muted-foreground">
        Based on each vendor's public website and US list prices with monthly
        billing, checked in {COMPARISON_CHECKED_ON}. Competitor plans,
        promotions, and features change often, so confirm details on their
        sites. Product names are trademarks of their owners and are used for
        identification only.
      </p>
    </div>
  );
}
