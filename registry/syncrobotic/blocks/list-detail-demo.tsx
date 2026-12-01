// @syncrobotic/list-detail-demo v0.64.0 · update: npx shadcn add @syncrobotic/list-detail-demo --overwrite
"use client"

import * as React from "react"
import { useHydrated } from "@/registry/syncrobotic/hooks/use-now"
import { feedback } from "@/registry/syncrobotic/lib/feedback"
import type { ListQuery } from "@/registry/syncrobotic/lib/list-query"
import { AppShell, sampleNav, sampleUser } from "@/registry/syncrobotic/blocks/app-shell"
import { sampleRobots, type Robot } from "@/registry/syncrobotic/blocks/fleet-table"
import { ListDetailContent, type ListDetailStop, sampleActivity } from "@/registry/syncrobotic/blocks/list-detail"

// ListDetailContent on sample data in a sample app shell: the list-detail demo, to see it working or to start a
// prototype.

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
    stopOf(r) === "stopped"
      ? "stopped"
      : r.status === "offline"
        ? "dead"
        : stopOf(r) === "sending"
          ? "sending"
          : r.status === "docked"
            ? "idle"
            : "ready"

  return (
    <AppShell
      product="Fleet console"
      nav={sampleNav}
      current="#robots"
      title="Robots"
      environment="staging"
      user={sampleUser}
      bleed
    >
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
