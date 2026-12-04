// @syncrobotic/agent-runs v0.73.0 · update: npx shadcn add @syncrobotic/agent-runs --overwrite
"use client"

import * as React from "react"
import { CircleAlert, Sparkles } from "lucide-react"
import { errorCodeOf, isStepUpCancelled } from "@/registry/syncrobotic/hooks/use-step-up"
import { formatCount } from "@/registry/syncrobotic/lib/format-number"
import type { ListPage, ListQuery } from "@/registry/syncrobotic/lib/list-query"
import { formatAbsolute, formatDuration } from "@/registry/syncrobotic/lib/relative-time"
import { InlineStatus } from "@/registry/syncrobotic/shell/status-eyebrow"
import type { Status } from "@/registry/syncrobotic/shell/status-glyph"
import type { TraceStatus } from "@/registry/syncrobotic/ui/trace"
import { Alert, AlertDescription, AlertTitle } from "@/registry/syncrobotic/ui/alert"
import { Button } from "@/registry/syncrobotic/ui/button"
import {
  DataState,
  type DataStateError,
  type DataStateKind,
  type DataStateLabels,
} from "@/registry/syncrobotic/ui/data-state"
import { EmptyState } from "@/registry/syncrobotic/ui/empty-state"
import { Pagination } from "@/registry/syncrobotic/ui/pagination"
import { PermissionGate } from "@/registry/syncrobotic/ui/permission-gate"
import { ResponsiveTable, type ResponsiveTableColumn } from "@/registry/syncrobotic/ui/responsive-table"
import { Reveal } from "@/registry/syncrobotic/ui/reveal"
import { SegmentedControl, SegmentedControlItem } from "@/registry/syncrobotic/ui/segmented-control"

// What the AI agents did: each run's goal, trigger and state; one waiting for approval comes first with the only
// button.

export type Run = {
  id: string
  agent: string
  goal: string
  /** What started it, in words: "Incident IN-2041", "Daily 08:00". */
  trigger: string
  status: TraceStatus | "approval"
  /** ISO 8601: written in the reader's language and time zone. */
  startedAt?: string
  /** The start as written ("21:58"), when there is no `startedAt`. */
  started?: string
  /** How long it has run, in ms. */
  duration: number
  steps: number
}

/** The slices of the list; the server filters by them. */
export type AgentRunsFilter = "all" | "attention" | "running"

export type AgentRunsLabels = {
  filters: string
  filter: Record<AgentRunsFilter, string>
  /** The line beside the filters. */
  note: string
  table: string
  columns: { run: string; agent: string; state: string; trigger: string; steps: string; time: string }
  states: Record<Run["status"], string>
  /** The Started by cell: what started it and when. */
  startedBy: (trigger: string, time: string) => string
  review: string
  /** The Review button's name for screen readers. */
  reviewName: (goal: string) => string
  denied: string
  empty: Record<AgentRunsFilter, string>
  emptyBody: Record<AgentRunsFilter, string>
  failed: string
  failedBody: string
  errors: Record<string, string>
  dismiss: string
  data?: Partial<DataStateLabels>
}

export const defaultAgentRunsLabels: AgentRunsLabels = {
  filters: "Show runs",
  filter: { all: "All", attention: "Needs someone", running: "Running" },
  note: "Agents only suggest changes to robots; a person approves them.",
  table: "Agent runs",
  columns: { run: "Run", agent: "Agent", state: "State", trigger: "Started by", steps: "Steps", time: "Time" },
  states: {
    approval: "Needs your approval",
    running: "Running",
    error: "Failed",
    done: "Done",
    warning: "Done with warnings",
    pending: "Queued",
    skipped: "Skipped",
  },
  startedBy: (trigger, time) => (time ? `${trigger}, ${time}` : trigger),
  review: "Review",
  reviewName: (goal) => `Review ${goal}`,
  denied: "You need the agents:approve permission. A project admin can grant it.",
  empty: { all: "No runs yet", attention: "Nothing needs you", running: "Nothing running" },
  emptyBody: {
    all: "Runs show up here as soon as an agent starts one.",
    attention: "Approvals and failures show up here.",
    running: "Runs show up here while an agent works.",
  },
  failed: "That did not work",
  failedBody: "Nothing was changed. Try again.",
  errors: {},
  dismiss: "Dismiss",
}

// Each state is a shape and a word; only the two that need someone (an approval, a failure) are coloured.
const runStatus: Record<Run["status"], Status> = {
  approval: "warning",
  running: "active",
  error: "danger",
  done: "normal",
  warning: "warning",
  pending: "normal",
  skipped: "normal",
}

export type AgentRunsContentProps = {
  /** One page of runs in the server's order (approvals first), and its count of all. */
  page: ListPage<Run>
  query: ListQuery
  onQueryChange: (query: ListQuery) => void
  filter?: AgentRunsFilter
  /** A new slice; the block also sends the query back to page 1. */
  onFilterChange?: (filter: AgentRunsFilter) => void
  /** Each slice's count, from the server's summary. A slice without one shows no number. */
  counts?: Partial<Record<AgentRunsFilter, number>>
  state?: DataStateKind
  error?: DataStateError | null
  onRetry?: () => void
  can?: (permission: string) => boolean
  permissions?: { approve?: string }
  onOpen?: (run: Run) => void
  /** Opens a run waiting for approval; without the approve permission Review is disabled with the reason. */
  onReview?: (run: Run) => void | Promise<void>
  locale?: string
  /** IANA zone for `startedAt`; the browser's when omitted. */
  timeZone?: string
  labels?: Partial<AgentRunsLabels>
}

/**
 * What the AI agents did, from your data: one page of runs with the server's `total` and per-slice `counts`, Review on
 * a run that waits for approval, gated by agents:approve with the reason. A failure says it failed.
 */
export function AgentRunsContent({
  page,
  query,
  onQueryChange,
  filter = "all",
  onFilterChange,
  counts,
  state = "ready",
  error,
  onRetry,
  can,
  permissions,
  onOpen,
  onReview,
  locale,
  timeZone,
  labels,
}: AgentRunsContentProps) {
  const l = { ...defaultAgentRunsLabels, ...labels }
  const mayApprove = can ? can(permissions?.approve ?? "agents:approve") : true
  const [failure, setFailure] = React.useState<string | null>(null)
  const [busy, setBusy] = React.useState<string | null>(null)

  const review = async (r: Run) => {
    if (!onReview) return
    setFailure(null)
    setBusy(r.id)
    try {
      await onReview(r)
    } catch (e) {
      // A cancelled step-up changed nothing: say nothing.
      if (!isStepUpCancelled(e)) setFailure(errorCodeOf(e) ?? "UNKNOWN")
    } finally {
      setBusy(null)
    }
  }

  const startedAt = (r: Run) => (r.startedAt ? formatAbsolute(r.startedAt, { locale, timeZone }) : (r.started ?? ""))

  // One list of columns for the table and the phone rows: the goal is the row's title, the agent the line under it, the
  // state the trailing shape and word; what started it, the steps and the time stay in the table.
  const columns: ResponsiveTableColumn<Run>[] = [
    {
      id: "run",
      header: l.columns.run,
      phone: "title",
      cell: (r) => (
        <span className="flex flex-col whitespace-normal">
          <span>{r.goal}</span>
          <span className="text-xs font-normal text-muted-foreground">
            {r.agent} · <span className="font-mono">{r.id}</span>
          </span>
        </span>
      ),
      phoneCell: (r) => r.goal,
    },
    { id: "agent", header: l.columns.agent, cell: (r) => r.agent, className: "hidden" },
    {
      id: "state",
      header: l.columns.state,
      cell: (r) => <InlineStatus status={runStatus[r.status]}>{l.states[r.status]}</InlineStatus>,
      phone: "trailing",
    },
    {
      id: "trigger",
      header: l.columns.trigger,
      cell: (r) => l.startedBy(r.trigger, startedAt(r)),
      phone: "hidden",
      className: "hidden text-muted-foreground lg:table-cell",
    },
    {
      id: "steps",
      header: l.columns.steps,
      cell: (r) => formatCount(r.steps, { locale }),
      align: "end",
      phone: "hidden",
      className: "hidden tabular-nums lg:table-cell",
    },
    {
      id: "time",
      header: l.columns.time,
      cell: (r) => formatDuration(r.duration, { locale }),
      align: "end",
      phone: "hidden",
      className: "hidden text-muted-foreground tabular-nums lg:table-cell",
    },
  ]

  const count = (f: AgentRunsFilter) =>
    counts?.[f] === undefined ? "" : ` ${formatCount(counts[f], { compact: true, locale })}`
  const loaded = state !== "loading" && state !== "error" && state !== "forbidden"

  return (
    <div data-slot="agent-runs" className="flex flex-col gap-4">
      <div className={state === "forbidden" ? "hidden" : "flex flex-wrap items-center justify-between gap-2"}>
        {/* A few slices of one list, one always on: a SegmentedControl, each count after its word. */}
        <SegmentedControl
          aria-label={l.filters}
          value={filter}
          onValueChange={(v) => {
            if (!v) return
            onFilterChange?.(v as AgentRunsFilter)
            if (query.page !== 1) onQueryChange({ ...query, page: 1 })
          }}
          className="sm:w-auto"
        >
          {(["all", "attention", "running"] as const).map((f) => (
            <SegmentedControlItem key={f} value={f}>
              {l.filter[f]}
              {count(f)}
            </SegmentedControlItem>
          ))}
        </SegmentedControl>
        <span className="text-sm text-muted-foreground">{l.note}</span>
      </div>

      <Reveal open={!!failure} className="-mt-4">
        {failure && (
          <div className="pt-4">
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
          </div>
        )}
      </Reveal>

      <DataState state={state === "empty" ? "ready" : state} error={error} onRetry={onRetry} labels={l.data}>
        <ResponsiveTable
          label={l.table}
          rows={page.items}
          columns={columns}
          rowKey={(r) => r.id}
          onRowClick={onOpen}
          rowActions={
            onReview
              ? (r) =>
                  r.status === "approval" ? (
                    <PermissionGate allowed={mayApprove} mode="disabled" reason={l.denied}>
                      <Button
                        size="sm"
                        aria-label={l.reviewName(r.goal)}
                        loading={busy === r.id}
                        onClick={() => void review(r)}
                      >
                        {l.review}
                      </Button>
                    </PermissionGate>
                  ) : null
              : undefined
          }
          empty={<EmptyState size="inline" icon={Sparkles} title={l.empty[filter]} description={l.emptyBody[filter]} />}
        />
      </DataState>

      {loaded && page.total > query.limit && (
        <Pagination
          page={query.page - 1}
          pageSize={query.limit}
          total={page.total}
          onPageChange={(p) => onQueryChange({ ...query, page: p + 1 })}
          locale={locale}
        />
      )}
    </div>
  )
}

// Sample data. An agent that wants to change something in the world waits for a person: that wait is the one call to action.
export const sampleAgentRuns: Run[] = [
  {
    id: "run_8c21",
    agent: "Route planner",
    goal: "Reroute around door C3",
    trigger: "Incident IN-2041",
    status: "approval",
    startedAt: "2026-11-26T21:58:00Z",
    duration: 14200,
    steps: 6,
  },
  {
    id: "run_8c1f",
    agent: "Incident writer",
    goal: "Summarise IN-2041 for the morning shift",
    trigger: "Every 30 min",
    status: "running",
    startedAt: "2026-11-26T21:59:00Z",
    duration: 8100,
    steps: 3,
  },
  {
    id: "run_8c0a",
    agent: "Maintenance planner",
    goal: "Book overdue services",
    trigger: "Daily 08:00",
    status: "error",
    startedAt: "2026-11-26T08:00:00Z",
    duration: 3900,
    steps: 4,
  },
  {
    id: "run_8bf3",
    agent: "Route planner",
    goal: "Plan tonight's patrols",
    trigger: "Daily 17:30",
    status: "done",
    startedAt: "2026-11-26T17:30:00Z",
    duration: 22500,
    steps: 9,
  },
  {
    id: "run_8be0",
    agent: "Incident writer",
    goal: "Summarise IN-2039",
    trigger: "Every 30 min",
    status: "done",
    startedAt: "2026-11-26T17:00:00Z",
    duration: 6400,
    steps: 3,
  },
]

/** Which runs each slice holds: for a demo that filters on the client. Your server filters with the same rule. */
export const agentRunsFilters: Record<AgentRunsFilter, (r: Run) => boolean> = {
  all: () => true,
  attention: (r) => r.status === "approval" || r.status === "error",
  running: (r) => r.status === "running",
}
