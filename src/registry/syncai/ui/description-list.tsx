import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

/* ---------------------------------------------------------------------------
 * DescriptionList — a structured, read-only key/value data display. Follows
 * the Figma "Description List" spec (node 372:8612): a semantic `<dl>` for
 * surfacing one or more title/content pairs, usually appearing in groups,
 * with strict alignment guides and a tight visual hierarchy — tuned for
 * high readability and fast scanning in compact layouts.
 *
 * `variant` controls how each term/detail pair is arranged:
 *  - horizontal (default): term and detail share a row, separated by a
 *    hairline divider — a compact "spec sheet" read top-to-bottom. Pair the
 *    row with `justify-start` + a fixed-width DescriptionTerm className to
 *    get a left-aligned label column instead of the default edge-to-edge
 *    spread.
 *  - vertical: term stacks above detail, full width, no divider — for
 *    longer detail values that may wrap onto multiple lines.
 *  - grid: term/detail pairs arranged into a responsive 3-column grid — for
 *    a denser block of short, homogeneous facts (e.g. model parameters).
 *
 * Colors come from the shared --muted-foreground/--foreground/--border
 * tokens (see globals.css), so DescriptionList automatically follows the
 * docs' forced `.light`/`.dark` preview-panel scoping without any `dark:`
 * variants.
 * ------------------------------------------------------------------------- */

const descriptionListVariants = cva("flex w-full flex-col", {
  variants: {
    variant: {
      horizontal: "gap-4",
      vertical: "gap-8",
      grid: "grid grid-cols-1 gap-x-8 gap-y-8 sm:grid-cols-3",
    },
  },
  defaultVariants: { variant: "horizontal" },
});

export interface DescriptionListProps
  extends React.ComponentProps<"dl">,
    VariantProps<typeof descriptionListVariants> {}

function DescriptionList({ className, variant = "horizontal", ...props }: DescriptionListProps) {
  return (
    <dl
      data-slot="description-list"
      data-variant={variant}
      className={cn(descriptionListVariants({ variant }), className)}
      {...props}
    />
  );
}

const descriptionItemVariants = cva("", {
  variants: {
    variant: {
      // 372:8708 — 13px below the text and a rule under every row, the last
      // one included; it had been dropping the final rule and its padding.
      horizontal: "flex items-center justify-between gap-4 border-b border-(--dl-rule) pb-[13px]",
      vertical: "flex flex-col items-start gap-2",
      grid: "flex flex-col items-start gap-2",
    },
  },
  defaultVariants: { variant: "horizontal" },
});

export interface DescriptionItemProps
  extends React.ComponentProps<"div">,
    VariantProps<typeof descriptionItemVariants> {}

/** Wraps one DescriptionTerm/DescriptionDetails pair, providing the row/stack layout for its parent's `variant`. */
function DescriptionItem({ className, variant = "horizontal", ...props }: DescriptionItemProps) {
  return (
    <div
      data-slot="description-item"
      data-variant={variant}
      className={cn(descriptionItemVariants({ variant }), className)}
      {...props}
    />
  );
}

function DescriptionTerm({ className, ...props }: React.ComponentProps<"dt">) {
  return (
    <dt
      data-slot="description-term"
      // No uppercase transform: the term shows the string it was given, so what
      // is written in the source is what appears. The file sets these all-caps,
      // but a caller wanting that can type it that way.
      className={cn("text-sm font-bold tracking-[1.5px] text-(--dl-term-fg)", className)}
      {...props}
    />
  );
}

function DescriptionDetails({ className, ...props }: React.ComponentProps<"dd">) {
  return (
    <dd
      data-slot="description-details"
      className={cn("text-base tracking-[0.08px] text-(--dl-detail-fg)", className)}
      {...props}
    />
  );
}

/**
 * The 6px marker 372:8722 sets before the latency reading. On its own now: the
 * file also two-tones some values, brand-colouring the trailing half, but that
 * left a list where some entries were coloured and some were not, so the
 * colouring is gone and every detail reads the same.
 */
function DescriptionDot({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="description-dot"
      aria-hidden="true"
      className={cn("mr-2 inline-block size-1.5 shrink-0 rounded-full bg-(--dl-accent-fg) align-middle", className)}
      {...props}
    />
  );
}

export {
  DescriptionList,
  DescriptionItem,
  DescriptionTerm,
  DescriptionDetails,
  DescriptionDot,
  descriptionListVariants,
  descriptionItemVariants,
};
