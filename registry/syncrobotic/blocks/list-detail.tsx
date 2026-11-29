// @syncrobotic/list-detail v0.59.0 · update: npx shadcn add @syncrobotic/list-detail --overwrite
"use client"

import * as React from "react"
import { ArrowLeft, MapPin, Pause, Search, SearchX } from "lucide-react"
import { cn } from "@/lib/utils"
import { useHydrated, useNow } from "@/registry/syncrobotic/hooks/use-now"
import { useSearchText } from "@/registry/syncrobotic/hooks/use-list-query"
import { errorCodeOf, isStepUpCancelled } from "@/registry/syncrobotic/hooks/use-step-up"
import { feedback } from "@/registry/syncrobotic/lib/feedback"
import type { ListPage, ListQuery } from "@/registry/syncrobotic/lib/list-query"
import { formatAbsolute, formatRelative, toTime, type DateInput } from "@/registry/syncrobotic/lib/relative-time"
import { ChargingDock } from "@/registry/syncrobotic/ui/robot-icons"
import { DescriptionList } from "@/registry/syncrobotic/ui/description-list"
import { Meter } from "@/registry/syncrobotic/ui/meter"
import { AppShell, sampleNav, sampleUser } from "@/registry/syncrobotic/blocks/app-shell"
import { sampleRobots, type Robot } from "@/registry/syncrobotic/blocks/fleet-table"
import { SlideToRelease } from "@/registry/syncrobotic/shell/slide-to-release"
import { InlineStatus } from "@/registry/syncrobotic/shell/status-eyebrow"
import { StopButton, type StopButtonLabels, type StopButtonState } from "@/registry/syncrobotic/shell/stop-button"
import type { Status } from "@/registry/syncrobotic/shell/status-glyph"
import { Button } from "@/registry/syncrobotic/ui/button"
import { DataState, type DataStateError, type DataStateKind, type DataStateLabels } from "@/registry/syncrobotic/ui/data-state"
import { EmptyState } from "@/registry/syncrobotic/ui/empty-state"
import { FreshnessStamp, type FreshnessStampLabels, type FreshnessThresholds } from "@/registry/syncrobotic/ui/freshness-stamp"
import { Input } from "@/registry/syncrobotic/ui/input"
import { InputGroup, InputGroupAddon } from "@/registry/syncrobotic/ui/input-group"
import { Pagination } from "@/registry/syncrobotic/ui/pagination"
import { PermissionGate } from "@/registry/syncrobotic/ui/permission-gate"
import { Separator } from "@/registry/syncrobotic/ui/separator"

const tones: Record<Robot["status"], Status> = { patrolling: "active", docked: "normal", attention: "warning", stopped: "danger", offline: "offline" }

/** One line of a robot's recent activity. */
export type ListDetailActivity = { id: string; at: DateInput; text: string }

/** The picked robot's stop. Without `state` it follows the robot: offline cannot reach it, docked is the pale stop. */
export type ListDetailStop = {
  state?: StopButtonState | "stopped"
  /** Send the stop at once; never gated by permission, never waiting on an animation. */
  onStop: () => void
  onRelease: () => void
  releasing?: boolean
  releaseFailed?: boolean
}

export type ListDetailLabels = {
  /** The list's name for screen readers. */
  list: string
  filter: string
  filterPlaceholder: string
  /** The detail region's name. */
  detail: string
  back: string
  status: Record<Robot["status"], string>
  pause: string
  dock: string
  battery: string
  site: string
  lastSeen: string
  activity: string
  noActivity: string
  pick: string
  pickBody: string
  noMatch: string
  noMatchBody: (search: string) => string
  empty: string
  emptyBody: string
  /** Why Pause and Return to dock are disabled, and who can change it. */
  denied: string
  release: string
  releaseLocked: string
  failed: string
  errors: Record<string, string>
  pageEmpty: string
  stop?: Partial<StopButtonLabels>
  freshness?: Partial<FreshnessStampLabels>
  data?: Partial<DataStateLabels>
}

export const defaultListDetailLabels: ListDetailLabels = {
  list: "Robots",
  filter: "Filter robots",
  filterPlaceholder: "Filter by name or site",
  detail: "Robot detail",
  back: "Back to robots",
  status: { patrolling: "Patrolling", docked: "Docked", attention: "Needs attention", stopped: "Stopped", offline: "Offline" },
  pause: "Pause",
  dock: "Return to dock",
  battery: "Battery",
  site: "Site",
  lastSeen: "Last seen",
  activity: "Recent activity",
  noActivity: "Nothing yet today.",
  pick: "Pick a robot",
  pickBody: "Its status, battery and recent activity appear here.",
  noMatch: "No robots match",
  noMatchBody: (search) => `Nothing matches “${search}”. Try another name or site.`,
  empty: "No robots yet",
  emptyBody: "Robots appear here once they are added to the fleet.",
  denied: "You need the robots:command permission. A project admin can grant it.",
  release: "Slide to release",
  releaseLocked: "Only operators can release",
  failed: "That did not work. Nothing was changed; try again.",
  errors: {},
  pageEmpty: "0 robots",
}

export type ListDetailContentProps = {
  /** One page of robots and the server's count of all that match. Never counted here. */
  page: ListPage<Robot>
  query: ListQuery
  /** A new search goes back to page 1. */
  onQueryChange: (query: ListQuery) => void
  /** Typing pauses this long before the search goes out, in ms. */
  searchDelay?: number
  selectedId?: string | null
  /** A row picked, or null for Back on a phone. */
  onSelect?: (id: string | null) => void
  /** The picked robot's record, when it is not on this page; else the row with `selectedId`. */
  robot?: Robot | null
  /** The picked robot's recent activity, newest first; none hides the section. */
  activity?: ListDetailActivity[]
  onPause?: (robot: Robot) => void | Promise<void>
  onDock?: (robot: Robot) => void | Promise<void>
  /** The picked robot's stop. Never behind a permission. */
  stop?: ListDetailStop
  /** The server's liveness thresholds: a FreshnessStamp beside the picked robot's values once its reports lag. */
  thresholds?: FreshnessThresholds
  /** The list's data state; forbidden takes the whole block. */
  state?: DataStateKind
  error?: DataStateError | null
  onRetry?: () => void
  /** The detail's own data state, while the picked robot loads. */
  detailState?: DataStateKind
  detailError?: DataStateError | null
  onDetailRetry?: () => void
  can?: (permission: string) => boolean
  permissions?: { command?: string; release?: string }
  /** ms since the epoch, for `lastSeenAt`; the clock when omitted. */
  now?: number
  locale?: string
  /** IANA zone for activity times; pass it so the server and the browser write the same. */
  timeZone?: string
  labels?: Partial<ListDetailLabels>
}

/**
 * List and detail as your data draws it: one page of robots with the server's `total`, the search out through
 * `onQueryChange`, the picked robot's record and activity, its commands as promises gated by permission, and its stop.
 */
export function ListDetailContent({
  page,
  query,
  onQueryChange,
  searchDelay = 300,
  selectedId = null,
  onSelect,
  robot: picked,
  activity,
  onPause,
  onDock,
  stop,
  thresholds,
  state = "ready",
  error,
  onRetry,
  detailState = "ready",
  detailError,
  onDetailRetry,
  can,
  permissions,
  now: nowProp,
  locale,
  timeZone,
  labels,
}: ListDetailContentProps) {
  const l = { ...defaultListDetailLabels, ...labels }
  const mayCommand = can ? can(permissions?.command ?? "robots:command") : true
  const mayRelease = can ? can(permissions?.release ?? "robots:release") : true
  const [search, setSearch] = useSearchText(query.search, (s) => onQueryChange({ ...query, search: s, page: 1 }), searchDelay)
  const clock = useNow(nowProp === undefined ? 30_000 : null)
  const now = nowProp ?? clock
  const [failure, setFailure] = React.useState<string | null>(null)
  const [busy, setBusy] = React.useState<"pause" | "dock" | null>(null)
  const robot = picked !== undefined ? picked : (page.items.find((r) => r.id === selectedId) ?? null)
  const open = !!selectedId

  const run = async (what: "pause" | "dock", fn: () => void | Promise<void>) => {
    setFailure(null)
    setBusy(what)
    try {
      await fn()
    } catch (e) {
      // A cancelled step-up changed nothing: say nothing.
      if (!isStepUpCancelled(e)) setFailure(l.errors[errorCodeOf(e) ?? ""] ?? l.failed)
    } finally {
      setBusy(null)
    }
  }
  const command = (what: "pause" | "dock", Icon: React.ElementType, fn: ((r: Robot) => void | Promise<void>) | undefined, r: Robot) =>
    fn && (
      <PermissionGate allowed={mayCommand} mode="disabled" reason={l.denied}>
        <Button variant="secondary" size="sm" loading={busy === what} onClick={() => void run(what, () => fn(r))}>
          <Icon aria-hidden="true" /> {l[what]}
        </Button>
      </PermissionGate>
    )
  // Until the page hydrates there is no clock: the server and the browser both write the plain `lastSeen`.
  const seen = (r: Robot) => (r.lastSeenAt && now !== null && toTime(r.lastSeenAt) !== null ? formatRelative(r.lastSeenAt, { now, locale, minUnit: "minute", future: "clamp" }) : r.lastSeen)
  // Offline, the stop cannot reach the robot and says so; docked, it stands still: the pale stop.
  const stopState = (r: Robot) => stop?.state ?? (r.status === "stopped" ? "stopped" : r.status === "offline" ? "dead" : r.status === "docked" ? "idle" : "ready")

  if (state === "forbidden") return <DataState state="forbidden" labels={l.data} className="p-6" />

  return (
    <div data-slot="list-detail" className="flex h-full">
      <div className={cn("flex w-full flex-col border-r border-border md:w-80", open && "hidden md:flex")}>
        <div className="border-b border-border p-3">
          {/* In the list's own bar, under its hairline: filled, not outlined, so it is not an edge inside an edge. */}
          <InputGroup className="bg-muted ring-0">
            <InputGroupAddon>
              <Search aria-hidden="true" />
            </InputGroupAddon>
            <Input type="search" aria-label={l.filter} placeholder={l.filterPlaceholder} value={search} onChange={(e) => setSearch(e.target.value)} />
          </InputGroup>
        </div>
        {state === "loading" || state === "error" ? (
          <DataState state={state} error={error} onRetry={onRetry} size="inline" labels={l.data} />
        ) : (
          <>
            {state === "stale" && <DataState state="stale" onRetry={onRetry} size="inline" labels={l.data} className="p-2" />}
            <ul className="flex-1 overflow-y-auto p-2" aria-label={l.list}>
              {page.items.map((r) => (
                <li key={r.id}>
                  <button
                    data-slot="list-detail-item"
                    type="button"
                    aria-current={r.id === selectedId ? "true" : undefined}
                    onClick={() => onSelect?.(r.id)}
                    className={cn(
                      "press relative flex min-h-(--h-row) w-full flex-col items-start justify-center rounded-xs px-3 text-left hover:bg-accent",
                      // Selected is a row's state: the accent fill with its 2 px ink bar; muted is the current page. On a rounded row the
                      // bar is an inset pill, as an alarm's priority bar, not an edge that would bend round the corners.
                      r.id === selectedId && "bg-accent before:absolute before:inset-y-3 before:left-1 before:w-0.5 before:rounded-full before:bg-foreground",
                    )}
                  >
                    <span className="text-sm font-medium">{r.name}</span>
                    {/* The state at its own size, then the site in the same 14 px, grey. */}
                    <span className="flex items-center gap-2 text-sm font-normal text-muted-foreground">
                      <InlineStatus status={tones[r.status]}>{l.status[r.status]}</InlineStatus> · <span className="truncate">{r.site}</span>
                    </span>
                  </button>
                </li>
              ))}
              {page.total === 0 && (
                <li>
                  {query.search ? (
                    <EmptyState size="inline" icon={SearchX} title={l.noMatch} description={l.noMatchBody(query.search)} />
                  ) : (
                    <EmptyState size="inline" title={l.empty} description={l.emptyBody} />
                  )}
                </li>
              )}
            </ul>
            {page.total > query.limit && (
              <Pagination
                page={query.page - 1}
                pageSize={query.limit}
                total={page.total}
                onPageChange={(p) => onQueryChange({ ...query, page: p + 1 })}
                labels={{ empty: l.pageEmpty }}
                locale={locale}
                className="border-t border-border p-2"
              />
            )}
          </>
        )}
      </div>

      <section aria-label={l.detail} className={cn("min-w-0 flex-1 overflow-y-auto p-6", !open && "hidden md:block")}>
        {open && detailState !== "ready" && detailState !== "stale" ? (
          <div className="flex flex-col gap-3">
            <Button variant="ghost" size="icon-sm" aria-label={l.back} className="md:hidden" onClick={() => onSelect?.(null)}>
              <ArrowLeft aria-hidden="true" />
            </Button>
            <DataState state={detailState} error={detailError} onRetry={onDetailRetry} labels={l.data} />
          </div>
        ) : robot ? (
          <div className="flex min-h-full flex-col gap-6">
            {detailState === "stale" && <DataState state="stale" onRetry={onDetailRetry} labels={l.data} />}
            <div className="flex flex-wrap items-start gap-3">
              <Button variant="ghost" size="icon-sm" aria-label={l.back} className="md:hidden" onClick={() => onSelect?.(null)}>
                <ArrowLeft aria-hidden="true" />
              </Button>
              <div className="flex min-w-0 flex-1 basis-48 flex-col gap-1">
                <h2 className="text-base font-bold">{robot.name}</h2>
                <InlineStatus status={tones[robot.status]}>{l.status[robot.status]}</InlineStatus>
                {/* A live report stays unmarked: a stamp on every healthy robot teaches people to stop reading stamps. */}
                {thresholds && (
                  <FreshnessStamp lastAt={robot.lastSeenAt} thresholds={thresholds} now={now ?? undefined} hideWhenLive locale={locale} timeZone={timeZone} labels={l.freshness} />
                )}
              </div>
              {(onPause || onDock) && (
                <div className="flex gap-2">
                  {command("pause", Pause, onPause, robot)}
                  {command("dock", ChargingDock, onDock, robot)}
                </div>
              )}
            </div>
            {failure && (
              <p role="alert" className="text-sm text-danger">
                {failure}
              </p>
            )}
            {/* Two columns beside the list on a tablet (the third field takes the next row), three from 1024 px. */}
            <DescriptionList
              columns={2}
              className="lg:grid-cols-3"
              items={[
                { label: l.battery, value: <Meter value={robot.battery} low={15} label={l.battery} inline /> },
                {
                  label: l.site,
                  value: (
                    <span className="flex items-center gap-2">
                      <MapPin aria-hidden="true" className="size-4 text-muted-foreground" /> {robot.site}
                    </span>
                  ),
                },
                { label: l.lastSeen, value: robot.lastSeenAt ? <time dateTime={String(robot.lastSeenAt)}>{seen(robot)}</time> : robot.lastSeen },
              ]}
            />
            {activity && (
              <div className="flex flex-col gap-2">
                <h3 className="text-sm font-medium">{l.activity}</h3>
                {activity.length === 0 ? (
                  <p className="text-sm text-muted-foreground">{l.noActivity}</p>
                ) : (
                  <ul className="rounded-md bg-card ring-1 ring-border">
                    {activity.map((e, i) => (
                      <li key={e.id}>
                        {i > 0 && <Separator />}
                        <p className="px-4 py-3 text-sm">
                          <time dateTime={String(e.at)}>{formatAbsolute(e.at, { precision: "time", locale, timeZone })}</time> · {e.text}
                        </p>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
            {stop && (
              <div className="sticky bottom-0 mt-auto sm:max-w-sm">
                {stopState(robot) === "stopped" ? (
                  <SlideToRelease
                    key={robot.id}
                    tag={robot.id}
                    label={l.release}
                    locked={!mayRelease}
                    lockedLabel={l.releaseLocked}
                    releasing={stop.releasing}
                    failed={stop.releaseFailed}
                    onRelease={stop.onRelease}
                  />
                ) : (
                  <StopButton state={stopState(robot) as StopButtonState} tag={robot.id} onStop={stop.onStop} labels={l.stop} />
                )}
              </div>
            )}
          </div>
        ) : (
          <EmptyState title={l.pick} description={l.pickBody} />
        )}
      </section>
    </div>
  )
}

export const sampleActivity: ListDetailActivity[] = [
  { id: "e3", at: "2026-11-17T14:02:00+08:00", text: "Route Perimeter B started" },
  { id: "e2", at: "2026-11-17T13:40:00+08:00", text: "Charged to 100 %" },
  { id: "e1", at: "2026-11-17T12:15:00+08:00", text: "Lidar self-check passed" },
]

/**
 * Pick a robot from a filterable list and read and act on it in the detail beside it; on phones the detail replaces the
 * list. The picked robot's emergency stop sits at the foot of its detail and stays on screen while it scrolls; a
 * stopped robot offers slide to release there instead. This is ListDetailContent on sample data in a sample shell.
 */
export function ListDetail({ robots = sampleRobots }: { robots?: Robot[] }) {
  const [query, setQuery] = React.useState<ListQuery>({ page: 1, limit: 20 })
  const [selected, setSelected] = React.useState<string | null>(null)
  // Wide screens open on the first robot; phones start on the list. It is decided once per robots list, on the client
  // (the server and the hydrating render start on the list), during render rather than in an effect that renders twice.
  const client = useHydrated()
  const [seeded, setSeeded] = React.useState<Robot[] | null>(null)
  if (client && seeded !== robots) {
    setSeeded(robots)
    if (window.matchMedia("(min-width: 48rem)").matches) setSelected((s) => s ?? robots[0]?.id ?? null)
  }
  // The sample's stand-in for the server: it filters and counts.
  const shown = robots.filter((r) => `${r.name} ${r.site}`.toLowerCase().includes((query.search ?? "").toLowerCase()))
  const robot = robots.find((r) => r.id === selected) ?? null
  // The stop as in the dock, per robot: ready, sending until the robot confirms, then stopped with slide to release.
  const [stops, setStops] = React.useState<Record<string, "sending" | "stopped" | "released">>({})
  // The sample's reply (the robot confirming, the server answering); cleared on unmount so it never lands on a page
  // that is gone. Several robots can be waiting at once, so every pending reply is kept.
  const replies = React.useRef(new Set<ReturnType<typeof setTimeout>>())
  React.useEffect(() => {
    const pending = replies.current
    return () => pending.forEach(clearTimeout)
  }, [])
  const later = (fn: () => void, ms: number) => {
    const t = setTimeout(() => {
      replies.current.delete(t)
      fn()
    }, ms)
    replies.current.add(t)
  }
  const stopOf = (r: Robot) => stops[r.id] ?? (r.status === "stopped" ? "stopped" : undefined)
  const stopState = (r: Robot): ListDetailStop["state"] =>
    stopOf(r) === "stopped" ? "stopped" : r.status === "offline" ? "dead" : stopOf(r) === "sending" ? "sending" : r.status === "docked" ? "idle" : "ready"

  return (
    <AppShell product="Fleet console" nav={sampleNav} current="#robots" title="Robots" environment="staging" user={sampleUser} bleed>
      <ListDetailContent
        page={{ items: shown, total: shown.length }}
        query={query}
        onQueryChange={setQuery}
        searchDelay={0}
        selectedId={selected}
        onSelect={setSelected}
        robot={robot}
        activity={sampleActivity}
        onPause={() => {}}
        onDock={() => {}}
        timeZone="Asia/Taipei"
        stop={
          robot
            ? {
                state: stopState(robot),
                onStop: () => {
                  const id = robot.id
                  setStops((s) => ({ ...s, [id]: "sending" }))
                  // The robot confirms: the app says so to the hand, then offers release.
                  later(() => {
                    feedback("stopConfirmed")
                    setStops((s) => ({ ...s, [id]: "stopped" }))
                  }, 800)
                },
                onRelease: () => {
                  const id = robot.id
                  later(() => setStops((s) => ({ ...s, [id]: "released" })), 500)
                },
              }
            : undefined
        }
      />
    </AppShell>
  )
}
