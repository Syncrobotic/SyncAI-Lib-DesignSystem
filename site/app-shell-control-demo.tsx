"use client"

import * as React from "react"
import { BatteryLow, Check, CircleAlert, MapPin } from "lucide-react"
import {
  AppShellControl,
  sampleControlRobots,
  sampleControlTabs,
  type ControlStopState,
} from "@/registry/syncrobotic/blocks/app-shell-control"
import type { IslandNotification } from "@/registry/syncrobotic/shell/island"
import { ListGroup, ListRow } from "@/registry/syncrobotic/shell/list"
import { InlineStatus } from "@/registry/syncrobotic/shell/status-eyebrow"

const sampleNotifications: IslandNotification[] = [
  {
    id: "n1",
    title: "9E37 is stuck at the loading bay",
    meta: "Needs someone to clear the path",
    time: "14:06",
    unread: true,
    tone: "warning",
    icon: CircleAlert,
  },
  {
    id: "n2",
    title: "Battery 12 % on 9E37",
    meta: "Returning to the dock after this round",
    time: "14:01",
    unread: true,
    icon: BatteryLow,
  },
  { id: "n3", title: "Night patrol finished", meta: "7F3A · 3 rounds, no incidents", time: "06:02", icon: Check },
  { id: "n4", title: "Route changed: North gate", meta: "By Mei Lin", time: "Yesterday", icon: MapPin },
]

// The robot's rounds today, as the Today tab's page.
const rounds = [
  {
    id: "r4",
    title: "North gate · round 4",
    meta: "Started 14:00 · 2 of 6 checkpoints",
    status: "active" as const,
    word: "Under way",
  },
  {
    id: "r3",
    title: "North gate · round 3",
    meta: "12:00 – 12:41 · 6 of 6 checkpoints",
    status: "normal" as const,
    word: "Done",
  },
  {
    id: "r2",
    title: "Car park · round 2",
    meta: "10:00 – 10:38 · door 3 left open",
    status: "warning" as const,
    word: "1 finding",
  },
  {
    id: "r1",
    title: "North gate · round 1",
    meta: "08:00 – 08:40 · 6 of 6 checkpoints",
    status: "normal" as const,
    word: "Done",
  },
]

/**
 * The phone control app for the blocks page and the tests: sample robots and notifications, the Events badge from the
 * unread count, and a robot that confirms a stop after 800 ms and a release after 500 ms.
 */
export function AppShellControlDemo() {
  const [items, setItems] = React.useState(sampleNotifications)
  const [stop, setStop] = React.useState<ControlStopState>("ready")
  // The sample robot's reply to a stop or a release; cleared on unmount so it never lands on a page that is gone.
  const reply = React.useRef<ReturnType<typeof setTimeout>>(undefined)
  React.useEffect(() => () => clearTimeout(reply.current), [])
  const unread = items.filter((n) => n.unread).length
  return (
    <AppShellControl
      robots={sampleControlRobots}
      tabs={sampleControlTabs.map((t) => (t.key === "events" ? { ...t, badge: unread || undefined } : t))}
      notifications={items}
      unread={unread}
      onNotificationOpen={(id) => setItems((l) => l.map((n) => (n.id === id ? { ...n, unread: false } : n)))}
      onMarkAllRead={() => setItems((l) => l.map((n) => ({ ...n, unread: false })))}
      updated="14:06:31"
      stop={stop}
      onStop={() => {
        setStop("sending")
        reply.current = setTimeout(() => setStop("stopped"), 800)
      }}
      onRelease={() => {
        setStop("releasing")
        reply.current = setTimeout(() => setStop("ready"), 500)
      }}
    >
      <section aria-labelledby="control-today" className="flex flex-col gap-2">
        <h2 id="control-today" className="text-sm font-medium text-muted-foreground">
          Rounds today
        </h2>
        <ListGroup>
          {rounds.map((r) => (
            <ListRow
              key={r.id}
              title={r.title}
              meta={r.meta}
              trailing={<InlineStatus status={r.status}>{r.word}</InlineStatus>}
            />
          ))}
        </ListGroup>
      </section>
    </AppShellControl>
  )
}
