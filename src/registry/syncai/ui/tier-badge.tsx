import * as React from "react";
import { cva } from "class-variance-authority";

import { cn } from "@/lib/utils";

// SyncAI Component Library › Tier Badge — component set 2678:416.
//
// A licence or deployment tier: 24 tall, radius 4, a monospace code and its
// name. T0 sits on grey, T1 on a brand tint, T2 and T3 are outlined — never a
// status colour, because a tier is not a health state. Compact shows the code
// alone; the name is still read out.

export type Tier = "T0" | "T1" | "T2" | "T3";

const NAMES: Record<Tier, string> = {
  T0: "Commercial",
  T1: "Non-commercial",
  T2: "Restricted",
  T3: "On-premises only",
};

const tierBadgeVariants = cva(
  "inline-flex h-6 shrink-0 items-center gap-1 rounded-xs border border-transparent px-2 text-[12px]/4 font-medium whitespace-nowrap",
  {
    variants: {
      /** 層級。T0 灰底、T1 品牌淡底、T2 灰外框、T3 深外框；刻意不用狀態色。 */
      tier: {
        T0: "bg-(--fill-muted) text-(--text-primary) [&>[data-slot=tier-code]]:text-(--text-secondary)",
        T1: "bg-(--brand-tint) text-(--brand-on-tint) [&>[data-slot=tier-code]]:text-(--brand-accent)",
        T2: "border-(--status-neutral-border) text-(--text-primary) [&>[data-slot=tier-code]]:text-(--text-secondary)",
        T3: "border-(--text-primary) text-(--text-primary)",
      },
    },
  },
);

export interface TierBadgeProps extends React.ComponentProps<"span"> {
  /** 層級。T0 灰底、T1 品牌淡底、T2 灰外框、T3 深外框；刻意不用狀態色。 */
  tier: Tier;
  /** 只顯示代碼。名稱仍會給螢幕閱讀器讀出，也放在滑鼠提示裡。 */
  compact?: boolean;
  /** 層級名稱；不給就用預設（Commercial、Non-commercial、Restricted、On-premises only）。 */
  children?: React.ReactNode;
}

function TierBadge({ className, tier, compact = false, children, ...props }: TierBadgeProps) {
  const name = children ?? NAMES[tier];
  return (
    <span
      data-slot="tier-badge"
      data-tier={tier}
      title={compact && typeof name === "string" ? name : undefined}
      className={cn(tierBadgeVariants({ tier }), className)}
      {...props}
    >
      <span data-slot="tier-code" className="font-mono">
        {tier}
      </span>
      <span className={compact ? "sr-only" : undefined}>{name}</span>
    </span>
  );
}

export { TierBadge };
