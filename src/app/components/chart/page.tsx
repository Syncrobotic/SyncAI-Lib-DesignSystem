"use client";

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
  ChartTooltipContent,
  type ChartConfig,
} from "@/registry/syncai/ui/chart";
import { Button } from "@/registry/syncai/ui/button";
import { PreviewPanel, ShowcaseSection } from "@/components/components/showcase-section";
import { Reveal } from "@/components/motion/reveal";
import { cn } from "@/lib/utils";

/* --------------------------------------------------- Shared demo data --------------------------------------------------- */

const weekTrend = [
  { day: "Mon", user: 620, system: 410 },
  { day: "Tue", user: 540, system: 460 },
  { day: "Wed", user: 780, system: 520 },
  { day: "Thu", user: 560, system: 430 },
  { day: "Fri", user: 892, system: 391 },
  { day: "Sat", user: 640, system: 470 },
  { day: "Sun", user: 810, system: 560 },
];

const monthlySingle = [
  { month: "Jan", value: 240 },
  { month: "Feb", value: 320 },
  { month: "Mar", value: 400 },
  { month: "Apr", value: 480 },
  { month: "May", value: 560 },
];

const monthlyDual = [
  { month: "Jan", user: 240, system: 160 },
  { month: "Feb", user: 320, system: 210 },
  { month: "Mar", user: 400, system: 270 },
  { month: "Apr", user: 480, system: 330 },
  { month: "May", user: 560, system: 390 },
];

const resourceSingle = [
  { name: "CPU", value: 42 },
  { name: "Memory", value: 53 },
  { name: "Disk", value: 65 },
  { name: "Network", value: 76 },
  { name: "GPU", value: 88 },
];

const resourceDual = [
  { name: "CPU", user: 42, system: 18 },
  { name: "Memory", user: 53, system: 22 },
  { name: "Disk", user: 65, system: 27 },
  { name: "Network", user: 76, system: 32 },
  { name: "GPU", user: 88, system: 38 },
];

const pieData = [
  { key: "itemA", name: "Item A", value: 578 },
  { key: "itemB", name: "Item B", value: 321 },
  { key: "itemC", name: "Item C", value: 257 },
  { key: "itemD", name: "Item D", value: 128 },
];

const radialSingleData = [{ name: "total", value: 1284, fill: "var(--color-total)" }];
const radialStackedData = [{ name: "total", user: 700, system: 584 }];
const radialClusteredData = [
  { name: "user", value: 900, fill: "var(--color-user)" },
  { name: "system", value: 620, fill: "var(--color-system)" },
];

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

const brandSwatches = [
  {
    brand: "Syncrobotic",
    series1: "#5347A8",
    secondary: ["#06B6D4", "#10B981", "#F59E0B"],
  },
  {
    brand: "Orbie",
    series1: "#0047C7",
    secondary: ["#06B6D4", "#10B981", "#F59E0B"],
  },
  {
    brand: "LocalMind",
    series1: "#5662D0",
    secondary: ["#06B6D4", "#10B981", "#F59E0B"],
  },
] as const;

/* -------------------------------------------------- Shared helpers -------------------------------------------------- */

const RANGE_OPTIONS = ["Monthly", "Quarterly", "Yearly"] as const;
type RangeOption = (typeof RANGE_OPTIONS)[number];

function RangeToggle({ active, dark }: { active: RangeOption; dark?: boolean }) {
  return (
    <div
      className={cn(
        "inline-flex shrink-0 items-center gap-1 rounded-lg border p-[5px]",
        dark ? "border-white/5 bg-black/40" : "border-(--neutral-200) bg-(--neutral-100)",
      )}
    >
      {RANGE_OPTIONS.map((option) => (
        <Button
          key={option}
          type="button"
          size="sm"
          variant={option === active ? "default" : "ghost"}
          className={cn("rounded-md px-3", option !== active && "text-foreground/70 hover:text-foreground")}
        >
          {option}
        </Button>
      ))}
    </div>
  );
}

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
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <PreviewPanel dark={dark} className={cn("flex-col items-stretch gap-0 p-0", className)}>
      <div className="flex items-center justify-between gap-4 px-4 pt-[19px] pb-[19px]">
        <div className="flex flex-col gap-0.5">
          <p className="font-sans text-sm font-bold text-foreground">{title}</p>
          <p className="font-sans text-xs text-muted-foreground">過去 30 天</p>
        </div>
        <RangeToggle active={range ?? (dark ? "Quarterly" : "Monthly")} dark={dark} />
      </div>
      <div className="px-4 pb-4" style={{ height }}>
        {children}
      </div>
    </PreviewPanel>
  );
}

function CenterLabel({ value, label = "TOTAL" }: { value: string; label?: string }) {
  return (
    <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
      <span className="font-sans text-xl font-bold text-foreground">{value}</span>
      <span className="font-sans text-[10px] font-bold tracking-[1px] text-muted-foreground uppercase">{label}</span>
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
          <p className="font-sans text-xs font-bold uppercase tracking-[2.4px] text-(--fc-eyebrow)">
            Components &gt; <span>Chart</span>
          </p>
          <h1 className="font-brand text-6xl font-black tracking-[2px] text-(--fc-anchor-grey)">Chart</h1>
          <p className="text-base leading-[1.6] text-(--fc-body)">
            Chart
            將複雜的結構化數據轉化為高效視覺訊號的核心分子元件，核心任務是消除資訊噪聲，提供直覺洞察，專注於數據在畫布內的幾何精準呈現，包含折線圖、柱狀圖、放射圖等多元變體。
          </p>
        </header>
      </Reveal>

      {/* Color swatches */}
      <Reveal>
        <section className="flex flex-col gap-8">
          <div className="flex items-center justify-between border-b border-(--fc-section-rule) pb-[9px]">
            <h2 className="font-sans text-xl font-bold tracking-[-0.02px] text-(--neutral-800)">色票</h2>
          </div>
          <div className="grid grid-cols-1 gap-8 sm:grid-cols-3">
            {brandSwatches.map(({ brand, series1, secondary }) => (
              <div key={brand} className="flex flex-col gap-5 rounded-[16px] border border-border bg-card p-[17px] shadow-e1">
                <p className="font-brand text-2xl font-black text-card-foreground">{brand}</p>
                <div className="flex flex-col gap-2">
                  <div className="h-24 w-full rounded-xl" style={{ backgroundColor: series1 }} />
                  <div className="flex items-center justify-between">
                    <span className="font-sans text-xs font-bold tracking-wide text-muted-foreground uppercase">Series 1</span>
                    <span className="font-mono text-xs text-muted-foreground">{series1}</span>
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {secondary.map((color) => (
                    <div key={color} className="flex flex-col items-center gap-2">
                      <div className="h-12 w-full rounded-xl" style={{ backgroundColor: color }} />
                      <span className="font-mono text-[11px] text-muted-foreground">{color}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>
      </Reveal>

      {/* Showcase sections */}
      <div className="flex flex-col gap-32">
        {/* 01. Line Chart */}
        <Reveal>
          <ShowcaseSection
            title="01. Line Chart"
            code={`<ChartContainer config={{ user: { label: "User", color: "var(--chart-1)" }, system: { label: "System", color: "var(--chart-2)" } }}>\n  <LineChart data={weekTrend}>\n    <CartesianGrid vertical={false} />\n    <XAxis dataKey="day" tickLine={false} axisLine={false} />\n    <ChartTooltip content={<ChartTooltipContent />} />\n    <Line dataKey="user" stroke="var(--color-user)" strokeWidth={2} dot={false} />\n    <Line dataKey="system" stroke="var(--color-system)" strokeWidth={2} dot={false} />\n    <Legend content={<ChartLegendContent />} />\n  </LineChart>\n</ChartContainer>`}
          >
            {[false, true].map((dark) => (
              <ChartCard key={String(dark)} dark={dark} title="Line Chart">
                <ChartContainer config={userSystemConfig} className="h-full">
                  <LineChart data={weekTrend} margin={{ top: 8, right: 24, left: 24, bottom: 0 }}>
                    <CartesianGrid vertical={false} />
                    <XAxis dataKey="day" tickLine={false} axisLine={false} tickMargin={8} fontSize={11} interval={0} />
                    <YAxis hide />
                    <ChartTooltip content={<ChartTooltipContent />} />
                    <Line type="monotone" dataKey="user" stroke="var(--color-user)" strokeWidth={2} dot={false} activeDot={{ r: 4 }} />
                    <Line type="monotone" dataKey="system" stroke="var(--color-system)" strokeWidth={2} dot={false} activeDot={{ r: 4 }} />
                    <Legend itemSorter={null} content={<ChartLegendContent />} />
                  </LineChart>
                </ChartContainer>
              </ChartCard>
            ))}
          </ShowcaseSection>
        </Reveal>

        {/* 02. Area Chart */}
        <Reveal>
          <ShowcaseSection
            title="02. Area Chart"
            code={`<ChartContainer config={{ user: { label: "User", color: "var(--chart-1)" }, system: { label: "System", color: "var(--chart-2)" } }}>\n  <AreaChart data={weekTrend}>\n    <CartesianGrid vertical={false} />\n    <XAxis dataKey="day" tickLine={false} axisLine={false} />\n    <ChartTooltip content={<ChartTooltipContent />} />\n    <Area dataKey="user" stroke="var(--color-user)" fill="var(--color-user)" fillOpacity={0.15} />\n    <Area dataKey="system" stroke="var(--color-system)" fill="var(--color-system)" fillOpacity={0.15} />\n    <Legend content={<ChartLegendContent />} />\n  </AreaChart>\n</ChartContainer>`}
          >
            {[false, true].map((dark) => (
              <ChartCard key={String(dark)} dark={dark} title="Area Chart">
                <ChartContainer config={userSystemConfig} className="h-full">
                  <AreaChart data={weekTrend} margin={{ top: 8, right: 24, left: 24, bottom: 0 }}>
                    <CartesianGrid vertical={false} />
                    <XAxis dataKey="day" tickLine={false} axisLine={false} tickMargin={8} fontSize={11} interval={0} />
                    <YAxis hide />
                    <ChartTooltip content={<ChartTooltipContent />} />
                    <Area
                      type="monotone"
                      dataKey="user"
                      stroke="var(--color-user)"
                      fill="var(--color-user)"
                      fillOpacity={0.18}
                      strokeWidth={2}
                    />
                    <Area
                      type="monotone"
                      dataKey="system"
                      stroke="var(--color-system)"
                      fill="var(--color-system)"
                      fillOpacity={0.18}
                      strokeWidth={2}
                    />
                    <Legend itemSorter={null} content={<ChartLegendContent />} />
                  </AreaChart>
                </ChartContainer>
              </ChartCard>
            ))}
          </ShowcaseSection>
        </Reveal>

        {/* 03. Vertical Bar Chart */}
        <Reveal>
          <ShowcaseSection
            title="03. Vertical Bar Chart"
            code={`<ChartContainer config={{ value: { label: "Value", color: "var(--chart-1)" } }}>\n  <BarChart data={monthlySingle}>\n    <XAxis dataKey="month" tickLine={false} axisLine={false} />\n    <Bar dataKey="value" fill="var(--color-value)" radius={[6, 6, 0, 0]} />\n  </BarChart>\n</ChartContainer>\n\n{/* Clustered: two <Bar> without stackId. Stacked: two <Bar> sharing stackId="stack". */}`}
          >
            {[false, true].map((dark) => (
              <ChartCard key={`simple-${dark}`} dark={dark} title="Simple Bar" height={173}>
                <ChartContainer config={valueConfig} className="h-full">
                  <BarChart data={monthlySingle} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                    <XAxis dataKey="month" tickLine={false} axisLine={false} tickMargin={8} fontSize={11} />
                    <YAxis hide />
                    <ChartTooltip content={<ChartTooltipContent />} />
                    <Bar dataKey="value" fill="var(--color-value)" radius={[6, 6, 0, 0]} maxBarSize={28} />
                  </BarChart>
                </ChartContainer>
              </ChartCard>
            ))}
            {[false, true].map((dark) => (
              <ChartCard key={`clustered-${dark}`} dark={dark} title="Clustered Bar">
                <ChartContainer config={userSystemConfig} className="h-full">
                  <BarChart data={monthlyDual} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                    <XAxis dataKey="month" tickLine={false} axisLine={false} tickMargin={8} fontSize={11} />
                    <YAxis hide />
                    <ChartTooltip content={<ChartTooltipContent />} />
                    <Bar dataKey="user" fill="var(--color-user)" radius={[4, 4, 0, 0]} maxBarSize={16} />
                    <Bar dataKey="system" fill="var(--color-system)" radius={[4, 4, 0, 0]} maxBarSize={16} />
                    <Legend itemSorter={null} content={<ChartLegendContent />} />
                  </BarChart>
                </ChartContainer>
              </ChartCard>
            ))}
            {[false, true].map((dark) => (
              <ChartCard key={`stacked-${dark}`} dark={dark} title="Stacked Bar">
                <ChartContainer config={userSystemConfig} className="h-full">
                  <BarChart data={monthlyDual} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                    <XAxis dataKey="month" tickLine={false} axisLine={false} tickMargin={8} fontSize={11} />
                    <YAxis hide />
                    <ChartTooltip content={<ChartTooltipContent />} />
                    {/* System stacks first (touching the axis); User stacks on top — matches the Figma spec. */}
                    <Bar dataKey="system" stackId="stack" fill="var(--color-system)" radius={[0, 0, 0, 0]} maxBarSize={28} />
                    <Bar dataKey="user" stackId="stack" fill="var(--color-user)" radius={[6, 6, 0, 0]} maxBarSize={28} />
                    <Legend itemSorter={null} content={<ChartLegendContent />} />
                  </BarChart>
                </ChartContainer>
              </ChartCard>
            ))}
          </ShowcaseSection>
        </Reveal>

        {/* 04. Horizontal Bar Chart */}
        <Reveal>
          <ShowcaseSection
            title="04. Horizontal Bar Chart"
            code={`<ChartContainer config={{ value: { label: "Value", color: "var(--chart-1)" } }}>\n  <BarChart data={resourceSingle} layout="vertical">\n    <YAxis type="category" dataKey="name" tickLine={false} axisLine={false} />\n    <XAxis type="number" hide />\n    <Bar dataKey="value" fill="var(--color-value)" radius={[0, 6, 6, 0]} />\n  </BarChart>\n</ChartContainer>`}
          >
            {[false, true].map((dark) => (
              <ChartCard key={`simple-${dark}`} dark={dark} title="Simple Bar" height={173}>
                <ChartContainer config={valueConfig} className="h-full">
                  <BarChart data={resourceSingle} layout="vertical" margin={{ top: 0, right: 16, left: 0, bottom: 0 }}>
                    <YAxis type="category" dataKey="name" tickLine={false} axisLine={false} width={64} fontSize={11} />
                    <XAxis type="number" hide />
                    <ChartTooltip content={<ChartTooltipContent />} />
                    <Bar dataKey="value" fill="var(--color-value)" radius={[0, 6, 6, 0]} maxBarSize={14} />
                  </BarChart>
                </ChartContainer>
              </ChartCard>
            ))}
            {[false, true].map((dark) => (
              <ChartCard key={`clustered-${dark}`} dark={dark} title="Clustered Bar">
                <ChartContainer config={userSystemConfig} className="h-full">
                  <BarChart data={resourceDual} layout="vertical" margin={{ top: 0, right: 16, left: 0, bottom: 0 }}>
                    <YAxis type="category" dataKey="name" tickLine={false} axisLine={false} width={64} fontSize={11} />
                    <XAxis type="number" hide />
                    <ChartTooltip content={<ChartTooltipContent />} />
                    <Bar dataKey="user" fill="var(--color-user)" radius={[0, 4, 4, 0]} maxBarSize={8} />
                    <Bar dataKey="system" fill="var(--color-system)" radius={[0, 4, 4, 0]} maxBarSize={8} />
                    <Legend itemSorter={null} content={<ChartLegendContent />} />
                  </BarChart>
                </ChartContainer>
              </ChartCard>
            ))}
            {[false, true].map((dark) => (
              <ChartCard key={`stacked-${dark}`} dark={dark} title="Stacked Bar">
                <ChartContainer config={userSystemConfig} className="h-full">
                  <BarChart data={resourceDual} layout="vertical" margin={{ top: 0, right: 16, left: 0, bottom: 0 }}>
                    <YAxis type="category" dataKey="name" tickLine={false} axisLine={false} width={64} fontSize={11} />
                    <XAxis type="number" hide />
                    <ChartTooltip content={<ChartTooltipContent />} />
                    <Bar dataKey="user" stackId="stack" fill="var(--color-user)" radius={[6, 0, 0, 6]} maxBarSize={14} />
                    <Bar dataKey="system" stackId="stack" fill="var(--color-system)" radius={[0, 6, 6, 0]} maxBarSize={14} />
                    <Legend itemSorter={null} content={<ChartLegendContent />} />
                  </BarChart>
                </ChartContainer>
              </ChartCard>
            ))}
          </ShowcaseSection>
        </Reveal>

        {/* 05. Pie / Donut Chart */}
        <Reveal>
          <ShowcaseSection
            title="05. Pie / Donut Chart"
            code={`<ChartContainer config={pieConfig}>\n  <PieChart>\n    <Pie data={pieData} dataKey="value" nameKey="key" innerRadius={40} outerRadius={64}>\n      {pieData.map((entry) => (\n        <Cell key={entry.key} fill={\`var(--color-\${entry.key})\`} />\n      ))}\n    </Pie>\n    <ChartTooltip content={<ChartTooltipContent hideLabel />} />\n    <Legend layout="vertical" align="right" verticalAlign="middle" content={<ChartLegendContent layout="vertical" />} />\n  </PieChart>\n</ChartContainer>`}
          >
            {[false, true].map((dark) => (
              <ChartCard key={`pie-${dark}`} dark={dark} title="Pie Chart" height={180}>
                <ChartContainer config={pieConfig} className="h-full">
                  <PieChart>
                    <ChartTooltip content={<ChartTooltipContent hideLabel />} />
                    <Pie data={pieData} dataKey="value" nameKey="key" innerRadius={0} outerRadius={64} strokeWidth={2}>
                      {pieData.map((entry) => (
                        <Cell key={entry.key} fill={`var(--color-${entry.key})`} />
                      ))}
                    </Pie>
                    <Legend itemSorter={null} layout="vertical" align="right" verticalAlign="middle" content={<ChartLegendContent layout="vertical" />} />
                  </PieChart>
                </ChartContainer>
              </ChartCard>
            ))}
            {[false, true].map((dark) => (
              <ChartCard key={`donut-${dark}`} dark={dark} title="Donut Chart" height={180}>
                <div className="relative h-full">
                  <ChartContainer config={pieConfig} className="h-full">
                    <PieChart>
                      <ChartTooltip content={<ChartTooltipContent hideLabel />} />
                      <Pie data={pieData} dataKey="value" nameKey="key" innerRadius={44} outerRadius={64} strokeWidth={2}>
                        {pieData.map((entry) => (
                          <Cell key={entry.key} fill={`var(--color-${entry.key})`} />
                        ))}
                      </Pie>
                      <Legend itemSorter={null} layout="vertical" align="right" verticalAlign="middle" content={<ChartLegendContent layout="vertical" />} />
                    </PieChart>
                  </ChartContainer>
                  <div className="absolute inset-y-0 left-0 flex w-[46%] items-center justify-center">
                    <CenterLabel value="1,284" />
                  </div>
                </div>
              </ChartCard>
            ))}
          </ShowcaseSection>
        </Reveal>

        {/* 07. Radial Chart (Figma numbering skips 06) */}
        <Reveal>
          <ShowcaseSection
            title="07. Radial Chart"
            code={`<ChartContainer config={{ total: { label: "Total", color: "var(--chart-1)" } }}>\n  <RadialBarChart data={[{ name: "total", value: 1284 }]} innerRadius="70%" outerRadius="100%" startAngle={90} endAngle={-270}>\n    <PolarAngleAxis type="number" domain={[0, 2000]} tick={false} />\n    <RadialBar background dataKey="value" cornerRadius={12} fill="var(--color-total)" />\n  </RadialBarChart>\n</ChartContainer>`}
          >
            {[false, true].map((dark) => (
              <ChartCard key={`single-${dark}`} dark={dark} title="Single-series" height={175}>
                <div className="relative h-full">
                  <ChartContainer config={radialSingleConfig} className="h-full">
                    <RadialBarChart
                      data={radialSingleData}
                      innerRadius="72%"
                      outerRadius="100%"
                      startAngle={90}
                      endAngle={-270}
                    >
                      <PolarAngleAxis type="number" domain={[0, 2000]} angleAxisId={0} tick={false} />
                      <RadialBar background dataKey="value" cornerRadius={12} fill="var(--color-total)" />
                    </RadialBarChart>
                  </ChartContainer>
                  <CenterLabel value="1,284" />
                </div>
              </ChartCard>
            ))}
            {[false, true].map((dark) => (
              <ChartCard key={`stacked-${dark}`} dark={dark} title="Stacked Radial">
                <div className="relative h-full">
                  <ChartContainer config={userSystemConfig} className="h-full">
                    <RadialBarChart
                      data={radialStackedData}
                      innerRadius="72%"
                      outerRadius="100%"
                      startAngle={90}
                      endAngle={-270}
                    >
                      <PolarAngleAxis type="number" domain={[0, 2000]} angleAxisId={0} tick={false} />
                      <RadialBar background dataKey="user" stackId="stack" cornerRadius={12} fill="var(--color-user)" />
                      <RadialBar dataKey="system" stackId="stack" cornerRadius={12} fill="var(--color-system)" />
                      <Legend itemSorter={null} content={<ChartLegendContent />} />
                    </RadialBarChart>
                  </ChartContainer>
                  <CenterLabel value="1,284" />
                </div>
              </ChartCard>
            ))}
            {[false, true].map((dark) => (
              <ChartCard key={`clustered-${dark}`} dark={dark} title="Clustered Radial">
                <div className="relative h-full">
                  <ChartContainer config={userSystemConfig} className="h-full">
                    <RadialBarChart
                      data={radialClusteredData}
                      innerRadius="38%"
                      outerRadius="100%"
                      barGap={4}
                      startAngle={90}
                      endAngle={-270}
                    >
                      <PolarAngleAxis type="number" domain={[0, 1200]} angleAxisId={0} tick={false} />
                      <RadialBar background dataKey="value" cornerRadius={12} />
                      <Legend itemSorter={null} content={<ChartLegendContent />} />
                    </RadialBarChart>
                  </ChartContainer>
                  <CenterLabel value="1,284" />
                </div>
              </ChartCard>
            ))}
          </ShowcaseSection>
        </Reveal>
      </div>
    </div>
  );
}
