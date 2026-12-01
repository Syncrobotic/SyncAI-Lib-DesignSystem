// @syncrobotic/agent-trace-demo v0.64.0 · update: npx shadcn add @syncrobotic/agent-trace-demo --overwrite
"use client"

import { AppShell, sampleNav, sampleUser } from "@/registry/syncrobotic/blocks/app-shell"
import {
  AgentTraceContent,
  sampleAgentTraceRun,
  type AgentTraceContentProps,
} from "@/registry/syncrobotic/blocks/agent-trace"

// AgentTraceContent on sample data in a sample app shell: the agent-trace demo, to see it working or to start a
// prototype.

export function AgentTrace(props: Partial<AgentTraceContentProps> = {}) {
  return (
    <AppShell product="Fleet console" nav={sampleNav} current="#agents" title="Route planner run" user={sampleUser}>
      <AgentTraceContent run={sampleAgentTraceRun} onRunAgain={async () => {}} timeZone="UTC" {...props} />
    </AppShell>
  )
}
