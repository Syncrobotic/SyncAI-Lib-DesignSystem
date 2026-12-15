import * as React from "react";
import { Check, X } from "lucide-react";

import { cn } from "@/lib/utils";

/* ---------------------------------------------------------------------------
 * Stepper — guides a user through a multi-step task in a fixed order,
 * carving a large form or a fiddly process into discrete stages with clear
 * progress feedback. Follows the Figma "Stepper" spec (node 362:8048): a
 * 40px rounded-square node per step, connected by a line whose fill/track
 * split reads as "how far along am I", not a percentage. Unlike Progress,
 * Stepper's whole point is the node/status transition, not a continuous
 * bar — it typically drives flow control and screen switching.
 *
 * `Stepper` is the list shell — `orientation` (`horizontal` default or
 * `vertical`) is cloned onto every direct `StepperItem` child so callers
 * never repeat it per item. (A React Context would normally do this job,
 * but Stepper — like Timeline — is a plain presentational primitive with
 * no client-side state, so it stays a Server Component; `createContext`
 * would force a `"use client"` boundary the caller doesn't need.)
 *
 * `StepperItem` is one step: an indicator (node) plus whatever body content
 * the caller passes as children (typically a `StepperContent` with a
 * `StepperTitle`/`StepperDescription`, but any node works — the vertical
 * demo embeds a whole progress-bar panel under the "current" step).
 *
 * `status` drives the node's fill/border/glyph:
 *  - completed: soft brand-tinted fill + border, Check glyph.
 *  - current: solid brand gradient fill, the step number, `aria-current="step"`.
 *  - upcoming (default): a near-invisible outline, the step number, muted.
 *  - error: solid `--destructive` fill, an X glyph (same treatment as
 *    Timeline's error state — not part of the Figma spec but kept for
 *    parity with a failed/blocked step).
 *
 * The connector between two nodes isn't a static per-item prop — it reads
 * the *previous* node's status live via `group-data-[status=completed]`
 * (the previous `StepperItem` carries `.group`), so it lights up the moment
 * that step completes without the caller having to compute "is this segment
 * done" by hand. Hidden on the last item via `group-last:invisible` (mirrors
 * Timeline's first/last connector trick) so callers never special-case the
 * last row.
 *
 * Passing `onClick` to a `StepperItem` renders its indicator as a real
 * `<button>` (focus ring, hover brighten, `disabled` support) instead of a
 * plain `<div>` — the common "let users jump back to a completed step" UX.
 *
 * Colors come from a small set of Stepper-only custom properties (node
 * fill/border per status, connector fill/track, title fg per status) scoped
 * per :root/.dark/.light in globals.css, so Stepper automatically follows
 * the docs' forced `.light`/`.dark` preview-panel scoping without any
 * `dark:` variants — same reasoning as Timeline.
 * ------------------------------------------------------------------------- */

export type StepperStatus = "completed" | "current" | "upcoming" | "error";
export type StepperOrientation = "horizontal" | "vertical";

export interface StepperProps extends Omit<React.ComponentProps<"ol">, "children"> {
  /** Layout axis — cloned onto every direct StepperItem child. */
  orientation?: StepperOrientation;
  /** Where each item's label sits relative to its node in a horizontal flow.
   *  Cloned onto the children the same way. */
  labelPlacement?: "beside" | "below";
  children?: React.ReactNode;
}

function Stepper({ className, orientation = "horizontal", labelPlacement = "beside", children, ...props }: StepperProps) {
  return (
    <ol
      data-slot="stepper"
      data-orientation={orientation}
      className={cn(
        "flex w-full",
        orientation === "horizontal" ? (labelPlacement === "below" ? "items-start" : "items-center") : "flex-col",
        className,
      )}
      {...props}
    >
      {React.Children.map(children, (child) =>
        React.isValidElement<StepperItemProps>(child) ? React.cloneElement(child, { orientation, labelPlacement }) : child,
      )}
    </ol>
  );
}

/* Each status carries its own fill, the lighter one it takes under the
 * pointer and the deeper one it takes pressed, plus the colour its focus ring
 * is drawn in — which 1456:406 makes the node's own fill rather than a shared
 * accent. They go through --stepper-ring-* so the one shared focus rule can
 * read them. */
const indicatorStatusClass: Record<StepperStatus, string> = {
  completed:
    "bg-(--stepper-completed-bg) text-(--stepper-completed-fg) [--stepper-ring:var(--stepper-completed-bg)]",
  current: "bg-(--stepper-current-bg) text-(--stepper-current-fg) [--stepper-ring:var(--stepper-current-bg)]",
  upcoming:
    "border border-(--stepper-upcoming-border) bg-(--stepper-upcoming-bg) text-(--stepper-upcoming-fg) [--stepper-ring:var(--stepper-upcoming-border)]",
  error: "bg-destructive text-destructive-foreground [--stepper-ring:var(--destructive)]",
};

/** The fills a pointer brings out, only where the file draws them. */
const indicatorInteractiveClass: Record<StepperStatus, string> = {
  completed: "hover:bg-(--stepper-completed-bg-hover) active:bg-(--stepper-completed-bg-active)",
  current: "hover:bg-(--stepper-current-bg-hover) active:bg-(--stepper-current-bg-active)",
  upcoming: "",
  error: "",
};

/** The file's "Selected" row: the step you are looking at, held at the deeper
 *  fill rather than flashed there by a press. It is an interaction, not a
 *  state — a selected step keeps whatever progress it had. */
const indicatorSelectedClass: Record<StepperStatus, string> = {
  completed: "bg-(--stepper-completed-bg-active)",
  current: "bg-(--stepper-current-bg-active)",
  upcoming: "",
  error: "",
};

export interface StepperIndicatorProps extends Omit<React.ComponentPropsWithoutRef<"div">, "onClick"> {
  status: StepperStatus;
  onClick?: () => void;
  disabled?: boolean;
  /** The step being looked at — the file's "Selected" interaction. */
  selected?: boolean;
}

function StepperIndicator({ className, status, onClick, disabled, selected, children, ...props }: StepperIndicatorProps) {
  const clickable = Boolean(onClick) && !disabled;
  const glyph =
    status === "completed" ? (
      <Check className="size-4" strokeWidth={2.5} aria-hidden="true" />
    ) : status === "error" ? (
      <X className="size-4" strokeWidth={3} aria-hidden="true" />
    ) : (
      children
    );
  const indicatorClassName = cn(
    // 1449:26 — a 32 box on an 8 radius, not the 40 on 12 this had.
    "relative z-10 flex size-8 shrink-0 items-center justify-center rounded-sm font-sans text-sm font-bold transition-[background-color,box-shadow] duration-200",
    indicatorStatusClass[status],
    selected && indicatorSelectedClass[status],
    clickable && [
      "cursor-pointer",
      indicatorInteractiveClass[status],
      // The ring is the node's own colour, set off from it by the surface it
      // sits on — 1450:46 draws that gap rather than a halo.
      "focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--focus-outline)",
    ],
    onClick && disabled && "cursor-not-allowed opacity-50",
    className,
  );

  if (onClick) {
    return (
      <button
        data-slot="stepper-indicator"
        data-status={status}
        data-selected={selected || undefined}
        type="button"
        aria-current={status === "current" ? "step" : undefined}
        onClick={onClick}
        disabled={disabled}
        className={indicatorClassName}
        {...(props as React.ComponentPropsWithoutRef<"button">)}
      >
        {glyph}
      </button>
    );
  }

  return (
    <div
      data-slot="stepper-indicator"
      data-status={status}
      data-selected={selected || undefined}
      aria-current={status === "current" ? "step" : undefined}
      className={indicatorClassName}
      {...props}
    >
      {glyph}
    </div>
  );
}

function StepperConnector({
  className,
  orientation = "horizontal",
}: {
  className?: string;
  /** `inline` is the horizontal flow's label-beside form, where the line is a
   *  sibling filling what is left of the row rather than an overlay. */
  orientation?: StepperOrientation | "inline";
}) {
  return (
    <span
      data-slot="stepper-connector"
      aria-hidden="true"
      className={cn(
        // 1449:75 gives the line the status of the step it leaves, all three
        // of them: green out of a finished step, the accent out of the one in
        // progress, and the faint track only ahead of both. It is 2px, not a
        // hairline.
        "bg-(--stepper-line-upcoming) transition-colors duration-300",
        "group-data-[status=completed]:bg-(--stepper-line-completed) group-data-[status=current]:bg-(--stepper-line-current)",
        orientation === "horizontal"
          ? // The line stops clear of both nodes rather than running under
            // them: 1596:11888 leaves 30 between a node's edge and the line,
            // and the node is 32, so it starts 46 past the centre and ends 46
            // before the next one — measured from the centre, so the gap holds
            // whatever width the item takes.
            "absolute top-4 left-[calc(50%+46px)] z-0 h-0.5 w-[calc(100%-92px)] -translate-y-px group-last:invisible"
          : orientation === "inline"
            ? // Beside the label, the line is a sibling filling what is left of
              // the row, with air at both ends (1032:11695).
              "z-0 mr-3 ml-4 h-0.5 flex-1 group-last:hidden"
            : "z-0 w-0.5 flex-1 group-last:invisible",
        className,
      )}
    />
  );
}

export interface StepperItemProps extends Omit<React.ComponentProps<"li">, "onClick"> {
  /** Node fill/border/glyph — where this step stands in the flow. */
  status?: StepperStatus;
  /** Step number (or custom node) shown for `current`/`upcoming` — ignored for `completed`/`error`, which render a glyph. */
  step: React.ReactNode;
  /** Presence makes the indicator a real, focusable `<button>` (jump back to a completed step). */
  onClick?: () => void;
  /** 節點按鈕的可及名稱。
   *
   *  completed 與 error 這兩個狀態畫的是圖示而不是 `step`，所以可點的節點會變成
   *  一顆沒有名字的按鈕 —— 讀螢幕的人只聽得到「按鈕」。標題在隔壁的
   *  StepperTitle 裡，元件讀不到，只能由呼叫端給。不可點的節點不需要。 */
  indicatorLabel?: string;
  disabled?: boolean;
  /** The step being looked at. Progress is `status`; this is which one has
   *  focus of attention, and the two move independently. */
  selected?: boolean;
  /** Set automatically by the parent Stepper — not meant to be passed by hand. */
  orientation?: StepperOrientation;
  /** Where the label sits relative to the node in a horizontal flow. The file
   *  draws both: beside it in "01. Horizontal" (1032:11695) and under it in
   *  "02. Vertical" (1596:11888), which names the item's own axis rather than
   *  the flow's. Ignored when the flow itself is vertical. */
  labelPlacement?: "beside" | "below";
}

function StepperItem({
  className,
  status = "upcoming",
  step,
  onClick,
  indicatorLabel,
  disabled,
  selected,
  orientation = "horizontal",
  labelPlacement = "beside",
  children,
  ...props
}: StepperItemProps) {
  const below = orientation === "horizontal" && labelPlacement === "below";
  return (
    <li
      data-slot="stepper-item"
      data-status={status}
      data-orientation={orientation}
      data-label={orientation === "horizontal" ? labelPlacement : undefined}
      className={cn(
        "group relative flex",
        orientation === "horizontal"
          ? below
            ? "flex-1 flex-col items-center"
            : // The last item has no line to stretch, so it sizes to its own
              // label instead of taking an equal share of the row.
              "min-w-0 flex-1 items-center gap-3 last:flex-none"
          : "items-start gap-6",
        className,
      )}
      {...props}
    >
      {orientation === "horizontal" ? (
        below ? (
          <>
            <StepperConnector orientation={orientation} />
            <StepperIndicator
              status={status}
              onClick={onClick}
              disabled={disabled}
              selected={selected}
              aria-label={indicatorLabel}
            >
              {step}
            </StepperIndicator>
            <div data-slot="stepper-item-body" className="flex flex-col items-center pt-2 text-center">
              {children}
            </div>
          </>
        ) : (
          <>
            <StepperIndicator
              status={status}
              onClick={onClick}
              disabled={disabled}
              selected={selected}
              aria-label={indicatorLabel}
            >
              {step}
            </StepperIndicator>
            {/* The label sits between the node and the line, so the connector
                is a flex sibling here rather than an absolute overlay. */}
            <div data-slot="stepper-item-body" className="shrink-0">
              {children}
            </div>
            <StepperConnector orientation="inline" />
          </>
        )
      ) : (
        <>
          <div data-slot="stepper-rail" className="flex shrink-0 flex-col items-center self-stretch">
            <StepperIndicator
              status={status}
              onClick={onClick}
              disabled={disabled}
              selected={selected}
              aria-label={indicatorLabel}
            >
              {step}
            </StepperIndicator>
            <StepperConnector orientation={orientation} />
          </div>
          <div data-slot="stepper-item-body" className="min-w-0 flex-1 pt-1 pb-10 group-last:pb-0">
            {children}
          </div>
        </>
      )}
    </li>
  );
}

function StepperContent({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="stepper-content" className={cn("flex flex-col gap-1", className)} {...props} />;
}

function StepperTitle({ className, ...props }: React.ComponentProps<"p">) {
  return (
    <p
      data-slot="stepper-title"
      className={cn(
        "font-sans text-sm font-bold text-(--stepper-title-upcoming-fg)",
        "group-data-[status=completed]:text-(--stepper-title-completed-fg)",
        "group-data-[status=current]:text-(--stepper-title-current-fg)",
        "group-data-[status=error]:text-destructive",
        className,
      )}
      {...props}
    />
  );
}

function StepperDescription({ className, ...props }: React.ComponentProps<"p">) {
  return (
    <p data-slot="stepper-description" className={cn("text-xs leading-[1.4] text-muted-foreground", className)} {...props} />
  );
}

export interface StepProgressProps extends Omit<React.ComponentProps<"div">, "title"> {
  /** What the current step is called. */
  title: React.ReactNode;
  /** The current step, counted from 1. */
  step: number;
  total: number;
  /** A hint at what comes after, on the right of the title row. */
  next?: React.ReactNode;
}

/** 2436:89 Step Progress / App — the compact app stepper: title, a step count,
 *  a next-step hint and one bar segment per step. Done segments sit at 45% of
 *  the current one; upcoming ones are a faint track. */
function StepProgress({ className, title, step, total, next, ...props }: StepProgressProps) {
  return (
    <div data-slot="step-progress" className={cn("flex flex-col gap-2 px-4 pt-4 pb-3", className)} {...props}>
      <div className="flex items-center justify-between gap-4">
        <div className="flex min-w-0 items-center gap-2">
          <p className="truncate text-[14px]/[17px] font-bold text-(--text-primary)">{title}</p>
          <span className="shrink-0 rounded-full bg-(--stp-app-counter-bg) px-2 text-[12px]/[17px] font-medium text-(--stp-app-counter-fg) tabular-nums">
            {step}/{total}
          </span>
        </div>
        {next ? <p className="shrink-0 text-[12px]/[16px] text-(--text-secondary)">{next}</p> : null}
      </div>
      <div
        role="progressbar"
        aria-valuemin={1}
        aria-valuemax={total}
        aria-valuenow={step}
        aria-valuetext={`${step} / ${total}`}
        className="flex gap-1"
      >
        {Array.from({ length: total }, (_, i) => (
          <span
            key={i}
            data-state={i + 1 < step ? "done" : i + 1 === step ? "current" : "upcoming"}
            className="h-1 min-w-px flex-1 rounded-full bg-(--stp-app-upcoming) data-[state=current]:bg-(--stp-app-current) data-[state=done]:bg-(--stp-app-done)"
          />
        ))}
      </div>
    </div>
  );
}

export {
  StepProgress,
  Stepper,
  StepperItem,
  StepperIndicator,
  StepperConnector,
  StepperContent,
  StepperTitle,
  StepperDescription,
};
