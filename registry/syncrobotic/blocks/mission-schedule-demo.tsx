// @syncrobotic/mission-schedule-demo v0.64.0 · update: npx shadcn add @syncrobotic/mission-schedule-demo --overwrite
"use client"

import * as React from "react"
import { Plus } from "lucide-react"
import { AppShell, sampleNav, sampleUser } from "@/registry/syncrobotic/blocks/app-shell"
import type { ListQuery } from "@/registry/syncrobotic/lib/list-query"
import { Button } from "@/registry/syncrobotic/ui/button"
import {
  MissionScheduleContent,
  sampleMissionLanes,
  sampleScheduleWindows,
} from "@/registry/syncrobotic/blocks/mission-schedule"

// MissionScheduleContent on sample data in a sample app shell: the mission-schedule demo, to see it working or to start
// a prototype.

const t = (day: number, hour: number, minute = 0) => {
  const d = hour < 18 ? day + 1 : day
  return `2026-11-${d}T${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}:00+08:00`
}

/**
 * A night's missions in lanes per robot: done muted, running blue, planned outlined, and a conflict explained in words.
 * Every mission says its state in a word, and the conflict is the only thing in warning, its reason written out above
 * the schedule. This is MissionScheduleContent on sample data in a sample shell.
 */
export function MissionSchedule() {
  const [period, setPeriod] = React.useState<"tonight" | "tomorrow">("tonight")
  const [query, setQuery] = React.useState<ListQuery>({ page: 1, limit: 20 })
  const lanes = sampleMissionLanes[period]
  return (
    <AppShell
      product="Fleet console"
      nav={sampleNav}
      current="#schedule"
      title="Schedule"
      user={sampleUser}
      actions={
        <Button size="sm">
          <Plus aria-hidden="true" />
          Schedule mission
        </Button>
      }
    >
      <MissionScheduleContent
        lanes={{ items: lanes, total: lanes.length }}
        query={query}
        onQueryChange={setQuery}
        window={sampleScheduleWindows[period]}
        periods={[
          { value: "tonight", label: "Tonight" },
          { value: "tomorrow", label: "Tomorrow night" },
        ]}
        period={period}
        onPeriodChange={(p) => setPeriod(p as typeof period)}
        place="Taipei HQ"
        // The sample's now is 22:15 tonight; tomorrow night has not begun.
        now={period === "tonight" ? Date.parse(t(17, 22, 15)) : null}
        timeZone="Asia/Taipei"
      />
    </AppShell>
  )
}
