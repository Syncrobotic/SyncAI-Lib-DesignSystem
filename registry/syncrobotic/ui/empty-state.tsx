// @syncrobotic/empty-state v0.85.0 · update: npx shadcn add @syncrobotic/empty-state --overwrite
import * as React from "react"
import { cn } from "@/lib/utils"
import { IconTile } from "@/registry/syncrobotic/ui/icon-tile"

/**
 * What is missing, why, and the one action that fixes it. `size="md"` (default) for a card or dialog body;
 * `size="sm"` inside a table or list; `variant="overlay"` over a canvas or picture, where the viewport overlay
 * places it.
 */
export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
  size,
  variant = "default",
  className,
  ...props
}: Omit<React.ComponentProps<"div">, "title"> & {
  icon?: React.ElementType
  title: React.ReactNode
  description?: React.ReactNode
  action?: React.ReactNode
  /**
   * `md` (default) for a card or a section; `sm` inside a table, a list or a small panel. An overlay is sm unless set.
   * `"panel"` and `"inline"` are deprecated names for md and sm.
   */
  size?: "sm" | "md" | "panel" | "inline"
  /** `overlay` over a canvas or a picture: no padding of its own, the host's overlay layer places it. */
  variant?: "default" | "overlay"
}) {
  const overlay = variant === "overlay"
  const small = size === "sm" || size === "inline" || (size === undefined && overlay)
  return (
    <div
      data-slot="empty-state"
      // The name the caller passed; with none, the old name while it is deprecated, so an existing selector still matches.
      data-size={size ?? (small ? "inline" : "panel")}
      data-variant={variant ?? "default"}
      className={cn(
        "flex flex-col items-center text-center",
        small ? "gap-2" : "gap-3",
        overlay ? "max-w-sm" : small ? "px-4 py-6" : "px-6 py-8",
        className,
      )}
      {...props}
    >
      {Icon &&
        (small ? (
          <Icon aria-hidden="true" className="size-6 shrink-0 text-muted-foreground" />
        ) : (
          <IconTile variant="muted" size="lg">
            <Icon aria-hidden="true" />
          </IconTile>
        ))}
      <div className="flex flex-col gap-1">
        {/* Centred lines balanced, so a description never ends on one word alone. */}
        <p className={cn("font-medium text-balance text-foreground", small && "text-sm")}>{title}</p>
        {description && <p className="text-sm text-balance wrap-anywhere text-muted-foreground">{description}</p>}
      </div>
      {action}
    </div>
  )
}
