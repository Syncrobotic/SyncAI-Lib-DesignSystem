"use client";

import * as React from "react";

import { cn } from "@/lib/utils";
import { progressTrackVariants, useEntered } from "@/registry/syncai/ui/progress";

// SyncAI Component Library › Share Bar — component set 2724:536.
//
// One thin stacked bar for how a whole splits. The track is Progress's (8,
// inner shadow); each part takes the Chart pie's ramp for its series, in the
// order given, and a fifth part onward folds into "Other". The legend repeats
// name, value and share so nothing rests on colour alone.

const SERIES = [
  { swatch: "var(--chart-1)", ramp: "linear-gradient(to right, var(--chart-1), var(--chart-1-bright))" },
  {
    swatch: "var(--chart-2)",
    ramp: "linear-gradient(to right, color-mix(in oklab, var(--chart-2) 45%, #ffffff), var(--chart-2))",
  },
  {
    swatch: "var(--chart-3)",
    ramp: "linear-gradient(to right, var(--chart-3), color-mix(in oklab, var(--chart-3) 80%, #000000))",
  },
  {
    swatch: "var(--chart-4)",
    ramp: "linear-gradient(to right, var(--chart-4), color-mix(in oklab, var(--chart-4) 80%, #000000))",
  },
];

export interface SharePart {
  label: string;
  value: number;
}

/** 超過四段時，第四段起合併成 Other。 */
export function foldParts(parts: SharePart[]): SharePart[] {
  if (parts.length <= SERIES.length) return parts;
  const rest = parts.slice(SERIES.length - 1).reduce((sum, part) => sum + part.value, 0);
  return [...parts.slice(0, SERIES.length - 1), { label: "Other", value: rest }];
}

export interface ShareBarProps extends Omit<React.ComponentProps<"div">, "children"> {
  /** 依提供順序上色，不依大小排序。 */
  parts: SharePart[];
  /** 左上的標題，例如 Images by use；也是讀屏念出的名稱。 */
  label: string;
  /** 右上的總數文字，例如 22,830 images。 */
  total?: React.ReactNode;
  /** 放進表格欄位時關掉，只留長條；表格外一定要有圖例。 */
  legend?: boolean;
}

function ShareBar({ className, parts, label, total, legend = true, ...props }: ShareBarProps) {
  const shown = foldParts(parts);
  const sum = shown.reduce((acc, part) => acc + part.value, 0) || 1;
  const share = (value: number) => `${Math.round((value / sum) * 100)}%`;
  const entered = useEntered();

  return (
    <div data-slot="share-bar" className={cn("flex flex-col gap-2", className)} {...props}>
      {legend ? (
        <div className="flex items-center justify-between gap-3 text-[12px]/[18px]">
          <span className="font-bold text-(--text-primary)">{label}</span>
          {total ? <span className="text-(--text-secondary)">{total}</span> : null}
        </div>
      ) : null}
      <div
        role="img"
        aria-label={`${label}: ${shown.map((part) => `${part.label} ${share(part.value)}`).join(", ")}`}
        className={progressTrackVariants({ size: "md" })}
      >
        {/* Uncovers left to right on mount, on Progress's own 500ms ease-out. */}
        <div
          className="flex h-full gap-0.5 [transition:clip-path_var(--progress-duration,500ms)_ease-out]"
          style={{ clipPath: entered ? "inset(0 0 0 0)" : "inset(0 100% 0 0)" }}
        >
          {shown.map((part, i) => (
            <span
              key={part.label}
              className="h-full"
              style={{ flex: `${part.value} 1 0`, backgroundImage: SERIES[i].ramp }}
            />
          ))}
        </div>
      </div>
      {legend ? (
        <ul className="flex flex-wrap gap-x-4 gap-y-1 text-[12px]/[18px]" aria-hidden>
          {shown.map((part, i) => (
            <li key={part.label} className="flex items-center gap-1">
              <span className="size-2 rounded-[2px]" style={{ background: SERIES[i].swatch }} />
              <span className="text-(--text-primary)">{part.label}</span>
              <span className="text-(--text-secondary) tabular-nums">{part.value.toLocaleString("en-US")}</span>
              <span className="font-bold text-(--text-secondary) tabular-nums">{share(part.value)}</span>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}

export { ShareBar };
