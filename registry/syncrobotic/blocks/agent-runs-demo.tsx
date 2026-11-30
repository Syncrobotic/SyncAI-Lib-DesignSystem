// @syncrobotic/agent-runs-demo v0.61.0 · update: npx shadcn add @syncrobotic/agent-runs-demo --overwrite
"use client"

import { AppShell, sampleNav, sampleUser } from "@/registry/syncrobotic/blocks/app-shell"
import { AgentRunsContent, type AgentRunsContentProps } from "@/registry/syncrobotic/blocks/agent-runs"

// AgentRunsContent on sample data in a sample app shell: the agent-runs demo, to see it working or to start a
// prototype.

export function AgentRuns(props: AgentRunsContentProps = {}) {
  return (
    <AppShell product="Fleet console" nav={sampleNav} current="#agents" title="Agent runs" user={sampleUser}>
      <AgentRunsContent {...props} />
    </AppShell>
  )
}
