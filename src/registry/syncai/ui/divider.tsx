import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { Separator as SeparatorPrimitive } from "radix-ui";

import { cn } from "@/lib/utils";

const dividerVariants = cva("shrink-0 bg-(--divider-color)", {
  variants: {
    orientation: {
      horizontal: "h-px w-full",
      vertical: "h-full w-px",
    },
    weight: {
      sm: "",
      md: "",
      lg: "",
    },
  },
  compoundVariants: [
    // Structural weight (Figma Components > Divider, node 118:3268):
    // Small = 1px, Medium = 2px, Large = 4px, applied to whichever
    // dimension carries the line's thickness for the given orientation.
    { orientation: "horizontal", weight: "sm", className: "h-px" },
    { orientation: "horizontal", weight: "md", className: "h-0.5" },
    { orientation: "horizontal", weight: "lg", className: "h-1" },
    { orientation: "vertical", weight: "sm", className: "w-px" },
    { orientation: "vertical", weight: "md", className: "w-0.5" },
    { orientation: "vertical", weight: "lg", className: "w-1" },
  ],
  defaultVariants: { orientation: "horizontal", weight: "sm" },
});

export interface DividerProps
  extends Omit<React.ComponentProps<typeof SeparatorPrimitive.Root>, "decorative" | "orientation">,
    Pick<VariantProps<typeof dividerVariants>, "weight"> {
  /** Purely visual (default) vs. a semantic separator exposed to assistive tech. */
  decorative?: boolean;
  /** Line orientation. Defaults to horizontal. */
  orientation?: "horizontal" | "vertical";
  /** Label alignment for the "with text" variant. Ignored when there are no children. */
  align?: "start" | "center" | "end";
}

function Divider({
  className,
  orientation = "horizontal",
  weight = "sm",
  decorative = true,
  align = "center",
  children,
  ...props
}: DividerProps) {
  // "With label / with text" variant — two line segments flanking a
  // centered/left/right-aligned label. Only meaningful for the horizontal
  // orientation (a labeled vertical rule has no established layout here).
  if (children != null && orientation === "horizontal") {
    return (
      <div
        data-slot="divider"
        data-with-label="true"
        role="separator"
        aria-orientation="horizontal"
        className={cn("flex w-full items-center gap-4", className)}
      >
        {align !== "start" && (
          <SeparatorPrimitive.Root
            decorative
            orientation="horizontal"
            className={cn(dividerVariants({ orientation: "horizontal", weight }), "flex-1")}
          />
        )}
        <span className="shrink-0 font-sans text-xs font-medium whitespace-nowrap text-muted-foreground">
          {children}
        </span>
        {align !== "end" && (
          <SeparatorPrimitive.Root
            decorative
            orientation="horizontal"
            className={cn(dividerVariants({ orientation: "horizontal", weight }), "flex-1")}
          />
        )}
      </div>
    );
  }

  return (
    <SeparatorPrimitive.Root
      data-slot="divider"
      orientation={orientation ?? "horizontal"}
      decorative={decorative}
      className={cn(dividerVariants({ orientation, weight }), className)}
      {...props}
    />
  );
}

export { Divider, dividerVariants };
