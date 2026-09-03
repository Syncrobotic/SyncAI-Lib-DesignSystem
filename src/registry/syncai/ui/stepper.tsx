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
  children?: React.ReactNode;
}

function Stepper({ className, orientation = "horizontal", children, ...props }: StepperProps) {
  return (
    <ol
      data-slot="stepper"
      data-orientation={orientation}
      className={cn("flex w-full", orientation === "horizontal" ? "items-start" : "flex-col", className)}
      {...props}
    >
      {React.Children.map(children, (child) =>
        React.isValidElement<StepperItemProps>(child) ? React.cloneElement(child, { orientation }) : child,
      )}
    </ol>
  );
}

const indicatorStatusClass: Record<StepperStatus, string> = {
  completed: "border border-(--stepper-completed-border) bg-(--stepper-completed-bg) text-(--stepper-completed-fg)",
  current:
    "border border-(--stepper-current-border) bg-(--stepper-current-bg) bg-[image:var(--stepper-current-image)] text-lg font-bold text-white shadow-[0_10px_30px_-10px_rgba(45,36,99,0.4)]",
  upcoming: "border border-(--stepper-upcoming-border) bg-(--stepper-upcoming-bg) text-sm text-(--stepper-upcoming-fg)",
  error: "border-transparent bg-destructive text-destructive-foreground",
};

export interface StepperIndicatorProps extends Omit<React.ComponentPropsWithoutRef<"div">, "onClick"> {
  status: StepperStatus;
  onClick?: () => void;
  disabled?: boolean;
}

function StepperIndicator({ className, status, onClick, disabled, children, ...props }: StepperIndicatorProps) {
  const clickable = Boolean(onClick) && !disabled;
  const glyph =
    status === "completed" ? (
      <Check className="size-4" strokeWidth={3} aria-hidden="true" />
    ) : status === "error" ? (
      <X className="size-4" strokeWidth={3} aria-hidden="true" />
    ) : (
      children
    );
  const indicatorClassName = cn(
    "relative z-10 flex size-10 shrink-0 items-center justify-center rounded-xl font-sans font-bold transition-[filter,box-shadow] duration-200",
    indicatorStatusClass[status],
    clickable && "cursor-pointer hover:brightness-110 focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none",
    onClick && disabled && "cursor-not-allowed opacity-50",
    className,
  );

  if (onClick) {
    return (
      <button
        data-slot="stepper-indicator"
        data-status={status}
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
      aria-current={status === "current" ? "step" : undefined}
      className={indicatorClassName}
      {...props}
    >
      {glyph}
    </div>
  );
}

function StepperConnector({ className, orientation = "horizontal" }: { className?: string; orientation?: StepperOrientation }) {
  return (
    <span
      data-slot="stepper-connector"
      aria-hidden="true"
      className={cn(
        "bg-(--stepper-connector-track) transition-colors duration-300 group-data-[status=completed]:bg-(--stepper-connector-fill)",
        orientation === "horizontal"
          ? "absolute top-5 left-1/2 z-0 h-px w-full group-last:invisible"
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
  disabled?: boolean;
  /** Set automatically by the parent Stepper — not meant to be passed by hand. */
  orientation?: StepperOrientation;
}

function StepperItem({
  className,
  status = "upcoming",
  step,
  onClick,
  disabled,
  orientation = "horizontal",
  children,
  ...props
}: StepperItemProps) {
  return (
    <li
      data-slot="stepper-item"
      data-status={status}
      data-orientation={orientation}
      className={cn(
        "group relative flex",
        orientation === "horizontal" ? "flex-1 flex-col items-center" : "items-start gap-6",
        className,
      )}
      {...props}
    >
      {orientation === "horizontal" ? (
        <>
          <StepperConnector orientation={orientation} />
          <StepperIndicator status={status} onClick={onClick} disabled={disabled}>
            {step}
          </StepperIndicator>
          <div data-slot="stepper-item-body" className="flex flex-col items-center pt-4 text-center">
            {children}
          </div>
        </>
      ) : (
        <>
          <div data-slot="stepper-rail" className="flex shrink-0 flex-col items-center self-stretch">
            <StepperIndicator status={status} onClick={onClick} disabled={disabled}>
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

export {
  Stepper,
  StepperItem,
  StepperIndicator,
  StepperConnector,
  StepperContent,
  StepperTitle,
  StepperDescription,
};
