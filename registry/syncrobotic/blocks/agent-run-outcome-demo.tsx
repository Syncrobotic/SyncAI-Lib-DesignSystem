// @syncrobotic/agent-run-outcome-demo v0.64.0 · update: npx shadcn add @syncrobotic/agent-run-outcome-demo --overwrite
"use client"

import * as React from "react"
import { AppShell, sampleNav, sampleUser } from "@/registry/syncrobotic/blocks/app-shell"
import type { ListQuery } from "@/registry/syncrobotic/lib/list-query"
import {
  AgentRunOutcomeContent,
  sampleAgentRunOutcome,
  sampleAgentRunRetry,
  type AgentRunOutcomeContentProps,
  type AgentRunResult,
  type AgentRunRobotOutcome,
  type AgentRunSummary,
} from "@/registry/syncrobotic/blocks/agent-run-outcome"

// AgentRunOutcomeContent on sample data in a sample app shell: the agent-run-outcome demo, to see it working or to
// start a prototype. The sample counts, sorts and pages on the client, as your server would.

// What needs someone first: failures, then what nobody confirmed, then the work under way, then the rest.
const order: Record<AgentRunResult, number> = { failed: 0, unverified: 1, retrying: 2, succeeded: 3, skipped: 4 }

type DemoProps = Partial<
  Omit<
    AgentRunOutcomeContentProps,
    "className" | "headingLevel" | "run" | "page" | "query" | "onQueryChange" | "counts"
  >
> & {
  run?: AgentRunSummary & { robots: AgentRunRobotOutcome[] }
  /** Sends the command again to one failed robot and resolves to its new result. The sample's script by default. */
  retry?: (robot: AgentRunRobotOutcome) => Promise<AgentRunRobotOutcome>
}

/**
 * A fleet run's result robot by robot (succeeded, failed, skipped, not verified), with counts, the robots that need
 * someone first and Retry failed; AgentRunOutcomeContent drops the frame.
 */
export function AgentRunOutcome({ run = sampleAgentRunOutcome, retry = sampleAgentRunRetry, ...props }: DemoProps) {
  const [robots, setRobots] = React.useState(run.robots)
  const [query, setQuery] = React.useState<ListQuery>({ page: 1, limit: 20 })
  const alive = React.useRef(true)
  React.useEffect(() => {
    alive.current = true
    return () => {
      alive.current = false
    }
  }, [])

  const counts: Partial<Record<AgentRunResult, number>> = {}
  for (const r of robots) counts[r.result] = (counts[r.result] ?? 0) + 1
  const sorted = [...robots].sort((a, b) => order[a.result] - order[b.result])

  const onRetryFailed = async () => {
    const targets = robots.filter((r) => r.result === "failed")
    const names = new Set(targets.map((t) => t.robot))
    setRobots((rs) =>
      rs.map((r) => (names.has(r.robot) ? { ...r, result: "retrying", detail: "Command sent again" } : r)),
    )
    // The server took the command: the results arrive later, each robot on its own.
    void Promise.all(
      targets.map((t) =>
        retry(t).catch((): AgentRunRobotOutcome => ({
          ...t,
          result: "failed",
          detail: "Retry could not be sent. Try again",
        })),
      ),
    ).then((results) => {
      if (!alive.current) return
      const by = new Map(results.map((r) => [r.robot, r]))
      setRobots((rs) => rs.map((r) => by.get(r.robot) ?? r))
    })
  }

  return (
    <AppShell product="Fleet console" nav={sampleNav} current="#agents" title="Run result" user={sampleUser}>
      <AgentRunOutcomeContent
        traceHref={`#agents/runs/${run.id}`}
        timeZone="UTC"
        onRetryFailed={onRetryFailed}
        {...props}
        run={run}
        page={{ items: sorted.slice((query.page - 1) * query.limit, query.page * query.limit), total: robots.length }}
        query={query}
        onQueryChange={setQuery}
        counts={counts}
        headingLevel={2}
      />
    </AppShell>
  )
}
