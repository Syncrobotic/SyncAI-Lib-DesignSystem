"use client";

import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { ArrowDown, ArrowUp } from "lucide-react";
import { Line, LineChart, YAxis } from "recharts";

import { cn } from "@/lib/utils";
import { ChartContainer } from "@/registry/syncai/ui/chart";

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

const statisticVariants = cva(
  [
    // 491:7865 — 25 all round, children 16 apart, radius 24. (The dark Standard
    // mock 491:7886 draws 12; every other card in the file, Gradient included,
    // draws 24, so the component keeps one radius rather than changing shape
    // between modes.)
    "flex w-full flex-col gap-4 rounded-xl p-6",
    // The file groups the value and its timestamp into one block 4 apart and
    // sets that block 16 from the header, so a meta directly under a value
    // closes the 16 back down to 4 rather than the caller wrapping them.
    "[&>[data-slot=statistic-value]+[data-slot=statistic-meta]]:-mt-3",
  ].join(" "),
  {
    variants: {
      variant: {
        plain: "",
        card: [
          "border border-(--statistic-card-border) bg-(--statistic-card-bg)",
          "shadow-[var(--statistic-card-shadow)] backdrop-blur-[5px]",
        ].join(" "),
        gradient: [
          "border border-(--statistic-gradient-border) bg-[image:var(--statistic-gradient-tint)]",
          "shadow-[var(--statistic-gradient-shadow)] backdrop-blur-[9px]",
        ].join(" "),
      },
    },
    defaultVariants: { variant: "card" },
  },
);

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
        "flex size-10 shrink-0 items-center justify-center rounded-md bg-primary/10 text-primary [&_svg]:size-5",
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
        // 14/16.5 — leading after the size class, or text-sm's own would win.
        // No uppercase transform: the file sets the labels in caps, but the
        // house rule is initial capital and the rest lower, so the label reads
        // as it is written. The 0.55 tracking stays — it is the file's.
        "font-sans text-sm leading-[1.2] font-bold tracking-[0.55px] text-(--statistic-label-fg)",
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
      className={cn("font-sans text-[32px]/[1.2] font-bold text-(--statistic-value-fg)", className)}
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
  "inline-flex w-fit shrink-0 items-center gap-0.5 rounded-md px-2 py-0.5 font-sans text-xs leading-[1.2] font-bold text-white [&_svg]:size-3 [&_svg]:shrink-0",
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
    <p data-slot="statistic-meta" className={cn("font-sans text-xs leading-[1.5] text-(--statistic-meta-fg)", className)} {...props} />
  );
}

/* -------------------------------------------------- Sparkline -------------------------------------------------- */

export interface StatisticSparklineProps extends Omit<React.ComponentProps<"div">, "children"> {
  /** Series of numeric samples rendered left-to-right as a mini line chart. */
  data: number[];
}

const sparklineConfig = { value: { label: "Value", color: "var(--statistic-spark)" } };

function StatisticSparkline({ data, className, ...props }: StatisticSparklineProps) {
  // A real chart, on the same Recharts wrapper the Chart page uses, rather than
  // a polyline drawn from a fixed array: a KPI's series moves, and the line has
  // to be able to move with it. Recharts tweens the curve between renders, so
  // handing this new data animates instead of cutting.
  //
  // 491:7882 is a 56 box holding the line in its lower 48 (the pt-2 here), and
  // 491:7884 insets the curve 2 more so the round caps clear the edge (the
  // chart margin).
  return (
    <div data-slot="statistic-sparkline" className={cn("w-full pt-2", className)} {...props}>
      {/* 走勢在 KPI 卡裡是配角：它只要說明方向，不是拿來讀值的，所以從 48
          收到 40 —— 一張卡少 8px，四張排在一起看得出來。 */}
      <ChartContainer config={sparklineConfig} className="h-10 w-full">
        <LineChart data={data.map((value, i) => ({ i, value }))} margin={{ top: 2, right: 2, bottom: 2, left: 2 }}>
          {/* A sparkline is about shape, not level, so the band is the series'
              own min..max. Recharts would otherwise anchor the axis at zero and
              squash a reading that lives between 41k and 44k into a flat line. */}
          <YAxis hide domain={["dataMin", "dataMax"]} />
          <Line
            // 491:7884 is a polyline — straight segments between samples, not a
            // smoothed curve. (The Chart page's line charts use monotone; that
            // is a different drawing.)
            type="linear"
            dataKey="value"
            stroke="var(--color-value)"
            strokeWidth={3}
            strokeLinecap="round"
            strokeLinejoin="round"
            dot={false}
            activeDot={false}
            isAnimationActive
            animationDuration={800}
            animationEasing="ease-out"
          />
        </LineChart>
      </ChartContainer>
    </div>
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
