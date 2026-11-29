// @syncrobotic/console-overview v0.59.0 · update: npx shadcn add @syncrobotic/console-overview --overwrite
"use client"

import * as React from "react"
import { Plus } from "lucide-react"
import { AppShell, sampleNav, sampleUser } from "@/registry/syncrobotic/blocks/app-shell"
import { FleetTableContent, sampleRobots, type FleetTableContentProps, type FleetTableFilter, type Robot } from "@/registry/syncrobotic/blocks/fleet-table"
import { StatsCards, sampleStats, type Stat } from "@/registry/syncrobotic/blocks/stats-cards"
import { errorCodeOf, isStepUpCancelled } from "@/registry/syncrobotic/hooks/use-step-up"
import { feedback } from "@/registry/syncrobotic/lib/feedback"
import type { ListQuery } from "@/registry/syncrobotic/lib/list-query"
import { SlideToRelease } from "@/registry/syncrobotic/shell/slide-to-release"
import { StopButton, type StopButtonLabels, type StopButtonState } from "@/registry/syncrobotic/shell/stop-button"
import { AlarmList, type AlarmData } from "@/registry/syncrobotic/ui/alarm"
import { Button } from "@/registry/syncrobotic/ui/button"
import { SectionHeader } from "@/registry/syncrobotic/ui/section-header"

type AlarmListLabels = NonNullable<React.ComponentProps<typeof AlarmList>["labels"]>

export type ConsoleOverviewLabels = {
  robots: string
  /** The stop's name tag: it stops every robot on the site. */
  stopTag: string
  release: string
  /** Shown on the release slider when the viewer may not release. */
  releaseLocked: string
  /** Above the alarms when the viewer may not acknowledge them. */
  acknowledgeDenied: string
  failed: string
  errors: Record<string, string>
  alarms?: AlarmListLabels
  stop?: Partial<StopButtonLabels>
}

export const defaultConsoleOverviewLabels: ConsoleOverviewLabels = {
  robots: "Robots",
  stopTag: "All robots",
  release: "Slide to release",
  releaseLocked: "Only operators can release",
  acknowledgeDenied: "You can read these alarms; acknowledging them needs the alarms:acknowledge permission.",
  failed: "The alarm was not acknowledged. Try again.",
  errors: {},
}

/** The site's stop: `stopped` swaps it for slide to release, as in the dock. */
export type ConsoleStop = {
  state: StopButtonState | "stopped"
  /** Send the stop at once; never gated by permission, never waiting on an animation. */
  onStop: () => void
  onStopAll?: () => void
  onRelease: () => void
  releasing?: boolean
  releaseFailed?: boolean
}

export type ConsoleOverviewContentProps = {
  /** The active alarms from your server, as AlarmList takes them. */
  alarms: AlarmData[]
  alarmsState?: "ready" | "loading" | "error"
  onAlarmsRetry?: () => void
  alarmsUpdatedAt?: string
  /** Acknowledges one or many; run it through your step-up if your API asks. */
  onAcknowledge?: (ids: string[]) => void | Promise<void>
  /** The headline numbers, from your server; none shows no row. */
  stats?: Stat[]
  /** The robots section: FleetTableContent's props, with the server's page, `total` and counts. */
  fleet: FleetTableContentProps
  stop?: ConsoleStop
  can?: (permission: string) => boolean
  permissions?: { acknowledge?: string; release?: string }
  locale?: string
  labels?: Partial<ConsoleOverviewLabels>
}

/**
 * An operations console as your data draws it: active alarms first, the numbers, the robots from FleetTableContent with
 * the server's `total`, and the site's emergency stop pinned to the bottom of the page. Stopping is never gated.
 */
export function ConsoleOverviewContent({
  alarms,
  alarmsState = "ready",
  onAlarmsRetry,
  alarmsUpdatedAt,
  onAcknowledge,
  stats,
  fleet,
  stop,
  can,
  permissions,
  locale,
  labels,
}: ConsoleOverviewContentProps) {
  const l = { ...defaultConsoleOverviewLabels, ...labels }
  const mayAcknowledge = can ? can(permissions?.acknowledge ?? "alarms:acknowledge") : true
  const mayRelease = can ? can(permissions?.release ?? "robots:release") : true
  const [failure, setFailure] = React.useState<string | null>(null)
  const id = React.useId()

  const acknowledge = async (ids: string[]) => {
    if (!onAcknowledge) return
    setFailure(null)
    try {
      await onAcknowledge(ids)
    } catch (e) {
      // A cancelled step-up changed nothing: say nothing.
      if (!isStepUpCancelled(e)) setFailure(l.errors[errorCodeOf(e) ?? ""] ?? l.failed)
    }
  }
  const ack = onAcknowledge && mayAcknowledge

  return (
    <div data-slot="console-overview" className="flex flex-col gap-6">
      {/* What needs someone comes first, above the numbers: on a phone it is the first thing on screen, not three screens down.
          With nothing active (and nothing loading or failed) the list leaves, and the numbers move up. */}
      {(alarms.some((a) => a.active) || alarmsState !== "ready") && (
        <div className="flex flex-col gap-2">
          {onAcknowledge && !mayAcknowledge && <p className="text-sm text-muted-foreground">{l.acknowledgeDenied}</p>}
          {failure && (
            <p role="alert" className="text-sm text-danger">
              {failure}
            </p>
          )}
          <AlarmList
            alarms={alarms}
            status={alarmsState}
            onRetry={onAlarmsRetry}
            updatedAt={alarmsUpdatedAt}
            onAcknowledge={ack ? (alarmId) => void acknowledge([alarmId]) : undefined}
            onAcknowledgeAll={ack ? (ids) => void acknowledge(ids) : undefined}
            labels={l.alarms}
          />
        </div>
      )}
      {stats && stats.length > 0 && <StatsCards stats={stats} />}
      <section aria-labelledby={`${id}-robots`} className="flex min-w-0 flex-col gap-4">
        <SectionHeader id={`${id}-robots`} title={l.robots} count={fleet.state === undefined || fleet.state === "ready" ? (fleet.counts?.all ?? fleet.page.total) : undefined} locale={locale} />
        <FleetTableContent locale={locale} {...fleet} />
      </section>
      {/* The stop for every robot on the site sticks to the bottom of the scrolling page (full width on a phone, the
          corner from 640 px), so it is one tap away wherever the reader is, as in the dock and the map workspace. */}
      {stop && (
        <div className="sticky bottom-4 z-10 sm:ml-auto sm:w-72">
          {stop.state === "stopped" ? (
            <SlideToRelease
              tag={l.stopTag}
              label={l.release}
              locked={!mayRelease}
              lockedLabel={l.releaseLocked}
              releasing={stop.releasing}
              failed={stop.releaseFailed}
              onRelease={stop.onRelease}
            />
          ) : (
            <StopButton state={stop.state} tag={l.stopTag} onStop={stop.onStop} onStopAll={stop.onStopAll} labels={l.stop} />
          )}
        </div>
      )}
    </div>
  )
}

export const sampleConsoleAlarms: AlarmData[] = [
  { id: "a1", priority: "low", title: "Lidar cleaning due", source: "Patrol dog 2B10", time: "13:40:12", active: true, acknowledged: true, acknowledgedAt: "13:42" },
  { id: "a2", priority: "high", title: "Battery 14 %, 12 min left", source: "Patrol dog 9C44", time: "14:01:05", active: true, acknowledged: false },
  { id: "a3", priority: "critical", title: "Emergency stop · Warehouse", source: "Patrol dog 4D21", time: "14:02:31", active: true, acknowledged: false },
]

/** The time an operator acknowledged, as the list shows it: "14:03". */
const clock = () => new Date().toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })

const matches: Record<FleetTableFilter, (r: Robot) => boolean> = {
  all: () => true,
  active: (r) => r.status === "patrolling" || r.status === "docked",
  attention: (r) => r.status === "attention" || r.status === "stopped",
  offline: (r) => r.status === "offline",
}

/**
 * An operations console: what needs a person first, then the fleet's numbers and the robots, on one screen, with the
 * site's emergency stop one tap away. This is ConsoleOverviewContent on sample data in a sample shell.
 */
export function ConsoleOverview() {
  const [alarms, setAlarms] = React.useState(sampleConsoleAlarms)
  const [query, setQuery] = React.useState<ListQuery>({ page: 1, limit: 5 })
  const [filter, setFilter] = React.useState<FleetTableFilter>("all")
  // The stop as in the dock: ready, sending until the robots confirm, then stopped with slide to release.
  const [stop, setStop] = React.useState<"ready" | "sending" | "stopped">("ready")
  // The sample robots' reply; cleared on unmount so it never lands on a page that is gone.
  const reply = React.useRef<ReturnType<typeof setTimeout>>(undefined)
  React.useEffect(() => () => clearTimeout(reply.current), [])
  // The sample's stand-in for the server: it filters, counts and pages the robots.
  const rows = sampleRobots.filter((r) => matches[filter](r) && `${r.name} ${r.site}`.toLowerCase().includes((query.search ?? "").toLowerCase()))
  const counts = Object.fromEntries((Object.keys(matches) as FleetTableFilter[]).map((f) => [f, sampleRobots.filter(matches[f]).length]))
  return (
    <AppShell
      product="Fleet console"
      nav={sampleNav}
      current="#overview"
      title="Overview"
      environment="staging"
      user={sampleUser}
      actions={
        // On phones the action is its icon (named for screen readers) so the page title is not cut.
        <Button size="sm" className="max-sm:w-(--h-sm) max-sm:px-0">
          <Plus aria-hidden="true" />
          <span className="max-sm:sr-only">New mission</span>
        </Button>
      }
    >
      <ConsoleOverviewContent
        alarms={alarms}
        onAcknowledge={(ids) => {
          const at = clock()
          setAlarms((l) => l.map((a) => (ids.includes(a.id) ? { ...a, acknowledged: true, acknowledgedAt: at } : a)))
        }}
        stats={sampleStats}
        fleet={{
          page: { items: rows.slice((query.page - 1) * query.limit, query.page * query.limit), total: rows.length },
          query,
          onQueryChange: setQuery,
          filter,
          onFilterChange: setFilter,
          counts,
          searchDelay: 0,
          onOpen: () => {},
          onShowOnMap: () => {},
          onRename: () => {},
          onRemove: async () => {},
        }}
        stop={{
          state: stop,
          onStop: () => {
            setStop("sending")
            // The robots confirm: the app says so to the hand, then offers release.
            reply.current = setTimeout(() => {
              feedback("stopConfirmed")
              setStop("stopped")
            }, 800)
          },
          onRelease: () => (reply.current = setTimeout(() => setStop("ready"), 500)),
        }}
      />
    </AppShell>
  )
}

