// @syncrobotic/rollout-overview v0.73.0 · update: npx shadcn add @syncrobotic/rollout-overview --overwrite
"use client"

import * as React from "react"
import { Pause, Play, Undo2 } from "lucide-react"
import { errorCodeOf, isStepUpCancelled } from "@/registry/syncrobotic/hooks/use-step-up"
import { formatCount } from "@/registry/syncrobotic/lib/format-number"
import type { ListPage, ListQuery } from "@/registry/syncrobotic/lib/list-query"
import type { DateInput } from "@/registry/syncrobotic/lib/relative-time"
import { InlineStatus } from "@/registry/syncrobotic/shell/status-eyebrow"
import type { Status } from "@/registry/syncrobotic/shell/status-glyph"
import { Button } from "@/registry/syncrobotic/ui/button"
import {
  DataState,
  type DataStateError,
  type DataStateKind,
  type DataStateLabels,
} from "@/registry/syncrobotic/ui/data-state"
import {
  FreshnessStamp,
  type FreshnessStampLabels,
  type FreshnessThresholds,
} from "@/registry/syncrobotic/ui/freshness-stamp"
import { Pagination } from "@/registry/syncrobotic/ui/pagination"
import { PermissionGate } from "@/registry/syncrobotic/ui/permission-gate"
import { Progress } from "@/registry/syncrobotic/ui/progress"
import { ResponsiveTable, type ResponsiveTableColumn } from "@/registry/syncrobotic/ui/responsive-table"
import { Reveal } from "@/registry/syncrobotic/ui/reveal"
import { SectionHeader } from "@/registry/syncrobotic/ui/section-header"
import { Stepper, StepperItem } from "@/registry/syncrobotic/ui/stepper"

// A firmware rollout while it runs: its stage, the gates that pause it, and the robots in the stage, failures first.

export type RolloutRobotState = "updated" | "updating" | "failed" | "waiting"
export type RolloutRobot = { id?: string; robot: string; state: RolloutRobotState; progress?: number; note: string }

export type Rollout = {
  version: string
  /** The stage running now, from 1. */
  stage: number
  stages: { name: string; robots: number }[]
  paused?: boolean
  /** Who paused it, when it is paused. */
  pausedBy?: string | null
  /** The server's counts across the whole rollout. */
  updated: number
  failed: number
  total: number
  /** When the robots' progress was last reported. */
  reportedAt?: DateInput | null
}

export type RolloutGate = { name: string; rule: string; value: string; ok: boolean }

export type RolloutOverviewLabels = {
  stageOf: (stage: number, of: number, name: string) => string
  pausedAt: (stage: number, who?: string | null) => string
  progress: (updated: string, total: string, failed: string) => string
  stageRobots: (n: number) => string
  pause: string
  resume: string
  rollBack: string
  gates: string
  gatesBody: string
  passing: string
  failing: string
  robots: string
  columns: { robot: string; state: string; progress: string; note: string }
  states: Record<RolloutRobotState, string>
  progressName: (robot: string) => string
  retry: string
  retryName: (robot: string) => string
  denied: string
  failed: string
  errors: Record<string, string>
  freshness?: Partial<FreshnessStampLabels>
  data?: Partial<DataStateLabels>
}

export const defaultRolloutOverviewLabels: RolloutOverviewLabels = {
  stageOf: (stage, of, name) => `Stage ${stage} of ${of}, ${name} of the fleet`,
  pausedAt: (stage, who) => (who ? `Paused at stage ${stage} by ${who}` : `Paused at stage ${stage}`),
  progress: (updated, total, failed) => `${updated} of ${total} robots updated · ${failed} failed`,
  stageRobots: (n) => `${n} ${n === 1 ? "robot" : "robots"}`,
  pause: "Pause rollout",
  resume: "Resume rollout",
  rollBack: "Roll back",
  gates: "Gates",
  gatesBody: "The rollout pauses itself if one fails.",
  passing: "Passing",
  failing: "Failing",
  robots: "Robots in this stage",
  columns: { robot: "Robot", state: "State", progress: "Progress", note: "Detail" },
  states: { updated: "Updated", updating: "Updating", failed: "Failed", waiting: "Waiting to dock" },
  progressName: (robot) => `${robot} update progress`,
  retry: "Retry",
  retryName: (robot) => `Retry ${robot}`,
  denied: "You need the rollouts:write permission. A project admin can grant it.",
  failed: "That did not work. Nothing was changed; try again.",
  errors: {},
}

const tone: Record<RolloutRobotState, Status> = {
  updated: "normal",
  updating: "active",
  failed: "danger",
  waiting: "offline",
}

export type RolloutOverviewContentProps = {
  rollout?: Rollout | null
  gates: readonly RolloutGate[]
  /** One page of the stage's robots in the server's order (failures first), and its count of all. */
  robots: ListPage<RolloutRobot>
  query: ListQuery
  onQueryChange: (query: ListQuery) => void
  /** The server's liveness, for the FreshnessStamp beside the progress. */
  thresholds?: FreshnessThresholds
  state?: DataStateKind
  error?: DataStateError | null
  onRetry?: () => void
  can?: (permission: string) => boolean
  permissions?: { write?: string }
  /** Pause, resume, roll back and retry each run through your step-up if your API asks. */
  onPause?: () => Promise<void>
  onResume?: () => Promise<void>
  onRollBack?: () => Promise<void>
  onRetryRobot?: (robot: RolloutRobot) => Promise<void>
  locale?: string
  timeZone?: string
  labels?: Partial<RolloutOverviewLabels>
}

/**
 * A running rollout as your data draws it: its stage, the gates that pause it and one page of the stage's robots, with
 * pause, resume, roll back and retry as promises. Updating is the only blue; a failing gate the only red.
 */
export function RolloutOverviewContent({
  rollout,
  gates,
  robots,
  query,
  onQueryChange,
  thresholds,
  state = "ready",
  error,
  onRetry,
  can,
  permissions,
  onPause,
  onResume,
  onRollBack,
  onRetryRobot,
  locale,
  timeZone,
  labels,
}: RolloutOverviewContentProps) {
  const l = { ...defaultRolloutOverviewLabels, ...labels }
  const mayWrite = can ? can(permissions?.write ?? "rollouts:write") : true
  const [busy, setBusy] = React.useState<string | null>(null)
  const [failure, setFailure] = React.useState<string | null>(null)
  const id = React.useId()
  const n = (v: number) => formatCount(v, { locale })

  const run = async (key: string, fn?: () => Promise<void>) => {
    if (!fn) return
    setBusy(key)
    setFailure(null)
    try {
      await fn()
    } catch (e) {
      // A cancelled step-up changed nothing: say nothing.
      if (!isStepUpCancelled(e)) setFailure(l.errors[errorCodeOf(e) ?? ""] ?? l.failed)
    } finally {
      setBusy(null)
    }
  }

  // One list of columns for the table and the phone rows: the robot is the row's title, its state the trailing shape and
  // word, and the progress and detail the line under it.
  const columns: ResponsiveTableColumn<RolloutRobot>[] = [
    {
      id: "robot",
      header: l.columns.robot,
      cell: (r) => <span className="font-medium">{r.robot}</span>,
      phoneCell: (r) => r.robot,
    },
    {
      id: "state",
      header: l.columns.state,
      cell: (r) => <InlineStatus status={tone[r.state]}>{l.states[r.state]}</InlineStatus>,
      phone: "trailing",
    },
    {
      id: "progress",
      header: l.columns.progress,
      className: "w-40",
      // Updating is the only blue: the bar of the running work. The state word beside it stays grey.
      cell: (r) =>
        r.state === "updating" ? (
          <span className="flex items-center gap-2">
            <Progress value={r.progress} aria-label={l.progressName(r.robot)} />
            <span className="text-xs text-muted-foreground tabular-nums">{r.progress ?? 0} %</span>
          </span>
        ) : (
          <span className="text-muted-foreground">—</span>
        ),
      phoneCell: (r) => (r.state === "updating" ? `${r.progress ?? 0} %` : undefined),
    },
    { id: "note", header: l.columns.note, cell: (r) => r.note, className: "whitespace-normal text-muted-foreground" },
  ]

  const action = (
    key: string,
    fn: (() => Promise<void>) | undefined,
    icon: React.ReactNode,
    word: string,
    variant: "ghost" | "secondary",
  ) =>
    fn && (
      <PermissionGate allowed={mayWrite} mode="disabled" reason={l.denied}>
        {/* Icon-only on a phone, so the row keeps its room; the words come back from 640 px. */}
        <Button
          size="sm"
          variant={variant}
          className="max-sm:w-(--h-sm) max-sm:px-0"
          loading={busy === key}
          onClick={() => void run(key, fn)}
        >
          {icon}
          <span className="max-sm:sr-only">{word}</span>
        </Button>
      </PermissionGate>
    )

  return (
    <DataState
      state={state === "ready" && !rollout ? "loading" : state}
      error={error}
      onRetry={onRetry}
      labels={l.data}
    >
      {rollout && (
        <div data-slot="rollout-overview" className="flex flex-col gap-6">
          <div className="flex flex-col gap-4 rounded-md bg-card p-4 ring-1 ring-border">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-sm font-medium">
                {rollout.paused
                  ? l.pausedAt(rollout.stage, rollout.pausedBy)
                  : l.stageOf(rollout.stage, rollout.stages.length, rollout.stages[rollout.stage - 1]?.name ?? "")}
              </span>
              <span className="flex items-center gap-2">
                {action("rollback", onRollBack, <Undo2 aria-hidden="true" />, l.rollBack, "ghost")}
                {rollout.paused
                  ? action("resume", onResume, <Play aria-hidden="true" />, l.resume, "secondary")
                  : action("pause", onPause, <Pause aria-hidden="true" />, l.pause, "secondary")}
              </span>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-sm text-muted-foreground tabular-nums">
                {l.progress(n(rollout.updated), n(rollout.total), n(rollout.failed))}
              </span>
              {thresholds && (
                <FreshnessStamp
                  lastAt={rollout.reportedAt}
                  thresholds={thresholds}
                  locale={locale}
                  timeZone={timeZone}
                  labels={l.freshness}
                />
              )}
            </div>
            <Stepper value={rollout.stage} size="sm">
              {rollout.stages.map((s) => (
                <StepperItem key={s.name} title={s.name} description={l.stageRobots(s.robots)} />
              ))}
            </Stepper>
          </div>

          <Reveal open={!!failure} className="-mt-6">
            {failure && (
              <p role="alert" className="pt-6 text-sm text-danger">
                {failure}
              </p>
            )}
          </Reveal>

          {gates.length > 0 && (
            <section aria-labelledby={`${id}-gates`} className="flex flex-col gap-3">
              <SectionHeader id={`${id}-gates`} title={l.gates} description={l.gatesBody} />
              {/* The cards share their rows (subgrid), so a title on two lines moves every value down with it, never one alone. */}
              <ul className="grid gap-3 sm:grid-cols-3">
                {gates.map((g) => (
                  <li
                    key={g.name}
                    className="flex flex-col gap-1 rounded-md bg-card p-4 ring-1 ring-border sm:row-span-3 sm:grid sm:grid-rows-subgrid"
                  >
                    <span className="text-sm text-muted-foreground">{g.name}</span>
                    <span className="text-xl font-bold tabular-nums">{g.value}</span>
                    {/* A passing gate stays grey; a failing one takes the danger shape and word. */}
                    <span className="text-xs text-muted-foreground">
                      {g.ok ? (
                        `${l.passing}: ${g.rule}`
                      ) : (
                        <InlineStatus status="danger">{`${l.failing}: ${g.rule}`}</InlineStatus>
                      )}
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          <section aria-labelledby={`${id}-robots`} className="flex flex-col gap-3">
            <SectionHeader id={`${id}-robots`} title={l.robots} count={robots.total} locale={locale} />
            <ResponsiveTable
              label={l.robots}
              rows={robots.items}
              columns={columns}
              rowKey={(r) => r.id ?? r.robot}
              rowActions={
                onRetryRobot
                  ? (r) =>
                      r.state === "failed" ? (
                        <PermissionGate allowed={mayWrite} mode="disabled" reason={l.denied}>
                          <Button
                            size="sm"
                            variant="secondary"
                            aria-label={l.retryName(r.robot)}
                            loading={busy === `retry:${r.id ?? r.robot}`}
                            onClick={() => void run(`retry:${r.id ?? r.robot}`, () => onRetryRobot(r))}
                          >
                            {l.retry}
                          </Button>
                        </PermissionGate>
                      ) : null
                  : undefined
              }
            />
            {robots.total > query.limit && (
              <Pagination
                page={query.page - 1}
                pageSize={query.limit}
                total={robots.total}
                onPageChange={(p) => onQueryChange({ ...query, page: p + 1 })}
                locale={locale}
              />
            )}
          </section>
        </div>
      )}
    </DataState>
  )
}

export const sampleRollout: Rollout = {
  version: "2.4.1",
  stage: 3,
  stages: [
    { name: "Canary", robots: 2 },
    { name: "10 %", robots: 6 },
    { name: "50 %", robots: 28 },
    { name: "All", robots: 56 },
  ],
  updated: 25,
  failed: 1,
  total: 56,
}

export const sampleRolloutGates: RolloutGate[] = [
  { name: "Failed updates", rule: "at most 2 in this stage", value: "1", ok: true },
  { name: "Robots stopping after update", rule: "none in 30 min", value: "0", ok: true },
  { name: "Mission success", rule: "at least 95 %", value: "98 %", ok: true },
]

export const sampleRolloutRobots: RolloutRobot[] = [
  {
    robot: "Patrol dog 4A11",
    state: "failed",
    note: "Checksum mismatch after download. Still on 2.4.0, working normally.",
  },
  { robot: "Patrol dog 7F3A", state: "updating", progress: 62, note: "Installing, robot docked" },
  { robot: "Patrol dog 1715", state: "updating", progress: 18, note: "Downloading" },
  { robot: "Patrol dog DAA6", state: "updated", note: "2.4.1, health checks passed" },
  { robot: "Patrol dog B812", state: "waiting", note: "Waits until it docks after its mission (about 22:40)" },
]
