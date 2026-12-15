import * as React from "react";

import { cn } from "@/lib/utils";
import { InlineStatus } from "@/registry/syncai/ui/inline-status";
import { StatusGlyph, type StatusGlyphStatus } from "@/registry/syncai/ui/status-glyph";

// SyncAI Component Library › Marker (2724:173) and Marker Row (2724:294).
//
// Marker is a labelled rule across a log for the moments that change how the
// rest reads: a new day, an operator takeover, an E-stop, where unread starts.
// Its label is Inline Status's eyebrow type; only Warning and Danger carry a
// glyph and colour, Unread takes the brand. Marker Row is the one-line log
// entry under it: glyph, bold title, detail, time — the title never colours.

const tones = {
  default: { line: "bg-(--border-divider)", text: "text-(--text-secondary)" },
  warning: { line: "bg-(--status-warning-border)", text: "" },
  danger: { line: "bg-(--status-critical-border)", text: "" },
  unread: { line: "bg-(--brand-muted)", text: "text-(--brand-accent)" },
} as const;

export interface MarkerProps extends React.ComponentProps<"div"> {
  status?: keyof typeof tones;
  /** start：標籤靠左，線只在右邊。 */
  align?: "center" | "start";
}

function Marker({ className, status = "default", align = "center", children, ...props }: MarkerProps) {
  const tone = tones[status];
  const line = <span aria-hidden className={cn("h-px flex-1", tone.line)} />;
  const label =
    status === "warning" || status === "danger" ? (
      <InlineStatus variant="eyebrow" status={status} className="shrink-0">
        {children}
      </InlineStatus>
    ) : (
      <span className={cn("shrink-0 text-[12px]/[18px] font-bold tracking-[1.1px] uppercase", tone.text)}>
        {children}
      </span>
    );

  return (
    <div
      role="separator"
      data-slot="marker"
      data-status={status}
      className={cn("flex items-center gap-3", className)}
      {...props}
    >
      {align === "center" ? line : null}
      {label}
      {line}
    </div>
  );
}

export interface MarkerRowProps extends Omit<React.ComponentProps<"div">, "title"> {
  status: StatusGlyphStatus;
  title: React.ReactNode;
  detail?: React.ReactNode;
  /** 時間，例如 22:04:13；可傳 <time>。 */
  time?: React.ReactNode;
}

function MarkerRow({ className, status, title, detail, time, ...props }: MarkerRowProps) {
  return (
    <div
      data-slot="marker-row"
      className={cn("flex items-center gap-2 py-1 text-[12px]/[18px] whitespace-nowrap", className)}
      {...props}
    >
      <StatusGlyph status={status} />
      <span className="font-bold text-(--text-primary)">{title}</span>
      <span className="min-w-0 flex-1 truncate text-(--text-secondary)">{detail}</span>
      {time ? <span className="text-(--text-secondary) tabular-nums">{time}</span> : null}
    </div>
  );
}

export { Marker, MarkerRow };
