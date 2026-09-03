import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { ArrowDown, ArrowUp } from "lucide-react";

import { cn } from "@/lib/utils";

/* ---------------------------------------------------------------------------
 * Statistic / KPI — displays a product or business core metric (revenue,
 * conversion rate, active users) behind a high-impact numeral, optionally
 * paired with a trend delta and/or a historical mini sparkline so users can
 * gauge business health at a glance.
 * Follows the Figma "Statistic / KPI" spec (node 491:7785):
 *  - Standard: an elevated, translucent glass card (`variant="card"`).
 *  - Gradient: the same shell tinted with a brand-purple diagonal wash
 *    (`variant="gradient"`).
 *  - `variant="plain"` renders no shell at all — for embedding a KPI
 *    directly inside another container (e.g. a dashboard grid cell that
 *    already owns its own border).
 *
 * Colors come from --statistic-* custom properties scoped per
 * :root/.dark/.light (see globals.css) rather than Tailwind `dark:`
 * variants — same reasoning as Badge/Card/Progress: `dark:` matches *any*
 * `.dark` ancestor (including a globally dark <html>), which would leak
 * dark colors into a docs page's forced-light preview panel.
 * ------------------------------------------------------------------------- */

const statisticVariants = cva("flex w-full flex-col gap-4 rounded-3xl p-[25px]", {
  variants: {
    variant: {
      plain: "",
      card: "border border-(--statistic-card-border) bg-(--statistic-card-bg) shadow-e1 backdrop-blur-[5px]",
      gradient: "border border-(--statistic-gradient-border) bg-[image:var(--statistic-gradient-tint)] shadow-e1",
    },
  },
  defaultVariants: { variant: "card" },
});

export interface StatisticProps extends React.ComponentProps<"div">, VariantProps<typeof statisticVariants> {}

function Statistic({ className, variant = "card", ...props }: StatisticProps) {
  return (
    <div
      data-slot="statistic"
      data-variant={variant}
      className={cn(statisticVariants({ variant }), className)}
      {...props}
    />
  );
}

/* ------------------------------------------- Header (label + trend/icon) ------------------------------------------- */

function StatisticHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="statistic-header"
      className={cn("flex w-full items-start justify-between gap-4", className)}
      {...props}
    />
  );
}

/* ------------------------------------------------- Leading icon ------------------------------------------------- */

function StatisticIcon({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="statistic-icon"
      className={cn(
        "flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary [&_svg]:size-5",
        className,
      )}
      {...props}
    />
  );
}

/* ---------------------------------------------------- Label ---------------------------------------------------- */

function StatisticLabel({ className, ...props }: React.ComponentProps<"p">) {
  return (
    <p
      data-slot="statistic-label"
      className={cn(
        "font-sans text-sm font-bold tracking-[0.55px] text-(--statistic-label-fg) uppercase",
        className,
      )}
      {...props}
    />
  );
}

/* ---------------------------------------------------- Value ---------------------------------------------------- */

export interface StatisticValueProps extends Omit<React.ComponentProps<"p">, "prefix"> {
  value: React.ReactNode;
  /** Rendered before the value, e.g. a currency symbol ("$"). */
  prefix?: React.ReactNode;
  /** Rendered after the value, e.g. a unit or percent sign ("%"). */
  suffix?: React.ReactNode;
}

function StatisticValue({ value, prefix, suffix, className, ...props }: StatisticValueProps) {
  return (
    <p
      data-slot="statistic-value"
      className={cn("font-sans text-[40px] leading-10 font-bold text-(--statistic-value-fg)", className)}
      {...props}
    >
      {prefix}
      {value}
      {suffix}
    </p>
  );
}

/* ---------------------------------------------------- Trend ---------------------------------------------------- */

const statisticTrendVariants = cva(
  "inline-flex w-fit shrink-0 items-center gap-0.5 rounded-xl px-2 py-0.5 font-sans text-xs leading-4 font-bold text-white [&_svg]:size-3 [&_svg]:shrink-0",
  {
    variants: {
      direction: {
        up: "bg-(--statistic-trend-up-bg)",
        down: "bg-(--statistic-trend-down-bg)",
      },
    },
    defaultVariants: { direction: "up" },
  },
);

export interface StatisticTrendProps
  extends Omit<React.ComponentProps<"span">, "children">,
    VariantProps<typeof statisticTrendVariants> {
  /** The delta label, e.g. "+12.5%" — sign/formatting is the caller's responsibility. */
  value: string;
  /** Shows the up/down arrow glyph alongside the value. Off by default (matches the Figma spec's plain solid pill). */
  icon?: boolean;
}

function StatisticTrend({ direction = "up", value, icon = false, className, ...props }: StatisticTrendProps) {
  const Icon = direction === "down" ? ArrowDown : ArrowUp;
  return (
    <span
      data-slot="statistic-trend"
      data-direction={direction}
      className={cn(statisticTrendVariants({ direction }), className)}
      {...props}
    >
      {icon ? <Icon aria-hidden="true" /> : null}
      {value}
    </span>
  );
}

/* ---------------------------------------------------- Meta ---------------------------------------------------- */

function StatisticMeta({ className, ...props }: React.ComponentProps<"p">) {
  return (
    <p data-slot="statistic-meta" className={cn("font-sans text-xs leading-4 text-(--statistic-meta-fg)", className)} {...props} />
  );
}

/* -------------------------------------------------- Sparkline -------------------------------------------------- */

export interface StatisticSparklineProps extends Omit<React.ComponentProps<"svg">, "children"> {
  /** Series of numeric samples rendered left-to-right as a mini line chart. */
  data: number[];
}

function StatisticSparkline({ data, className, ...props }: StatisticSparklineProps) {
  const width = 100;
  const height = 40;
  const max = Math.max(...data);
  const min = Math.min(...data);
  const range = max - min || 1;
  const points = data
    .map((d, i) => {
      const x = data.length > 1 ? (i / (data.length - 1)) * width : width / 2;
      const y = height - ((d - min) / range) * height;
      return `${x},${y}`;
    })
    .join(" ");

  return (
    <svg
      data-slot="statistic-sparkline"
      viewBox={`0 0 ${width} ${height}`}
      preserveAspectRatio="none"
      className={cn("h-14 w-full text-(--brand-syncrobotic)", className)}
      aria-hidden="true"
      {...props}
    >
      <polyline points={points} fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export {
  Statistic,
  StatisticHeader,
  StatisticIcon,
  StatisticLabel,
  StatisticValue,
  StatisticTrend,
  StatisticMeta,
  StatisticSparkline,
  statisticVariants,
};
