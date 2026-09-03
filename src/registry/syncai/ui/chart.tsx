"use client";

import * as React from "react";
import * as RechartsPrimitive from "recharts";

import { cn } from "@/lib/utils";

/* ---------------------------------------------------------------------------
 * Chart — a themed wrapper around Recharts that maps data series onto the
 * design system's brand/semantic color tokens instead of hard-coded hex
 * values, so line/area/bar/pie/donut/radial charts all re-theme automatically
 * with the surrounding `.light`/`.dark` scope.
 * Follows the Figma "Chart" spec (node 474:7329): a "Header-Zone" (title +
 * "過去 30 天" meta + a Monthly/Quarterly/Yearly range toggle, composed on
 * the docs page from the existing Button primitive) sits above a
 * "Content-Slot" plot area and an optional dot+label "Legend-Footer".
 *
 * `ChartContainer` takes a `config` map (series key -> label/color) and
 * exposes it via context so `ChartTooltipContent`/`ChartLegendContent` can
 * resolve a series' label and swatch color without prop-drilling. Series
 * colors are plain CSS custom properties (`--color-<key>`) written onto the
 * container, so callers typically just point `config[key].color` at one of
 * the shared `--chart-1..4` tokens (see globals.css) — `--chart-1` always
 * follows the active brand's `--primary`, while 2-4 are the shared
 * cyan/green/amber palette from the Figma "色票" swatch. Grid lines, axis
 * ticks and the tooltip cursor are themed the same way (`--chart-grid`,
 * `--chart-track`, `--border`, `--muted-foreground`) — scoped per
 * :root/.dark/.light for the same forced-light-preview-panel reason as
 * Badge/Card/Statistic/Timeline above — rather than Tailwind `dark:`
 * variants, which would leak dark colors into a docs page's forced-light
 * preview panel.
 * ------------------------------------------------------------------------- */

export type ChartConfig = Record<
  string,
  {
    label?: React.ReactNode;
    icon?: React.ComponentType<{ className?: string }>;
    color?: string;
  }
>;

type ChartContextValue = { config: ChartConfig };

const ChartContext = React.createContext<ChartContextValue | null>(null);

function useChart() {
  const context = React.useContext(ChartContext);
  if (!context) {
    throw new Error("Chart sub-components must be rendered within a <ChartContainer>.");
  }
  return context;
}

/* -------------------------------------------------- Container -------------------------------------------------- */

export interface ChartContainerProps extends Omit<React.ComponentProps<"div">, "children"> {
  /** Maps each data series key to a label and a swatch color (see module doc above). */
  config: ChartConfig;
  /** A single Recharts chart element (LineChart, AreaChart, BarChart, PieChart, RadialBarChart, ...). */
  children: React.ComponentProps<typeof RechartsPrimitive.ResponsiveContainer>["children"];
}

function ChartContainer({ id, className, children, config, ...props }: ChartContainerProps) {
  const reactId = React.useId();
  const chartId = `chart-${(id ?? reactId).replace(/:/g, "")}`;

  const style = React.useMemo(() => {
    const vars: Record<string, string> = {};
    for (const [key, item] of Object.entries(config)) {
      if (item.color) vars[`--color-${key}`] = item.color;
    }
    return vars as React.CSSProperties;
  }, [config]);

  return (
    <ChartContext.Provider value={{ config }}>
      <div
        data-slot="chart"
        data-chart={chartId}
        style={style}
        className={cn(
          "flex w-full justify-center font-sans text-xs outline-none",
          "[&_.recharts-cartesian-axis-tick_text]:fill-muted-foreground",
          "[&_.recharts-cartesian-grid_line]:stroke-(--chart-grid)",
          "[&_.recharts-curve.recharts-tooltip-cursor]:stroke-(--chart-grid)",
          "[&_.recharts-radial-bar-background-sector]:fill-(--chart-track)",
          "[&_.recharts-rectangle.recharts-tooltip-cursor]:fill-muted/40",
          "[&_.recharts-layer]:outline-none",
          "[&_.recharts-sector]:outline-none",
          "[&_.recharts-sector[stroke='#fff']]:stroke-transparent",
          "[&_.recharts-surface]:outline-none",
          className,
        )}
        {...props}
      >
        <RechartsPrimitive.ResponsiveContainer>{children}</RechartsPrimitive.ResponsiveContainer>
      </div>
    </ChartContext.Provider>
  );
}

/* --------------------------------------------------- Tooltip --------------------------------------------------- */

const ChartTooltip = RechartsPrimitive.Tooltip;

export interface ChartTooltipPayloadItem {
  dataKey?: string | number;
  name?: string | number;
  value?: string | number | ReadonlyArray<string | number>;
  color?: string;
  fill?: string;
}

export interface ChartTooltipContentProps {
  /** `className` is the only DOM prop forwarded — Recharts clones this component with many
   *  internal-only props (`coordinate`, `viewBox`, `accessibilityLayer`, ...) that must not
   *  leak onto the rendered `<div>`, so we deliberately do NOT spread a catch-all `...rest`. */
  className?: string;
  active?: boolean;
  payload?: ReadonlyArray<ChartTooltipPayloadItem>;
  label?: React.ReactNode;
  /** Swatch shape rendered ahead of each row. Defaults to a solid dot (matches the Figma spec). */
  indicator?: "dot" | "line" | "dashed";
  hideLabel?: boolean;
  hideIndicator?: boolean;
  labelFormatter?: (label: React.ReactNode, payload: ReadonlyArray<ChartTooltipPayloadItem>) => React.ReactNode;
  /** Overrides which config key each row resolves its label/color from (defaults to `dataKey`/`name`). */
  nameKey?: string;
  labelKey?: string;
}

function ChartTooltipContent({
  active,
  payload,
  className,
  indicator = "dot",
  hideLabel = false,
  hideIndicator = false,
  label,
  labelFormatter,
  nameKey,
}: ChartTooltipContentProps) {
  const { config } = useChart();

  const tooltipLabel = React.useMemo(() => {
    if (hideLabel || !payload?.length) return null;

    const content = labelFormatter ? labelFormatter(label, payload) : label;
    if (!content) return null;

    return <p className="font-bold text-popover-foreground">{content}</p>;
  }, [label, labelFormatter, payload, hideLabel]);

  if (!active || !payload?.length) return null;

  return (
    <div
      data-slot="chart-tooltip-content"
      className={cn(
        "grid min-w-40 gap-1.5 rounded-lg border border-border bg-popover px-3 py-2 shadow-e2",
        className,
      )}
    >
      {tooltipLabel}
      <div className="grid gap-1">
        {payload.map((item, index) => {
          const key = nameKey ?? (typeof item.name === "string" ? item.name : String(item.dataKey ?? index));
          const itemConfig = config[key];
          const indicatorColor = item.color ?? item.fill ?? itemConfig?.color;

          return (
            <div key={`${key}-${index}`} className="flex w-full items-center gap-2">
              {!hideIndicator ? (
                <span
                  aria-hidden="true"
                  className={cn("shrink-0 rounded-xs", {
                    "size-2 rounded-full": indicator === "dot",
                    "h-1 w-3": indicator === "line",
                    "h-0 w-3 border-t-2 border-dashed": indicator === "dashed",
                  })}
                  style={
                    indicator === "dashed"
                      ? { borderColor: indicatorColor }
                      : { backgroundColor: indicatorColor }
                  }
                />
              ) : null}
              <span className="flex-1 text-muted-foreground">{itemConfig?.label ?? key}</span>
              <span className="font-mono font-bold tabular-nums text-popover-foreground">
                {typeof item.value === "number" ? item.value.toLocaleString() : item.value}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ---------------------------------------------------- Legend ---------------------------------------------------- */

const ChartLegend = RechartsPrimitive.Legend;

export interface ChartLegendPayloadItem {
  value?: string | number;
  dataKey?: string | number;
  color?: string;
}

export interface ChartLegendContentProps {
  /** `className` is the only DOM prop forwarded — Recharts clones this component with many
   *  internal-only props (`chartWidth`, `iconSize`, `itemSorter`, ...) that must not leak onto
   *  the rendered `<div>`, so we deliberately do NOT spread a catch-all `...rest`. */
  className?: string;
  payload?: ReadonlyArray<ChartLegendPayloadItem>;
  hideIcon?: boolean;
  nameKey?: string;
  /** `horizontal` (default) centers a wrapping row below the plot; `vertical` stacks entries for a side legend (e.g. pie/donut). */
  layout?: "horizontal" | "vertical";
}

function ChartLegendContent({ className, hideIcon = false, payload, nameKey, layout = "horizontal" }: ChartLegendContentProps) {
  const { config } = useChart();

  if (!payload?.length) return null;

  return (
    <div
      data-slot="chart-legend-content"
      className={cn(
        "flex gap-x-6 gap-y-2",
        layout === "vertical" ? "flex-col items-start justify-center" : "flex-wrap items-center justify-center pt-3",
        className,
      )}
    >
      {payload.map((item, index) => {
        const key = nameKey ?? (typeof item.value === "string" ? item.value : String(item.dataKey ?? index));
        const itemConfig = config[key];

        return (
          <div key={`${key}-${index}`} className="flex items-center gap-2">
            {!hideIcon ? (
              <span aria-hidden="true" className="size-2 shrink-0 rounded-full" style={{ backgroundColor: item.color }} />
            ) : null}
            <span className="font-sans text-xs text-muted-foreground">{itemConfig?.label ?? item.value}</span>
          </div>
        );
      })}
    </div>
  );
}

export { ChartContainer, ChartTooltip, ChartTooltipContent, ChartLegend, ChartLegendContent };
