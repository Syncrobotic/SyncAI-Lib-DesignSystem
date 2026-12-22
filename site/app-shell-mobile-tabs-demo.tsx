"use client"

import { AppShellMobileTabs, sampleTabs } from "@/registry/syncrobotic/blocks/app-shell-mobile-tabs"
import { InlineStatus } from "@/registry/syncrobotic/shell/status-eyebrow"
import { StatusGlyph, type Status } from "@/registry/syncrobotic/shell/status-glyph"
import { Avatar, AvatarFallback } from "@/registry/syncrobotic/ui/avatar"

// Sample data for the page inside the shell.
const robots: { id: string; status: Status; state: string; where: string; battery: number }[] = [
  { id: "7F3A", status: "active", state: "Patrolling", where: "North gate", battery: 72 },
  { id: "9E37", status: "warning", state: "Needs attention", where: "Loading bay", battery: 14 },
  { id: "DAA6", status: "normal", state: "Docked", where: "Dock 2", battery: 100 },
  { id: "1715", status: "active", state: "Patrolling", where: "Car park", battery: 55 },
  { id: "C2B0", status: "offline", state: "Offline", where: "Last seen at Dock 1", battery: 38 },
]

// The battery in a row's line: the number, and below 15 % the warning shape before it and the word read out, never danger.
// A DOM space before the word, which a positioned sr-only ", low" would read as " , low".
const Battery = ({ value }: { value: number }) => (
  <span className="inline-flex items-center gap-2">
    {value < 15 && <StatusGlyph status="warning" />}
    {value} %
    {value < 15 && (
      <>
        {" "}
        <span className="sr-only">low</span>
      </>
    )}
  </span>
)

const row = "flex min-h-(--h-row) items-center gap-3 border-b border-border py-2 last:border-b-0" // icon-gap-ok: the tile is the robot's id, not an icon

/** The phone shell for the blocks page: the sample tabs, and a list of robots as the Robots tab's page. */
export function AppShellMobileTabsDemo() {
  return (
    <AppShellMobileTabs
      product="Fleet console"
      tabs={sampleTabs}
      defaultTab="robots"
      onSearch={() => {}}
      user={{ name: "Mei Lin", initials: "ML" }}
      onUserClick={() => {}}
    >
      <ul className="flex flex-col">
        {robots.map((r) => (
          <li key={r.id} className={row}>
            <Avatar shape="square" size="lg" aria-hidden="true">
              <AvatarFallback className="font-mono text-xs">{r.id}</AvatarFallback>
            </Avatar>
            <span className="flex min-w-0 flex-1 flex-col">
              <span className="truncate text-sm font-medium">Patrol dog {r.id}</span>
              <span className="truncate text-xs text-muted-foreground tabular-nums">
                {r.where} · <Battery value={r.battery} />
              </span>
            </span>
            {/* The state is the row's trailing word with its shape, coloured only when it needs someone. */}
            <InlineStatus status={r.status}>{r.state}</InlineStatus>
          </li>
        ))}
      </ul>
    </AppShellMobileTabs>
  )
}
