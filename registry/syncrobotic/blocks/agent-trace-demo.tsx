// @syncrobotic/agent-trace-demo v0.61.0 · update: npx shadcn add @syncrobotic/agent-trace-demo --overwrite
"use client"

import { AppShell, sampleNav, sampleUser } from "@/registry/syncrobotic/blocks/app-shell"
import { Button } from "@/registry/syncrobotic/ui/button"
import { AgentTraceContent } from "@/registry/syncrobotic/blocks/agent-trace"

// AgentTraceContent on sample data in a sample app shell: the agent-trace demo, to see it working or to start a
// prototype.

export function AgentTrace() {
  return (
    <AppShell
      product="Fleet console"
      nav={sampleNav}
      current="#agents"
      title="Route planner run"
      user={sampleUser}
      actions={
        <Button size="sm" variant="secondary">
          Run again
        </Button>
      }
    >
      <AgentTraceContent />
    </AppShell>
  )
}
