// @syncrobotic/autocomplete v0.85.0 · update: npx shadcn add @syncrobotic/autocomplete --overwrite
"use client"

import * as React from "react"
import { Check, ChevronDown, X } from "lucide-react"
import { cn } from "@/lib/utils"
import { useDebouncedCallback } from "@/registry/syncrobotic/hooks/use-debounce"
import { useField } from "@/registry/syncrobotic/ui/field"
import { Popover, PopoverAnchor, PopoverContent } from "@/registry/syncrobotic/ui/popover"
import { Spinner } from "@/registry/syncrobotic/ui/spinner"

export type AutocompleteOption = {
  value: string
  label: string
  description?: string
  group?: string
  disabled?: boolean
}

export type AutocompleteLabels = {
  /** In the empty field. */
  placeholder: string
  /** In the list when nothing matches. */
  empty: string
  /** In the list while `loading` and nothing is shown yet. */
  searching: string
  /** The spinner's name while `loading`. */
  searchingStatus: string
  /** The clear button's name. */
  clear: string
  /** The chevron's name, which opens the full list. */
  showAll: string
  /** Names the list (and its popover) when the field has no `aria-label`. */
  suggestions: string
}

export const defaultAutocompleteLabels: AutocompleteLabels = {
  placeholder: "Search",
  empty: "No matches",
  searching: "Searching…",
  searchingStatus: "Searching",
  clear: "Clear",
  showAll: "Show all",
  suggestions: "Suggestions",
}

/**
 * A text field that suggests as you type: filter, arrows, Enter, groups, server search with loading. A WAI-ARIA
 * combobox, for one of many known values where a Select would be too long. To search a server: `onQueryChange`,
 * `filter={false}`, `loading`, and `debounce` (ms).
 */
export function Autocomplete({
  options,
  value,
  onValueChange,
  onQueryChange,
  debounce = 0,
  filter = true,
  loading,
  placeholder,
  emptyText,
  labels,
  clearable = true,
  showTrigger = true,
  size = "md",
  disabled,
  className,
  id,
  "aria-label": ariaLabel,
}: {
  options: AutocompleteOption[]
  value?: string
  onValueChange?: (value: string | undefined) => void
  onQueryChange?: (query: string) => void
  /** Call `onQueryChange` only once the typing has paused this long (ms). The text box itself never waits; clearing never waits. */
  debounce?: number
  /** Filter options by the typed text. Turn off when the server filters. */
  filter?: boolean
  loading?: boolean
  /** Same as `labels.placeholder`, and wins over it. */
  placeholder?: string
  /** Same as `labels.empty`, and wins over it. */
  emptyText?: string
  /** The words it says, to translate them. */
  labels?: Partial<AutocompleteLabels>
  clearable?: boolean
  /** A chevron that opens the full list. */
  showTrigger?: boolean
  size?: "sm" | "md"
  disabled?: boolean
  className?: string
  id?: string
  "aria-label"?: string
}) {
  const f = useField()
  const l = { ...defaultAutocompleteLabels, ...labels }
  const listId = React.useId()
  const selected = options.find((o) => o.value === value)
  const [query, setQuery] = React.useState(selected?.label ?? "")
  const [open, setOpen] = React.useState(false)
  const [active, setActive] = React.useState(0)
  // Whether the keyboard or the pointer moved the highlight last: the ring shows only in keyboard use.
  const [keyNav, setKeyNav] = React.useState(true)
  const inputRef = React.useRef<HTMLInputElement>(null)
  const sendQuery = useDebouncedCallback((q: string) => onQueryChange?.(q), debounce)

  // A new selection (from outside or from a pick) puts its label in the field, during the render that brings it
  // rather than in an effect that renders twice.
  const [prevLabel, setPrevLabel] = React.useState(selected?.label)
  if (selected?.label !== prevLabel) {
    setPrevLabel(selected?.label)
    setQuery(selected?.label ?? "")
  }

  const typed = query !== (selected?.label ?? "")
  const shown =
    filter && typed
      ? options.filter((o) => `${o.label} ${o.description ?? ""}`.toLowerCase().includes(query.toLowerCase()))
      : options
  const enabled = shown.filter((o) => !o.disabled)
  const groups = [...new Set(shown.map((o) => o.group ?? ""))]

  const pick = (o: AutocompleteOption) => {
    onValueChange?.(o.value)
    setQuery(o.label)
    setOpen(false)
  }
  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault()
      setKeyNav(true)
      if (!open) return setOpen(true)
      const d = e.key === "ArrowDown" ? 1 : -1
      setActive((i) => (i + d + enabled.length) % Math.max(enabled.length, 1))
    } else if (e.key === "Enter" && open && enabled[active]) {
      e.preventDefault()
      pick(enabled[active])
    } else if (e.key === "Escape") {
      setOpen(false)
      setQuery(selected?.label ?? "")
    }
  }
  const optionId = (o: AutocompleteOption) => `${listId}-${o.value}`

  return (
    <Popover open={open && !disabled} onOpenChange={setOpen}>
      <PopoverAnchor asChild>
        <div
          data-slot="autocomplete"
          data-size={size}
          className={cn(
            "flex w-full min-w-0 items-center rounded-sm bg-card ring-1 ring-input transition-shadow duration-(--motion-fast) ease-(--ease-standard) ring-inset",
            "has-[input:focus-visible]:outline-2 has-[input:focus-visible]:outline-offset-2 has-[input:focus-visible]:outline-ring",
            // Its invalid ring is a plain class, so the fill on a surface steps aside rather than out-rank it.
            f?.invalid ? "ring-2 ring-danger" : "on-surface:bg-muted on-surface:ring-0",
            disabled && "bg-muted text-muted-foreground ring-border",
            size === "sm" ? "h-(--h-sm)" : "h-(--h-md)",
            className,
          )}
        >
          <input
            data-slot="autocomplete-input"
            ref={inputRef}
            id={id ?? f?.id}
            role="combobox"
            aria-label={ariaLabel}
            aria-describedby={f?.describedBy}
            aria-invalid={f?.invalid || undefined}
            aria-expanded={open}
            aria-controls={listId}
            aria-autocomplete="list"
            aria-activedescendant={open && enabled[active] ? optionId(enabled[active]) : undefined}
            autoComplete="off"
            disabled={disabled}
            placeholder={placeholder ?? l.placeholder}
            value={query}
            onChange={(e) => {
              setQuery(e.target.value)
              setActive(0)
              setOpen(true)
              if (debounce > 0) sendQuery(e.target.value)
              else onQueryChange?.(e.target.value)
            }}
            onKeyDown={onKey}
            onBlur={() => !open && setQuery(selected?.label ?? "")}
            // focus-ring: the field around it draws the ring (has-[input:focus-visible]).
            className="h-full min-w-0 flex-1 bg-transparent px-3 text-base outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed"
          />
          {loading && <Spinner delay={0} className="mr-2 size-4" label={l.searchingStatus} />}
          {clearable && !disabled && (
            <button
              data-slot="autocomplete-clear"
              type="button"
              className={cn(
                "flex size-(--h-sm) shrink-0 press items-center justify-center rounded-xs text-muted-foreground transition-[opacity,visibility,background-color,color,scale] duration-(--motion-fast) ease-(--ease-standard) hover:bg-accent hover:text-foreground",
                query ? "visible opacity-100" : "invisible opacity-0",
              )}
              aria-label={l.clear}
              // Always rendered, so it can fade in and out with the query instead of popping; hidden, it is out of the
              // tab order and the accessibility tree.
              aria-hidden={!query || undefined}
              tabIndex={query ? undefined : -1}
              onClick={() => {
                setQuery("")
                onValueChange?.(undefined)
                sendQuery.cancel()
                onQueryChange?.("")
                inputRef.current?.focus()
              }}
            >
              <X aria-hidden="true" className="size-4" />
            </button>
          )}
          {showTrigger && (
            <button
              data-slot="autocomplete-trigger"
              type="button"
              tabIndex={-1}
              aria-label={l.showAll}
              disabled={disabled}
              onClick={() => {
                setOpen((o) => !o)
                inputRef.current?.focus()
              }}
              className="mr-1 flex size-(--h-sm) shrink-0 press items-center justify-center rounded-xs text-muted-foreground hover:bg-accent hover:text-foreground"
            >
              <ChevronDown
                aria-hidden="true"
                className={cn(
                  "size-4 transition-transform duration-(--motion-base) ease-(--ease-standard)",
                  open && !disabled && "rotate-180",
                )}
              />
            </button>
          )}
        </div>
      </PopoverAnchor>
      <PopoverContent
        align="start"
        onOpenAutoFocus={(e) => e.preventDefault()}
        onInteractOutside={(e) =>
          e.target instanceof Node && inputRef.current?.parentElement?.contains(e.target) && e.preventDefault()
        }
        // Radix gives the panel role="dialog"; it is named like its list so it is never a nameless dialog.
        aria-label={ariaLabel ?? l.suggestions}
        className="w-(--radix-popover-trigger-width) min-w-56 p-1"
      >
        <div
          id={listId}
          role="listbox"
          aria-label={ariaLabel ?? l.suggestions}
          className="flex max-h-72 flex-col overflow-y-auto"
        >
          {shown.length === 0 && (
            <p className="px-3 py-2 text-sm text-muted-foreground">{loading ? l.searching : (emptyText ?? l.empty)}</p>
          )}
          {groups.map((g) => (
            <div key={g} role={g ? "group" : undefined} aria-label={g || undefined} className="flex flex-col">
              {g && <div className="px-3 pt-2 pb-1 text-xs font-medium text-muted-foreground">{g}</div>}
              {shown
                .filter((o) => (o.group ?? "") === g)
                .map((o) => {
                  const isActive = enabled[active]?.value === o.value
                  return (
                    // eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/interactive-supports-focus -- focus stays in the combobox input (aria-activedescendant); its arrow keys and Enter pick the option
                    <div
                      key={o.value}
                      id={optionId(o)}
                      role="option"
                      aria-selected={o.value === value}
                      aria-disabled={o.disabled || undefined}
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => !o.disabled && pick(o)}
                      onMouseEnter={() => {
                        if (o.disabled) return
                        setActive(enabled.indexOf(o))
                        setKeyNav(false)
                      }}
                      className={cn(
                        "flex min-h-(--h-sm) cursor-pointer items-center gap-2 rounded-sm px-3 py-1 text-sm transition-colors duration-(--motion-fast) ease-(--ease-standard)",
                        isActive && "bg-accent",
                        // The fill alone is 1.2:1: in keyboard use the active option also carries a 2 px ring inside it.
                        isActive && keyNav && "outline-2 -outline-offset-2 outline-ring",
                        o.disabled && "text-disabled",
                      )}
                    >
                      <span className="flex min-w-0 flex-1 flex-col">
                        <span className="truncate">{o.label}</span>
                        {o.description && (
                          <span className="truncate text-xs text-muted-foreground">{o.description}</span>
                        )}
                      </span>
                      {/* On every row, so the check fades out of the old choice as it fades into the new one, and the
                          labels truncate at the same edge on every row. */}
                      <Check
                        aria-hidden="true"
                        className={cn(
                          "size-4 shrink-0 transition-opacity",
                          o.value === value
                            ? "duration-(--motion-base) ease-(--ease-standard)"
                            : "opacity-0 duration-(--motion-fast) ease-(--ease-exit)",
                        )}
                      />
                    </div>
                  )
                })}
            </div>
          ))}
        </div>
      </PopoverContent>
    </Popover>
  )
}
