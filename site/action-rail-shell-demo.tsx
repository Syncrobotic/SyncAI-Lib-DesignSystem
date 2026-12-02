"use client"

import * as React from "react"
import { Download, Pencil, SkipForward } from "lucide-react"
import { ActionRailShell } from "@/registry/syncrobotic/blocks/action-rail-shell"
import { ImageGrid, type ImageGridItem } from "@/registry/syncrobotic/ui/image-grid"
import { placeholderPhoto } from "@/stories/placeholder-photos"
import { LogoMark } from "./logo"

const frames: ImageGridItem[] = Array.from({ length: 12 }, (_, i) => {
  const name = `batch-12-${String(i + 1).padStart(3, "0")}.jpg`
  return {
    id: name,
    name,
    src: placeholderPhoto(i + 3, name.replace(".jpg", "")),
    alt: `Warehouse aisle, new frame ${i + 1}`,
  }
})

/** The action-rail shell for the blocks page: a batch of new frames, and the one next step, reviewing their labels. */
export function ActionRailShellDemo() {
  const [backs, setBacks] = React.useState(0)
  const [ran, setRan] = React.useState<string | null>(null)
  // The rail shows each action's key; the page binds them, as a product does. Not while typing or with a modifier.
  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey || (e.target as HTMLElement).closest("input, textarea, [contenteditable]"))
        return
      const action = { r: "Start review", e: "Export labels" }[e.key.toLowerCase()]
      if (action) setRan(action)
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [])
  return (
    <ActionRailShell
      logo={<LogoMark title="" className="size-7" />}
      product="Data console"
      home="#"
      title="Batch 12"
      onBack={() => setBacks((n) => n + 1)}
      step={{
        title: "Review 12 new labels",
        description: "Check the boxes the model drew on the new frames, then send the batch to training.",
      }}
      primary={{ label: "Start review", shortcut: "R", onSelect: () => setRan("Start review") }}
      secondary={[
        { label: "Edit the label set", icon: Pencil },
        { label: "Skip to training", icon: SkipForward },
        { label: "Export labels", icon: Download, shortcut: "E", onSelect: () => setRan("Export labels") },
      ]}
    >
      <div className="flex flex-col gap-4">
        <div className="flex flex-col gap-1">
          <h2 className="text-xl font-bold">12 new frames</h2>
          <p className="text-sm text-muted-foreground">
            Uploaded from camera 2 in Hall B. Press ← or Esc to go back up a level
            {backs > 0 ? ` (pressed ${backs}×)` : ""}.{ran ? ` Ran: ${ran}.` : ""}
          </p>
        </div>
        <ImageGrid label="New frames in batch 12" items={frames} />
      </div>
    </ActionRailShell>
  )
}
