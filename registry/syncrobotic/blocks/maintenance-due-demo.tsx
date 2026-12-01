// @syncrobotic/maintenance-due-demo v0.64.0 · update: npx shadcn add @syncrobotic/maintenance-due-demo --overwrite
"use client"

import * as React from "react"
import { AppShell, sampleNav, sampleUser } from "@/registry/syncrobotic/blocks/app-shell"
import type { ListQuery } from "@/registry/syncrobotic/lib/list-query"
import { type Due, MaintenanceDueContent, sampleDue } from "@/registry/syncrobotic/blocks/maintenance-due"

// MaintenanceDueContent on sample data in a sample app shell: the maintenance-due demo, to see it working or to start a
// prototype.

// Past the interval is overdue, past 90 % is due soon: each an InlineStatus, its shape and word. The when stays grey.
const dueState = (r: Due) => {
  const pct = (r.hours / r.every) * 100
  return pct >= 100 ? ("overdue" as const) : pct >= 90 ? ("dueSoon" as const) : undefined
}

/**
 * Service coming due by hours run: a meter per robot that turns amber near its interval and red past it, overdue first.
 * This is MaintenanceDueContent on sample data in a sample shell, the sample sorting and counting as a server would.
 */
export function MaintenanceDue({ rows: initialRows = sampleDue }: { rows?: Due[] } = {}) {
  const [rows, setRows] = React.useState(initialRows)
  const [query, setQuery] = React.useState<ListQuery>({ page: 1, limit: 20 })
  const sorted = [...rows].sort((a, b) => b.hours / b.every - a.hours / a.every)
  return (
    <AppShell product="Fleet console" nav={sampleNav} current="#maintenance" title="Maintenance" user={sampleUser}>
      <MaintenanceDueContent
        page={{ items: sorted, total: sorted.length }}
        query={query}
        onQueryChange={setQuery}
        counts={{
          overdue: rows.filter((r) => dueState(r) === "overdue").length,
          dueSoon: rows.filter((r) => dueState(r) === "dueSoon").length,
        }}
        note="intervals from the manufacturer's service plan"
        onBook={async (r) => setRows((l) => l.map((x) => (x === r ? { ...x, booked: "tomorrow, 08:00" } : x)))}
      />
    </AppShell>
  )
}
