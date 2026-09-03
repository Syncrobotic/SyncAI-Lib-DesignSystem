import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { Check, X } from "lucide-react";

import { cn } from "@/lib/utils";

/* ---------------------------------------------------------------------------
 * Timeline — links asynchronous events, tasks, or a history log in vertical
 * chronological order. Follows the Figma "Timeline" spec (node 492:8053):
 * a single left-hand rail (node + connector) with content flowing to its
 * right, turning a broken log into a single readable story line.
 *
 * Timeline is the bordered/elevated shell (mirrors List's "divided" shell);
 * TimelineItem is one row, composed of an optional TimelineItemLabel (a
 * fixed-width leading column — e.g. a version pill), the rail (node +
 * connector lines), and whatever content the caller passes as children
 * (typically a <TimelineContent>).
 *
 * `status` drives the node's fill/border and swaps in a Check/X glyph:
 *  - done: solid --timeline-done-bg fill with a check mark.
 *  - current: solid `primary` fill with a soft ring — the active/in-progress
 *    step.
 *  - pending (default): a hollow ring — not yet reached.
 *  - error: solid destructive fill with an X mark — a failed/cancelled step.
 *
 * `size` controls the rail's scale: `default` (24px node, used for a
 * narrative/history feed) or `compact` (16px node, no glyph — used for a
 * denser feed like a version/release list, typically paired with
 * `TimelineItemLabel`).
 *
 * The connector rail is two segments — a short fixed-height lead-in above
 * the node and a flexible fill below it — so the node sits at a consistent
 * offset regardless of the previous row's content height. The first item's
 * lead-in and the last item's fill are hidden via `group-first`/`group-last`
 * (Timeline marks each row with `group`), so callers never need to special-
 * case the first/last row themselves (mirrors List's `:not(:last-child)`
 * border trick).
 *
 * Colors come from the shared --card/--card-hairline/primary tokens plus a
 * small set of Timeline-only custom properties (rail line, hollow-node
 * fill/border, done fill) scoped per :root/.dark/.light in globals.css, so
 * Timeline automatically follows the docs' forced `.light`/`.dark` preview-
 * panel scoping without any `dark:` variants.
 * ------------------------------------------------------------------------- */

const timelineVariants = cva("flex w-full flex-col rounded-xl border bg-(--timeline-shell-bg) shadow-[0_2px_4px_0_rgba(0,0,0,0.04)]", {
  variants: {
    variant: {
      default: "border-(--timeline-shell-border) px-6 py-6 sm:px-10",
    },
  },
  defaultVariants: { variant: "default" },
});

export interface TimelineProps extends React.ComponentProps<"ol">, VariantProps<typeof timelineVariants> {}

function Timeline({ className, variant = "default", ...props }: TimelineProps) {
  return (
    <ol
      data-slot="timeline"
      data-variant={variant}
      className={cn(timelineVariants({ variant }), className)}
      {...props}
    />
  );
}

export type TimelineStatus = "done" | "current" | "pending" | "error";

const nodeSizeClass = {
  default: "size-6",
  compact: "size-4",
} as const;

const iconSizeClass = {
  default: "size-3",
  compact: "size-2.5",
} as const;

const leadInHeightClass = {
  default: "h-4",
  compact: "h-1",
} as const;

const nodeStatusClass: Record<TimelineStatus, string> = {
  done: "border-transparent bg-(--timeline-done-bg) text-white",
  current: "border-transparent bg-primary text-primary-foreground ring-[3px] ring-primary/15",
  pending: "border-2 border-(--timeline-node-border) bg-(--timeline-node-bg)",
  error: "border-transparent bg-destructive text-destructive-foreground",
};

export interface TimelineItemProps extends React.ComponentProps<"li"> {
  /** Node fill/glyph — where this step stands relative to "now". */
  status?: TimelineStatus;
  /** Rail scale: `default` (24px, with glyph) or `compact` (16px, dot only). */
  size?: keyof typeof nodeSizeClass;
  /** Fixed-width leading column rendered before the rail (e.g. a version pill). */
  label?: React.ReactNode;
}

function TimelineItem({ className, status = "pending", size = "default", label, children, ...props }: TimelineItemProps) {
  return (
    <li
      data-slot="timeline-item"
      data-status={status}
      data-size={size}
      className={cn("group flex items-stretch", label ? "gap-6" : "gap-4", className)}
      {...props}
    >
      {label ? (
        <TimelineItemLabel size={size} className="pt-0.5">
          {label}
        </TimelineItemLabel>
      ) : null}

      <div data-slot="timeline-rail" className="flex shrink-0 flex-col items-center">
        <span
          data-slot="timeline-connector-lead"
          aria-hidden="true"
          className={cn("w-0.5 shrink-0 bg-(--timeline-connector) group-first:invisible", leadInHeightClass[size])}
        />
        <span
          data-slot="timeline-node"
          className={cn(
            "flex shrink-0 items-center justify-center rounded-full",
            nodeSizeClass[size],
            nodeStatusClass[status],
          )}
        >
          {status === "done" ? <Check className={iconSizeClass[size]} strokeWidth={3} aria-hidden="true" /> : null}
          {status === "error" ? <X className={iconSizeClass[size]} strokeWidth={3} aria-hidden="true" /> : null}
        </span>
        <span
          data-slot="timeline-connector-fill"
          aria-hidden="true"
          className="w-0.5 flex-1 bg-(--timeline-connector) group-last:invisible"
        />
      </div>

      <div data-slot="timeline-item-body" className="min-w-0 flex-1 pb-8">
        {children}
      </div>
    </li>
  );
}

function TimelineItemLabel({
  className,
  size = "default",
  ...props
}: React.ComponentProps<"div"> & { size?: keyof typeof nodeSizeClass }) {
  return (
    <div
      data-slot="timeline-item-label"
      className={cn("flex shrink-0 items-start justify-end", size === "compact" ? "w-20" : "w-auto", className)}
      {...props}
    />
  );
}

function TimelineContent({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="timeline-content" className={cn("flex flex-col gap-4", className)} {...props} />;
}

function TimelineHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="timeline-header"
      className={cn("flex flex-wrap items-center justify-between gap-x-3 gap-y-1", className)}
      {...props}
    />
  );
}

function TimelineTitle({ className, ...props }: React.ComponentProps<"p">) {
  return (
    <p data-slot="timeline-title" className={cn("font-sans text-sm font-bold text-foreground", className)} {...props} />
  );
}

function TimelineTime({ className, ...props }: React.ComponentProps<"p">) {
  return (
    <p
      data-slot="timeline-time"
      className={cn("shrink-0 font-sans text-xs whitespace-nowrap text-muted-foreground", className)}
      {...props}
    />
  );
}

function TimelineDescription({ className, ...props }: React.ComponentProps<"p">) {
  return (
    <p
      data-slot="timeline-description"
      className={cn("text-sm leading-[1.4] text-muted-foreground", className)}
      {...props}
    />
  );
}

export {
  Timeline,
  TimelineItem,
  TimelineItemLabel,
  TimelineContent,
  TimelineHeader,
  TimelineTitle,
  TimelineTime,
  TimelineDescription,
  timelineVariants,
};
