import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

/* ---------------------------------------------------------------------------
 * Spinner — no dedicated Figma frame exists for this component (the Figma
 * file's own component-page side nav lists "Spinner" as a link, same as this
 * site's sidebar, but never builds out a frame for it — see Button's Loading
 * composition, node 41:848, which already inlines a bare spin icon instead).
 * This is an on-brand indeterminate loading indicator built to match the
 * existing ring geometry established by Progress's `CircularProgress`
 * (concentric track + arc, `-rotate-90` start point) at a scale meant for
 * inline/button-sized use rather than a standalone percentage readout.
 *
 * `tone` reads color from `currentColor`, so most tones simply set a text
 * color utility (`text-primary`, `text-muted-foreground`, ...) rather than
 * introducing new scoped custom properties — the one exception is the
 * `LoadingOverlay` scrim, which *is* scoped per :root/.dark/.light for the
 * same forced-light-preview-panel reason documented on Badge/Progress/Card
 * above (see `--spinner-overlay-bg` in globals.css).
 *
 * Reduced motion: the spin animation is the plain Tailwind `animate-spin`
 * utility. It is not special-cased here because `globals.css` already
 * neutralizes every animation's duration/iteration-count under
 * `@media (prefers-reduced-motion: reduce)` (see the block below
 * `--animate-page-enter`), the same blanket rule Progress's indeterminate
 * ring and Skeleton's shimmer already rely on.
 * ------------------------------------------------------------------------- */

const spinnerSizeMap = {
  xs: { box: 14, stroke: 2 },
  sm: { box: 18, stroke: 2 },
  md: { box: 24, stroke: 2.5 },
  lg: { box: 32, stroke: 3 },
  xl: { box: 48, stroke: 4 },
} as const;

type SpinnerSize = keyof typeof spinnerSizeMap;

const spinnerToneVariants = cva("", {
  variants: {
    tone: {
      primary: "text-primary",
      current: "text-current",
      muted: "text-muted-foreground",
      "on-brand": "text-white",
      success: "text-success",
      warning: "text-warning",
      error: "text-destructive",
      info: "text-info",
    },
  },
  defaultVariants: { tone: "primary" },
});

type SpinnerTone = VariantProps<typeof spinnerToneVariants>["tone"];

export interface SpinnerProps extends Omit<React.ComponentProps<"span">, "aria-label"> {
  size?: SpinnerSize;
  tone?: SpinnerTone;
  /** Visible caption rendered next to the ring (e.g. "Uploading…"). When
   *  omitted, `aria-label` (defaulting to "Loading") carries the accessible
   *  name instead — the ring itself is always `aria-hidden`. */
  label?: React.ReactNode;
  "aria-label"?: string;
}

function Spinner({ className, size = "md", tone = "primary", label, "aria-label": ariaLabel, ...props }: SpinnerProps) {
  const { box, stroke } = spinnerSizeMap[size];
  const radius = (box - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const arc = circumference * 0.28;

  return (
    <span
      data-slot="spinner"
      data-size={size}
      data-tone={tone}
      role="status"
      aria-label={label ? undefined : (ariaLabel ?? "Loading")}
      className={cn("inline-flex items-center gap-2", spinnerToneVariants({ tone }), className)}
      {...props}
    >
      <span
        aria-hidden="true"
        className="inline-flex shrink-0 animate-spin"
        style={{ width: box, height: box }}
      >
        {/* `size-full` (rather than no size class) opts this svg out of
            Button's `[&_svg:not([class*='size-'])]:size-4` blanket icon
            sizing when a Spinner is composed directly inside a Button —
            otherwise Button would force every size onto a 16px box. */}
        <svg
          width={box}
          height={box}
          viewBox={`0 0 ${box} ${box}`}
          fill="none"
          className="size-full -rotate-90"
        >
          <circle cx={box / 2} cy={box / 2} r={radius} strokeWidth={stroke} stroke="currentColor" className="opacity-20" />
          <circle
            cx={box / 2}
            cy={box / 2}
            r={radius}
            strokeWidth={stroke}
            stroke="currentColor"
            strokeLinecap="round"
            strokeDasharray={`${arc} ${circumference - arc}`}
          />
        </svg>
      </span>
      {label ? <span className="font-sans text-sm text-current">{label}</span> : null}
    </span>
  );
}

/* ------------------------------------ LoadingOverlay ------------------------------------ */

export interface LoadingOverlayProps extends React.ComponentProps<"div"> {
  /** Whether the scrim + centered spinner render over `children`. */
  loading?: boolean;
  label?: React.ReactNode;
  size?: SpinnerSize;
  tone?: SpinnerTone;
}

function LoadingOverlay({
  className,
  loading = true,
  label,
  size = "lg",
  tone = "primary",
  children,
  ...props
}: LoadingOverlayProps) {
  return (
    <div data-slot="loading-overlay" className={cn("relative", className)} {...props}>
      <div
        aria-hidden={loading || undefined}
        className={cn("transition-opacity duration-200", loading && "pointer-events-none opacity-40 select-none")}
      >
        {children}
      </div>
      {loading ? (
        <div className="absolute inset-0 flex items-center justify-center rounded-[inherit] bg-(--spinner-overlay-bg) backdrop-blur-[1px]">
          <Spinner size={size} tone={tone} label={label} />
        </div>
      ) : null}
    </div>
  );
}

export { Spinner, LoadingOverlay, spinnerToneVariants };
