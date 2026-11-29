// @syncrobotic/event-log v0.59.0 · update: npx shadcn add @syncrobotic/event-log --overwrite
"use client"

import * as React from "react"
import { ChevronRight, Download, Search, SearchX } from "lucide-react"
import { AppShell, sampleNav, sampleUser } from "@/registry/syncrobotic/blocks/app-shell"
import { useSearchText } from "@/registry/syncrobotic/hooks/use-list-query"
import { errorCodeOf, isStepUpCancelled } from "@/registry/syncrobotic/hooks/use-step-up"
import { formatCount } from "@/registry/syncrobotic/lib/format-number"
import type { ListPage, ListQuery } from "@/registry/syncrobotic/lib/list-query"
import { formatAbsolute } from "@/registry/syncrobotic/lib/relative-time"
import { alarmPriority, type AlarmPriority } from "@/registry/syncrobotic/ui/alarm"
import { Button } from "@/registry/syncrobotic/ui/button"
import { DataState, type DataStateError, type DataStateKind, type DataStateLabels } from "@/registry/syncrobotic/ui/data-state"
import { EmptyState } from "@/registry/syncrobotic/ui/empty-state"
import { Input } from "@/registry/syncrobotic/ui/input"
import { InputGroup, InputGroupAddon } from "@/registry/syncrobotic/ui/input-group"
import { Pagination } from "@/registry/syncrobotic/ui/pagination"
import { PermissionGate } from "@/registry/syncrobotic/ui/permission-gate"
import { SegmentedControl, SegmentedControlItem } from "@/registry/syncrobotic/ui/segmented-control"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/registry/syncrobotic/ui/select"
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/registry/syncrobotic/ui/sheet"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/registry/syncrobotic/ui/table"

export type EventLevel = AlarmPriority | "info"
export type EventRange = "1h" | "24h" | "7d"

export type LogEvent = {
  id: string
  /** As people read it ("14:02:31"), when there is no `at`. */
  time: string
  /** ISO 8601: written in the reader's language and time zone instead of `time`. */
  at?: string
  /** The range the sample filters by; a server filters by `at`. */
  age?: EventRange
  priority: EventLevel
  source: string
  message: string
  detail: string
}

export type EventLogFilters = { range: EventRange; level?: EventLevel }

export type EventLogLabels = {
  range: string
  ranges: Record<EventRange, string>
  level: string
  allLevels: string
  levels: Record<EventLevel, string>
  search: string
  searchPlaceholder: string
  export: string
  table: string
  count: (total: number, formatted: string) => string
  columns: { time: string; level: string; source: string; message: string; details: string }
  noMatch: string
  noMatchBody: string
  clear: string
  empty: string
  emptyBody: string
  denied: string
  failed: string
  errors: Record<string, string>
  data?: Partial<DataStateLabels>
}

export const defaultEventLogLabels: EventLogLabels = {
  range: "Time range",
  ranges: { "1h": "Last hour", "24h": "24 hours", "7d": "7 days" },
  level: "Level",
  allLevels: "All levels",
  levels: { critical: "Critical", high: "High", low: "Low", info: "Info" },
  search: "Search events",
  searchPlaceholder: "Search source or message",
  export: "Export CSV",
  table: "Events",
  count: (total, n) => `${n} ${total === 1 ? "event" : "events"}`,
  columns: { time: "Time", level: "Level", source: "Source", message: "Message", details: "Details" },
  noMatch: "No events match",
  noMatchBody: "Widen the time range or clear the filters.",
  clear: "Clear filters",
  empty: "No events yet",
  emptyBody: "Alarms, missions and updates from the fleet are listed here as they happen.",
  denied: "You need the events:export permission. A project admin can grant it.",
  failed: "The export did not start. Try again.",
  errors: {},
}

const ranges = ["1h", "24h", "7d"] as const
const levels = ["critical", "high", "low", "info"] as const

function Level({ priority, word }: { priority: EventLevel; word: string }) {
  if (priority === "info") return <span className="text-sm text-muted-foreground">{word}</span>
  const p = alarmPriority[priority]
  return (
    <span className={`flex items-center gap-2 text-sm font-medium ${p.text}`}>
      <p.icon aria-hidden="true" className="size-4" />
      {word}
    </span>
  )
}

export type EventLogContentProps = {
  /** One page of events, newest first, filtered and searched by the server, and its count of all that match. */
  page: ListPage<LogEvent>
  /** `search` is the text filter; a new search, range or level goes back to page 1. */
  query: ListQuery
  onQueryChange: (query: ListQuery) => void
  filters: EventLogFilters
  onFiltersChange: (filters: EventLogFilters) => void
  /** The event open in the side sheet. */
  selectedId?: string | null
  onSelectedChange?: (id: string | null) => void
  /** Exports what the filters match; omit to hide Export. */
  onExport?: () => Promise<void>
  state?: DataStateKind
  error?: DataStateError | null
  onRetry?: () => void
  can?: (permission: string) => boolean
  permissions?: { export?: string }
  searchDelay?: number
  locale?: string
  timeZone?: string
  labels?: Partial<EventLogLabels>
}

/**
 * The event log as your data draws it: one page with the server's `total`, the range, level and search going out to the
 * server and back to page 1, each event opened in a side sheet by its whole row, words from `labels`.
 */
export function EventLogContent({
  page,
  query,
  onQueryChange,
  filters,
  onFiltersChange,
  selectedId,
  onSelectedChange,
  onExport,
  state = "ready",
  error,
  onRetry,
  can,
  permissions,
  searchDelay = 300,
  locale,
  timeZone,
  labels,
}: EventLogContentProps) {
  const l = { ...defaultEventLogLabels, ...labels }
  const mayExport = can ? can(permissions?.export ?? "events:export") : true
  const [search, setSearch] = useSearchText(query.search, (s) => onQueryChange({ ...query, search: s, page: 1 }), searchDelay)
  const [busy, setBusy] = React.useState(false)
  const [failure, setFailure] = React.useState<string | null>(null)
  const when = (e: LogEvent) => (e.at ? formatAbsolute(e.at, { locale, timeZone, precision: "second" }) : e.time)
  const filtered = !!query.search || !!filters.level
  const setFilters = (next: EventLogFilters) => {
    onFiltersChange(next)
    if (query.page !== 1) onQueryChange({ ...query, page: 1 })
  }
  const clear = () => {
    setSearch("")
    onFiltersChange({ ...filters, level: undefined })
    onQueryChange({ ...query, search: undefined, page: 1 })
  }
  const open = page.items.find((e) => e.id === selectedId)

  const exportAll = async () => {
    if (!onExport) return
    setBusy(true)
    setFailure(null)
    try {
      await onExport()
    } catch (e) {
      if (!isStepUpCancelled(e)) setFailure(l.errors[errorCodeOf(e) ?? ""] ?? l.failed)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div data-slot="event-log" className="flex flex-col gap-4">
      <div className={state === "forbidden" ? "hidden" : "flex flex-col gap-3 lg:flex-row lg:items-center"}>
        <SegmentedControl value={filters.range} onValueChange={(v) => v && setFilters({ ...filters, range: v as EventRange })} aria-label={l.range} className="lg:w-auto">
          {ranges.map((r) => (
            <SegmentedControlItem key={r} value={r}>
              {l.ranges[r]}
            </SegmentedControlItem>
          ))}
        </SegmentedControl>
        <Select value={filters.level ?? "all"} onValueChange={(v) => setFilters({ ...filters, level: v === "all" ? undefined : (v as EventLevel) })}>
          <SelectTrigger aria-label={l.level} className="lg:w-44">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{l.allLevels}</SelectItem>
            {levels.map((v) => (
              <SelectItem key={v} value={v}>
                {l.levels[v]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <InputGroup className="lg:ml-auto lg:w-72">
          <InputGroupAddon>
            <Search aria-hidden="true" />
          </InputGroupAddon>
          <Input type="search" aria-label={l.search} placeholder={l.searchPlaceholder} value={search} onChange={(e) => setSearch(e.target.value)} />
        </InputGroup>
        {onExport && (
          <PermissionGate allowed={mayExport} mode="disabled" reason={l.denied}>
            <Button variant="secondary" loading={busy} onClick={() => void exportAll()}>
              <Download aria-hidden="true" />
              {l.export}
            </Button>
          </PermissionGate>
        )}
      </div>

      {failure && (
        <p role="alert" className="text-sm text-danger">
          {failure}
        </p>
      )}

      <DataState state={state === "empty" ? "ready" : state} error={error} onRetry={onRetry} labels={l.data}>
        <div className="flex flex-col gap-2">
          <p className="text-sm text-muted-foreground tabular-nums">{l.count(page.total, formatCount(page.total, { locale }))}</p>
          {/* The table stays when nothing matches: its header keeps the columns in place and one spanning cell says why. */}
          <Table aria-label={l.table}>
            <TableHeader>
              <TableRow>
                <TableHead className="w-28">{l.columns.time}</TableHead>
                <TableHead className="hidden w-28 sm:table-cell">{l.columns.level}</TableHead>
                <TableHead className="hidden w-24 md:table-cell">{l.columns.source}</TableHead>
                <TableHead>{l.columns.message}</TableHead>
                <TableHead className="w-12 max-sm:pr-2 max-sm:pl-0">
                  <span className="sr-only">{l.columns.details}</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {page.items.length === 0 && (
                <TableRow>
                  <TableCell colSpan={5} className="h-auto py-4 whitespace-normal">
                    <EmptyState
                      size="inline"
                      icon={SearchX}
                      title={filtered ? l.noMatch : l.empty}
                      description={filtered ? l.noMatchBody : l.emptyBody}
                      action={
                        filtered ? (
                          <Button variant="secondary" size="sm" onClick={clear}>
                            {l.clear}
                          </Button>
                        ) : undefined
                      }
                    />
                  </TableCell>
                </TableRow>
              )}
              {page.items.map((e) => (
                // The whole row opens the event, as a card opens its site: the message is the button's text, and the button
                // stretches over the row (after:inset-0), so the target is the row's 56 px, not the message's line.
                <TableRow
                  key={e.id}
                  data-state={e.id === selectedId ? "selected" : undefined}
                  className="relative hover:bg-accent has-[button:focus-visible]:outline-2 has-[button:focus-visible]:-outline-offset-2 has-[button:focus-visible]:outline-ring"
                >
                  <TableCell className="py-2 align-top font-mono text-sm tabular-nums sm:align-middle">
                    {e.at ? <time dateTime={e.at}>{when(e)}</time> : e.time}
                    {/* On a phone the level sits under the time, and the source under the message. */}
                    <span className="mt-1 block font-sans sm:hidden">
                      <Level priority={e.priority} word={l.levels[e.priority]} />
                    </span>
                  </TableCell>
                  <TableCell className="hidden sm:table-cell">
                    <Level priority={e.priority} word={l.levels[e.priority]} />
                  </TableCell>
                  <TableCell className="hidden font-mono text-sm md:table-cell">{e.source}</TableCell>
                  <TableCell className="py-2 max-md:whitespace-normal">
                    {/* focus-ring: the row draws the ring (has-[button:focus-visible] on TableRow), since the button covers it. No press:
                        a scale would make the button the box its overlay fills, and shrink the target mid-tap. */}
                    <button data-slot="event-log-open" type="button" onClick={() => onSelectedChange?.(e.id)} className="text-left text-sm underline-offset-4 outline-none after:absolute after:inset-0 hover:underline">
                      {e.message}
                    </button>
                    <span className="block font-mono text-xs text-muted-foreground md:hidden">{e.source}</span>
                  </TableCell>
                  <TableCell className="w-12 text-muted-foreground max-sm:pr-2 max-sm:pl-0">
                    <ChevronRight aria-hidden="true" className="size-5" />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </DataState>

      {state !== "loading" && state !== "error" && state !== "forbidden" && page.total > query.limit && (
        <Pagination page={query.page - 1} pageSize={query.limit} total={page.total} onPageChange={(p) => onQueryChange({ ...query, page: p + 1 })} locale={locale} />
      )}

      <Sheet open={!!open} onOpenChange={(o) => !o && onSelectedChange?.(null)}>
        <SheetContent side="end" className="sm:max-w-md">
          {open && (
            <SheetHeader>
              <SheetTitle>{open.message}</SheetTitle>
              <SheetDescription>
                {open.source} · {when(open)}
              </SheetDescription>
              <div className="flex flex-col gap-4 pt-4 text-sm">
                <Level priority={open.priority} word={l.levels[open.priority]} />
                <p>{open.detail}</p>
              </div>
            </SheetHeader>
          )}
        </SheetContent>
      </Sheet>
    </div>
  )
}

export const sampleEvents: LogEvent[] = [
  {
    id: "e1",
    time: "14:02:31",
    age: "1h",
    priority: "critical",
    source: "4D21",
    message: "Emergency stop from operator app",
    detail: "Triggered by Pixel 8 (night shift). Robot stopped within 0.4 s. Waiting for release.",
  },
  { id: "e2", time: "14:01:05", age: "1h", priority: "high", source: "9C44", message: "Battery below 15 %", detail: "14 % at 14:01. Estimated 12 min left. Return-to-dock suggested." },
  { id: "e3", time: "13:58:12", age: "1h", priority: "info", source: "7F3A", message: "Route Perimeter B started", detail: "6 waypoints, 1.2 km. ETA 14:31." },
  { id: "e4", time: "13:40:44", age: "1h", priority: "low", source: "2B10", message: "Lidar cleaning due", detail: "Last cleaned 14 days ago. Schedule at next dock." },
  { id: "e5", time: "11:20:09", age: "24h", priority: "high", source: "6E77", message: "Connection lost", detail: "No heartbeat for 60 s. Last position Dock B." },
  { id: "e6", time: "09:02:50", age: "24h", priority: "info", source: "8F15", message: "Firmware 2.5.0 installed", detail: "Installed while docked. Self-check passed." },
  { id: "e7", time: "Mon 18:12", age: "7d", priority: "low", source: "3C62", message: "Map out of date · Loading bay", detail: "Obstacle layout changed. Re-map recommended." },
]

/**
 * An event log: filter by time, level and text, read the table, and open one event in a side sheet by its whole row.
 * This is EventLogContent on sample data in a sample shell, the sample filtering as a server would.
 */
export function EventLog({ events = sampleEvents }: { events?: LogEvent[] }) {
  const [filters, setFilters] = React.useState<EventLogFilters>({ range: "24h" })
  const [query, setQuery] = React.useState<ListQuery>({ page: 1, limit: 20 })
  const [selected, setSelected] = React.useState<string | null>(null)
  const rows = events.filter(
    (e) =>
      ranges.indexOf(e.age ?? "1h") <= ranges.indexOf(filters.range) &&
      (!filters.level || e.priority === filters.level) &&
      `${e.source} ${e.message}`.toLowerCase().includes((query.search ?? "").toLowerCase()),
  )
  return (
    <AppShell
      product="Fleet console"
      nav={sampleNav}
      current="#events"
      title="Event log"
      environment="production"
      user={sampleUser}
      actions={
        <Button variant="secondary" size="sm" className="max-sm:w-(--h-sm) max-sm:px-0">
          <Download aria-hidden="true" />
          <span className="max-sm:sr-only">Export CSV</span>
        </Button>
      }
    >
      <EventLogContent
        page={{ items: rows.slice((query.page - 1) * query.limit, query.page * query.limit), total: rows.length }}
        query={query}
        onQueryChange={setQuery}
        filters={filters}
        onFiltersChange={setFilters}
        selectedId={selected}
        onSelectedChange={setSelected}
        searchDelay={0}
      />
    </AppShell>
  )
}
