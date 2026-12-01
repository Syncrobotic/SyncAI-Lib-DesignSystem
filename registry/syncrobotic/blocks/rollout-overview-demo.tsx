// @syncrobotic/rollout-overview-demo v0.64.0 · update: npx shadcn add @syncrobotic/rollout-overview-demo --overwrite
"use client"

import * as React from "react"
import { AppShell, sampleNav, sampleUser } from "@/registry/syncrobotic/blocks/app-shell"
import type { ListQuery } from "@/registry/syncrobotic/lib/list-query"
import {
  RolloutOverviewContent,
  sampleRollout,
  sampleRolloutGates,
  sampleRolloutRobots,
} from "@/registry/syncrobotic/blocks/rollout-overview"

// RolloutOverviewContent on sample data in a sample app shell: the rollout-overview demo, to see it working or to start
// a prototype.

/**
 * A firmware rollout while it runs: its stage, the gates that pause it, and the robots in the stage, failures first.
 * This is RolloutOverviewContent on sample data in a sample shell.
 */
export function RolloutOverview() {
  const [paused, setPaused] = React.useState(false)
  const [query, setQuery] = React.useState<ListQuery>({ page: 1, limit: 20 })
  return (
    <AppShell
      product="Fleet console"
      nav={sampleNav}
      current="#rollouts"
      title={`Firmware ${sampleRollout.version}`}
      user={sampleUser}
    >
      <RolloutOverviewContent
        rollout={{ ...sampleRollout, paused, pausedBy: paused ? sampleUser.name : null }}
        gates={sampleRolloutGates}
        robots={{ items: sampleRolloutRobots, total: sampleRolloutRobots.length }}
        query={query}
        onQueryChange={setQuery}
        onPause={async () => setPaused(true)}
        onResume={async () => setPaused(false)}
        onRollBack={async () => {}}
        onRetryRobot={async () => {}}
      />
    </AppShell>
  )
}
