// @syncrobotic/app-shell-control v0.64.0 · update: npx shadcn add @syncrobotic/app-shell-control --overwrite
"use client"

import * as React from "react"
import { Bell, LayoutGrid, Map as MapIcon, Settings, Square } from "lucide-react"
import { feedback } from "@/registry/syncrobotic/lib/feedback"
import { Dock, DockNav, type NavItem } from "@/registry/syncrobotic/shell/dock"
import {
  Island,
  IslandNotice,
  IslandNotifications,
  IslandRobots,
  IslandStatus,
  type IslandLabels,
  type IslandNotification,
  type IslandNotificationsLabels,
  type IslandRobot,
  type IslandRobotsLabels,
  type IslandStatusLabels,
  type IslandZone,
} from "@/registry/syncrobotic/shell/island"
import { SlideToRelease } from "@/registry/syncrobotic/shell/slide-to-release"
import { StopButton, type StopButtonLabels, type StopButtonState } from "@/registry/syncrobotic/shell/stop-button"

/** Sample tabs, for a demo or a story: pass your own, each with its own `badge` count. */
export const sampleControlTabs: NavItem[] = [
  { key: "today", label: "Today", icon: LayoutGrid },
  { key: "map", label: "Map", icon: MapIcon },
  { key: "events", label: "Events", icon: Bell, badge: 2 },
  { key: "settings", label: "Settings", icon: Settings },
]

/** Sample robots, for a demo or a story. */
export const sampleControlRobots: IslandRobot[] = [
  { id: "7F3A", name: "Patrol dog 7F3A", status: "active", state: "Patrolling · North gate", battery: 72 },
  {
    id: "9E37",
    name: "Patrol dog 9E37",
    status: "warning",
    state: "Stuck at the loading bay",
    battery: 12,
    attention: true,
  },
  { id: "DAA6", name: "Patrol dog DAA6", status: "normal", state: "Docked · Dock 2", battery: 100 },
  { id: "C2B0", name: "Patrol dog C2B0", status: "offline", state: "Offline · last seen 21:40" },
]

/** Where the stop stands: a StopButton state while the robot may move, `stopped` once it confirmed, `releasing` after a slide. */
export type ControlStopState = StopButtonState | "stopped" | "releasing"

export type AppShellControlLabels = {
  /** The dock's navigation landmark. */
  nav: string
  /** The island's notice while the robot is stopped. */
  stopped: (robot: string) => string
  stoppedMeta: string
  release: { label: string; locked: string; releasing: string; failed: string; keyboardHint: string; stopped: string }
  stopButton?: Partial<StopButtonLabels>
  island?: Partial<IslandLabels>
  robots?: Partial<IslandRobotsLabels>
  status?: Partial<IslandStatusLabels>
  notifications?: Partial<IslandNotificationsLabels>
}

export const defaultAppShellControlLabels: AppShellControlLabels = {
  nav: "Primary",
  stopped: (robot) => `${robot} stopped from this phone`,
  stoppedMeta: "Slide to release when it is safe",
  release: {
    label: "Slide to release",
    locked: "Only operators can release",
    releasing: "Releasing…",
    failed: "Not released, slide again",
    keyboardHint: "Hold Enter or Space for 2 seconds",
    stopped: "Stopped",
  },
}

export type AppShellControlProps = {
  /** The robots this phone can control. */
  robots: IslandRobot[]
  /** The robot in control, controlled; leave it out and the shell keeps it (`defaultRobot`, else the first). */
  robot?: string
  defaultRobot?: string
  onRobotChange?: (id: string) => void
  /** Each tab's `badge` is your count. */
  tabs: NavItem[]
  active?: string
  defaultTab?: string
  onTabChange?: (key: string) => void
  /** The latest notifications, newest first. */
  notifications?: IslandNotification[]
  /** The bell's count, from your server; the unread among `notifications` when omitted. */
  unread?: number
  onNotificationOpen?: (id: string) => void
  onMarkAllRead?: () => void
  /** How the phone reaches the robot, and when it last reported, for the status panel. */
  link?: "wifi" | "bluetooth" | "offline"
  updated?: string
  /** The stop as your robot reports it. Never behind a permission: anyone with the phone can stop. */
  stop?: ControlStopState
  /** On the first touch: send the stop at once, then set `stop` to `sending`, and to `stopped` once the robot confirms. */
  onStop: () => void
  /** A 2 s hold stops every robot; omit for one robot. */
  onStopAll?: () => void
  /** A completed slide: send the release; reject to put the thumb back and say it did not release. */
  onRelease?: () => void | Promise<void>
  /** Who may release (stopping is open to all): `can(permissions.release)`. Locked shows who can. */
  can?: (permission: string) => boolean
  permissions?: { release?: string }
  labels?: Partial<AppShellControlLabels>
  /** The current tab's page. */
  children: React.ReactNode
}

/**
 * The phone app that controls one robot: the dynamic island on top (robot, device status, notifications), the page, and
 * the dock with the emergency stop and tabs in thumb reach. Stopping turns the island's edge danger until the robot is
 * released. Robots, tabs, badges, notifications and the stop come from props. For the fleet console on a phone use
 * `app-shell-mobile-tabs`.
 */
export function AppShellControl({
  robots,
  robot: robotProp,
  defaultRobot,
  onRobotChange,
  tabs,
  active: activeProp,
  defaultTab,
  onTabChange,
  notifications = [],
  unread: unreadProp,
  onNotificationOpen,
  onMarkAllRead,
  link,
  updated,
  stop = "ready",
  onStop,
  onStopAll,
  onRelease,
  can,
  permissions,
  labels,
  children,
}: AppShellControlProps) {
  const l = {
    ...defaultAppShellControlLabels,
    ...labels,
    release: { ...defaultAppShellControlLabels.release, ...labels?.release },
  }
  const mayRelease = can ? can(permissions?.release ?? "robots:release") : true
  const [ownRobot, setOwnRobot] = React.useState(defaultRobot ?? robots[0]?.id)
  const [ownTab, setOwnTab] = React.useState(defaultTab ?? tabs[0]?.key ?? "")
  const [open, setOpen] = React.useState<IslandZone | null>(null)
  const [releaseFailed, setReleaseFailed] = React.useState(false)
  const [releasing, setReleasing] = React.useState(false)
  const tab = activeProp ?? ownTab

  // The robot confirmed the stop: the phone says so to the hand, once, on the change.
  const lastStop = React.useRef(stop)
  React.useEffect(() => {
    if (stop === "stopped" && lastStop.current !== "stopped" && lastStop.current !== "releasing")
      feedback("stopConfirmed")
    lastStop.current = stop
  }, [stop])

  // The page starts under the island, which grows with a notice (a stop, a lost connection): its height is measured.
  // An open panel lies over the page like a menu instead, so the page does not move while one is open.
  const root = React.useRef<HTMLDivElement>(null)
  const [islandBottom, setIslandBottom] = React.useState<number | null>(null)
  React.useLayoutEffect(() => {
    const el = root.current?.querySelector<HTMLElement>("[data-slot=island]")
    if (!el) return
    const update = () => {
      if (!el.hasAttribute("data-panel"))
        setIslandBottom(el.getBoundingClientRect().bottom - (root.current?.getBoundingClientRect().top ?? 0))
    }
    update()
    const ro = new ResizeObserver(update)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const robot = robots.find((r) => r.id === (robotProp ?? ownRobot)) ?? robots[0]
  if (!robot) return null
  const stopped = stop === "stopped" || stop === "releasing"
  const unread = unreadProp ?? notifications.filter((n) => n.unread).length

  const release = async () => {
    if (!onRelease) return
    setReleaseFailed(false)
    setReleasing(true)
    try {
      await onRelease()
    } catch {
      setReleaseFailed(true)
    } finally {
      setReleasing(false)
    }
  }

  return (
    <div
      ref={root}
      className="flex min-h-[var(--app-shell-height,100dvh)] flex-col bg-background [--shell-surface:var(--color-background)]"
    >
      {/* A phone's island and dock: on a wider screen they stay phone-wide and centred. */}
      <Island
        className="mx-auto max-w-md"
        name={robot.name}
        status={stopped ? "danger" : robot.status}
        battery={robot.battery}
        online={robot.status !== "offline"}
        attention={robots.some((r) => r.attention && r.id !== robot.id)}
        unread={unread}
        edge={stopped ? "danger" : undefined}
        open={open}
        onOpenChange={setOpen}
        labels={l.island}
        panels={{
          name: (
            <IslandRobots
              robots={robots}
              current={robot.id}
              labels={l.robots}
              onSelect={(id) => {
                if (robotProp === undefined) setOwnRobot(id)
                onRobotChange?.(id)
                setOpen(null)
              }}
            />
          ),
          status: (
            <IslandStatus
              link={link ?? (robot.status === "offline" ? "offline" : "wifi")}
              battery={robot.battery}
              updated={updated}
              labels={l.status}
            />
          ),
          bell: (
            <IslandNotifications
              items={notifications}
              onOpen={onNotificationOpen}
              onMarkAllRead={onMarkAllRead}
              labels={l.notifications}
            />
          ),
        }}
      >
        {stopped ? (
          <IslandNotice tone="danger" icon={Square} title={l.stopped(robot.name)} meta={l.stoppedMeta} persistent />
        ) : undefined}
      </Island>
      <main className="mx-auto flex w-full max-w-md flex-1 flex-col gap-4 px-4 pt-4 pb-8">
        {/* Room for the island above and the dock below (their rows, from the same tokens), so nothing is ever under either. */}
        <div
          aria-hidden="true"
          className="h-(--h-row) shrink-0"
          style={islandBottom === null ? undefined : { height: islandBottom }}
        />
        {children}
        <div aria-hidden="true" className="flex shrink-0 flex-col gap-4">
          <div className="h-(--h-stop)" />
          <div className="h-(--h-lg)" />
        </div>
      </main>
      <Dock
        className="z-20 mx-auto max-w-md"
        state={
          stopped ? (
            <SlideToRelease
              onRelease={() => void release()}
              tag={robot.id}
              locked={!mayRelease || !onRelease}
              releasing={stop === "releasing" || releasing}
              failed={releaseFailed}
              label={l.release.label}
              lockedLabel={l.release.locked}
              releasingLabel={l.release.releasing}
              failedLabel={l.release.failed}
              keyboardHint={l.release.keyboardHint}
              stoppedLabel={l.release.stopped}
            />
          ) : (
            <StopButton
              state={robot.status === "offline" && stop === "ready" ? "dead" : stop}
              tag={robot.id}
              onStop={onStop}
              onStopAll={onStopAll}
              labels={l.stopButton}
            />
          )
        }
        nav={
          <DockNav
            items={tabs}
            active={tab}
            label={l.nav}
            onSelect={(k) => {
              if (activeProp === undefined) setOwnTab(k)
              onTabChange?.(k)
            }}
          />
        }
      />
    </div>
  )
}
