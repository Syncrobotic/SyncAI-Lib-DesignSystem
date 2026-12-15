import * as React from "react";

import { cn } from "@/lib/utils";
import { InlineStatus } from "@/registry/syncai/ui/inline-status";
import { Progress } from "@/registry/syncai/ui/progress";

// SyncAI Component Library › Meter — component set 2679:257.
//
// A reading against thresholds: battery, storage, signal. Built from what the
// kit already has — the track is Progress md (8, inner shadow, brand
// gradient), the LOW / CRITICAL word is Inline Status eyebrow — so the only
// new thing is the two grey ticks at the thresholds (default 10% and 30%)
// that show where it turns.
// Inline is label 64 · track fills · value 112, so stacked rows line up.

const levels = {
  normal: { progress: "default", status: null },
  low: { progress: "warning", status: { glyph: "warning", word: "LOW" } },
  critical: { progress: "error", status: { glyph: "danger", word: "CRITICAL" } },
} as const;

export type MeterLevel = keyof typeof levels;

/** 低於 low 是 low，低於 critical 是 critical；預設 30 和 10。 */
export function meterLevel(percent: number, low = 30, critical = 10): MeterLevel {
  return percent < critical ? "critical" : percent < low ? "low" : "normal";
}

export interface MeterProps extends Omit<React.ComponentProps<"div">, "children"> {
  /** 0–100。 */
  value: number;
  /** 量的是什麼，例如 Battery；會以大寫顯示，也是讀屏念出的名稱。 */
  label: string;
  /** stacked：標籤和數值在軌道上方。inline：標籤、軌道、數值排成一列。 */
  layout?: "stacked" | "inline";
  /** 低於這個百分比轉成 Warning 並標上 LOW，軌道上也畫在這裡。 */
  low?: number;
  /** 低於這個百分比轉成 Critical，要小於 low。 */
  critical?: number;
}

function Meter({ className, value, label, layout = "stacked", low = 30, critical = 10, ...props }: MeterProps) {
  const percent = Math.min(100, Math.max(0, value));
  const levelName = meterLevel(percent, low, critical);
  const level = levels[levelName];
  const inline = layout === "inline";

  const labelNode = (
    <span
      className={cn(
        "text-[12px]/[18px] font-bold tracking-[1.1px] text-(--text-tertiary) uppercase",
        inline && "w-16 shrink-0",
      )}
    >
      {label}
    </span>
  );
  const valueNode = (
    <span className={cn("flex items-center gap-2", inline && "w-28 shrink-0 justify-end")}>
      {level.status ? (
        <InlineStatus variant="eyebrow" status={level.status.glyph}>
          {level.status.word}
        </InlineStatus>
      ) : null}
      <span className="text-[12px]/[18px] font-bold text-(--text-primary) tabular-nums">{Math.round(percent)}%</span>
    </span>
  );
  const track = (
    <div className={cn("relative", inline ? "min-w-0 flex-1" : "w-full")}>
      <Progress value={percent} status={level.progress} aria-label={label} />
      {[critical, low].map((at) => (
        <span
          key={at}
          aria-hidden
          className="absolute -top-0.5 h-3 w-0.5 -translate-x-1/2 rounded-[1px] bg-(--border-strong)"
          style={{ left: `${at}%` }}
        />
      ))}
    </div>
  );

  return (
    <div
      data-slot="meter"
      data-level={levelName}
      className={cn("flex", inline ? "items-center gap-3" : "flex-col gap-2", className)}
      {...props}
    >
      {inline ? (
        <>
          {labelNode}
          {track}
          {valueNode}
        </>
      ) : (
        <>
          <div className="flex items-center justify-between">
            {labelNode}
            {valueNode}
          </div>
          {track}
        </>
      )}
    </div>
  );
}

export { Meter };
