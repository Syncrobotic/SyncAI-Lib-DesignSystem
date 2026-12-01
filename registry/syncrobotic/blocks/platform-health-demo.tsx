// @syncrobotic/platform-health-demo v0.64.0 · update: npx shadcn add @syncrobotic/platform-health-demo --overwrite
"use client"

import * as React from "react"
import { Activity, Building2, Users } from "lucide-react"
import { AppShell, sampleUser, type AppNavGroup } from "@/registry/syncrobotic/blocks/app-shell"
import {
  PlatformHealthContent,
  samplePlatformDatabase,
  samplePlatformEmail,
  samplePlatformJobs,
  samplePlatformQueues,
  samplePlatformThresholds,
  samplePlatformWorkers,
} from "@/registry/syncrobotic/blocks/platform-health"

// PlatformHealthContent on sample data in a sample app shell: the platform-health demo, to see it working or to start a
// prototype.

// ---------- Sample ----------

const sampleNowAt = Date.parse("2026-11-27T06:00:00Z")

const adminNav: AppNavGroup[] = [
  {
    label: "Platform",
    items: [
      { label: "Projects", href: "#projects", icon: Building2 },
      { label: "Users", href: "#users", icon: Users },
      { label: "System health", href: "#health", icon: Activity },
    ],
  },
]

/**
 * The platform's own health: workers and heartbeats, job queues, scheduled jobs, email delivery and the
 * database, with retry and pause for a queue. This is PlatformHealthContent on sample data, in a sample shell.
 */
export function PlatformHealth() {
  const [queues, setQueues] = React.useState(samplePlatformQueues)
  return (
    <AppShell product="Platform admin" nav={adminNav} current="#health" title="System health" user={sampleUser}>
      <PlatformHealthContent
        workers={samplePlatformWorkers}
        queues={queues}
        jobs={samplePlatformJobs}
        email={samplePlatformEmail}
        database={samplePlatformDatabase}
        thresholds={samplePlatformThresholds}
        now={sampleNowAt}
        timeZone="Asia/Taipei"
        onRetryFailed={async (q) =>
          setQueues((all) => all.map((x) => (x.name === q.name ? { ...x, failed: 0, depth: x.depth + q.failed } : x)))
        }
        onPauseQueue={async (q, paused) =>
          setQueues((all) => all.map((x) => (x.name === q.name ? { ...x, paused } : x)))
        }
      />
    </AppShell>
  )
}
