"use client";

import * as React from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  PolarAngleAxis,
  RadialBar,
  RadialBarChart,
  XAxis,
  YAxis,
} from "recharts";

import {
  ChartContainer,
  ChartLegendContent,
  ChartTooltip,
  ChartState,
  ChartTooltipContent,
  type ChartConfig,
} from "@/registry/syncai/ui/chart";
import { RotateCw } from "lucide-react";
import { Button } from "@/registry/syncai/ui/button";
import { Segmented } from "@/registry/syncai/ui/segmented";
import { BrandScope } from "@/components/components/brand-tabs";
import { hiddenPanelClass, ShowcaseSection, usePanelVisible } from "@/components/components/showcase-section";
import { PropsTable } from "@/components/components/props-table";
import { Reveal } from "@/components/motion/reveal";
import { cn } from "@/lib/utils";

type RangeOption = "30D" | "1Y" | "All";

/* The subtitle names the window the range control picked. */
const RANGE_CAPTION: Record<RangeOption, string> = {
  "30D": "過去 30 天",
  "1Y": "過去 12 個月",
  All: "全部數據",
};

/* --------------------------------------------------- Shared demo data --------------------------------------------------- */

/* The range control picks the aggregation window, and the category axis
   changes with it: a month read by weekday, a quarter read by month, a year
   read by quarter. Every chart family carries one series per range so the
   axis has something real to relabel to. */
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"] as const;
const YEARS = ["2021", "2022", "2023", "2024", "2025"] as const;

/* 30D is read on dates, and the same ones whichever chart is reading it — a
   trend on weekdays beside a bar chart on week numbers made the two look like
   different windows. Thirty daily points would leave a bar 12px of slot once
   the clustered pair is in it, so the window is bucketed three days at a time
   and each bucket is labelled by the day it opens. */
const DAYS = ["9/1", "9/4", "9/7", "9/10", "9/13", "9/16", "9/19", "9/22", "9/25", "9/28"] as const;

const trendByRange: Record<RangeOption, { x: string; user: number; system: number }[]> = {
  "30D": [620, 540, 780, 560, 892, 640, 810, 700, 860, 760].map((user, i) => ({
    x: DAYS[i],
    user,
    system: Math.round(user * 0.62),
  })),
  "1Y": [2140, 2460, 3020, 2780, 3310, 2960, 3480, 3120, 3640, 3290, 3860, 4020].map((user, i) => ({
    x: MONTHS[i],
    user,
    system: Math.round(user * 0.66),
  })),
  All: [24800, 29600, 33100, 38400, 41200].map((user, i) => ({
    x: YEARS[i],
    user,
    system: Math.round(user * 0.66),
  })),
};



const barSingleByRange: Record<RangeOption, { x: string; value: number }[]> = {
  "30D": [240, 320, 280, 400, 350, 480, 420, 520, 460, 560].map((value, i) => ({ x: DAYS[i], value })),
  "1Y": [960, 1240, 1080, 1460, 1320, 1580, 1410, 1690, 1520, 1780, 1640, 1920].map((value, i) => ({
    x: MONTHS[i],
    value,
  })),
  All: [3720, 4180, 4640, 5210, 5680].map((value, i) => ({ x: YEARS[i], value })),
};

const barDualByRange: Record<RangeOption, { x: string; user: number; system: number }[]> = {
  "30D": [240, 320, 280, 400, 350, 480, 420, 520, 460, 560].map((user, i) => ({
    x: DAYS[i],
    user,
    system: Math.round(user * 0.68),
  })),
  "1Y": [960, 1240, 1080, 1460, 1320, 1580, 1410, 1690, 1520, 1780, 1640, 1920].map((user, i) => ({
    x: MONTHS[i],
    user,
    system: Math.round(user * 0.68),
  })),
  All: [3720, 4180, 4640, 5210, 5680].map((user, i) => ({ x: YEARS[i], user, system: Math.round(user * 0.68) })),
};

/* The horizontal bars read resources, so the categories hold across ranges and
   only the utilisation moves. */
const RESOURCES = ["CPU", "Memory", "Disk", "Network", "GPU"] as const;

const resourceSingleByRange: Record<RangeOption, { name: string; value: number }[]> = {
  "30D": [42, 53, 65, 76, 88].map((value, i) => ({ name: RESOURCES[i], value })),
  "1Y": [38, 61, 58, 82, 71].map((value, i) => ({ name: RESOURCES[i], value })),
  All: [51, 47, 73, 64, 92].map((value, i) => ({ name: RESOURCES[i], value })),
};

const resourceDualByRange: Record<RangeOption, { name: string; user: number; system: number }[]> = {
  "30D": [[42, 18], [53, 22], [65, 27], [76, 32], [88, 38]].map(([user, system], i) => ({ name: RESOURCES[i], user, system })),
  "1Y": [[38, 24], [61, 19], [58, 31], [82, 26], [71, 35]].map(([user, system], i) => ({ name: RESOURCES[i], user, system })),
  All: [[51, 29], [47, 33], [73, 21], [64, 40], [92, 28]].map(([user, system], i) => ({ name: RESOURCES[i], user, system })),
};

const PIE_KEYS = [
  { key: "itemA", name: "Item A" },
  { key: "itemB", name: "Item B" },
  { key: "itemC", name: "Item C" },
  { key: "itemD", name: "Item D" },
] as const;

const pieByRange: Record<RangeOption, { key: string; name: string; value: number }[]> = {
  "30D": [578, 321, 257, 128].map((value, i) => ({ ...PIE_KEYS[i], value })),
  "1Y": [1620, 1140, 690, 410].map((value, i) => ({ ...PIE_KEYS[i], value })),
  All: [6240, 4180, 2960, 1520].map((value, i) => ({ ...PIE_KEYS[i], value })),
};

const radialByRange: Record<RangeOption, { total: number; user: number; system: number }> = {
  "30D": { total: 1284, user: 700, system: 584 },
  "1Y": { total: 3860, user: 2140, system: 1720 },
  All: { total: 14900, user: 8260, system: 6640 },
};

const userSystemConfig: ChartConfig = {
  user: { label: "User", color: "var(--chart-1)" },
  system: { label: "System", color: "var(--chart-2)" },
};

const valueConfig: ChartConfig = {
  value: { label: "Value", color: "var(--chart-1)" },
};

const pieConfig: ChartConfig = {
  itemA: { label: "Item A", color: "var(--chart-1)" },
  itemB: { label: "Item B", color: "var(--chart-2)" },
  itemC: { label: "Item C", color: "var(--chart-3)" },
  itemD: { label: "Item D", color: "var(--chart-4)" },
};

const radialSingleConfig: ChartConfig = {
  total: { label: "Total", color: "var(--chart-1)" },
};

/* -------------------------------------------------- Shared helpers -------------------------------------------------- */

/* 1238:833 is the shared Segmented at its own 36 — sentence case, not the
   hand-rolled copy that stood here. */
const RANGE_OPTIONS = [
  { value: "30D", label: "30D" },
  { value: "1Y", label: "1Y" },
  { value: "All", label: "All" },
];

function ChartCard({
  dark = false,
  title,
  range,
  height = 200,
  children,
  className,
}: {
  dark?: boolean;
  title: string;
  range?: RangeOption;
  height?: number;
  /** Called with the selected range so the chart can relabel its axis. */
  children: (range: RangeOption) => React.ReactNode;
  className?: string;
}) {
  const [selected, setSelected] = React.useState<RangeOption>(range ?? (dark ? "1Y" : "30D"));
  // 跟 PreviewPanel 同一條規則：跟當下主題不符的那一張圖表藏起來（不是卸掉 ——
  // 卸掉會讓每次切主題都重建十二張 recharts 圖表）。
  const visible = usePanelVisible(dark);
  return (
    // 410:5557 / 410:5592 — the chart card is its own shell, not the docs'
    // preview panel: 12px corners, a hairline and a single 2px drop, against
    // the Card page's 24px glass. The zones are the file's own — a 16/12/8
    // header, then the plot inset 40 on the left for the value axis.
    <div
      aria-hidden={!visible}
      className={cn(
        !visible && hiddenPanelClass,
        dark ? "dark" : "light",
        "flex w-full flex-col gap-2 overflow-hidden rounded-md border",
        "border-(--ch-card-border) bg-(--ch-card-bg) shadow-(--ch-card-shadow)",
        className,
      )}
    >
      <div className="flex items-center justify-between gap-4 px-4 pt-3 pb-2">
        <div className="flex shrink-0 flex-col gap-0.5">
          <p className="font-sans text-[14px] leading-4 font-bold whitespace-nowrap text-(--ch-title)">{title}</p>
          <p className="font-sans text-[12px] leading-[14px] whitespace-nowrap text-(--ch-sub)">
            {RANGE_CAPTION[selected]}
          </p>
        </div>
        <Segmented
          aria-label="Range"
          options={RANGE_OPTIONS}
          value={selected}
          onValueChange={(v) => setSelected(v as RangeOption)}
          className="shrink-0"
        />
      </div>
      <div className="px-4 pb-3" style={{ height }}>
        {children(selected)}
      </div>
    </div>
  );
}

/* 1479:154 — the file fills a bar with a vertical ramp that holds the brand
   through the first 63% and opens toward --chart-1-bright (var(--brand-active) on
   Syncrobotic) at the foot, which is what stops a short bar reading as a
   different colour to a
   tall one. Series 2 gets the same treatment on its own hue. Recharts needs
   these as <defs> inside the SVG, so every chart that uses them renders one. */
function BarGradients({ id, horizontal = false }: { id: string; horizontal?: boolean }) {
  // Every chart on the page carries its own <defs>, and url(#id) resolves to
  // the first match in the document — so the ids have to be unique per chart
  // or all six bar charts would paint from whichever rendered first.
  //
  // The two orientations do not share a ramp, and reusing the vertical one was
  // what made the horizontal bars look flat: 1479:154 is gradient-to-b holding
  // the brand through 63% before it opens, which suits a short bar read top to
  // bottom, while 410:4520 is gradient-to-l holding only 6.863% — near enough a
  // full-length ramp, running from the brand at the tip back toward lavender.
  const dir = horizontal ? { x1: "1", y1: "0", x2: "0", y2: "0" } : { x1: "0", y1: "0", x2: "0", y2: "1" };
  // 20, not the file's 63.043: at 63 the top two thirds of a vertical bar were
  // exactly one colour — measured ΔOK 0.0 across them — and the whole ramp was
  // crammed into the last third. A deliberate departure, taken on request.
  const hold = horizontal ? "6.863%" : "20%";
  return (
    <defs>
      <linearGradient id={`${id}-1`} {...dir}>
        <stop offset={hold} stopColor="var(--chart-1)" />
        <stop offset="100%" stopColor="var(--chart-1-bright)" />
      </linearGradient>
      <linearGradient id={`${id}-2`} {...dir}>
        <stop offset={hold} stopColor="var(--chart-2)" />
        <stop offset="100%" stopColor="color-mix(in oklab, var(--chart-2) 55%, #ffffff)" />
      </linearGradient>
    </defs>
  );
}

/* The pie's four slices each carry their own ramp in the file — read out of
   455:7604's flattened SVG, which is the only place the fills survive:
   var(--brand-syncrobotic)→var(--brand-active), #8EEDFF→#06B6D4, #10B981→#1E9D73, #F59E0B→#C48418. Written
   here off --chart-1..4 so they follow the brand tabs, and the slices keep the
   file's 2px white parting. */
function PieGradients({ id }: { id: string }) {
  const ramps = [
    ["var(--chart-1)", "var(--chart-1-bright)"],
    ["color-mix(in oklab, var(--chart-2) 45%, #ffffff)", "var(--chart-2)"],
    ["var(--chart-3)", "color-mix(in oklab, var(--chart-3) 80%, #000000)"],
    ["var(--chart-4)", "color-mix(in oklab, var(--chart-4) 80%, #000000)"],
  ];
  return (
    <defs>
      {/* 135° per slice: the axis runs the diagonal of each wedge's own box,
          top-left to bottom-right, so every slice carries its own sweep instead
          of sampling a band of one axis laid across the disc.
          objectBoundingBox scales that diagonal with the box, so on a wedge
          that is not square the angle leans off 135 by however much its box
          does — the trade for the ramp reading inside each slice. */}
      {ramps.map(([from, to], i) => (
        <linearGradient key={i} id={`${id}-${i}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={from} />
          <stop offset="1" stopColor={to} />
        </linearGradient>
      ))}
      {/* 455:7752/7753 — the gauge's own ramp, and its flat track. */}
      {/* Horizontal: x1/x2 span the box, y1 = y2. Only the gauge reads
          --ch-gauge-from, so the bars and the pie are untouched. */}
      <linearGradient id={`${id}-gauge`} x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="var(--ch-gauge-from)" />
        <stop offset="1" stopColor="var(--ch-gauge-to)" />
      </linearGradient>
      <linearGradient id={`${id}-gauge2`} x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="var(--ch-gauge2-from)" />
        <stop offset="1" stopColor="var(--ch-gauge2-to)" />
      </linearGradient>
    </defs>
  );
}

/* One axis spec for every cartesian chart, so the plot starts in the same place
   and reads the same way whichever range is selected: a fixed 44 of gutter, five
   ticks, and the file's 10px. Without the fixed width the axis grew with the
   digit count and the plot shifted under the switch. */
const valueAxis = { tickLine: false, axisLine: false, width: 44, fontSize: 10, tickMargin: 8, tickCount: 5 } as const;
const categoryAxis = { tickLine: false, axisLine: false, fontSize: 10, tickMargin: 8 } as const;

/* Recharts' own vertical legend reserves an opaque slice of the chart box, which
   pushed the disc off the container's centre — the donut's total then sat 91px
   left of the hole — and left the swatches 121 from the disc. Laying the legend
   out beside the chart instead makes the plot a known box, so the total centres
   on the disc and the gap is a number we choose. */
function SideLegend({ items }: { items: { key: string; name: string }[] }) {
  return (
    <ul className="flex shrink-0 flex-col gap-1.5">
      {items.map((item, i) => (
        <li key={item.key} className="flex items-center gap-1.5">
          <span
            aria-hidden="true"
            className="size-2 shrink-0 rounded-full"
            style={{ background: `var(--chart-${i + 1})` }}
          />
          <span className="font-sans text-[12px] whitespace-nowrap text-(--ch-legend)">{item.name}</span>
        </li>
      ))}
    </ul>
  );
}

/* The radial charts feed Recharts a single row — { name: "total", user, system } —
   so its legend read the row's name and printed "total" twice with no swatch.
   Naming the two series here is the honest fix. */
/* All three gauges are built from this, so they are the same size by
   construction rather than by three separate heights. The chart keeps its full
   180 — that is the arc's own size — and the box is clipped at 118, just past
   the baseline at 90, which leaves the total inside it rather than hanging
   under the clip. */
function RadialGauge({ total, children }: { total: string; children: React.ReactNode }) {
  return (
    <div className="relative h-[118px] shrink-0 overflow-hidden">
      <div className="absolute inset-x-0 top-0 h-[180px]">{children}</div>
      {/* Both lines sit above the baseline, not straddling it. 455:7754/7755
          put the number at 76..97 and TOTAL at 101..115 against a centre of
          115 — TOTAL's foot lands on the baseline, the whole label inside the
          arc's opening. Centring on the box put half of it under the arc. */}
      <div className="absolute inset-x-0 top-0 flex h-[90px] flex-col items-center justify-end gap-1">
        {/* 18/21 and 12/14 on a 4 gap — 455:7754 runs 76..97 and 455:7755
            101..115, so the two lines sit 4 apart, not the 8 two default
            leadings were giving. */}
        <span className="font-sans text-[18px] leading-[21px] font-semibold text-(--ch-title)">{total}</span>
        <span className="font-sans text-[12px] leading-[14px] tracking-[1px] text-(--ch-sub)">Total</span>
      </div>
    </div>
  );
}

function RowLegend({ items }: { items: { name: string; color: string }[] }) {
  return (
    <div className="flex items-center justify-center gap-4">
      {items.map((item) => (
        <span key={item.name} className="flex items-center gap-1.5">
          <span aria-hidden="true" className="size-2 shrink-0 rounded-full" style={{ background: item.color }} />
          <span className="font-sans text-[12px] whitespace-nowrap text-(--ch-legend)">{item.name}</span>
        </span>
      ))}
    </div>
  );
}

function CenterLabel({ value, label = "Total" }: { value: string; label?: string }) {
  return (
    <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
      <span className="font-sans text-xl font-bold text-foreground">{value}</span>
      <span className="font-sans text-[10px] font-bold tracking-[1px] text-muted-foreground">{label}</span>
    </div>
  );
}

/* ---------------------------------------------------------- Page ---------------------------------------------------------- */

export default function ChartPage() {
  return (
    <div className="flex flex-col gap-16 pt-8">
      {/* Page header */}
      <Reveal>
        <header className="flex flex-col gap-5">
          <h1 className="font-brand text-[64px]/[1.1] font-black tracking-[2px] text-(--fc-page-title)">Chart</h1>
          <p className="text-base leading-[1.6] text-(--fc-body)">
            Chart
            將複雜的結構化數據轉化為高效視覺訊號的核心分子元件，核心任務是消除資訊噪聲，提供直覺洞察，專注於數據在畫布內的幾何精準呈現，包含折線圖、柱狀圖、放射圖等多元變體。
          </p>
        </header>
      </Reveal>

      {/* Brand switcher + the previews it re-themes */}
      <BrandScope>
        <div className="flex flex-col gap-32">
          {/* 01. Line Chart */}
          <Reveal>
            <ShowcaseSection
              title="01. Line Chart"
              code={`<ChartContainer config={{ user: { label: "User", color: "var(--chart-1)" }, system: { label: "System", color: "var(--chart-2)" } }}>\n  <LineChart data={trendByRange[range]}>\n    <CartesianGrid vertical={false} />\n    <XAxis dataKey="x" tickLine={false} axisLine={false} />\n    <ChartTooltip content={<ChartTooltipContent />} />\n    <Line dataKey="user" stroke="var(--color-user)" strokeWidth={2} dot={false} />\n    <Line dataKey="system" stroke="var(--color-system)" strokeWidth={2} dot={false} />\n    <Legend content={<ChartLegendContent />} />\n  </LineChart>\n</ChartContainer>`}
            >
              {[false, true].map((dark) => (
                <ChartCard key={String(dark)} dark={dark} title="Line Chart">
                  {(range) => (
                  <ChartContainer config={userSystemConfig} className="h-full">
                    <LineChart data={trendByRange[range]} margin={{ top: 8, right: 24, left: 24, bottom: 0 }}>
                      <CartesianGrid vertical={false} />
                      <XAxis dataKey="x" tickLine={false} axisLine={false} tickMargin={8} fontSize={10} interval={0} />
                      <YAxis {...valueAxis} />
                      <ChartTooltip content={<ChartTooltipContent />} />
                      <Line type="linear" dataKey="user" stroke="var(--color-user)" strokeWidth={2} dot={false} activeDot={{ r: 4 }} />
                      <Line type="linear" dataKey="system" stroke="var(--color-system)" strokeWidth={2} dot={false} activeDot={{ r: 4 }} />
                      <Legend itemSorter={null} content={<ChartLegendContent />} />
                    </LineChart>
                  </ChartContainer>
                  )}
                </ChartCard>
              ))}
            </ShowcaseSection>
          </Reveal>

          {/* 02. Area Chart */}
          <Reveal>
            <ShowcaseSection
              title="02. Area Chart"
              code={`<ChartContainer config={{ user: { label: "User", color: "var(--chart-1)" }, system: { label: "System", color: "var(--chart-2)" } }}>\n  <AreaChart data={trendByRange[range]}>\n    <CartesianGrid vertical={false} />\n    <XAxis dataKey="x" tickLine={false} axisLine={false} />\n    <ChartTooltip content={<ChartTooltipContent />} />\n    <Area dataKey="user" stroke="var(--color-user)" fill="var(--color-user)" fillOpacity={0.15} />\n    <Area dataKey="system" stroke="var(--color-system)" fill="var(--color-system)" fillOpacity={0.15} />\n    <Legend content={<ChartLegendContent />} />\n  </AreaChart>\n</ChartContainer>`}
            >
              {[false, true].map((dark) => (
                <ChartCard key={String(dark)} dark={dark} title="Area Chart">
                  {(range) => (
                  <ChartContainer config={userSystemConfig} className="h-full">
                    <AreaChart data={trendByRange[range]} margin={{ top: 8, right: 24, left: 24, bottom: 0 }}>
                      <CartesianGrid vertical={false} />
                      <XAxis dataKey="x" tickLine={false} axisLine={false} tickMargin={8} fontSize={10} interval={0} />
                      <YAxis {...valueAxis} />
                      <ChartTooltip content={<ChartTooltipContent />} />
                      <Area
                        type="linear"
                        dataKey="user"
                        stroke="var(--color-user)"
                        fill="var(--color-user)"
                        fillOpacity={0.18}
                        strokeWidth={2}
                      />
                      <Area
                        type="linear"
                        dataKey="system"
                        stroke="var(--color-system)"
                        fill="var(--color-system)"
                        fillOpacity={0.18}
                        strokeWidth={2}
                      />
                      <Legend itemSorter={null} content={<ChartLegendContent />} />
                    </AreaChart>
                  </ChartContainer>
                  )}
                </ChartCard>
              ))}
            </ShowcaseSection>
          </Reveal>

          {/* 03. Vertical Bar Chart */}
          <Reveal>
            <ShowcaseSection
              title="03. Vertical Bar Chart"
              code={`<ChartContainer config={{ value: { label: "Value", color: "var(--chart-1)" } }}>\n  <BarChart data={barSingleByRange[range]}>\n    <XAxis dataKey="x" tickLine={false} axisLine={false} />\n    <Bar dataKey="value" fill="var(--color-value)" radius={[6, 6, 0, 0]} />\n  </BarChart>\n</ChartContainer>\n\n{/* Clustered: two <Bar> without stackId. Stacked: two <Bar> sharing stackId="stack". */}`}
            >
              {[false, true].map((dark) => (
                <ChartCard key={`simple-${dark}`} dark={dark} title="Simple Bar" height={140}>
                  {(range) => (
                  <ChartContainer config={valueConfig} className="h-full">
                    <BarChart data={barSingleByRange[range]} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                      <BarGradients id={`vs-${dark}`} />
                      <CartesianGrid vertical={false} />
                      <XAxis dataKey="x" {...categoryAxis} />
                      <YAxis {...valueAxis} />
                      <ChartTooltip content={<ChartTooltipContent />} />
                      <Bar dataKey="value" fill={`url(#vs-${dark}-1)`} radius={[4, 4, 0, 0]} maxBarSize={24} />
                    </BarChart>
                  </ChartContainer>
                  )}
                </ChartCard>
              ))}
              {[false, true].map((dark) => (
                <ChartCard key={`clustered-${dark}`} dark={dark} title="Clustered Bar">
                  {(range) => (
                  <ChartContainer config={userSystemConfig} className="h-full">
                    <BarChart
                      data={barDualByRange[range]}
                      margin={{ top: 8, right: 8, left: 0, bottom: 0 }}
                      // The pair reads as one reading; the gap that matters is
                      // the one between categories, not the one inside them.
                      barGap={2}
                      barCategoryGap="18%"
                    >
                      <BarGradients id={`vc-${dark}`} />
                      <CartesianGrid vertical={false} />
                      <XAxis dataKey="x" {...categoryAxis} />
                      <YAxis {...valueAxis} />
                      <ChartTooltip content={<ChartTooltipContent />} />
                      <Bar dataKey="user" fill={`url(#vc-${dark}-1)`} radius={[4, 4, 0, 0]} maxBarSize={20} />
                      <Bar dataKey="system" fill={`url(#vc-${dark}-2)`} radius={[4, 4, 0, 0]} maxBarSize={20} />
                      <Legend itemSorter={null} content={<ChartLegendContent />} />
                    </BarChart>
                  </ChartContainer>
                  )}
                </ChartCard>
              ))}
              {[false, true].map((dark) => (
                <ChartCard key={`stacked-${dark}`} dark={dark} title="Stacked Bar">
                  {(range) => (
                  <ChartContainer config={userSystemConfig} className="h-full">
                    <BarChart data={barDualByRange[range]} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                      <BarGradients id={`vk-${dark}`} />
                      <CartesianGrid vertical={false} />
                      <XAxis dataKey="x" {...categoryAxis} />
                      <YAxis {...valueAxis} />
                      <ChartTooltip content={<ChartTooltipContent />} />
                      {/* System stacks first (touching the axis); User stacks on top — matches the Figma spec. */}
                      <Bar dataKey="system" stackId="stack" fill={`url(#vk-${dark}-2)`} radius={[0, 0, 0, 0]} maxBarSize={24} />
                      <Bar dataKey="user" stackId="stack" fill={`url(#vs-${dark}-1)`} radius={[4, 4, 0, 0]} maxBarSize={24} />
                      <Legend itemSorter={null} content={<ChartLegendContent />} />
                    </BarChart>
                  </ChartContainer>
                  )}
                </ChartCard>
              ))}
            </ShowcaseSection>
          </Reveal>

          {/* 04. Horizontal Bar Chart */}
          <Reveal>
            <ShowcaseSection
              title="04. Horizontal Bar Chart"
              code={`<ChartContainer config={{ value: { label: "Value", color: "var(--chart-1)" } }}>\n  <BarChart data={resourceSingleByRange[range]} layout="vertical">\n    <YAxis type="category" dataKey="name" tickLine={false} axisLine={false} />\n    <XAxis type="number" {...valueAxis} width={undefined} height={20} tickMargin={4} />\n    <Bar dataKey="value" fill="var(--color-value)" radius={[0, 6, 6, 0]} />\n  </BarChart>\n</ChartContainer>`}
            >
              {[false, true].map((dark) => (
                <ChartCard key={`simple-${dark}`} dark={dark} title="Simple Bar" height={200}>
                  {(range) => (
                  <ChartContainer config={valueConfig} className="h-full">
                    <BarChart data={resourceSingleByRange[range]} layout="vertical"
                      margin={{ top: 0, right: 16, left: 0, bottom: 0 }}
                      barCategoryGap="16%"
                    >
                      <BarGradients id={`hs-${dark}`} horizontal />
                      <CartesianGrid horizontal={false} />
                      <YAxis type="category" dataKey="name" {...categoryAxis} width={64} tickMargin={4} />
                      <XAxis type="number" {...valueAxis} width={undefined} height={20} tickMargin={4} />
                      <ChartTooltip content={<ChartTooltipContent />} />
                      <Bar dataKey="value" fill={`url(#hs-${dark}-1)`} radius={[0, 4, 4, 0]} maxBarSize={20} />
                    </BarChart>
                  </ChartContainer>
                  )}
                </ChartCard>
              ))}
              {[false, true].map((dark) => (
                <ChartCard key={`clustered-${dark}`} dark={dark} title="Clustered Bar" height={240}>
                  {(range) => (
                  <ChartContainer config={userSystemConfig} className="h-full">
                    <BarChart data={resourceDualByRange[range]} layout="vertical"
                      margin={{ top: 0, right: 16, left: 0, bottom: 0 }}
                      barGap={2}
                      barCategoryGap="16%"
                    >
                      <BarGradients id={`hc-${dark}`} horizontal />
                      <CartesianGrid horizontal={false} />
                      <YAxis type="category" dataKey="name" {...categoryAxis} width={64} tickMargin={4} />
                      <XAxis type="number" {...valueAxis} width={undefined} height={20} tickMargin={4} />
                      <ChartTooltip content={<ChartTooltipContent />} />
                      <Bar dataKey="user" fill={`url(#hc-${dark}-1)`} radius={[0, 4, 4, 0]} maxBarSize={11} />
                      <Bar dataKey="system" fill={`url(#hc-${dark}-2)`} radius={[0, 4, 4, 0]} maxBarSize={11} />
                      <Legend itemSorter={null} content={<ChartLegendContent />} />
                    </BarChart>
                  </ChartContainer>
                  )}
                </ChartCard>
              ))}
              {[false, true].map((dark) => (
                <ChartCard key={`stacked-${dark}`} dark={dark} title="Stacked Bar" height={240}>
                  {(range) => (
                  <ChartContainer config={userSystemConfig} className="h-full">
                    <BarChart data={resourceDualByRange[range]} layout="vertical"
                      margin={{ top: 0, right: 16, left: 0, bottom: 0 }}
                      barCategoryGap="16%"
                    >
                      <BarGradients id={`hk-${dark}`} horizontal />
                      <CartesianGrid horizontal={false} />
                      <YAxis type="category" dataKey="name" {...categoryAxis} width={64} tickMargin={4} />
                      <XAxis type="number" {...valueAxis} width={undefined} height={20} tickMargin={4} />
                      <ChartTooltip content={<ChartTooltipContent />} />
                      <Bar dataKey="user" stackId="stack" fill={`url(#hk-${dark}-1)`} radius={[0, 0, 0, 0]} maxBarSize={20} />
                      <Bar dataKey="system" stackId="stack" fill={`url(#hk-${dark}-2)`} radius={[0, 4, 4, 0]} maxBarSize={20} />
                      <Legend itemSorter={null} content={<ChartLegendContent />} />
                    </BarChart>
                  </ChartContainer>
                  )}
                </ChartCard>
              ))}
            </ShowcaseSection>
          </Reveal>

          {/* 05. Pie / Donut Chart */}
          <Reveal>
            <ShowcaseSection
              title="05. Pie / Donut Chart"
              code={`<ChartContainer config={pieConfig}>\n  <PieChart>\n    <Pie data={pieByRange[range]} dataKey="value" nameKey="key" innerRadius={40} outerRadius={64}>\n      {pieByRange[range].map((entry, i) => (\n        <Cell key={entry.key} fill={\`var(--color-\${entry.key})\`} />\n      ))}\n    </Pie>\n    <ChartTooltip content={<ChartTooltipContent hideLabel />} />\n    <Legend layout="vertical" align="right" verticalAlign="middle" content={<ChartLegendContent layout="vertical" />} />\n  </PieChart>\n</ChartContainer>`}
            >
              {[false, true].map((dark) => (
                <ChartCard key={`pie-${dark}`} dark={dark} title="Pie Chart" height={180}>
                  {(range) => (
                  <div className="flex h-full items-center justify-center gap-6">
                    <ChartContainer config={pieConfig} className="h-full w-[140px] shrink-0">
                      <PieChart>
                        <PieGradients id={`pie-${dark}`} />
                        <ChartTooltip content={<ChartTooltipContent hideLabel />} />
                        <Pie data={pieByRange[range]} dataKey="value" nameKey="key" innerRadius={0} outerRadius={64} strokeWidth={2}>
                          {pieByRange[range].map((entry, i) => (
                            <Cell key={entry.key} fill={`url(#pie-${dark}-${i})`} style={{ stroke: "var(--ch-slice-gap)" }} />
                          ))}
                        </Pie>
                      </PieChart>
                    </ChartContainer>
                    <SideLegend items={pieByRange[range]} />
                  </div>
                  )}
                </ChartCard>
              ))}
              {[false, true].map((dark) => (
                <ChartCard key={`donut-${dark}`} dark={dark} title="Donut Chart" height={180}>
                  {(range) => (
                  <div className="flex h-full items-center justify-center gap-6">
                    <div className="relative h-full w-[140px] shrink-0">
                      <ChartContainer config={pieConfig} className="h-full">
                        <PieChart>
                          <PieGradients id={`donut-${dark}`} />
                          <ChartTooltip content={<ChartTooltipContent hideLabel />} />
                          <Pie data={pieByRange[range]} dataKey="value" nameKey="key" innerRadius={44} outerRadius={64} strokeWidth={2}>
                            {pieByRange[range].map((entry, i) => (
                              <Cell key={entry.key} fill={`url(#donut-${dark}-${i})`} style={{ stroke: "var(--ch-slice-gap)" }} />
                            ))}
                          </Pie>
                        </PieChart>
                      </ChartContainer>
                      <CenterLabel value={radialByRange[range].total.toLocaleString()} />
                    </div>
                    <SideLegend items={pieByRange[range]} />
                  </div>
                  )}
                </ChartCard>
              ))}
            </ShowcaseSection>
          </Reveal>

          {/* 07. Radial Chart (Figma numbering skips 06) */}
          <Reveal>
            <ShowcaseSection
              title="07. Radial Chart"
              code={`<ChartContainer config={{ total: { label: "Total", color: "var(--chart-1)" } }}>\n  <RadialBarChart data={[{ name: "total", value: 1284 }]} innerRadius="80%" outerRadius="100%" startAngle={180} endAngle={0}>\n    <PolarAngleAxis type="number" domain={[0, 2000]} tick={false} />\n    <RadialBar background dataKey="value" cornerRadius={12} fill="var(--color-total)" />\n  </RadialBarChart>\n</ChartContainer>`}
            >
              {[false, true].map((dark) => (
                <ChartCard key={`single-${dark}`} dark={dark} title="Single-series" height={126}>
                  {(range) => (
                  <RadialGauge total={radialByRange[range].total.toLocaleString()}>
                    <ChartContainer config={radialSingleConfig} className="h-full">
                      <RadialBarChart
                        data={[{ name: "total", value: radialByRange[range].total }]}
                        innerRadius="80%"
                        outerRadius="100%"
                        startAngle={180}
                        endAngle={0}
                      >
                        <PieGradients id={`rs-${dark}`} />
                        <PolarAngleAxis type="number" domain={[0, 2000]} angleAxisId={0} tick={false} />
                        <RadialBar
                          background={{ fill: "var(--chart-track)" }}
                          dataKey="value"
                          cornerRadius={12}
                          fill={`url(#rs-${dark}-gauge)`}
                        />
                      </RadialBarChart>
                    </ChartContainer>
                  </RadialGauge>
                  )}
                </ChartCard>
              ))}
              {[false, true].map((dark) => (
                <ChartCard key={`stacked-${dark}`} dark={dark} title="Stacked Radial" height={152}>
                  {(range) => (
                  <div className="flex h-full flex-col items-stretch justify-start">
                  <RadialGauge total={radialByRange[range].total.toLocaleString()}>
                    <ChartContainer config={userSystemConfig} className="h-full">
                      <RadialBarChart
                        data={[{ name: "total", user: radialByRange[range].user, system: radialByRange[range].system }]}
                        innerRadius="80%"
                        outerRadius="100%"
                        startAngle={180}
                        endAngle={0}
                      >
                        <PieGradients id={`rk-${dark}`} />
                        <PolarAngleAxis type="number" domain={[0, 2000]} angleAxisId={0} tick={false} />
                        <RadialBar
                          background={{ fill: "var(--chart-track)" }}
                          dataKey="user"
                          stackId="stack"
                          cornerRadius={12}
                          fill={`url(#rk-${dark}-gauge)`}
                        />
                        <RadialBar dataKey="system" stackId="stack" cornerRadius={12} fill={`url(#rk-${dark}-gauge2)`} />
                      </RadialBarChart>
                    </ChartContainer>
                  </RadialGauge>
                  <RowLegend
                    items={[
                      { name: "User", color: "var(--chart-1)" },
                      { name: "System", color: "var(--chart-2)" },
                    ]}
                  />
                  </div>
                  )}
                </ChartCard>
              ))}
              {[false, true].map((dark) => (
                <ChartCard key={`clustered-${dark}`} dark={dark} title="Clustered Radial" height={152}>
                  {(range) => (
                  <div className="flex h-full flex-col items-stretch justify-start">
                  <RadialGauge total={radialByRange[range].total.toLocaleString()}>
                    <ChartContainer config={userSystemConfig} className="h-full">
                      <RadialBarChart
                        data={[
                          { name: "user", value: radialByRange[range].user, fill: `url(#rc-${dark}-gauge)` },
                          { name: "system", value: radialByRange[range].system, fill: `url(#rc-${dark}-gauge2)` },
                        ]}
                        // 65, not 38: at 38 the inner ring ran under the total
                        // sitting in the gauge's opening, and the two bands read
                        // as slabs rather than the file's thin arcs.
                        innerRadius="65%"
                        outerRadius="100%"
                        barGap={9}
                        startAngle={180}
                        endAngle={0}
                      >
                        <PieGradients id={`rc-${dark}`} />
                        <PolarAngleAxis type="number" domain={[0, 1200]} angleAxisId={0} tick={false} />
                        <RadialBar background={{ fill: "var(--chart-track)" }} dataKey="value" cornerRadius={12} />
                      </RadialBarChart>
                    </ChartContainer>
                  </RadialGauge>
                  <RowLegend
                    items={[
                      { name: "User", color: "var(--chart-1)" },
                      { name: "System", color: "var(--chart-2)" },
                    ]}
                  />
                  </div>
                  )}
                </ChartCard>
              ))}
            </ShowcaseSection>
          </Reveal>

          {/* 08. States — 2618:2773 */}
          <Reveal>
            <ShowcaseSection
              title="08. States"
              code={`<ChartState state="empty" title="暫無數據" description="請選擇時間範圍以查看圖表" />\n\n<ChartState\n  state="error"\n  title="數據載入失敗"\n  action={<Button variant="secondary" size="sm" onClick={retry}><RotateCw /> 重新載入</Button>}\n/>`}
              codeFooter="放在圖表卡片的內容區，取代圖表本身。錯誤的圖示維持中性灰：卡片標題已經說了是哪張圖出錯。"
            >
              {[false, true].map((dark) => (
                <div key={`states-${dark}`} className="flex w-full flex-col gap-4">
                  <ChartCard dark={dark} title="警報趨勢" height={200}>
                    {() => <ChartState state="empty" title="暫無數據" description="請選擇時間範圍以查看圖表" />}
                  </ChartCard>
                  <ChartCard dark={dark} title="警報趨勢" height={200}>
                    {() => (
                      <ChartState
                        state="error"
                        title="數據載入失敗"
                        action={
                          <Button variant="secondary" size="sm">
                            <RotateCw /> 重新載入
                          </Button>
                        }
                      />
                    )}
                  </ChartCard>
                </div>
              ))}
            </ShowcaseSection>
          </Reveal>
        </div>
      </BrandScope>

      <Reveal>
        <PropsTable of={["ChartContainer", "ChartTooltipContent", "ChartLegendContent", "ChartState"]} />
      </Reveal>
    </div>
  );
}
