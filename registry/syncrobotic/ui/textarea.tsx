// @syncrobotic/textarea v0.73.0 · update: npx shadcn add @syncrobotic/textarea --overwrite
import * as React from "react"
import { cn } from "@/lib/utils"

/**
 * Multi-line text field. It has Input's edge, focus ring and `aria-invalid` error ring; name it with a Label or a Field.
 */
export function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        "flex min-h-24 w-full rounded-sm bg-card px-3 py-2 text-base ring-1 ring-input transition-shadow duration-(--motion-fast) ease-(--ease-standard) ring-inset on-surface:bg-muted on-surface:ring-0",
        "placeholder:text-muted-foreground disabled:cursor-not-allowed disabled:bg-muted disabled:text-muted-foreground disabled:ring-border aria-invalid:ring-2 aria-invalid:ring-danger",
        className,
      )}
      {...props}
    />
  )
}
