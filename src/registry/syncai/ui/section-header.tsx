import * as React from "react";

import { cn } from "@/lib/utils";

// SyncAI Component Library › Section Header — component set 2651:239.
//
// Two levels. Page: 16 bold h2 under the page title, outside cards, Medium
// buttons. Surface: 14 medium h3 inside a card, sheet or panel — never bold —
// with Small buttons. The count is written in full (1,284, not 1.2K) and muted
// after the title; a count that needs attention goes in the title as a badge.
// Line draws the divider under it.

export interface SectionHeaderProps extends Omit<React.ComponentProps<"div">, "title"> {
  title: React.ReactNode;
  /** page：頁面上、卡片外（h2）。surface：卡片、面板裡（h3）。 */
  level?: "page" | "surface";
  /** 以千分位完整寫出，接在標題後面。 */
  count?: number;
  description?: React.ReactNode;
  /** 右側的 <Button> 們；surface 用 size="sm"。 */
  actions?: React.ReactNode;
  /** 標題下畫一條分隔線。 */
  line?: boolean;
}

function SectionHeader({
  className,
  title,
  level = "page",
  count,
  description,
  actions,
  line = false,
  ...props
}: SectionHeaderProps) {
  const page = level === "page";
  const Heading = page ? "h2" : "h3";
  const type = page ? "text-[16px]/[1.2]" : "text-[14px]/[1.2]";

  return (
    <div data-slot="section-header" data-level={level} className={cn("flex flex-col gap-2", className)} {...props}>
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <Heading className={cn("flex items-baseline gap-1", type)}>
            <span className={cn("text-(--text-primary)", page ? "font-bold" : "font-medium")}>{title}</span>
            {count != null ? (
              <span className="text-(--text-secondary) tabular-nums">{count.toLocaleString("en-US")}</span>
            ) : null}
          </Heading>
          {description ? <p className="text-[13px]/[1.2] text-(--text-secondary)">{description}</p> : null}
        </div>
        {actions ? <div className="flex shrink-0 items-center gap-2">{actions}</div> : null}
      </div>
      {line ? <hr className="border-(--border-divider)" /> : null}
    </div>
  );
}

export { SectionHeader };
