// @syncrobotic/agent-tool-permissions-demo v0.64.0 · update: npx shadcn add @syncrobotic/agent-tool-permissions-demo --overwrite
"use client"

import * as React from "react"
import { AppShell, sampleNav, sampleUser } from "@/registry/syncrobotic/blocks/app-shell"
import type { ListQuery } from "@/registry/syncrobotic/lib/list-query"
import {
  AgentToolPermissionsContent,
  sampleToolAgents,
  sampleToolCalls,
  sampleToolPolicies,
  type AgentToolPermissionsContentProps,
  type ToolCall,
  type ToolPolicies,
} from "@/registry/syncrobotic/blocks/agent-tool-permissions"

// AgentToolPermissionsContent on sample data in a sample app shell: the agent-tool-permissions demo, to see it working
// or to start a prototype. The sample saves at once and filters the calls on the client, as your server would.

type DemoProps = Partial<Omit<AgentToolPermissionsContentProps, "className" | "calls">> & { calls?: ToolCall[] }

/**
 * Which tools each AI agent may call (Auto, Ask or Blocked; robot-moving tools never Auto), with a confirmation before
 * a policy loosens and the call audit below.
 */
export function AgentToolPermissions({
  policies: initial = sampleToolPolicies,
  calls = sampleToolCalls,
  onSave,
  ...props
}: DemoProps) {
  const [policies, setPolicies] = React.useState<ToolPolicies>(initial)
  const [agentFilter, setAgentFilter] = React.useState("all")
  const [query, setQuery] = React.useState<ListQuery>({ page: 1, limit: 20 })
  const shown = calls.filter((c) => agentFilter === "all" || c.agentId === agentFilter)
  return (
    <AppShell product="Fleet console" nav={sampleNav} current="#agents" title="Agent tool access" user={sampleUser}>
      <AgentToolPermissionsContent
        agents={sampleToolAgents}
        timeZone="UTC"
        {...props}
        policies={policies}
        onSave={async (next, changes) => {
          await onSave?.(next, changes)
          setPolicies(next)
        }}
        calls={{ items: shown.slice((query.page - 1) * query.limit, query.page * query.limit), total: shown.length }}
        callsQuery={query}
        onCallsQueryChange={setQuery}
        agentFilter={agentFilter}
        onAgentFilterChange={setAgentFilter}
      />
    </AppShell>
  )
}
