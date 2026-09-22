import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { AlertTriangle, Database, Rocket, Search } from "lucide-react";

import { cn } from "@/lib/utils";

/* ---------------------------------------------------------------------------
 * EmptyState — the structured "no data" guidance component. Follows the
 * Figma "Empty State" spec (node 443:7313): an icon chip + title +
 * description (+ optional action button(s)) that replaces a blank
 * screen/section during a first-use, empty-data, no-search-result, or error
 * moment — reassuring the user and pointing them toward the next step.
 * Reuses the icon-chip/glow visual language already established by the
 * site's `not-found.tsx` (404) page.
 *
 * `variant` picks the semantic scenario (and its default icon + chip tone):
 *  - no-data (default): a view/collection with zero records yet.
 *  - no-results: a search/filter query that matched nothing.
 *  - error: a request or section that failed to load.
 *  - onboarding: a first-use / "get started" prompt.
 *
 * `size` controls the chip/icon/type scale — `lg` for a full-page takeover,
 * `md` for a boxed section (e.g. inside a Card), `sm` for a compact row.
 *
 * `orientation` controls layout direction — `stacked` (icon above content,
 * centered) or `inline` (icon beside content, left-aligned). Defaults to a
 * sensible pairing per `size` but can be overridden independently.
 *
 * Colors come from the shared --foreground/--muted-foreground/--primary/
 * --destructive tokens, so EmptyState automatically follows the docs'
 * forced `.light`/`.dark` preview-panel scoping without any `dark:`
 * variants.
 * ------------------------------------------------------------------------- */

type EmptyStateVariant = "no-data" | "no-results" | "error" | "onboarding";
type EmptyStateSize = "lg" | "md" | "sm";
type EmptyStateOrientation = "stacked" | "inline";

const emptyStateDefaultIcons: Record<EmptyStateVariant, React.ReactNode> = {
  // 862:11756 draws the no-data state with the stacked-disc "data" glyph, not
  // a folder. A component-level slot uses a folder instead, but that is that
  // slot's choice rather than the variant's, so it passes its own.
  "no-data": <Database />,
  "no-results": <Search />,
  error: <AlertTriangle />,
  onboarding: <Rocket />,
};

const orientationBySize: Record<EmptyStateSize, EmptyStateOrientation> = {
  lg: "stacked",
  md: "stacked",
  sm: "inline",
};

const emptyStateRootVariants = cva("flex w-full", {
  variants: {
    orientation: {
      stacked: "flex-col items-center text-center",
      inline: "flex-row items-center text-left",
    },
    // 16 between the tile and the text in all three slots — 862:11757 pads 16
    // above the text, 862:11815 the same, and 862:11793 sits 16 to the right of
    // its tile.
    size: {
      lg: "gap-4",
      md: "gap-4",
      sm: "gap-4",
    },
  },
  defaultVariants: { orientation: "stacked", size: "lg" },
});

const emptyStateIconVariants = cva("flex shrink-0 items-center justify-center", {
  variants: {
    variant: {
      // 862:11755 washes the tile with the glyph's own colour at 10% rather
      // than with the foreground, which is a near-black blue and pulled the
      // whole mark blue with it.
      "no-data": "bg-(--es-tile-bg) text-(--es-glyph)",
      "no-results": "bg-(--es-tile-bg) text-(--es-glyph)",
      error: "bg-destructive/10 text-destructive",
      onboarding: "border border-primary/15 bg-primary/8 text-primary",
    },
    size: {
      lg: "size-20 rounded-xl [&_svg]:size-10",
      md: "size-16 rounded-2xl [&_svg]:size-7",
      sm: "size-12 rounded-xl [&_svg]:size-5",
    },
  },
  defaultVariants: { variant: "no-data", size: "lg" },
});

export interface EmptyStateProps
  extends Omit<React.ComponentProps<"div">, "title">,
    VariantProps<typeof emptyStateRootVariants> {
  /** Semantic scenario — also selects the default icon + chip tone. */
  variant?: EmptyStateVariant;
  /** Overrides the variant's default icon (e.g. a lucide element or custom illustration). */
  icon?: React.ReactNode;
  title: React.ReactNode;
  description?: React.ReactNode;
  /** Primary/secondary action button(s) rendered below the description. */
  actions?: React.ReactNode;
}

function EmptyState({
  className,
  variant = "no-data",
  size = "lg",
  orientation,
  icon,
  title,
  description,
  actions,
  ...props
}: EmptyStateProps) {
  const resolvedSize = size ?? "lg";
  const resolvedOrientation = orientation ?? orientationBySize[resolvedSize];

  return (
    <div
      data-slot="empty-state"
      data-variant={variant}
      data-size={resolvedSize}
      data-orientation={resolvedOrientation}
      className={cn(emptyStateRootVariants({ orientation: resolvedOrientation, size: resolvedSize }), className)}
      {...props}
    >
      <div
        data-slot="empty-state-icon"
        className={cn(emptyStateIconVariants({ variant, size: resolvedSize }))}
        aria-hidden="true"
      >
        {icon ?? emptyStateDefaultIcons[variant]}
      </div>

      <div
        data-slot="empty-state-content"
        className={cn(
          "flex flex-1 flex-col",
          resolvedOrientation === "stacked" ? "items-center text-center" : "items-start text-left",
          // 16 in all three slots now — 862:11757, 862:11793, 862:11815.
          "gap-4",
        )}
      >
        {/* 4 under the full-page title (862:11758), 8 in the other two
            (862:11794, 862:11816). */}
        <div className={cn("flex flex-col", resolvedSize === "lg" ? "gap-1" : "gap-2")}>
          <p
            data-slot="empty-state-title"
            // leading-[normal], the CSS keyword, not Tailwind's leading-normal
            // (1.5): 862:11758 and 862:11794 both set normal, which is ~1.15
            // here. On the Tailwind scale a 20px title took 28 against the
            // file's 23, which is where the content box was running tall.
            // The leading has to come after the size: text-base and text-xl each
            // set a line-height of their own, so a leading written before them
            // is overridden.
            className={cn(
              "font-sans font-bold text-(--es-title-fg)",
              resolvedSize === "sm" ? "text-base" : "text-xl",
              "leading-[normal]",
            )}
          >
            {title}
          </p>
          {description ? (
            <p
              data-slot="empty-state-description"
              className={cn(
                // The stacked slots set 1.5 (862:11760, 21px at 14); the inline
                // one leaves it normal (862:11794), which is where its extra
                // 5px was coming from.
                "text-sm text-(--es-body-fg)",
                resolvedSize === "sm" ? "leading-[normal]" : "leading-normal",
                resolvedSize === "lg" && "max-w-70",
              )}
            >
              {description}
            </p>
          ) : null}
        </div>

        {actions ? (
          <div
            data-slot="empty-state-actions"
            className={cn("flex items-center gap-3", resolvedOrientation === "stacked" && "justify-center")}
          >
            {actions}
          </div>
        ) : null}
      </div>
    </div>
  );
}

export { EmptyState, emptyStateRootVariants, emptyStateIconVariants };
