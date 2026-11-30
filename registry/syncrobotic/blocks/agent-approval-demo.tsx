// @syncrobotic/agent-approval-demo v0.61.0 · update: npx shadcn add @syncrobotic/agent-approval-demo --overwrite
"use client"

import { AppShell, sampleNav, sampleUser } from "@/registry/syncrobotic/blocks/app-shell"
import { AgentApprovalContent } from "@/registry/syncrobotic/blocks/agent-approval"

// AgentApprovalContent on sample data in a sample app shell: the agent-approval demo, to see it working or to start a
// prototype.

export function AgentApproval() {
  return (
    <AppShell product="Fleet console" nav={sampleNav} current="#agents" title="Approval" user={sampleUser}>
      <AgentApprovalContent />
    </AppShell>
  )
}
