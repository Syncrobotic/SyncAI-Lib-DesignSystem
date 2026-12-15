import * as React from "react";

import { cn } from "@/lib/utils";
import { Progress } from "@/registry/syncai/ui/progress";

// SyncAI Component Library › Bar List — component set 2724:808.
//
// A short ranking: label and count on one line, a Progress bar under it scaled
// to the largest count. One series, brand gradient, no status colours. It has
// no surface of its own — it sits in a Card, a table cell or a drawer.

export interface BarListItem {
  label: string;
  value: number;
}

export interface BarListProps extends Omit<React.ComponentProps<"div">, "children"> {
  /** 會由大到小排好再畫，不用先排。 */
  items: BarListItem[];
  /** 最多顯示幾列，其餘以「N more」帶過；預設全部顯示。 */
  max?: number;
  /** compact：12 的字、4 高的長條，給表格欄位和側欄。 */
  size?: "default" | "compact";
  /** 沒有資料時顯示的內容，放一個 Empty State。 */
  empty?: React.ReactNode;
}

function BarList({ className, items, max, size = "default", empty, ...props }: BarListProps) {
  const sorted = [...items].sort((a, b) => b.value - a.value);
  const shown = max == null ? sorted : sorted.slice(0, max);
  const top = sorted[0]?.value || 1;
  const compact = size === "compact";

  if (!sorted.length) return empty ? <div className={className}>{empty}</div> : null;

  return (
    <div data-slot="bar-list" className={cn("flex flex-col", compact ? "gap-2" : "gap-3", className)} {...props}>
      {shown.map((item) => (
        <div key={item.label} className={cn("flex flex-col", compact ? "gap-1" : "gap-2")}>
          <div className="flex items-center justify-between gap-3">
            <span className={cn("text-(--text-primary)", compact ? "text-[12px]/[18px]" : "text-[14px]/[22px]")}>
              {item.label}
            </span>
            <span className="text-[12px]/[18px] font-bold text-(--text-primary) tabular-nums">
              {item.value.toLocaleString("en-US")}
            </span>
          </div>
          <Progress value={(item.value / top) * 100} size={compact ? "sm" : "md"} aria-label={item.label} />
        </div>
      ))}
      {sorted.length > shown.length ? (
        <span className="px-2 pt-1 text-[12px]/[18px] font-bold text-(--brand-accent)">
          {sorted.length - shown.length} more
        </span>
      ) : null}
    </div>
  );
}

export { BarList };
