// @syncrobotic/rollout-plan-demo v0.64.0 · update: npx shadcn add @syncrobotic/rollout-plan-demo --overwrite
"use client"

import * as React from "react"
import { AppShell, sampleNav, sampleUser } from "@/registry/syncrobotic/blocks/app-shell"
import { RolloutPlanContent, sampleRolloutPlan } from "@/registry/syncrobotic/blocks/rollout-plan"

// RolloutPlanContent on sample data in a sample app shell: the rollout-plan demo, to see it working or to start a
// prototype.

/**
 * Planning a rollout: version, stages with share and watch time, update window and safety, with what will happen said
 * in plain words before it starts. This is RolloutPlanContent on sample data in a sample shell.
 */
export function RolloutPlan() {
  const [plan, setPlan] = React.useState(sampleRolloutPlan)
  return (
    <AppShell product="Fleet console" nav={sampleNav} current="#rollouts" title="New rollout" user={sampleUser}>
      <div className="max-w-3xl">
        <RolloutPlanContent
          value={plan}
          onValueChange={setPlan}
          versions={[
            { value: "2.4.1", label: "2.4.1 (latest)", notes: "Release notes: lidar drift fix, faster docking." },
            { value: "2.4.0" },
          ]}
          windows={[
            { value: "night", label: "Nights, 01:00–05:00" },
            { value: "any", label: "Any time they are docked" },
          ]}
          fleetSize={56}
          onStart={async () => {}}
          onSaveDraft={async () => {}}
        />
      </div>
    </AppShell>
  )
}
