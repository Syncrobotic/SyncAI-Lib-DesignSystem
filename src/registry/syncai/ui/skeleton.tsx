import * as React from "react";

import { cn } from "@/lib/utils";

/**
 * Loading placeholder that mirrors a real element's geometry with a tinted
 * fill and a sweeping shimmer highlight, while data is still in flight.
 *
 * Shapes are composed purely via `className` — there is no `shape` prop:
 * - Circle (avatar): `rounded-full size-12`
 * - Text line: `h-4 w-32 rounded-md` (stack a few, varying widths, for a
 *   paragraph)
 * - Block (media/card): `h-24 w-40 rounded-xl`
 *
 * See Figma Components > Skeleton, node 441:6816.
 */
function Skeleton({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="skeleton"
      aria-hidden="true"
      className={cn(
        "relative isolate block shrink-0 overflow-hidden rounded-xl bg-(--skeleton-bg)",
        "after:absolute after:inset-0 after:-translate-x-full after:animate-skeleton-shimmer after:bg-(image:--skeleton-shimmer) after:content-['']",
        className,
      )}
      {...props}
    />
  );
}

export { Skeleton };
