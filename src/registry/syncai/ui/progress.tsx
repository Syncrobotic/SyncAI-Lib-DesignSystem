"use client";

import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { Progress as ProgressPrimitive } from "radix-ui";

import { cn } from "@/lib/utils";

/* ---------------------------------------------------------------------------
 * Progress — follows the Figma "Progress" spec (node 360:7547).
 *
 * Two independent visualizations share the same semantics (a 0–100 `value`
 * against `max`, or `value={null}`/omitted for an indeterminate state):
 *
 *  - `Progress` (linear): a rounded track + gradient fill bar built on Radix
 *    `Progress.Root`/`Indicator`. `size` controls the track height (the
 *    Figma spec shows sm/md/lg growing from a hairline to a bold bar).
 *  - `CircularProgress` (ring): a size-driven SVG ring that isn't a Radix
 *    primitive (Radix ships no circular visualization) but exposes the same
 *    `role="progressbar"` a11y contract by hand. `showLabel` centers a
 *    percentage readout — in the Figma spec only the `lg` ring has room for
 *    it.
 *
 * Both accept a `status` (default/success/warning/error) that swaps the
 * brand gradient for a flat semantic fill. Colors are read from CSS custom
 * properties scoped per :root/.dark/.light (see globals.css) rather than
 * Tailwind's `dark:` variant, for the same forced-light-preview-panel reason
 * documented on Badge/Skeleton/Avatar.
 * ------------------------------------------------------------------------- */

type ProgressStatus = "default" | "success" | "warning" | "error";

/* ----------------------------------- Linear ----------------------------------- */

const progressTrackVariants = cva(
  "relative w-full overflow-hidden rounded-full bg-(--progress-track) shadow-[inset_0_2px_4px_0_rgba(0,0,0,0.06)]",
  {
    variants: {
      size: {
        sm: "h-1",
        md: "h-2",
        lg: "h-3",
      },
    },
    defaultVariants: { size: "md" },
  },
);

const progressIndicatorVariants = cva(
  [
    "h-full w-full flex-1 rounded-full ease-out",
    // The fill's travel time is a property, not a fixed class, so a caller that
    // drives `value` frame by frame can hand the motion over to itself with
    // --progress-duration: 0ms instead of fighting a transition that is
    // chasing it.
    "transition-transform [transition-duration:var(--progress-duration,500ms)]",
    "data-[state=indeterminate]:w-1/3 data-[state=indeterminate]:animate-progress-indeterminate",
  ].join(" "),
  {
    variants: {
      status: {
        default: "bg-gradient-to-r from-(--progress-fill-from) via-(--progress-fill-via) to-(--progress-fill-to)",
        success: "bg-(--semantic-success)",
        warning: "bg-(--semantic-warning)",
        error: "bg-(--semantic-error)",
      },
      size: {
        sm: "",
        md: "",
        lg: "",
      },
      glow: {
        true: "",
        false: "",
      },
    },
    compoundVariants: [
      { status: "default", glow: true, className: "shadow-[0_0_15px_0_var(--progress-glow)]" },
      // 360:7665 lays a second, wider drop under the large bar on top of the
      // 15px one — the emphasis size glows twice over.
      {
        status: "default",
        glow: true,
        size: "lg",
        className: "drop-shadow-[0_0_10px_var(--progress-glow-strong)]",
      },
    ],
    defaultVariants: { status: "default", glow: false },
  },
);

export interface ProgressProps
  extends Omit<React.ComponentProps<typeof ProgressPrimitive.Root>, "value">,
    VariantProps<typeof progressTrackVariants> {
  value?: number | null;
  /** Flat semantic fill instead of the brand gradient. */
  status?: ProgressStatus;
  /** Adds a soft outer glow to the fill (used for the "in-progress" emphasis size in the Figma spec). */
  glow?: boolean;
}

/** False for the first frame after mount, then true: lets a bar transition in from empty. */
function useEntered() {
  const [entered, setEntered] = React.useState(false);
  React.useEffect(() => {
    const frame = requestAnimationFrame(() => setEntered(true));
    return () => cancelAnimationFrame(frame);
  }, []);
  return entered;
}

function Progress({ className, value, max = 100, size, status = "default", glow = false, ...props }: ProgressProps) {
  const pct = value == null ? 0 : Math.min(100, Math.max(0, (value / max) * 100));
  // Grows in from empty once, on mount, on the same transition later values
  // ride; reduced motion drops it with every other transition.
  const entered = useEntered();

  return (
    <ProgressPrimitive.Root
      data-slot="progress"
      data-status={status}
      value={value}
      max={max}
      className={cn(progressTrackVariants({ size }), className)}
      {...props}
    >
      <ProgressPrimitive.Indicator
        data-slot="progress-indicator"
        className={cn(progressIndicatorVariants({ status, size, glow }))}
        style={value == null ? undefined : { transform: `translateX(-${100 - (entered ? pct : 0)}%)` }}
      />
    </ProgressPrimitive.Root>
  );
}

/* ---------------------------------- Circular ---------------------------------- */

const circularSizeMap = {
  sm: { box: 32, stroke: 3 },
  md: { box: 64, stroke: 6 },
  lg: { box: 128, stroke: 10 },
} as const;

type CircularSize = keyof typeof circularSizeMap;

export interface CircularProgressProps extends Omit<React.ComponentProps<"div">, "aria-valuenow"> {
  value?: number | null;
  max?: number;
  size?: CircularSize;
  status?: ProgressStatus;
  /** Centers a rounded percentage readout — only really legible at `size="lg"`. */
  showLabel?: boolean;
  /** A caption under the readout (799:11636 puts "使用率" there). Needs `showLabel`. */
  caption?: React.ReactNode;
}

function CircularProgress({
  className,
  value,
  max = 100,
  size = "md",
  status = "default",
  showLabel = false,
  caption,
  ...props
}: CircularProgressProps) {
  const gradientId = React.useId();
  const indeterminate = value == null;
  const { box, stroke } = circularSizeMap[size];
  const radius = box / 2 - stroke;
  const circumference = 2 * Math.PI * radius;
  const pct = indeterminate ? 0 : Math.min(100, Math.max(0, (value / max) * 100));
  const offset = indeterminate ? circumference * (2 / 3) : circumference * (1 - pct / 100);

  return (
    <div
      data-slot="circular-progress"
      data-status={status}
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={indeterminate ? undefined : value}
      className={cn("relative inline-flex shrink-0 items-center justify-center", className)}
      style={{ width: box, height: box }}
      {...props}
    >
      <div className={cn(indeterminate && "animate-spin")}>
        <svg width={box} height={box} viewBox={`0 0 ${box} ${box}`} className="-rotate-90">
          <circle cx={box / 2} cy={box / 2} r={radius} strokeWidth={stroke} fill="none" className="stroke-(--progress-track)" />
          <circle
            cx={box / 2}
            cy={box / 2}
            r={radius}
            strokeWidth={stroke}
            fill="none"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            stroke={status === "default" ? `url(#${gradientId})` : undefined}
            className={cn(
              "transition-[stroke-dashoffset] ease-out [transition-duration:var(--progress-duration,500ms)]",
              status === "success" && "stroke-(--semantic-success)",
              status === "warning" && "stroke-(--semantic-warning)",
              status === "error" && "stroke-(--semantic-error)",
            )}
          />
          {status === "default" ? (
            <defs>
              <linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="var(--progress-circular-from)" />
                <stop offset="100%" stopColor="var(--progress-circular-to)" />
              </linearGradient>
            </defs>
          ) : null}
        </svg>
      </div>
      {showLabel && !indeterminate ? (
        // 361:8016 — 24/28 black over a 12/16 caption, both centred in the ring.
        <div className="absolute flex flex-col items-center justify-center">
          <span className="font-sans text-2xl leading-[1.2] font-black text-(--progress-circular-label)">
            {Math.round(pct)}%
          </span>
          {caption ? (
            <span className="font-sans text-xs leading-[1.2] text-(--progress-caption-fg)">{caption}</span>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

export { Progress, CircularProgress, progressTrackVariants, progressIndicatorVariants, useEntered };
