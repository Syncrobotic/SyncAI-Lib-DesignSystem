// @syncrobotic/event-log-demo v0.64.0 · update: npx shadcn add @syncrobotic/event-log-demo --overwrite
"use client"

import * as React from "react"
import { Download } from "lucide-react"
import { AppShell, sampleNav, sampleUser } from "@/registry/syncrobotic/blocks/app-shell"
import type { ListQuery } from "@/registry/syncrobotic/lib/list-query"
import { Button } from "@/registry/syncrobotic/ui/button"
import {
  EventLogContent,
  type EventLogFilters,
  type LogEvent,
  sampleEvents,
} from "@/registry/syncrobotic/blocks/event-log"

// EventLogContent on sample data in a sample app shell: the event-log demo, to see it working or to start a prototype.

const ranges = ["1h", "24h", "7d"] as const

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
