import * as React from "react";
import { Check, Clock } from "lucide-react";

import { cn } from "@/lib/utils";

// SyncAI Component Library › Status Glyph — component set 2638:163.
//
// Status as a shape, coloured only when something is wrong: active is a filled
// circle and normal a hollow one, both in the text colour; warning a rounded
// triangle; danger a square; offline a slashed grey circle; none a dashed one
// (not applicable — never a fault). Two work states: waiting is a clock in the
// info colour, done a check in the text colour, never green.
//
// The glyph is aria-hidden; it always travels with a text label.

export type StatusGlyphStatus = "active" | "normal" | "warning" | "danger" | "offline" | "none" | "waiting" | "done";

const tone: Record<StatusGlyphStatus, string> = {
  active: "text-(--text-primary)",
  normal: "text-(--text-primary)",
  warning: "text-(--semantic-warning)",
  danger: "text-(--semantic-error)",
  offline: "text-(--text-tertiary)",
  none: "text-(--text-tertiary)",
  waiting: "text-(--semantic-info)",
  done: "text-(--text-primary)",
};

function Shape({ status }: { status: StatusGlyphStatus }) {
  switch (status) {
    case "waiting":
      return <Clock className="size-4" strokeWidth={2.15} />;
    case "done":
      return <Check className="size-4" strokeWidth={2.15} />;
    default:
      return (
        <svg viewBox="0 0 16 16" fill="none" className="size-4">
          {status === "active" ? <circle cx="8" cy="8" r="5" fill="currentColor" /> : null}
          {status === "normal" ? <circle cx="8" cy="8" r="4.25" stroke="currentColor" strokeWidth="1.5" /> : null}
          {status === "warning" ? (
            // 15 × 13.5 with 1px corners, as the file draws it.
            <path
              d="M7.13 2.5a1 1 0 0 1 1.74 0l6.2 10.75a1 1 0 0 1-.87 1.5H1.8a1 1 0 0 1-.87-1.5Z"
              fill="currentColor"
            />
          ) : null}
          {status === "danger" ? <rect x="3" y="3" width="10" height="10" rx="1.5" fill="currentColor" /> : null}
          {status === "offline" ? (
            <>
              <circle cx="8" cy="8" r="4.25" stroke="currentColor" strokeWidth="1.5" />
              <path d="M4.5 4.5l7 7" stroke="currentColor" strokeWidth="1.5" />
            </>
          ) : null}
          {status === "none" ? (
            <circle cx="8" cy="8" r="4.25" stroke="currentColor" strokeWidth="1.5" strokeDasharray="2 2" />
          ) : null}
        </svg>
      );
  }
}

export interface StatusGlyphProps extends React.ComponentProps<"span"> {
  /** 要畫的狀態。機器狀態：active 實心圓、normal 空心圓、warning 三角、danger 方塊、offline 斜線灰圓、none 虛線圓（不適用，不是故障）。工作狀態：waiting 藍色時鐘、done 勾。圖形對螢幕閱讀器是隱藏的，一定要配文字。 */
  status: StatusGlyphStatus;
}

function StatusGlyph({ className, status, ...props }: StatusGlyphProps) {
  return (
    <span
      data-slot="status-glyph"
      data-status={status}
      aria-hidden="true"
      className={cn("inline-flex size-4 shrink-0", tone[status], className)}
      {...props}
    >
      <Shape status={status} />
    </span>
  );
}

export { StatusGlyph };
