// @syncrobotic/map-workspace v0.59.0 · update: npx shadcn add @syncrobotic/map-workspace --overwrite
"use client"

import * as React from "react"
import { Crosshair, LayoutList, Pause, X } from "lucide-react"
import { ChargingDock } from "@/registry/syncrobotic/ui/robot-icons"
import { Meter } from "@/registry/syncrobotic/ui/meter"
import { AppShell, sampleNav, sampleUser } from "@/registry/syncrobotic/blocks/app-shell"
import { errorCodeOf, isStepUpCancelled } from "@/registry/syncrobotic/hooks/use-step-up"
import type { DateInput } from "@/registry/syncrobotic/lib/relative-time"
import { IslandAlarm } from "@/registry/syncrobotic/shell/island"
import { InlineStatus } from "@/registry/syncrobotic/shell/status-eyebrow"
import { SlideToRelease } from "@/registry/syncrobotic/shell/slide-to-release"
import { StopButton, type StopButtonLabels, type StopButtonState } from "@/registry/syncrobotic/shell/stop-button"
import { feedback } from "@/registry/syncrobotic/lib/feedback"
import { Tray } from "@/registry/syncrobotic/shell/tray"
import { type AlarmData } from "@/registry/syncrobotic/ui/alarm"
import { Button } from "@/registry/syncrobotic/ui/button"
import { DataState, type DataStateError, type DataStateKind, type DataStateLabels } from "@/registry/syncrobotic/ui/data-state"
import { FreshnessStamp, type FreshnessStampLabels, type FreshnessThresholds } from "@/registry/syncrobotic/ui/freshness-stamp"
import { PermissionGate } from "@/registry/syncrobotic/ui/permission-gate"
import { RobotMap, RobotMapList, type RobotMapLabels, type RobotMapPoint, type RobotMapProps, type RobotMapRobot, type RobotMapZone } from "@/registry/syncrobotic/ui/robot-map"
import { SectionHeader } from "@/registry/syncrobotic/ui/section-header"
import { Sheet, SheetClose, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/registry/syncrobotic/ui/sheet"
import { ViewportOverlay } from "@/registry/syncrobotic/ui/viewport-overlay"

/** A robot on the map: RobotMap's robot, with what the tray shows about it. */
export type MapWorkspaceRobot = RobotMapRobot & {
  /** Its state in words, in the tray and on the map. */
  statusLabel: string
  /** Its name in the tray ("Patrol dog 7F3A"); `name` when omitted. */
  fullName?: string
  /** Battery in percent, as last reported; null when it has not reported one. */
  battery?: number | null
  /** When its position and battery were last reported, for the tray's FreshnessStamp. */
  reportedAt?: DateInput | null
  /** The route it is driving, drawn while it is selected. */
  route?: RobotMapPoint[]
}

/** The selected robot's stop: `stopped` swaps it for slide to release, as in the dock. */
export type MapWorkspaceStop = {
  state: StopButtonState | "stopped"
  /** Send the stop at once; never gated by permission, never waiting on an animation. */
  onStop: () => void
  onRelease: () => void
  releasing?: boolean
  releaseFailed?: boolean
}

export type MapWorkspaceLabels = {
  /** Names the map for screen readers: "Map of North site". */
  map: string
  /** The Robots button. */
  robots: string
  /** The robots sheet's title, and the list's name. */
  robotsTitle: string
  close: string
  battery: string
  noBattery: string
  pause: string
  dock: string
  centre: string
  /** The tray while no robot is selected. */
  pick: string
  /** Why Pause and Dock are disabled, and who can change it. */
  denied: string
  /** Under the alarm when the viewer may not acknowledge it. */
  acknowledgeDenied: string
  release: string
  releaseLocked: string
  failed: string
  errors: Record<string, string>
  robotMap?: Partial<RobotMapLabels>
  alarm?: React.ComponentProps<typeof IslandAlarm>["labels"]
  stop?: Partial<StopButtonLabels>
  freshness?: Partial<FreshnessStampLabels>
  data?: Partial<DataStateLabels>
}

export const defaultMapWorkspaceLabels: MapWorkspaceLabels = {
  map: "Site map",
  robots: "Robots",
  robotsTitle: "Robots on this site",
  close: "Close",
  battery: "Battery",
  noBattery: "Battery not reported",
  pause: "Pause",
  dock: "Dock",
  centre: "Centre map on robot",
  pick: "Pick a robot on the map or in the list.",
  denied: "You need the robots:command permission. A project admin can grant it.",
  acknowledgeDenied: "Acknowledging needs the alarms:acknowledge permission.",
  release: "Slide to release",
  releaseLocked: "Only operators can release",
  failed: "That did not work. Nothing was changed; try again.",
  errors: {},
}

export type MapWorkspaceRobotsProps = {
  robots: MapWorkspaceRobot[]
  zones?: RobotMapZone[]
  selectedId?: string | null
  onSelect?: (id: string | null) => void
  labels?: Partial<MapWorkspaceLabels>
}

/**
 * The robots on the map as text, in a sheet behind a Robots button: the map is one Tab stop, so this is its list, as a
 * chart's numbers are in its table. Put it in your top bar and pass `robotList="none"` to MapWorkspaceContent.
 */
export function MapWorkspaceRobots({ robots, zones = [], selectedId, onSelect, labels }: MapWorkspaceRobotsProps) {
  const l = { ...defaultMapWorkspaceLabels, ...labels }
  const [open, setOpen] = React.useState(false)
  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button variant="secondary" size="sm">
          <LayoutList aria-hidden="true" /> {l.robots}
        </Button>
      </SheetTrigger>
      <SheetContent side="end">
        <SheetClose
          aria-label={l.close}
          className="press absolute top-2 right-2 flex size-(--h-md) items-center justify-center rounded-md text-muted-foreground hover:bg-accent"
        >
          <X aria-hidden="true" className="size-5" />
        </SheetClose>
        <SheetHeader className="pr-8">
          <SheetTitle>{l.robotsTitle}</SheetTitle>
        </SheetHeader>
        <RobotMapList
          label={l.robotsTitle}
          robots={robots}
          zones={zones}
          selectedId={selectedId}
          onSelect={(id) => {
            onSelect?.(id)
            setOpen(false)
          }}
          labels={l.robotMap}
        />
      </SheetContent>
    </Sheet>
  )
}

export type MapWorkspaceContentProps = {
  /** The site's size in metres. */
  site: { width: number; height: number }
  robots: MapWorkspaceRobot[]
  zones?: RobotMapZone[]
  /** The rest of RobotMap's props: your floor plan, an occupancy grid, scans, north, other paths. */
  map?: Omit<RobotMapProps, "label" | "width" | "height" | "robots" | "zones" | "selectedId" | "onSelect" | "fill" | "labels">
  selectedId?: string | null
  /** A click on the empty map sends null; ignore it if the tray should always show a robot. */
  onSelect?: (id: string | null) => void
  /** The active alarms, as AlarmList takes them: the most urgent unacknowledged one floats over the map. */
  alarms?: AlarmData[]
  /** Run it through your step-up if your API asks. */
  onAcknowledge?: (id: string) => void | Promise<void>
  onPause?: (robot: MapWorkspaceRobot) => void | Promise<void>
  onDock?: (robot: MapWorkspaceRobot) => void | Promise<void>
  onCentre?: (robot: MapWorkspaceRobot) => void
  /** The selected robot's stop. Never behind a permission. */
  stop?: MapWorkspaceStop
  /** The server's liveness thresholds: a FreshnessStamp beside the robot's reported values once they lag. */
  thresholds?: FreshnessThresholds
  /** `button` (default) puts a Robots button over the map; `none` when MapWorkspaceRobots is in your top bar. */
  robotList?: "button" | "none"
  state?: DataStateKind
  error?: DataStateError | null
  onRetry?: () => void
  /** When the robots were fetched, already formatted, for the stale notice. */
  updatedAt?: string
  can?: (permission: string) => boolean
  permissions?: { command?: string; acknowledge?: string; release?: string }
  /** ms since the epoch, for the FreshnessStamp; the clock when omitted. */
  now?: number
  locale?: string
  timeZone?: string
  labels?: Partial<MapWorkspaceLabels>
}

/**
 * The live map as your data draws it: robots, zones and the selected one's route from props, its tray with reported
 * values stamped by age once they lag, the most urgent alarm, and the selected robot's stop, which no permission hides.
 */
export function MapWorkspaceContent({
  site,
  robots,
  zones = [],
  map,
  selectedId = null,
  onSelect,
  alarms = [],
  onAcknowledge,
  onPause,
  onDock,
  onCentre,
  stop,
  thresholds,
  robotList = "button",
  state = "ready",
  error,
  onRetry,
  updatedAt,
  can,
  permissions,
  now,
  locale,
  timeZone,
  labels,
}: MapWorkspaceContentProps) {
  const l = { ...defaultMapWorkspaceLabels, ...labels }
  const mayCommand = can ? can(permissions?.command ?? "robots:command") : true
  const mayAcknowledge = can ? can(permissions?.acknowledge ?? "alarms:acknowledge") : true
  const mayRelease = can ? can(permissions?.release ?? "robots:release") : true
  const [failure, setFailure] = React.useState<string | null>(null)
  const [busy, setBusy] = React.useState<"pause" | "dock" | null>(null)
  const robot = robots.find((r) => r.id === selectedId)
  const shown = state === "ready" || state === "stale" || state === "empty"

  const run = async (fn: () => void | Promise<void>, what: "pause" | "dock" | null = null) => {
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
  const command = (what: "pause" | "dock", Icon: React.ElementType, fn?: (r: MapWorkspaceRobot) => void | Promise<void>) =>
    fn &&
    robot && (
      <PermissionGate allowed={mayCommand} mode="disabled" reason={l.denied}>
        <Button variant="secondary" size="sm" loading={busy === what} onClick={() => void run(() => fn(robot), what)}>
          <Icon aria-hidden="true" /> {l[what]}
        </Button>
      </PermissionGate>
    )

  return (
    // On a phone the trays would cover a third of the map, and a focused marker under one cannot be seen (WCAG 2.4.11):
    // there the robot's tray and the alarm sit above the map and the stop below it. From sm up they float over the map's
    // corners: the robot top left, the alarm top right, or under the robot when the two do not fit side by side.
    <div data-slot="map-workspace" className="flex h-full min-h-96 flex-col gap-4 overflow-hidden bg-map sm:relative sm:block">
      {shown && (
        <ViewportOverlay position="top" className="z-10 shrink-0 max-sm:static max-sm:m-4 max-sm:mb-0 max-sm:items-stretch sm:flex-row sm:flex-wrap sm:justify-between">
          <Tray className="pointer-events-auto shrink-0 sm:w-72">
            {/* Stale keeps the map and says how old it is, in the tray people read first. */}
            {state === "stale" && <DataState state="stale" onRetry={onRetry} updatedAt={updatedAt} labels={l.data} />}
            <div className="flex flex-col gap-3 rounded-md bg-card p-4">
              {robot ? (
                <>
                  <SectionHeader
                    variant="surface"
                    as="h2"
                    title={robot.fullName ?? robot.name}
                    actions={<InlineStatus status={robot.status}>{robot.statusLabel}</InlineStatus>}
                  />
                  {robot.battery == null ? <p className="text-sm text-muted-foreground">{l.noBattery}</p> : <Meter value={robot.battery} low={15} label={l.battery} />}
                  {/* A live report stays unmarked: a stamp on every healthy tray teaches people to stop reading stamps. */}
                  {thresholds && (
                    <FreshnessStamp lastAt={robot.reportedAt} thresholds={thresholds} now={now} hideWhenLive locale={locale} timeZone={timeZone} labels={l.freshness} />
                  )}
                  {(onPause || onDock || onCentre) && (
                    <div className="flex gap-2">
                      {command("pause", Pause, onPause)}
                      {command("dock", ChargingDock, onDock)}
                      {onCentre && (
                        <Button variant="secondary" size="icon-sm" aria-label={l.centre} onClick={() => onCentre(robot)}>
                          <Crosshair aria-hidden="true" />
                        </Button>
                      )}
                    </div>
                  )}
                </>
              ) : (
                <p className="text-sm text-muted-foreground">{l.pick}</p>
              )}
              {failure && (
                <p role="alert" className="text-sm text-danger">
                  {failure}
                </p>
              )}
            </div>
          </Tray>

          {/*
            A critical alarm never disappears: it shows at every width (on phones as one compact row between the robot and
            the map, never over the stop). Only while an alarm shows: an empty tray would float as a bare pill. The island
            stays mounted so it hears new alarms.
          */}
          <Tray className="pointer-events-auto hidden min-w-0 has-[[role=group]]:flex sm:w-72 lg:w-96">
            <IslandAlarm alarms={alarms} onAcknowledge={onAcknowledge && mayAcknowledge ? (id) => void run(() => onAcknowledge(id)) : undefined} labels={l.alarm} />
            {onAcknowledge && !mayAcknowledge && <p className="px-2 pb-1 text-xs text-muted-foreground">{l.acknowledgeDenied}</p>}
          </Tray>
        </ViewportOverlay>
      )}

      {/* On phones the map gives way: the tray and the stop keep their size, so the stop is on screen on any phone. */}
      <div className="relative min-h-0 flex-1 sm:absolute sm:inset-0">
        {shown ? (
          <RobotMap
            {...map}
            label={l.map}
            {...site}
            zones={zones}
            robots={robots}
            paths={robot?.route ? [{ id: `${robot.id}-route`, kind: "planned", robotId: robot.id, points: robot.route }, ...(map?.paths ?? [])] : map?.paths}
            selectedId={selectedId}
            onSelect={onSelect}
            labels={l.robotMap}
            fill
            className="absolute inset-0 rounded-none ring-0"
          />
        ) : (
          <DataState state={state} error={error} onRetry={onRetry} labels={l.data} className="h-full justify-center p-4" />
        )}
      </div>

      {shown && robotList === "button" && (
        <ViewportOverlay position="bottom-left" className="z-10 shrink-0 max-sm:static max-sm:mx-4">
          <div className="pointer-events-auto">
            <MapWorkspaceRobots robots={robots} zones={zones} selectedId={selectedId} onSelect={onSelect} labels={labels} />
          </div>
        </ViewportOverlay>
      )}

      {/* The stop takes the bottom right, the corner the other chrome keeps clear for it; on a phone it sits under the map. */}
      {shown && robot && stop && (
        <ViewportOverlay position="bottom-right" className="z-10 shrink-0 max-sm:static max-sm:m-4 max-sm:mt-0">
          <div className="pointer-events-auto w-full sm:w-72">
            {stop.state === "stopped" ? (
              <SlideToRelease
                tag={robot.name}
                label={l.release}
                locked={!mayRelease}
                lockedLabel={l.releaseLocked}
                releasing={stop.releasing}
                failed={stop.releaseFailed}
                onRelease={stop.onRelease}
              />
            ) : (
              <StopButton state={stop.state} tag={robot.name} onStop={stop.onStop} labels={l.stop} />
            )}
          </div>
        </ViewportOverlay>
      )}
    </div>
  )
}

// Sample data. The site is 100 × 100 m; positions are in metres from its top-left corner.
export const sampleMapSite = { width: 100, height: 100 }

export const sampleMapZones: RobotMapZone[] = [
  {
    id: "bay",
    kind: "other",
    label: "Loading bay",
    points: [
      [40, 58],
      [62, 58],
      [62, 82],
      [40, 82],
    ],
  },
]

export const sampleMapRobots: MapWorkspaceRobot[] = [
  {
    id: "7F3A",
    name: "7F3A",
    fullName: "Patrol dog 7F3A",
    x: 30,
    y: 35,
    heading: 90,
    status: "active",
    statusLabel: "Patrolling",
    battery: 72,
    route: [
      [12, 20],
      [30, 35],
      [55, 35],
      [70, 60],
    ],
  },
  { id: "9C44", name: "9C44", fullName: "Patrol dog 9C44", x: 72, y: 22, heading: 180, status: "warning", statusLabel: "Needs attention", battery: 14 },
  { id: "4D21", name: "4D21", fullName: "Patrol dog 4D21", x: 48, y: 70, heading: 270, status: "danger", statusLabel: "Stopped", battery: 64 },
  { id: "2B10", name: "2B10", fullName: "Patrol dog 2B10", x: 85, y: 78, heading: 0, status: "normal", statusLabel: "Docked", battery: 100 },
]

export const sampleMapAlarms: AlarmData[] = [
  { id: "a1", priority: "critical", title: "Emergency stop", source: "4D21, Warehouse", time: "14:02", active: true, acknowledged: false },
  { id: "a2", priority: "high", title: "Battery 14 %", source: "9C44", time: "14:01", active: true, acknowledged: false },
]

/**
 * The site map edge to edge, with floating trays for the selected robot, the most urgent alarm and the emergency stop.
 * The map is RobotMap (pass your floor plan); its robots are also listed, as text, in a Robots sheet from the top bar.
 * This is MapWorkspaceContent on sample data in a sample shell.
 */
export function MapWorkspace() {
  const [selected, setSelected] = React.useState("7F3A")
  // The stop as in the dock: ready, sending until the robot confirms, then stopped with slide to release.
  const [stop, setStop] = React.useState<"ready" | "sending" | "stopped">("ready")
  // The sample's reply (the robot confirming, the server answering); cleared on unmount so it never lands on a page
  // that is gone.
  const reply = React.useRef<ReturnType<typeof setTimeout>>(undefined)
  React.useEffect(() => () => clearTimeout(reply.current), [])
  const [alarms, setAlarms] = React.useState(sampleMapAlarms)
  // The tray always shows a robot: a click on the empty map keeps the one selected.
  const pick = (id: string | null) => {
    if (id) setSelected(id)
  }
  const labels = { map: "Map of North site", robotsTitle: "Robots on North site" }

  return (
    <AppShell
      product="Fleet console"
      nav={sampleNav}
      current="#map"
      title="Map · North site"
      environment="staging"
      user={sampleUser}
      bleed
      actions={<MapWorkspaceRobots robots={sampleMapRobots} zones={sampleMapZones} selectedId={selected} onSelect={pick} labels={labels} />}
    >
      <MapWorkspaceContent
        site={sampleMapSite}
        robots={sampleMapRobots}
        zones={sampleMapZones}
        selectedId={selected}
        onSelect={pick}
        alarms={alarms}
        onAcknowledge={(id) => setAlarms((l) => l.map((a) => (a.id === id ? { ...a, acknowledged: true } : a)))}
        onPause={() => {}}
        onDock={() => {}}
        onCentre={() => {}}
        robotList="none"
        labels={labels}
        stop={{
          state: stop,
          onStop: () => {
            setStop("sending")
            // The robot confirms: the app says so to the hand, then offers release.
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
