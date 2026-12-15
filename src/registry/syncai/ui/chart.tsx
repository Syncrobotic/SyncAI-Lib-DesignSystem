"use client";

import * as React from "react";
import { AlertTriangle, ChartNoAxesColumnIncreasing } from "lucide-react";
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

/** A series painted with a gradient reports its fill as `url(#…)`, which is not
 *  a colour — a swatch styled with it renders empty. Legend and tooltip dots
 *  fall back to the config's own colour in that case. */
function swatchColor(raw: string | undefined, fallback: string | undefined) {
  return !raw || raw.startsWith("url(") ? fallback : raw;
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
          // Recharts 3 groups tick labels per axis; the old
          // `.recharts-cartesian-axis-tick` hook no longer exists, so ticks fell
          // back to Recharts' own #666 in both modes.
          "[&_.recharts-xAxis-tick-labels_text]:fill-(--ch-axis-x)",
          "[&_.recharts-yAxis-tick-labels_text]:fill-(--ch-axis-y)",
          "[&_.recharts-cartesian-grid_line]:stroke-(--chart-grid)",
          "[&_.recharts-curve.recharts-tooltip-cursor]:stroke-(--chart-grid)",
          "[&_.recharts-radial-bar-background-sector]:fill-(--chart-track)",
          "[&_.recharts-rectangle.recharts-tooltip-cursor]:fill-muted/40",
          "[&_.recharts-layer]:outline-none",
          "[&_.recharts-sector]:outline-none",
          "[&_.recharts-sector[stroke='#fff']]:stroke-transparent",
          "[&_.recharts-surface]:outline-none",
          // Clicking a chart focuses the wrapper and some of its layers, and the
          // UA ring landed as a cyan box over the plot.
          "[&_.recharts-wrapper]:outline-none [&_.recharts-wrapper_*]:outline-none",
          "[&_svg]:outline-none [&_svg_*]:focus:outline-none",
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

    return <p className="font-sans text-[12px] font-bold text-(--ch-tip-label)">{content}</p>;
  }, [label, labelFormatter, payload, hideLabel]);

  if (!active || !payload?.length) return null;

  return (
    <div
      data-slot="chart-tooltip-content"
      // 410:5657 / 410:5701 — a translucent plate on a 2.5px blur with a brand
      // hairline, not the opaque popover this was borrowing. No min-width: the
      // file's box is 92 wide because that is what its rows measure.
      className={cn(
        "flex flex-col gap-1.5 rounded-sm border px-3 py-2",
        "border-(--ch-tip-border) bg-(--ch-tip-bg) shadow-(--ch-tip-shadow) backdrop-blur-[2.5px]",
        className,
      )}
    >
      {tooltipLabel}
      <div className="flex flex-col gap-1.5">
        {payload.map((item, index) => {
          const key = nameKey ?? (typeof item.name === "string" ? item.name : String(item.dataKey ?? index));
          const itemConfig = config[key];
          const indicatorColor = swatchColor(item.color ?? item.fill, itemConfig?.color);

          return (
            <div key={`${key}-${index}`} className="flex items-center gap-1.5">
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
              {/* One line, name then value — 410:5661 reads "User 892" rather
                  than pushing the number to a right edge. */}
              <span className="font-sans text-[12px] whitespace-nowrap text-(--ch-tip-fg)">
                {itemConfig?.label ?? key}{" "}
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
          <div key={`${key}-${index}`} className="flex items-center gap-1.5">
            {!hideIcon ? (
              <span
                aria-hidden="true"
                className="size-2 shrink-0 rounded-full"
                style={{ backgroundColor: swatchColor(item.color, itemConfig?.color) }}
              />
            ) : null}
            <span className="font-sans text-[12px] text-(--ch-legend)">{itemConfig?.label ?? item.value}</span>
          </div>
        );
      })}
    </div>
  );
}

/* -------------------------------------- ChartState -------------------------------------- */

export interface ChartStateProps extends Omit<React.ComponentProps<"div">, "title"> {
  /** `empty`: nothing to plot yet. `error`: the data failed to load. */
  state: "empty" | "error";
  title: React.ReactNode;
  description?: React.ReactNode;
  /** A follow-up, e.g. a retry button. Figma 2618:2666 puts it where the description sits. */
  action?: React.ReactNode;
}

/**
 * What a chart card's body shows instead of a chart (Figma 2618:2773 — Chart /
 * State). Not EmptyState: the file draws a smaller 46px tile and keeps the
 * error tile neutral rather than red, because the card around it already says
 * which chart failed.
 */
function ChartState({ state, title, description, action, className, ...props }: ChartStateProps) {
  return (
    <div
      data-slot="chart-state"
      data-state={state}
      role={state === "error" ? "alert" : "status"}
      className={cn("flex h-full w-full flex-col items-center justify-center gap-4 text-center", className)}
      {...props}
    >
      <div
        aria-hidden="true"
        className="flex size-[46px] items-center justify-center rounded-sm bg-(--ch-state-tile-bg) text-(--es-glyph) [&_svg]:size-[30px]"
      >
        {state === "error" ? <AlertTriangle strokeWidth={1.75} /> : <ChartNoAxesColumnIncreasing strokeWidth={1.75} />}
      </div>
      <div className="flex flex-col items-center gap-2">
        <p className="font-sans text-[18px] font-semibold text-(--text-primary)">{title}</p>
        {description ? <p className="font-sans text-[14px]/[1.5] text-(--text-secondary)">{description}</p> : null}
        {action}
      </div>
    </div>
  );
}

export { ChartContainer, ChartTooltip, ChartTooltipContent, ChartLegend, ChartLegendContent, ChartState };
