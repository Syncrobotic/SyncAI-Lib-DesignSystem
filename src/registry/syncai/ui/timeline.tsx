import * as React from "react";
import { cva } from "class-variance-authority";
import { Check, X } from "lucide-react";

import { cn } from "@/lib/utils";

/* ---------------------------------------------------------------------------
 * Timeline — links asynchronous events, tasks, or a history log in vertical
 * chronological order. Follows the Figma "Timeline" spec (website 492:8053,
 * library 501:736): a left-hand rail (node + connector) with content flowing
 * to its right, turning a broken log into a single readable story line.
 *
 * Timeline draws no shell. The bordered card around the demos in the file is
 * the preview panel itself (493:8700), not the component, so a Timeline sits
 * directly on whatever surface it is placed on.
 *
 * TimelineItem is one row: an optional TimelineItemLabel (a fixed 80px leading
 * column — e.g. a version pill), the rail, and whatever content the caller
 * passes as children (typically a <TimelineContent>).
 *
 * `status` drives the node:
 *  - done: a solid fill with a check.
 *  - current: a 20% halo around a 10px dot, pinging slowly — the
 *    active/in-progress step.
 *  - pending (default): a 16 hollow ring centred in the 24 the others fill —
 *    not yet reached.
 *  - error: solid destructive with an X — a failed/cancelled step. The file
 *    draws no such state; it is the component's own extension of the set.
 *
 * `size` controls the rail's scale. `default` is the history feed: a 24px node
 * on a rail at least 140 tall, so short and long rows keep the same rhythm
 * (493:8702). `compact` is the version feed (493:8529): the same node when it
 * is the current release, a 16px hollow dot otherwise, and 8 of air before the
 * connector rather than none.
 *
 * The node sits at the top of the rail and the connector runs from its
 * underside to the foot of the row. Rows are flush, so one row's line meets
 * the next row's node and the rail reads as a single line through the feed;
 * the last row's fill is hidden via `group-last` (Timeline marks each row
 * with `group`), so callers never special-case the end.
 *
 * Putting the node at the top is what lines its centre up with the title:
 * both are 24, so both centre on 12. The file instead leads in 16 above the
 * node, which drops it level with the description.
 *
 * Colours come from --timeline-* custom properties scoped per
 * :root/.dark/.light in globals.css, so Timeline follows the docs' forced
 * `.light`/`.dark` preview panels without any `dark:` variants.
 * ------------------------------------------------------------------------- */

function Timeline({ className, ...props }: React.ComponentProps<"ol">) {
  return <ol data-slot="timeline" className={cn("flex w-full flex-col", className)} {...props} />;
}

export type TimelineStatus = "done" | "current" | "pending" | "error";
export type TimelineSize = "default" | "compact";

/* The node is a slot, not the drawing. done, current and error fill it; pending
 * draws a 16 ring inside it — 493:8739 measures 16 across with a 2px stroke,
 * sitting where the 24 the others fill would be, so a step not yet reached
 * reads as lighter without the rail shifting under it. */
const nodeVariants = cva("relative flex shrink-0 items-center justify-center rounded-full", {
  variants: {
    status: {
      done: "bg-(--timeline-done-bg) text-(--timeline-done-fg)",
      // The halo is the slot; the dot is a child, so the two scale together.
      current: "bg-(--timeline-active-halo)",
      pending: "",
      error: "bg-destructive text-destructive-foreground",
    },
    size: {
      default: "size-6",
      compact: "size-6",
    },
  },
  compoundVariants: [
    // 493:8566 — the version rail gives every node but the current one a 16
    // slot, which its own pt-1 then lines up with the 24 one.
    { size: "compact", status: "pending", className: "size-4" },
  ],
  defaultVariants: { status: "pending", size: "default" },
});

export interface TimelineItemProps extends React.ComponentProps<"li"> {
  /** Node fill/glyph — where this step stands relative to "now". */
  status?: TimelineStatus;
  /** Rail scale: `default` (history) or `compact` (version feed). */
  size?: TimelineSize;
  /** Fixed-width leading column rendered before the rail (e.g. a version pill). */
  label?: React.ReactNode;
}

function TimelineItem({
  className,
  status = "pending",
  size = "default",
  label,
  children,
  ...props
}: TimelineItemProps) {
  const compact = size === "compact";

  return (
    <li
      data-slot="timeline-item"
      data-status={status}
      data-size={size}
      // 493:8701 sets 16 between rail and content; 493:8525 sets 24, and that
      // row is the one that carries a label.
      className={cn("group flex items-stretch", label ? "gap-6" : "gap-4", className)}
      {...props}
    >
      {label ? <TimelineItemLabel>{label}</TimelineItemLabel> : null}

      <div
        data-slot="timeline-rail"
        className={cn(
          "flex w-6 shrink-0 flex-col items-center",
          // 493:8702 fixes the history track at 140 so a two-line row and a
          // three-line one keep the same rhythm; min- rather than h- so a row
          // longer than the file's still gets its full connector.
          compact ? "gap-2" : "min-h-[140px]",
          // The last row's line stops at its node; every other row's runs the
          // full height, so the rail reads as one line through the feed.
          // 493:8565 nudges the 16px node down 4 to sit where the 24px one
          // would, which puts the connector at the file's 28.
          compact && status !== "current" && "pt-1",
        )}
      >
        <span data-slot="timeline-node" className={cn(nodeVariants({ status, size }))}>
          {status === "pending" ? (
            <span
              aria-hidden="true"
              className="size-4 rounded-full border-2 border-(--timeline-node-border) bg-(--timeline-node-bg)"
            />
          ) : null}
          {status === "done" ? <Check className="size-3" strokeWidth={2} aria-hidden="true" /> : null}
          {status === "error" ? <X className="size-3" strokeWidth={2} aria-hidden="true" /> : null}
          {status === "current" ? (
            <>
              {/* The step in progress pings, so it reads as live rather than as
                  one more dot. Hidden outright under reduced motion — leaving
                  it un-animated would just double the halo. */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 animate-timeline-ping rounded-full bg-(--timeline-active-dot) motion-reduce:hidden"
              />
              <span aria-hidden="true" className="relative size-2.5 rounded-full bg-(--timeline-active-dot)" />
            </>
          ) : null}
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

function TimelineItemLabel({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="timeline-item-label"
      // 493:8526 — a fixed 80 column, its pill pushed to the right edge.
      className={cn("flex w-20 shrink-0 flex-col items-end", className)}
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
      className={cn("flex w-full flex-wrap items-center justify-between gap-x-3 gap-y-1", className)}
      {...props}
    />
  );
}

function TimelineTitle({ className, ...props }: React.ComponentProps<"p">) {
  return (
    <p
      data-slot="timeline-title"
      // leading-6: the title's line is what the node is centred against, so it
      // matches the 24 the node measures. The version feed's own titles
      // already sit on 24, which is why its nodes were aligned and the
      // history feed's were 18 low.
      className={cn("font-sans text-sm leading-6 font-bold text-(--timeline-title-fg)", className)}
      {...props}
    />
  );
}

function TimelineTime({ className, ...props }: React.ComponentProps<"p">) {
  return (
    <p
      data-slot="timeline-time"
      // The file sets the history stamp at 12 and the version one at 13 for the
      // same "when did this happen" line — drift, not a decision. Both take 12,
      // which is the scale's own step and lands on an even 16 of leading.
      className={cn("shrink-0 font-sans text-xs whitespace-nowrap text-(--timeline-time-fg)", className)}
      {...props}
    />
  );
}

function TimelineDescription({ className, ...props }: React.ComponentProps<"p">) {
  return (
    <p
      data-slot="timeline-description"
      // Same story: the file runs the history description at 1.4 and the
      // changelog body at 1.5, both 14px. One leading for both, stated in
      // pixels so it lands on 20 rather than 1.4's 19.6 or 1.5's 21.
      className={cn("text-sm leading-5 text-(--timeline-body-fg)", className)}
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
  nodeVariants as timelineNodeVariants,
};
