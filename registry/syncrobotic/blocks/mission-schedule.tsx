// @syncrobotic/mission-schedule v0.59.0 · update: npx shadcn add @syncrobotic/mission-schedule --overwrite
"use client"

import * as React from "react"
import { CircleAlert, Plus, TriangleAlert } from "lucide-react"
import { cn } from "@/lib/utils"
import { AppShell, sampleNav, sampleUser } from "@/registry/syncrobotic/blocks/app-shell"
import { useNow } from "@/registry/syncrobotic/hooks/use-now"
import { errorCodeOf, isStepUpCancelled } from "@/registry/syncrobotic/hooks/use-step-up"
import type { ListPage, ListQuery } from "@/registry/syncrobotic/lib/list-query"
import { formatAbsolute, toTime, type DateInput } from "@/registry/syncrobotic/lib/relative-time"
import { Alert, AlertDescription, AlertTitle } from "@/registry/syncrobotic/ui/alert"
import { StatusGlyph } from "@/registry/syncrobotic/shell/status-glyph"
import { Button } from "@/registry/syncrobotic/ui/button"
import { DataState, type DataStateError, type DataStateKind, type DataStateLabels } from "@/registry/syncrobotic/ui/data-state"
import { EmptyState } from "@/registry/syncrobotic/ui/empty-state"
import { FreshnessStamp, type FreshnessStampLabels, type FreshnessThresholds } from "@/registry/syncrobotic/ui/freshness-stamp"
import { Pagination } from "@/registry/syncrobotic/ui/pagination"
import { PermissionGate } from "@/registry/syncrobotic/ui/permission-gate"
import { SegmentedControl, SegmentedControlItem } from "@/registry/syncrobotic/ui/segmented-control"

export type MissionState = "done" | "running" | "planned" | "conflict"

export type Mission = {
  id: string
  name: string
  start: DateInput
  end: DateInput
  state: MissionState
  /** Why a conflict cannot run as planned, in words: shown in its Alert. */
  note?: string
}

/** One robot's lane. */
export type MissionLane = { id: string; robot: string; missions: Mission[] }

export type MissionScheduleLabels = {
  /** The period switch's name. */
  period: string
  /** The window under the switch: "18:00 to 06:00". */
  window: (from: string, to: string) => string
  /** The phone list's name. */
  list: string
  /** A lane's list name: "Patrol dog 7F3A missions". */
  lane: (robot: string) => string
  noMissions: string
  states: Record<MissionState, string>
  /** The word inside a timeline bar, where a 2-hour bar holds about 12 characters. */
  short: Record<MissionState, string>
  conflict: (robot: string, mission: string, at: string) => string
  key: string
  now: string
  schedule: string
  /** Why Schedule mission is disabled, and who can change it. */
  denied: string
  empty: string
  emptyBody: string
  failed: string
  failedBody: string
  errors: Record<string, string>
  pageEmpty: string
  freshness?: Partial<FreshnessStampLabels>
  data?: Partial<DataStateLabels>
}

export const defaultMissionScheduleLabels: MissionScheduleLabels = {
  period: "Night",
  window: (from, to) => `${from} to ${to}`,
  list: "Missions by robot",
  lane: (robot) => `${robot} missions`,
  noMissions: "No missions",
  states: { done: "Done", running: "Running now", planned: "Planned", conflict: "Cannot run as planned" },
  short: { done: "Done", running: "Running", planned: "Planned", conflict: "Cannot run" },
  conflict: (robot, mission, at) => `${robot}, ${mission} at ${at} cannot run as planned`,
  key: "Key",
  now: "Now",
  schedule: "Schedule mission",
  denied: "You need the missions:write permission. A project admin can grant it.",
  empty: "No robots on this schedule",
  emptyBody: "Robots appear here once they are added to the site.",
  failed: "That did not work",
  failedBody: "Nothing was changed. Try again.",
  errors: {},
  pageEmpty: "0 robots",
}

const slotStyle = {
  done: "bg-muted text-muted-foreground",
  running: "bg-info-subtle text-foreground ring-1 ring-info ring-inset",
  planned: "bg-card text-foreground ring-1 ring-border ring-inset",
  conflict: "bg-warning-subtle text-foreground ring-1 ring-warning ring-inset",
} as const

const HOUR = 3_600_000

export type MissionScheduleContentProps = {
  /** One page of lanes, one per robot, and the server's count of all robots. */
  lanes: ListPage<MissionLane>
  query: ListQuery
  onQueryChange: (query: ListQuery) => void
  /** The span the timeline shows; missions are placed by their times within it. */
  window: { start: DateInput; end: DateInput }
  /** The periods to switch between ("Tonight", "Tomorrow night"); none shows no switch. */
  periods?: { value: string; label: string }[]
  period?: string
  /** A new period; the block also sends the query back to page 1. */
  onPeriodChange?: (period: string) => void
  /** After the window, e.g. the site: "Taipei HQ". */
  place?: string
  /** ms since the epoch for the now-line; null for none; the clock when omitted. */
  now?: number | null
  /** When the robots last reported their missions' states, with the server's liveness, for a FreshnessStamp. */
  reportedAt?: DateInput | null
  thresholds?: FreshnessThresholds
  state?: DataStateKind
  error?: DataStateError | null
  onRetry?: () => void
  can?: (permission: string) => boolean
  permissions?: { write?: string }
  /** Opens your flow for a new mission; run it through your step-up if your API asks. */
  onSchedule?: () => void | Promise<void>
  locale?: string
  /** IANA zone of the site: times are written in it, the same on the server and in the browser. */
  timeZone?: string
  labels?: Partial<MissionScheduleLabels>
}

/**
 * The schedule as your data draws it: one page of robot lanes with the server's `total`, missions placed by their own
 * times in `window` and written through Intl, a conflict's reason above the timeline, and Schedule as a promise.
 */
export function MissionScheduleContent({
  lanes,
  query,
  onQueryChange,
  window: span,
  periods,
  period,
  onPeriodChange,
  place,
  now: nowProp,
  reportedAt,
  thresholds,
  state = "ready",
  error,
  onRetry,
  can,
  permissions,
  onSchedule,
  locale,
  timeZone,
  labels,
}: MissionScheduleContentProps) {
  const l = { ...defaultMissionScheduleLabels, ...labels }
  const mayWrite = can ? can(permissions?.write ?? "missions:write") : true
  const clock = useNow(nowProp === undefined ? 60_000 : null)
  const nowAt = nowProp === undefined ? clock : nowProp
  const [failure, setFailure] = React.useState<string | null>(null)
  const [busy, setBusy] = React.useState(false)
  const from = toTime(span.start) ?? 0
  const hours = Math.max(1, ((toTime(span.end) ?? from) - from) / HOUR)
  const at = (t: DateInput) => ((toTime(t) ?? from) - from) / HOUR
  const pct = (h: number) => `${(h / hours) * 100}%`
  const time = (t: DateInput) => formatAbsolute(t, { precision: "time", locale, timeZone })
  const now = nowAt === null ? undefined : (nowAt - from) / HOUR
  const nowShown = now !== undefined && now >= 0 && now <= hours
  const conflicts = lanes.items.flatMap((lane) => lane.missions.filter((m) => m.state === "conflict").map((m) => ({ ...m, robot: lane.robot })))
  const ready = state === "ready" || state === "stale" || state === "empty"

  const schedule = async () => {
    if (!onSchedule) return
    setFailure(null)
    setBusy(true)
    try {
      await onSchedule()
    } catch (e) {
      // A cancelled step-up changed nothing: say nothing.
      if (!isStepUpCancelled(e)) setFailure(errorCodeOf(e) ?? "UNKNOWN")
    } finally {
      setBusy(false)
    }
  }

  return (
    <div data-slot="mission-schedule" className="flex flex-col gap-4">
      {state !== "forbidden" && (
        <div className="flex flex-wrap items-center justify-between gap-2">
          {periods && periods.length > 0 && (
            <SegmentedControl
              aria-label={l.period}
              value={period ?? periods[0]!.value}
              onValueChange={(v) => {
                if (!v) return
                onPeriodChange?.(v)
                if (query.page !== 1) onQueryChange({ ...query, page: 1 })
              }}
              className="w-auto"
            >
              {periods.map((p) => (
                <SegmentedControlItem key={p.value} value={p.value}>
                  {p.label}
                </SegmentedControlItem>
              ))}
            </SegmentedControl>
          )}
          <span className="flex flex-wrap items-center gap-x-4 gap-y-2">
            {thresholds && <FreshnessStamp lastAt={reportedAt} thresholds={thresholds} now={nowAt ?? undefined} hideWhenLive locale={locale} timeZone={timeZone} labels={l.freshness} />}
            <span className="text-sm text-muted-foreground">{[l.window(time(span.start), time(span.end)), place].filter(Boolean).join(" · ")}</span>
            {onSchedule && (
              <PermissionGate allowed={mayWrite} mode="disabled" reason={l.denied}>
                <Button size="sm" loading={busy} onClick={() => void schedule()}>
                  <Plus aria-hidden="true" />
                  {l.schedule}
                </Button>
              </PermissionGate>
            )}
          </span>
        </div>
      )}

      {failure && (
        <Alert tone="danger">
          <CircleAlert aria-hidden="true" />
          <AlertTitle>{l.failed}</AlertTitle>
          <AlertDescription>{l.errors[failure] ?? l.failedBody}</AlertDescription>
        </Alert>
      )}

      {!ready ? (
        <DataState state={state} error={error} onRetry={onRetry} labels={l.data} />
      ) : lanes.total === 0 ? (
        <EmptyState title={l.empty} description={l.emptyBody} />
      ) : (
        <>
          {state === "stale" && <DataState state="stale" onRetry={onRetry} labels={l.data} />}
          {conflicts.map((c) => (
            <Alert key={c.id} tone="warning">
              <TriangleAlert aria-hidden="true" />
              <AlertTitle>{l.conflict(c.robot, c.name, time(c.start))}</AlertTitle>
              {c.note && <AlertDescription>{c.note}.</AlertDescription>}
            </Alert>
          ))}

          {/*
            Phones and tablets (below 1024 px, beside a shell's sidebar): one list per robot, every mission in words, instead of
            a timeline that would show a few hours of twelve or cut its blocks at the edge.
          */}
          <ul aria-label={l.list} className="flex flex-col rounded-md bg-card ring-1 ring-border lg:hidden">
            {lanes.items.map((lane) => (
              <li key={lane.id} className="flex flex-col gap-2 border-b border-border p-4 last:border-b-0">
                <span className="text-sm font-medium">{lane.robot}</span>
                {lane.missions.length === 0 ? (
                  <span className="text-xs text-muted-foreground">{l.noMissions}</span>
                ) : (
                  <ul aria-label={l.lane(lane.robot)} className="flex flex-col gap-2">
                    {lane.missions.map((m) => (
                      <li key={m.id} className={cn("flex min-h-(--h-md) items-center justify-between gap-3 rounded-xs px-3 py-2 text-sm", slotStyle[m.state])}>
                        <div className="flex min-w-0 flex-col">
                          <span className="font-medium">{m.name}</span>
                          <span className="flex items-center gap-2 text-xs text-muted-foreground">
                            {m.state === "conflict" && <StatusGlyph status="warning" />}
                            {l.states[m.state]}
                          </span>
                        </div>
                        <span className="shrink-0 tabular-nums">
                          {time(m.start)}–{time(m.end)}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            ))}
          </ul>

          <div className="hidden overflow-x-auto rounded-md bg-card ring-1 ring-border lg:block">
            <div className="min-w-3xl">
              {/* The track stops 16 px short of the card's edge, so the last hour and a mission that runs to it are whole. */}
              <div aria-hidden="true" className="grid grid-cols-[10rem_1fr] border-b border-border pr-4 text-xs text-muted-foreground">
                <span />
                <div className="relative h-8">
                  {Array.from({ length: Math.floor(hours / 2) + 1 }, (_, i) => i * 2).map((h) => (
                    <span key={h} className="absolute top-2 -translate-x-1/2 tabular-nums first:translate-x-0 last:-translate-x-full" style={{ left: pct(h) }}>
                      {time(from + h * HOUR)}
                    </span>
                  ))}
                </div>
              </div>
              <ul>
                {lanes.items.map((lane) => (
                  <li key={lane.id} className="grid grid-cols-[10rem_1fr] items-center border-b border-border pr-4 last:border-b-0">
                    <span className="px-4 text-sm font-medium">{lane.robot}</span>
                    <div className="relative h-20">
                      {nowShown && <span aria-hidden="true" className="absolute inset-y-0 w-px bg-foreground" style={{ left: pct(now) }} />}
                      {lane.missions.length === 0 && <span className="absolute inset-y-0 left-2 flex items-center text-xs text-muted-foreground">{l.noMissions}</span>}
                      <ul aria-label={l.lane(lane.robot)}>
                        {lane.missions.map((m) => {
                          // Name, state word and time, three lines inside the bar they name, so a state never rests on its
                          // fill alone. A bar under 90 minutes is cut with an ellipsis and keeps its full name, state and time
                          // in the tooltip: a label beside the bar read as a label for the empty space next to it.
                          const start = Math.max(0, at(m.start))
                          const end = Math.min(hours, at(m.end))
                          const range = `${time(m.start)}–${time(m.end)}`
                          return (
                            <li
                              key={m.id}
                              title={`${m.name}, ${l.states[m.state].toLowerCase()}, ${range}`}
                              className={cn("absolute inset-y-2 flex flex-col justify-center rounded-xs text-xs leading-4", end - start < 1.5 ? "px-1" : "px-2", slotStyle[m.state])}
                              style={{ left: pct(start), width: pct(Math.max(0, end - start)) }}
                            >
                              {/* Read as one string, as the tooltip says it: a positioned sr-only ", " is read as " , ". */}
                              <span className="sr-only">{`${m.name}, ${l.short[m.state]}, ${range}`}</span>
                              <span aria-hidden="true" className="flex min-w-0 flex-col">
                                <span className="truncate font-medium">{m.name}</span>
                                {/* A state is a shape and a word: the one in warning carries its triangle, as InlineStatus does. */}
                                <span className="flex min-w-0 items-center gap-2">
                                  {m.state === "conflict" && <StatusGlyph status="warning" />}
                                  <span className="truncate">{l.short[m.state]}</span>
                                </span>
                                <span className="truncate text-muted-foreground tabular-nums">{range}</span>
                              </span>
                            </li>
                          )
                        })}
                      </ul>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </div>
          {/* The key names states, never colours: each swatch is drawn as its bars are, and the word is the one in them. */}
          <ul aria-label={l.key} className="hidden flex-wrap items-center gap-x-4 gap-y-2 text-xs text-muted-foreground lg:flex">
            {(["done", "running", "planned", "conflict"] as const).map((k) => (
              <li key={k} className="flex items-center gap-2">
                <span aria-hidden="true" className={cn("h-3 w-6 rounded-2xs", slotStyle[k])} />
                {l.states[k]}
              </li>
            ))}
            {nowShown && (
              <li className="flex items-center gap-2">
                <span aria-hidden="true" className="h-3 w-px bg-foreground" />
                {l.now}
              </li>
            )}
          </ul>
          {lanes.total > query.limit && (
            <Pagination
              page={query.page - 1}
              pageSize={query.limit}
              total={lanes.total}
              onPageChange={(p) => onQueryChange({ ...query, page: p + 1 })}
              labels={{ empty: l.pageEmpty }}
              locale={locale}
            />
          )}
        </>
      )}
    </div>
  )
}

// Sample data: a night at the Taipei site, 18:00 to 06:00 (UTC+8). One mission overlaps the robot's charging window, so
// it is the one in colour.
const night = (day: number) => ({ start: `2026-11-${day}T18:00:00+08:00`, end: `2026-11-${day + 1}T06:00:00+08:00` })
const t = (day: number, hour: number, minute = 0) => {
  const d = hour < 18 ? day + 1 : day
  return `2026-11-${d}T${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}:00+08:00`
}

export const sampleScheduleWindows = { tonight: night(17), tomorrow: night(18) }

export const sampleMissionLanes: Record<"tonight" | "tomorrow", MissionLane[]> = {
  tonight: [
    {
      id: "7F3A",
      robot: "Patrol dog 7F3A",
      missions: [
        { id: "m1", name: "Perimeter", start: t(17, 18), end: t(17, 20), state: "done" },
        { id: "m2", name: "Night patrol", start: t(17, 21), end: t(17, 23, 30), state: "running" },
        { id: "m3", name: "Perimeter", start: t(17, 2), end: t(17, 4), state: "planned" },
      ],
    },
    {
      id: "9E37",
      robot: "Patrol dog 9E37",
      missions: [
        { id: "m4", name: "Loading bay", start: t(17, 19), end: t(17, 21), state: "done" },
        {
          id: "m5",
          name: "Loading bay",
          start: t(17, 0),
          end: t(17, 2, 30),
          state: "conflict",
          note: "It overlaps its charging time; the round needs 40 % battery and it will have 22 %",
        },
      ],
    },
    {
      id: "1715",
      robot: "Patrol dog 1715",
      missions: [
        { id: "m6", name: "Car park", start: t(17, 18, 30), end: t(17, 20, 30), state: "done" },
        { id: "m7", name: "Car park", start: t(17, 22), end: t(17, 0), state: "running" },
        { id: "m8", name: "Car park", start: t(17, 3), end: t(17, 5), state: "planned" },
      ],
    },
    { id: "DAA6", robot: "Patrol dog DAA6", missions: [{ id: "m9", name: "Server room", start: t(17, 19, 30), end: t(17, 21, 30), state: "done" }] },
  ],
  tomorrow: [
    { id: "7F3A", robot: "Patrol dog 7F3A", missions: [{ id: "n1", name: "Perimeter", start: t(18, 19), end: t(18, 21), state: "planned" }] },
    { id: "9E37", robot: "Patrol dog 9E37", missions: [{ id: "n2", name: "Loading bay", start: t(18, 20), end: t(18, 22), state: "planned" }] },
    { id: "1715", robot: "Patrol dog 1715", missions: [{ id: "n3", name: "Car park", start: t(18, 18), end: t(18, 20), state: "planned" }] },
    { id: "DAA6", robot: "Patrol dog DAA6", missions: [] },
  ],
}

/**
 * A night's missions in lanes per robot: done muted, running blue, planned outlined, and a conflict explained in words.
 * Every mission says its state in a word, and the conflict is the only thing in warning, its reason written out above
 * the schedule. This is MissionScheduleContent on sample data in a sample shell.
 */
export function MissionSchedule() {
  const [period, setPeriod] = React.useState<"tonight" | "tomorrow">("tonight")
  const [query, setQuery] = React.useState<ListQuery>({ page: 1, limit: 20 })
  const lanes = sampleMissionLanes[period]
  return (
    <AppShell
      product="Fleet console"
      nav={sampleNav}
      current="#schedule"
      title="Schedule"
      user={sampleUser}
      actions={
        <Button size="sm">
          <Plus aria-hidden="true" />
          Schedule mission
        </Button>
      }
    >
      <MissionScheduleContent
        lanes={{ items: lanes, total: lanes.length }}
        query={query}
        onQueryChange={setQuery}
        window={sampleScheduleWindows[period]}
        periods={[
          { value: "tonight", label: "Tonight" },
          { value: "tomorrow", label: "Tomorrow night" },
        ]}
        period={period}
        onPeriodChange={(p) => setPeriod(p as typeof period)}
        place="Taipei HQ"
        // The sample's now is 22:15 tonight; tomorrow night has not begun.
        now={period === "tonight" ? Date.parse(t(17, 22, 15)) : null}
        timeZone="Asia/Taipei"
      />
    </AppShell>
  )
}
