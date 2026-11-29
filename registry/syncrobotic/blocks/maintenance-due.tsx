// @syncrobotic/maintenance-due v0.59.0 · update: npx shadcn add @syncrobotic/maintenance-due --overwrite
"use client"

import * as React from "react"
import { CircleCheck } from "lucide-react"
import { AppShell, sampleNav, sampleUser } from "@/registry/syncrobotic/blocks/app-shell"
import { errorCodeOf, isStepUpCancelled } from "@/registry/syncrobotic/hooks/use-step-up"
import { formatCount } from "@/registry/syncrobotic/lib/format-number"
import type { ListPage, ListQuery } from "@/registry/syncrobotic/lib/list-query"
import { formatAbsolute, type DateInput } from "@/registry/syncrobotic/lib/relative-time"
import { InlineStatus } from "@/registry/syncrobotic/shell/status-eyebrow"
import { Button } from "@/registry/syncrobotic/ui/button"
import { DataState, type DataStateError, type DataStateKind, type DataStateLabels } from "@/registry/syncrobotic/ui/data-state"
import { EmptyState } from "@/registry/syncrobotic/ui/empty-state"
import { FreshnessStamp, type FreshnessStampLabels, type FreshnessThresholds } from "@/registry/syncrobotic/ui/freshness-stamp"
import { Meter } from "@/registry/syncrobotic/ui/meter"
import { Pagination } from "@/registry/syncrobotic/ui/pagination"
import { PermissionGate } from "@/registry/syncrobotic/ui/permission-gate"
import { ResponsiveTable, type ResponsiveTableColumn } from "@/registry/syncrobotic/ui/responsive-table"

export type Due = {
  /** A stable key; the robot and task when omitted. */
  id?: string
  robot: string
  task: string
  /** Hours run since the last service, as the robot last reported them. */
  hours: number
  every: number
  /** When it falls due, as people read it ("In about 2 days", "12 h over"). */
  due: string
  /** The booked slot, as people read it, when there is no `bookedAt`. */
  booked?: string
  /** ISO 8601: the booked slot, written in the reader's language instead of `booked`. */
  bookedAt?: string
}

export type MaintenanceDueLabels = {
  table: string
  columns: { robot: string; task: string; hours: string; due: string }
  /** The meter's name: "Patrol dog 9E37, hours since Leg joints and bearings". */
  meter: (robot: string, task: string) => string
  of: (every: string) => string
  /** A phone row's hours: "212 of 200 h". */
  hoursOf: (hours: string, every: string) => string
  overdue: string
  dueSoon: string
  /** The line above the table, from the server's counts: "1 overdue · 1 due this week". */
  summary: (overdue: number, dueSoon: number) => string
  book: string
  bookName: (robot: string) => string
  booked: (when: string) => string
  denied: string
  empty: string
  emptyBody: string
  failed: string
  errors: Record<string, string>
  freshness?: Partial<FreshnessStampLabels>
  data?: Partial<DataStateLabels>
}

export const defaultMaintenanceDueLabels: MaintenanceDueLabels = {
  table: "Service coming due",
  columns: { robot: "Robot", task: "Service", hours: "Hours since last", due: "Due" },
  meter: (robot, task) => `${robot}, hours since ${task}`,
  of: (every) => `of ${every} h`,
  hoursOf: (hours, every) => `${hours} of ${every} h`,
  overdue: "Overdue",
  dueSoon: "Due soon",
  summary: (overdue, dueSoon) => `${overdue} overdue · ${dueSoon} due this week`,
  book: "Book",
  bookName: (robot) => `Book service for ${robot}`,
  booked: (when) => `Booked ${when}`,
  denied: "You need the maintenance:write permission. A project admin can grant it.",
  empty: "Nothing coming due",
  emptyBody: "Every robot is inside its service interval.",
  failed: "That was not booked. Nothing was changed; try again.",
  errors: {},
}

// Past the interval is overdue, past 90 % is due soon: each an InlineStatus, its shape and word. The when stays grey.
const dueState = (r: Due) => {
  const pct = (r.hours / r.every) * 100
  return pct >= 100 ? ("overdue" as const) : pct >= 90 ? ("dueSoon" as const) : undefined
}

export type MaintenanceDueContentProps = {
  /** One page in the server's order (most overdue first), and its count of all. */
  page: ListPage<Due>
  query: ListQuery
  onQueryChange: (query: ListQuery) => void
  /** The server's counts across every page, for the line above the table. */
  counts?: { overdue: number; dueSoon: number }
  /** A note after the counts, such as where the intervals come from. */
  note?: React.ReactNode
  /** When the hours were last reported, and the server's liveness, for a FreshnessStamp beside the counts. */
  reportedAt?: DateInput | null
  thresholds?: FreshnessThresholds
  state?: DataStateKind
  error?: DataStateError | null
  onRetry?: () => void
  can?: (permission: string) => boolean
  permissions?: { write?: string }
  denied?: "disabled" | "hidden"
  /** Books a slot, which takes the robot off missions then; run it through your step-up if your API asks. */
  onBook?: (row: Due) => Promise<void>
  locale?: string
  timeZone?: string
  labels?: Partial<MaintenanceDueLabels>
}

/**
 * Service coming due as your data draws it: one page with the server's `total` and counts, a meter per robot that turns
 * amber near its interval and red past it, Book as a promise, words from `labels`.
 */
export function MaintenanceDueContent({
  page,
  query,
  onQueryChange,
  counts,
  note,
  reportedAt,
  thresholds,
  state = "ready",
  error,
  onRetry,
  can,
  permissions,
  denied = "disabled",
  onBook,
  locale,
  timeZone,
  labels,
}: MaintenanceDueContentProps) {
  const l = { ...defaultMaintenanceDueLabels, ...labels }
  const mayWrite = can ? can(permissions?.write ?? "maintenance:write") : true
  const [busy, setBusy] = React.useState<string | null>(null)
  const [failure, setFailure] = React.useState<string | null>(null)
  const keyOf = (r: Due) => r.id ?? r.robot + r.task
  const n = (v: number) => formatCount(v, { locale })

  const book = async (r: Due) => {
    if (!onBook) return
    setBusy(keyOf(r))
    setFailure(null)
    try {
      await onBook(r)
    } catch (e) {
      if (!isStepUpCancelled(e)) setFailure(l.errors[errorCodeOf(e) ?? ""] ?? l.failed)
    } finally {
      setBusy(null)
    }
  }

  // One list of columns for the table and the phone rows: the robot is the row's title, the service and the hours the line
  // under it, and a due state, when there is one, its trailing shape and word.
  const columns: ResponsiveTableColumn<Due>[] = [
    { id: "robot", header: l.columns.robot, cell: (r) => <span className="font-medium">{r.robot}</span>, phoneCell: (r) => r.robot },
    { id: "task", header: l.columns.task, cell: (r) => r.task, className: "hidden lg:table-cell" },
    {
      id: "hours",
      header: l.columns.hours,
      cell: (r) => <Meter inline label={l.meter(r.robot, r.task)} value={r.hours} max={r.every} unit={l.of(n(r.every))} higherIsWorse low={r.every * 0.9} critical={r.every} locale={locale} />,
      phoneCell: (r) => l.hoursOf(n(r.hours), n(r.every)),
      className: "lg:w-56",
    },
    {
      id: "due",
      header: l.columns.due,
      phone: "trailing",
      cell: (r) => {
        const s = dueState(r)
        return (
          <span className="flex flex-wrap items-center gap-x-2">
            {s && <InlineStatus status={s === "overdue" ? "danger" : "warning"}>{l[s]}</InlineStatus>}
            <span className="text-muted-foreground">{r.due}</span>
          </span>
        )
      },
      phoneCell: (r) => {
        const s = dueState(r)
        return s ? <InlineStatus status={s === "overdue" ? "danger" : "warning"}>{l[s]}</InlineStatus> : undefined
      },
    },
  ]

  const showBook = !!onBook && (mayWrite || denied === "disabled")

  return (
    <div data-slot="maintenance-due" className="flex flex-col gap-4">
      {state !== "forbidden" && (counts || note || thresholds) && (
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-sm text-muted-foreground">
            {counts && l.summary(counts.overdue, counts.dueSoon)}
            {counts && note && " · "}
            {note}
          </p>
          {thresholds && <FreshnessStamp lastAt={reportedAt} thresholds={thresholds} locale={locale} timeZone={timeZone} labels={l.freshness} />}
        </div>
      )}
      {failure && (
        <p role="alert" className="text-sm text-danger">
          {failure}
        </p>
      )}
      <DataState state={state === "empty" ? "ready" : state} error={error} onRetry={onRetry} labels={l.data}>
        <ResponsiveTable
          label={l.table}
          rows={page.items}
          columns={columns}
          rowKey={keyOf}
          rowActions={
            showBook
              ? (r) =>
                  r.booked || r.bookedAt ? (
                    <span className="text-sm whitespace-nowrap text-muted-foreground">{l.booked(r.bookedAt ? formatAbsolute(r.bookedAt, { locale, timeZone }) : r.booked!)}</span>
                  ) : (
                    // One style on every row: the urgency is in the meter and the due date, not in the button.
                    <PermissionGate allowed={mayWrite} mode="disabled" reason={l.denied}>
                      <Button size="sm" variant="secondary" aria-label={l.bookName(r.robot)} loading={busy === keyOf(r)} onClick={() => void book(r)}>
                        {l.book}
                      </Button>
                    </PermissionGate>
                  )
              : undefined
          }
          empty={<EmptyState size="inline" icon={CircleCheck} title={l.empty} description={l.emptyBody} />}
        />
      </DataState>
      {state !== "loading" && state !== "error" && state !== "forbidden" && page.total > query.limit && (
        <Pagination page={query.page - 1} pageSize={query.limit} total={page.total} onPageChange={(p) => onQueryChange({ ...query, page: p + 1 })} locale={locale} />
      )}
    </div>
  )
}

// Sample data: hours run since the last service, against the interval. Past 90 % is due soon; past 100 % is overdue.
export const sampleDue: Due[] = [
  { robot: "Patrol dog 9E37", task: "Leg joints and bearings", hours: 212, every: 200, due: "12 h over" },
  { robot: "Patrol dog 7F3A", task: "Lidar clean and calibrate", hours: 186, every: 200, due: "In about 2 days" },
  { robot: "Patrol dog 1715", task: "Battery health check", hours: 140, every: 250, due: "In about 9 days", booked: "Thu 26 Nov" },
  { robot: "Patrol dog DAA6", task: "Leg joints and bearings", hours: 64, every: 200, due: "In about 3 weeks" },
]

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
        counts={{ overdue: rows.filter((r) => dueState(r) === "overdue").length, dueSoon: rows.filter((r) => dueState(r) === "dueSoon").length }}
        note="intervals from the manufacturer's service plan"
        onBook={async (r) => setRows((l) => l.map((x) => (x === r ? { ...x, booked: "tomorrow, 08:00" } : x)))}
      />
    </AppShell>
  )
}
