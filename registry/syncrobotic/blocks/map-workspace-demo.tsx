// @syncrobotic/map-workspace-demo v0.64.0 · update: npx shadcn add @syncrobotic/map-workspace-demo --overwrite
"use client"

import * as React from "react"
import { AppShell, sampleNav, sampleUser } from "@/registry/syncrobotic/blocks/app-shell"
import { feedback } from "@/registry/syncrobotic/lib/feedback"
import {
  MapWorkspaceContent,
  MapWorkspaceRobots,
  sampleMapAlarms,
  sampleMapRobots,
  sampleMapSite,
  sampleMapZones,
} from "@/registry/syncrobotic/blocks/map-workspace"

// MapWorkspaceContent on sample data in a sample app shell: the map-workspace demo, to see it working or to start a
// prototype.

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
      actions={
        <MapWorkspaceRobots
          robots={sampleMapRobots}
          zones={sampleMapZones}
          selectedId={selected}
          onSelect={pick}
          labels={labels}
        />
      }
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
