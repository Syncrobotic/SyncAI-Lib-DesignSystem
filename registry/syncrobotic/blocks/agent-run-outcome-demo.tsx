// @syncrobotic/agent-run-outcome-demo v0.61.0 · update: npx shadcn add @syncrobotic/agent-run-outcome-demo --overwrite
"use client"

import { AppShell, sampleNav, sampleUser } from "@/registry/syncrobotic/blocks/app-shell"
import { AgentRunOutcomeContent, type AgentRunOutcomeContentProps } from "@/registry/syncrobotic/blocks/agent-run-outcome"

// AgentRunOutcomeContent on sample data in a sample app shell: the agent-run-outcome demo, to see it working or to
// start a prototype.

/**
 * A fleet run's result robot by robot (succeeded, failed, skipped, not verified), with counts, the robots that need
 * someone first and Retry failed; AgentRunOutcomeContent drops the frame.
 */
export function AgentRunOutcome(props: Omit<AgentRunOutcomeContentProps, "className" | "headingLevel">) {
  return (
    <AppShell product="Fleet console" nav={sampleNav} current="#agents" title="Run result" user={sampleUser}>
      <AgentRunOutcomeContent {...props} headingLevel={2} />
    </AppShell>
  )
}
