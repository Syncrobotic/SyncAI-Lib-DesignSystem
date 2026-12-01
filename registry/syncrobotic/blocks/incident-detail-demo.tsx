// @syncrobotic/incident-detail-demo v0.64.0 · update: npx shadcn add @syncrobotic/incident-detail-demo --overwrite
"use client"

import * as React from "react"
import { AppShell, sampleNav, sampleUser } from "@/registry/syncrobotic/blocks/app-shell"
import { Button } from "@/registry/syncrobotic/ui/button"
import {
  IncidentDetailContent,
  sampleIncident,
  sampleIncidentUpdates,
} from "@/registry/syncrobotic/blocks/incident-detail"

// IncidentDetailContent on sample data in a sample app shell: the incident-detail demo, to see it working or to start a
// prototype.

const T = Date.parse("2026-11-17T13:46:00Z")

/**
 * One incident: its state as steps, the facts, and updates newest first; posting an update can move it on. This is
 * IncidentDetailContent on sample data in a sample shell.
 */
export function IncidentDetail() {
  const [incident, setIncident] = React.useState(sampleIncident)
  const [updates, setUpdates] = React.useState(sampleIncidentUpdates)
  return (
    <AppShell
      product="Fleet console"
      nav={sampleNav}
      current="#incidents"
      title={incident.id}
      user={sampleUser}
      actions={
        <Button size="sm" variant="secondary">
          Open map
        </Button>
      }
    >
      <IncidentDetailContent
        incident={incident}
        updates={{ items: updates, total: updates.length }}
        now={T + 38 * 60_000}
        timeZone="Asia/Taipei"
        onPost={async ({ text, state }) => {
          const moved = state !== incident.state ? state : undefined
          setUpdates((u) => [
            {
              id: `u${u.length + 1}`,
              at: new Date(T + 38 * 60_000).toISOString(),
              who: sampleUser.name,
              text,
              state: moved,
            },
            ...u,
          ])
          setIncident((i) => ({ ...i, state }))
        }}
      />
    </AppShell>
  )
}
