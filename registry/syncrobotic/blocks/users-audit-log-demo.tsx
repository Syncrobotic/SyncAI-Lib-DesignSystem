// @syncrobotic/users-audit-log-demo v0.64.0 · update: npx shadcn add @syncrobotic/users-audit-log-demo --overwrite
"use client"

import * as React from "react"
import type { ListQuery } from "@/registry/syncrobotic/lib/list-query"
import { AppShell, sampleNav, sampleUser } from "@/registry/syncrobotic/blocks/app-shell"
import { type AuditEntry, type AuditFilters, UsersAuditLogContent } from "@/registry/syncrobotic/blocks/users-audit-log"

// UsersAuditLogContent on sample data in a sample app shell: the users-audit-log demo, to see it working or to start a
// prototype.

// Sample data, newest first, in Taipei time.
const sampleEntries: AuditEntry[] = [
  {
    id: "a1",
    at: "2026-11-17T14:02:00+08:00",
    actor: "Mei Lin",
    kind: "access",
    action: "Changed role",
    target: "Kai Chen",
    from: "Viewer",
    to: "Operator",
    ip: "10.2.4.18",
  },
  {
    id: "a2",
    at: "2026-11-17T13:40:00+08:00",
    actor: "Kai Chen",
    kind: "robots",
    action: "Released after stop",
    target: "Patrol dog 9E37",
    ip: "10.2.4.33",
  },
  {
    id: "a3",
    at: "2026-11-17T13:38:00+08:00",
    actor: "Kai Chen",
    kind: "robots",
    action: "Emergency stop",
    target: "Patrol dog 9E37",
    ip: "10.2.4.33",
  },
  {
    id: "a4",
    at: "2026-11-17T11:30:00+08:00",
    actor: "System",
    kind: "robots",
    action: "Updated firmware",
    target: "Patrol dog 7F3A",
    from: "2.4.0",
    to: "2.4.1",
  },
  {
    id: "a5",
    at: "2026-11-17T09:15:00+08:00",
    actor: "Ana Ruiz",
    kind: "settings",
    action: "Edited route",
    target: "Perimeter",
    from: "11 checkpoints",
    to: "12 checkpoints",
    ip: "10.2.7.2",
  },
  {
    id: "a6",
    at: "2026-11-16T18:47:00+08:00",
    actor: "Mei Lin",
    kind: "access",
    action: "Revoked API key",
    target: "Old test script",
    ip: "10.2.4.18",
  },
  {
    id: "a7",
    at: "2026-11-16T08:02:00+08:00",
    actor: "Mei Lin",
    kind: "access",
    action: "Signed in",
    target: "Fleet console",
    ip: "10.2.4.18",
  },
]

/**
 * Who did what, when and from where, narrowed by person and kind, with values before and after; exports what is shown.
 * A table with search, a list on a phone. Nothing is coloured: an emergency stop is a fact here, not an alarm. This is
 * UsersAuditLogContent on sample data, in a sample shell, the sample answering as a server would.
 */
export function UsersAuditLog() {
  const [query, setQuery] = React.useState<ListQuery>({ page: 1, limit: 20 })
  const [filters, setFilters] = React.useState<AuditFilters>({})
  const q = (query.search ?? "").toLowerCase()
  const rows = sampleEntries.filter(
    (r) =>
      (!filters.actor || r.actor === filters.actor) &&
      (!filters.kind || r.kind === filters.kind) &&
      (!q || `${r.action} ${r.target}`.toLowerCase().includes(q)),
  )
  return (
    <AppShell product="Fleet console" nav={sampleNav} current="#audit-log" title="Audit log" user={sampleUser}>
      <UsersAuditLogContent
        entries={{ items: rows.slice((query.page - 1) * query.limit, query.page * query.limit), total: rows.length }}
        query={query}
        onQueryChange={setQuery}
        filters={filters}
        onFiltersChange={setFilters}
        actors={[...new Set(sampleEntries.map((r) => r.actor))].map((p) => ({ value: p, label: p }))}
        kinds={[
          { value: "access", label: "Access" },
          { value: "robots", label: "Robots" },
          { value: "settings", label: "Settings" },
        ]}
        searchDelay={0}
        timeZone="Asia/Taipei"
        onExport={async () => {}}
      />
    </AppShell>
  )
}
