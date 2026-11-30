// @syncrobotic/agent-run-gate-demo v0.61.0 · update: npx shadcn add @syncrobotic/agent-run-gate-demo --overwrite
"use client"

import { AppShell, sampleNav, sampleUser } from "@/registry/syncrobotic/blocks/app-shell"
import { AgentRunGateContent, type AgentRunGateContentProps } from "@/registry/syncrobotic/blocks/agent-run-gate"

// AgentRunGateContent on sample data in a sample app shell: the agent-run-gate demo, to see it working or to start a
// prototype.

/**
 * An agent run that stops before a step that would move robots and shows the change, why and when it expires, for a
 * person to Approve, Revise or Deny; AgentRunGateContent drops the frame.
 */
export function AgentRunGate(props: Omit<AgentRunGateContentProps, "className" | "headingLevel">) {
  return (
    <AppShell product="Fleet console" nav={sampleNav} current="#agents" title="Route planner run" user={sampleUser}>
      <AgentRunGateContent {...props} headingLevel={2} />
    </AppShell>
  )
}
