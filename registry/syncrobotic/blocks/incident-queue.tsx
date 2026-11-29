// @syncrobotic/incident-queue v0.59.0 · update: npx shadcn add @syncrobotic/incident-queue --overwrite
"use client"

import * as React from "react"
import { CircleAlert, CircleCheck, Plus } from "lucide-react"
import { AppShell, sampleNav, sampleUser } from "@/registry/syncrobotic/blocks/app-shell"
import { useNow } from "@/registry/syncrobotic/hooks/use-now"
import { errorCodeOf, isStepUpCancelled } from "@/registry/syncrobotic/hooks/use-step-up"
import { formatCount } from "@/registry/syncrobotic/lib/format-number"
import type { ListPage, ListQuery } from "@/registry/syncrobotic/lib/list-query"
import { formatDuration, toTime } from "@/registry/syncrobotic/lib/relative-time"
import { InlineStatus } from "@/registry/syncrobotic/shell/status-eyebrow"
import type { Status } from "@/registry/syncrobotic/shell/status-glyph"
import { Alert, AlertDescription, AlertTitle } from "@/registry/syncrobotic/ui/alert"
import { Avatar, AvatarFallback } from "@/registry/syncrobotic/ui/avatar"
import { Button } from "@/registry/syncrobotic/ui/button"
import { DataState, type DataStateError, type DataStateKind, type DataStateLabels } from "@/registry/syncrobotic/ui/data-state"
import { EmptyState } from "@/registry/syncrobotic/ui/empty-state"
import { Pagination } from "@/registry/syncrobotic/ui/pagination"
import { PermissionGate } from "@/registry/syncrobotic/ui/permission-gate"
import { ResponsiveTable, type ResponsiveTableColumn } from "@/registry/syncrobotic/ui/responsive-table"
import { SegmentedControl, SegmentedControlItem } from "@/registry/syncrobotic/ui/segmented-control"

export type Incident = {
  id: string
  title: string
  severity: 1 | 2 | 3
  state: "Unassigned" | "Investigating" | "Monitoring" | "Resolved"
  owner?: { name: string; initials: string }
  robots: number
  /** How long it has been open, as people read it ("38 min"), when there is no `openedAt`. */
  open: string
  /** ISO 8601: the open time is written from it, in the reader's language, instead of `open`. */
  openedAt?: string
}

export type IncidentQueueTab = "open" | "resolved"

export type IncidentQueueLabels = {
  tabs: string
  tab: Record<IncidentQueueTab, string>
  table: Record<IncidentQueueTab, string>
  columns: { severity: string; incident: string; state: string; owner: string; robots: string; open: string }
  severity: (level: 1 | 2 | 3) => string
  states: Record<Incident["state"], string>
  nobody: string
  take: string
  /** The Take button's name for screen readers: "Take IN-2043". */
  takeName: (id: string) => string
  denied: string
  empty: Record<IncidentQueueTab, string>
  emptyBody: Record<IncidentQueueTab, string>
  failed: string
  failedBody: string
  errors: Record<string, string>
  dismiss: string
  data?: Partial<DataStateLabels>
}

export const defaultIncidentQueueLabels: IncidentQueueLabels = {
  tabs: "Show incidents",
  tab: { open: "Open", resolved: "Resolved" },
  table: { open: "Open incidents", resolved: "Resolved incidents" },
  columns: { severity: "Severity", incident: "Incident", state: "State", owner: "Owner", robots: "Robots", open: "Open for" },
  severity: (level) => `Sev ${level}`,
  states: { Unassigned: "Unassigned", Investigating: "Investigating", Monitoring: "Monitoring", Resolved: "Resolved" },
  nobody: "Nobody",
  take: "Take",
  takeName: (id) => `Take ${id}`,
  denied: "You need the incidents:write permission. A project admin can grant it.",
  empty: { open: "No open incidents", resolved: "Nothing resolved yet" },
  emptyBody: { open: "Every site is running as planned.", resolved: "Resolved incidents stay here for 90 days." },
  failed: "That did not work",
  failedBody: "Nothing was changed. Try again.",
  errors: {},
  dismiss: "Dismiss",
}

// Severity 3 is calm: the hollow circle of a normal state, never the slashed circle that means offline.
const sevTone: Record<Incident["severity"], Status> = { 1: "danger", 2: "warning", 3: "normal" }

export type IncidentQueueContentProps = {
  /** One page of the tab's incidents in the server's order (unowned, then severity, then age), and its count of all. */
  page: ListPage<Incident>
  query: ListQuery
  onQueryChange: (query: ListQuery) => void
  tab?: IncidentQueueTab
  /** A new tab; the block also sends the query back to page 1. */
  onTabChange?: (tab: IncidentQueueTab) => void
  /** Each tab's count, from the server's summary. A tab without one shows no number. */
  counts?: Partial<Record<IncidentQueueTab, number>>
  state?: DataStateKind
  error?: DataStateError | null
  onRetry?: () => void
  can?: (permission: string) => boolean
  permissions?: { write?: string }
  /** A viewer without the write permission sees Take `disabled` with the reason (default), or `hidden`. */
  denied?: "disabled" | "hidden"
  onOpen?: (incident: Incident) => void
  /** Assigns it to the viewer; run it through your step-up if your API asks. */
  onTake?: (incident: Incident) => void | Promise<void>
  /** ms since the epoch, for `openedAt`; the clock when omitted. */
  now?: number
  locale?: string
  labels?: Partial<IncidentQueueLabels>
}

/**
 * The incident queue as your data draws it: one page of a tab with the server's `total` and per-tab `counts`, Take as a
 * promise, words from `labels`. Only the two severities that stop or slow work are coloured.
 */
export function IncidentQueueContent({
  page,
  query,
  onQueryChange,
  tab = "open",
  onTabChange,
  counts,
  state = "ready",
  error,
  onRetry,
  can,
  permissions,
  denied = "disabled",
  onOpen,
  onTake,
  now: nowProp,
  locale,
  labels,
}: IncidentQueueContentProps) {
  const l = { ...defaultIncidentQueueLabels, ...labels }
  const mayWrite = can ? can(permissions?.write ?? "incidents:write") : true
  const clock = useNow(nowProp === undefined ? 30_000 : null)
  const now = nowProp ?? clock
  const [failure, setFailure] = React.useState<string | null>(null)
  const [busy, setBusy] = React.useState<string | null>(null)

  const take = async (i: Incident) => {
    if (!onTake) return
    setFailure(null)
    setBusy(i.id)
    try {
      await onTake(i)
    } catch (e) {
      // A cancelled step-up changed nothing: say nothing.
      if (!isStepUpCancelled(e)) setFailure(errorCodeOf(e) ?? "UNKNOWN")
    } finally {
      setBusy(null)
    }
  }

  const openFor = (i: Incident) => {
    const t = toTime(i.openedAt)
    // Until the page hydrates there is no clock: the server and the browser both write nothing for a timestamp.
    if (t === null) return i.open
    return now === null ? "" : formatDuration(Math.max(0, now - t), { locale })
  }

  // One list of columns for the table and the phone rows: the incident is the row's title, its severity the trailing
  // shape and word, its state and age the line under it.
  const columns: ResponsiveTableColumn<Incident>[] = [
    { id: "severity", header: l.columns.severity, cell: (i) => <InlineStatus status={sevTone[i.severity]}>{l.severity(i.severity)}</InlineStatus>, phone: "trailing", className: "w-28" },
    {
      id: "incident",
      header: l.columns.incident,
      phone: "title",
      cell: (i) => (
        <span className="flex flex-col whitespace-normal">
          <span>{i.title}</span>
          <span className="font-mono text-xs font-normal text-muted-foreground">{i.id}</span>
        </span>
      ),
      phoneCell: (i) => i.title,
    },
    { id: "state", header: l.columns.state, cell: (i) => l.states[i.state] },
    {
      id: "owner",
      header: l.columns.owner,
      phone: "hidden",
      // Nobody owning it is said in words; Take is the row's action, at the end of the row.
      cell: (i) =>
        i.owner ? (
          <span className="flex items-center gap-2">
            <Avatar className="size-6">
              <AvatarFallback className="text-xs">{i.owner.initials}</AvatarFallback>
            </Avatar>
            {i.owner.name}
          </span>
        ) : (
          <span className="text-muted-foreground">{l.nobody}</span>
        ),
    },
    { id: "robots", header: l.columns.robots, cell: (i) => formatCount(i.robots, { locale }), align: "end", phone: "hidden", className: "hidden tabular-nums lg:table-cell" },
    { id: "open", header: l.columns.open, cell: openFor, align: "end", className: "text-muted-foreground tabular-nums" },
  ]

  const count = (t: IncidentQueueTab) => (counts?.[t] === undefined ? "" : ` ${formatCount(counts[t], { compact: true, locale })}`)
  const showTake = !!onTake && (mayWrite || denied === "disabled")

  return (
    <div data-slot="incident-queue" className="flex flex-col gap-4">
      {/* Two slices that cover the queue, one always on: a SegmentedControl, each count after its word. */}
      <SegmentedControl
        aria-label={l.tabs}
        value={tab}
        onValueChange={(v) => {
          if (!v) return
          onTabChange?.(v as IncidentQueueTab)
          if (query.page !== 1) onQueryChange({ ...query, page: 1 })
        }}
        className={state === "forbidden" ? "hidden" : "w-auto self-start"}
      >
        {(["open", "resolved"] as const).map((t) => (
          <SegmentedControlItem key={t} value={t}>
            {l.tab[t]}
            {count(t)}
          </SegmentedControlItem>
        ))}
      </SegmentedControl>

      {failure && (
        <Alert tone="danger">
          <CircleAlert aria-hidden="true" />
          <AlertTitle>{l.failed}</AlertTitle>
          <AlertDescription className="flex flex-wrap items-center justify-between gap-2">
            <span>{l.errors[failure] ?? l.failedBody}</span>
            <Button variant="ghost" size="sm" onClick={() => setFailure(null)}>
              {l.dismiss}
            </Button>
          </AlertDescription>
        </Alert>
      )}

      <DataState state={state === "empty" ? "ready" : state} error={error} onRetry={onRetry} labels={l.data}>
        <ResponsiveTable
          label={l.table[tab]}
          rows={page.items}
          columns={columns}
          rowKey={(i) => i.id}
          onRowClick={onOpen}
          rowActions={
            showTake
              ? (i) =>
                  i.owner || i.state === "Resolved" ? null : (
                    <PermissionGate allowed={mayWrite} mode="disabled" reason={l.denied}>
                      <Button size="sm" variant="secondary" aria-label={l.takeName(i.id)} loading={busy === i.id} onClick={() => void take(i)}>
                        {l.take}
                      </Button>
                    </PermissionGate>
                  )
              : undefined
          }
          empty={<EmptyState size="inline" icon={CircleCheck} title={l.empty[tab]} description={l.emptyBody[tab]} />}
        />
      </DataState>

      {state !== "loading" && state !== "error" && state !== "forbidden" && page.total > query.limit && (
        <Pagination page={query.page - 1} pageSize={query.limit} total={page.total} onPageChange={(p) => onQueryChange({ ...query, page: p + 1 })} locale={locale} />
      )}
    </div>
  )
}

// Sample data. Severity 1 stops work at a site; 2 slows it; 3 is a nuisance.
export const sampleIncidents: Incident[] = [
  { id: "IN-2043", title: "Two robots lost signal in the car park", severity: 1, state: "Unassigned", robots: 2, open: "4 min" },
  { id: "IN-2041", title: "Door C3 blocks the loading bay route", severity: 2, state: "Investigating", owner: { name: "Kai Chen", initials: "KC" }, robots: 1, open: "38 min" },
  { id: "IN-2039", title: "Dock 2 charges slowly", severity: 3, state: "Monitoring", owner: { name: "Ana Ruiz", initials: "AR" }, robots: 3, open: "2 h 10 min" },
  { id: "IN-2035", title: "Map drift on floor 2 after the refit", severity: 2, state: "Resolved", owner: { name: "Mei Lin", initials: "ML" }, robots: 4, open: "1 day" },
]

const order: Incident["state"][] = ["Unassigned", "Investigating", "Monitoring", "Resolved"]

/**
 * Open incidents, unowned first, then by severity and age; severity has a shape and a number, and nobody-owns-it is a
 * button. This is IncidentQueueContent on sample data in a sample shell, the sample sorting and counting as a server would.
 */
export function IncidentQueue({ onOpen, onTake }: { onOpen?: (incident: Incident) => void; onTake?: (incident: Incident) => void } = {}) {
  const [tab, setTab] = React.useState<IncidentQueueTab>("open")
  const [query, setQuery] = React.useState<ListQuery>({ page: 1, limit: 20 })
  const [list, setList] = React.useState(sampleIncidents)
  const inTab = (t: IncidentQueueTab) => list.filter((i) => (t === "open" ? i.state !== "Resolved" : i.state === "Resolved"))
  const rows = inTab(tab).sort((a, b) => order.indexOf(a.state) - order.indexOf(b.state) || a.severity - b.severity)
  return (
    <AppShell
      product="Fleet console"
      nav={sampleNav}
      current="#incidents"
      title="Incidents"
      user={sampleUser}
      actions={
        <Button size="sm">
          <Plus aria-hidden="true" />
          Declare incident
        </Button>
      }
    >
      <IncidentQueueContent
        page={{ items: rows, total: rows.length }}
        query={query}
        onQueryChange={setQuery}
        tab={tab}
        onTabChange={setTab}
        counts={{ open: inTab("open").length, resolved: inTab("resolved").length }}
        onOpen={onOpen}
        onTake={(i) => {
          onTake?.(i)
          setList((all) => all.map((x) => (x.id === i.id ? { ...x, state: "Investigating", owner: { name: sampleUser.name, initials: sampleUser.initials } } : x)))
        }}
      />
    </AppShell>
  )
}
