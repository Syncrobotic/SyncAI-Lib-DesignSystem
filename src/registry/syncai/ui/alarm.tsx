import * as React from "react";

import { cn } from "@/lib/utils";
import { Button } from "@/registry/syncai/ui/button";

// SyncAI Component Library › Alarm (2645:435) and Alarm / Severity Pill (2668:56).
//
// An ISA-18.2 alarm row: time first, then a priority bar in a 24 gutter, the
// severity as a pill with its word (colour is never the only cue), the title
// and where it happened. The bar tells the acknowledgement story — solid while
// unacknowledged, dotted once the condition has cleared but nobody has
// acknowledged it, gone once acknowledged. Unacknowledged rows carry a bold
// title and an Acknowledge button; acknowledged ones go regular and grey.

export type AlarmSeverity = "critical" | "warning" | "info";
export type AlarmState = "unacknowledged" | "cleared" | "acknowledged";

const severityVars: Record<AlarmSeverity, string> = {
  critical: "[--alarm-bar:var(--alarm-critical)] [--alarm-pill-bg:var(--alarm-critical-pill-bg)] [--alarm-pill-fg:var(--alarm-critical-pill-fg)]",
  warning: "[--alarm-bar:var(--alarm-warning)] [--alarm-pill-bg:var(--alarm-warning-pill-bg)] [--alarm-pill-fg:var(--alarm-warning-pill-fg)]",
  info: "[--alarm-bar:var(--alarm-info)] [--alarm-pill-bg:var(--alarm-info-pill-bg)] [--alarm-pill-fg:var(--alarm-info-pill-fg)]",
};

const severityWord: Record<AlarmSeverity, string> = { critical: "Critical", warning: "Warning", info: "Info" };

function AlarmSeverityPill({
  severity,
  className,
  children,
  ...props
}: React.ComponentProps<"span"> & {
  /** 嚴重度，決定顏色；字預設是 Critical／Warning／Info，可以用 children 換掉。 */
  severity: AlarmSeverity;
}) {
  return (
    <span
      data-slot="alarm-severity-pill"
      data-severity={severity}
      className={cn(
        severityVars[severity],
        "inline-flex h-6 shrink-0 items-center rounded-full bg-(--alarm-pill-bg) px-3 text-[12px] font-medium whitespace-nowrap text-(--alarm-pill-fg)",
        className,
      )}
      {...props}
    >
      {children ?? severityWord[severity]}
    </span>
  );
}

export interface AlarmProps extends Omit<React.ComponentProps<"div">, "title"> {
  /** 嚴重度：critical、warning、info。 */
  severity: AlarmSeverity;
  /** 處理進度。unacknowledged 是還沒確認；cleared 是狀況已解除但還沒確認；acknowledged 是已確認。 */
  state?: AlarmState;
  /** 發生時間，放在最前面，用等寬數字。 */
  time: React.ReactNode;
  /** 發生了什麼，例如「E-stop triggered on 7F3A」。 */
  title: React.ReactNode;
  /** 在哪裡，例如「Zone A · Dock 2」。 */
  meta?: React.ReactNode;
  /** 右側的狀態字，例如「Cleared 14:40」或「Acknowledged 14:35」。 */
  status?: React.ReactNode;
  /** 按下 Acknowledge 時呼叫。已確認的列不顯示按鈕。 */
  onAcknowledge?: () => void;
  /** Acknowledge 按鈕的字。 */
  acknowledgeLabel?: string;
  /** 嚴重度標籤的字，預設是英文的 Critical／Warning／Info。 */
  severityLabel?: React.ReactNode;
}

function Alarm({
  severity,
  state = "unacknowledged",
  time,
  title,
  meta,
  status,
  onAcknowledge,
  acknowledgeLabel = "Acknowledge",
  severityLabel,
  className,
  ...props
}: AlarmProps) {
  const acknowledged = state === "acknowledged";
  return (
    <div
      data-slot="alarm"
      data-severity={severity}
      data-state={state}
      className={cn(
        severityVars[severity],
        "flex min-h-16 w-full items-center gap-3 rounded-sm border border-(--alarm-border) bg-(--alarm-bg) py-3 pr-4 pl-3",
        className,
      )}
      {...props}
    >
      <span className="shrink-0 text-[13px] font-medium text-(--text-secondary) tabular-nums">{time}</span>
      <span aria-hidden="true" className="flex h-10 w-6 shrink-0 justify-center">
        {state === "unacknowledged" ? <span className="w-1 rounded-full bg-(--alarm-bar)" /> : null}
        {state === "cleared" ? (
          // Dots, not dashes: six beads in the 40 the file draws, each centred in its own sixth.
          <span className="w-1 bg-[radial-gradient(circle,var(--alarm-bar)_1.75px,transparent_2px)] bg-[length:4px_calc(40px/6)] bg-repeat-y" />
        ) : null}
      </span>
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <div className="flex min-w-0 items-center gap-2">
          <AlarmSeverityPill severity={severity}>{severityLabel}</AlarmSeverityPill>
          <p
            className={cn(
              "truncate text-[14px]",
              acknowledged ? "font-normal text-(--text-secondary)" : "font-bold text-(--text-primary)",
            )}
          >
            {title}
          </p>
        </div>
        {meta ? <p className="truncate text-[12px] text-(--text-secondary)">{meta}</p> : null}
      </div>
      {status ? <span className="shrink-0 text-[12px] text-(--text-secondary)">{status}</span> : null}
      {!acknowledged && onAcknowledge ? (
        <Button variant="secondary" size="sm" onClick={onAcknowledge}>
          {acknowledgeLabel}
        </Button>
      ) : null}
    </div>
  );
}

export { Alarm, AlarmSeverityPill };
