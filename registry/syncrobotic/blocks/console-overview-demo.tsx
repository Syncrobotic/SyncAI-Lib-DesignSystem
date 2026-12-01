// @syncrobotic/console-overview-demo v0.64.0 · update: npx shadcn add @syncrobotic/console-overview-demo --overwrite
"use client"

import * as React from "react"
import { Plus } from "lucide-react"
import { AppShell, sampleNav, sampleUser } from "@/registry/syncrobotic/blocks/app-shell"
import { sampleRobots, type FleetTableFilter, type Robot } from "@/registry/syncrobotic/blocks/fleet-table"
import { sampleStats } from "@/registry/syncrobotic/blocks/stats-cards"
import { feedback } from "@/registry/syncrobotic/lib/feedback"
import type { ListQuery } from "@/registry/syncrobotic/lib/list-query"
import { Button } from "@/registry/syncrobotic/ui/button"
import { ConsoleOverviewContent, sampleConsoleAlarms } from "@/registry/syncrobotic/blocks/console-overview"

// ConsoleOverviewContent on sample data in a sample app shell: the console-overview demo, to see it working or to start
// a prototype.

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
  const rows = sampleRobots.filter(
    (r) => matches[filter](r) && `${r.name} ${r.site}`.toLowerCase().includes((query.search ?? "").toLowerCase()),
  )
  const counts = Object.fromEntries(
    (Object.keys(matches) as FleetTableFilter[]).map((f) => [f, sampleRobots.filter(matches[f]).length]),
  )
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
