// @syncrobotic/agent-runs-demo v0.64.0 · update: npx shadcn add @syncrobotic/agent-runs-demo --overwrite
"use client"

import * as React from "react"
import { AppShell, sampleNav, sampleUser } from "@/registry/syncrobotic/blocks/app-shell"
import type { ListQuery } from "@/registry/syncrobotic/lib/list-query"
import {
  AgentRunsContent,
  agentRunsFilters,
  sampleAgentRuns,
  type AgentRunsContentProps,
  type AgentRunsFilter,
  type Run,
} from "@/registry/syncrobotic/blocks/agent-runs"

// AgentRunsContent on sample data in a sample app shell: the agent-runs demo, to see it working or to start a
// prototype. The sample filters, counts and pages on the client, as your server would.

export function AgentRuns({
  runs = sampleAgentRuns,
  ...props
}: Partial<Omit<AgentRunsContentProps, "page" | "query" | "onQueryChange">> & { runs?: Run[] } = {}) {
  const [filter, setFilter] = React.useState<AgentRunsFilter>("all")
  const [query, setQuery] = React.useState<ListQuery>({ page: 1, limit: 20 })
  const shown = runs.filter(agentRunsFilters[filter])
  const counts = {
    all: runs.length,
    attention: runs.filter(agentRunsFilters.attention).length,
    running: runs.filter(agentRunsFilters.running).length,
  }
  return (
    <AppShell product="Fleet console" nav={sampleNav} current="#agents" title="Agent runs" user={sampleUser}>
      <AgentRunsContent
        page={{ items: shown.slice((query.page - 1) * query.limit, query.page * query.limit), total: shown.length }}
        query={query}
        onQueryChange={setQuery}
        filter={filter}
        onFilterChange={setFilter}
        counts={counts}
        onReview={() => {}}
        timeZone="UTC"
        {...props}
      />
    </AppShell>
  )
}
