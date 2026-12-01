"use client"

import * as React from "react"
import dynamic from "next/dynamic"
import { Search } from "lucide-react"
import { Kbd } from "@/registry/syncrobotic/ui/kbd"
import type { SearchEntry } from "./search-index"

let cached: Promise<SearchEntry[]> | undefined
const load = () => (cached ??= fetch("/search-index.json").then((r) => r.json() as Promise<SearchEntry[]>))

const loadDialog = () => import("./site-search-dialog")
// Not drawn until the search first opens; until its chunk arrives (prefetched on hover or focus) nothing shows.
const SiteSearchDialog = dynamic(() => loadDialog().then((m) => m.SiteSearchDialog), {
  ssr: false,
  loading: () => null,
})

/**
 * Search across the site: ⌘K, Ctrl+K or / (outside a text box). Pages, foundation sections, components, blocks and the
 * icon set, from an index written at build time and fetched the first time the search opens (or the button is hovered).
 */
export function SiteSearch() {
  const [open, setOpen] = React.useState(false)
  // Drawn from the first opening on, so it can animate out when it closes.
  const [opened, setOpened] = React.useState(false)
  if (open && !opened) setOpened(true)
  const [index, setIndex] = React.useState<SearchEntry[] | null>(null)

  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const typing =
        e.target instanceof HTMLElement &&
        (e.target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName))
      // `/` gives way to an example that answers it itself: a SearchField on the page takes `/` as its own shortcut, and
      // a component that handled the key (the log viewer's search) has already prevented it. ⌘K and Ctrl+K still open.
      const slash =
        e.key === "/" && !typing && !e.defaultPrevented && !document.querySelector("[data-slot=search-field]")
      if ((e.key === "k" && (e.metaKey || e.ctrlKey)) || slash) {
        e.preventDefault()
        setOpen((o) => !o)
      }
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [])
  React.useEffect(() => {
    if (open && !index) void load().then(setIndex)
  }, [open, index])

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        onPointerEnter={() => void Promise.all([load(), loadDialog()])}
        onFocus={() => void loadDialog()}
        // The name starts with the word on the button (WCAG 2.5.3); the key cap is a hint, not part of the name.
        aria-label="Search the docs"
        aria-keyshortcuts="Meta+K Control+K"
        className="flex size-(--h-md) press items-center justify-center gap-2 rounded-sm text-muted-foreground hover:bg-accent hover:text-foreground md:h-(--h-sm) md:w-auto md:justify-start md:bg-secondary md:pr-2 md:pl-3 md:text-sm"
      >
        <Search aria-hidden="true" className="size-4" />
        <span className="hidden md:inline">Search</span>
        {/* The key cap is drawn by CSS, not written as text: it is a hint beside the name, and text inside the button would
            have to be part of its name (WCAG 2.5.3, label in name). aria-keyshortcuts says the shortcut instead. */}
        <Kbd aria-hidden="true" data-keys="⌘K" className="ml-4 hidden after:content-[attr(data-keys)] md:inline-flex" />
      </button>
      {opened && <SiteSearchDialog open={open} onOpenChange={setOpen} index={index} />}
    </>
  )
}
