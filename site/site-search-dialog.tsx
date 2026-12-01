"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/registry/syncrobotic/ui/command"
import type { SearchEntry } from "./search-index"

const order: SearchEntry["group"][] = ["Pages", "Foundations", "Components", "Blocks", "Icons"]
const fold = (t: string) =>
  t
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim()

/**
 * Every word must appear (fuzzy letter-skipping found "Accessibility" for "fleet table"). The title outranks the text:
 * exact, then starting with the query, then containing every word. Then the description, which says what the thing is:
 * its first sentence first ("A level within a known range, like battery…" is the Meter), then the rest of it, and last
 * the words it is also found by (uses, group, address), where "battery" is only an example of something else.
 */
export function score(e: SearchEntry, q: string) {
  const words = q.split(" ")
  const title = fold(e.title)
  const squashed = title.replace(/ /g, "")
  const hint = fold(e.hint ?? "")
  const lead = fold((e.hint ?? "").split(/(?<=[.:;])\s/)[0])
  const rest = fold(`${e.text ?? ""} ${e.href}`)
  if (!words.every((w) => title.includes(w) || squashed.includes(w) || hint.includes(w) || rest.includes(w))) return 0
  if (title === q || squashed === q.replace(/ /g, "")) return 100
  if (title.startsWith(q) || squashed.startsWith(q.replace(/ /g, ""))) return 80
  if (words.every((w) => title.includes(w))) return 60
  if (words.some((w) => title.includes(w))) return 40
  if (words.every((w) => lead.includes(w))) return 30
  if (words.every((w) => hint.includes(w))) return 25
  return 20
}

// Most of the index is icons; cap each group so a broad word does not bury the rest.
const cap: Record<SearchEntry["group"], number> = { Pages: 5, Foundations: 6, Components: 8, Blocks: 6, Icons: 8 }
/** The search's dialog, loaded the first time the search opens (site/site-search.tsx), so cmdk is not in every page's scripts. */
export function SiteSearchDialog({
  open,
  onOpenChange,
  index,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  index: SearchEntry[] | null
}) {
  const router = useRouter()
  const [query, setQuery] = React.useState("")
  const go = (href: string) => {
    onOpenChange(false)
    setQuery("")
    router.push(href)
  }
  // With nothing typed, the pages and foundations to start from; the rest (sections, every component, block and icon)
  // once a word narrows them.
  const q = fold(query)
  const shown = q
    ? (index ?? [])
        .map((e) => ({ e, s: score(e, q) }))
        .filter((x) => x.s > 0)
        .sort((a, b) => b.s - a.s)
        .map((x) => x.e)
    : (index ?? []).filter((e) => e.group === "Pages" || (e.group === "Foundations" && !e.href.includes("#")))
  // Groups in the order of their best hit, so the best match is first whatever kind it is.
  const groupOrder = q ? [...new Set(shown.map((e) => e.group))] : order

  return (
    <CommandDialog
      open={open}
      onOpenChange={onOpenChange}
      title="Search the docs"
      description="Components, blocks, foundations and icons"
      shouldFilter={false}
    >
      <CommandInput value={query} onValueChange={setQuery} placeholder="Search components, blocks, rules, icons" />
      <CommandList>
        <CommandEmpty>
          {(query) =>
            index ? `Nothing matches “${query}”. Try a component, a rule or an icon's meaning.` : "Loading…"
          }
        </CommandEmpty>
        {groupOrder.map((g) => {
          const list = shown.filter((e) => e.group === g).slice(0, cap[g])
          if (list.length === 0) return null
          return (
            <CommandGroup key={g} heading={g}>
              {list.map((e) => (
                <CommandItem key={e.href} value={e.href} onSelect={() => go(e.href)}>
                  <span className="flex min-w-0 flex-col">
                    <span className="truncate">{e.title}</span>
                    {e.hint && <span className="truncate text-xs text-muted-foreground">{e.hint}</span>}
                  </span>
                </CommandItem>
              ))}
            </CommandGroup>
          )
        })}
      </CommandList>
    </CommandDialog>
  )
}
