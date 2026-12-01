// @syncrobotic/agent-approval-demo v0.64.0 · update: npx shadcn add @syncrobotic/agent-approval-demo --overwrite
"use client"

import * as React from "react"
import { AppShell, sampleNav, sampleUser } from "@/registry/syncrobotic/blocks/app-shell"
import {
  AgentApprovalContent,
  sampleAgentProposal,
  type AgentApprovalContentProps,
} from "@/registry/syncrobotic/blocks/agent-approval"

// AgentApprovalContent on sample data in a sample app shell: the agent-approval demo, to see it working or to start a
// prototype. The clock is fixed at the sample's evening, 25 minutes before the proposal expires.

const sampleNow = Date.parse("2026-11-26T21:58:00Z")

export function AgentApproval(props: Partial<AgentApprovalContentProps> = {}) {
  const [proposal, setProposal] = React.useState(props.proposal ?? sampleAgentProposal)
  return (
    <AppShell product="Fleet console" nav={sampleNav} current="#agents" title="Approval" user={sampleUser}>
      <AgentApprovalContent
        now={sampleNow}
        plannerHref="#agents/planner"
        onApprove={async () =>
          setProposal((p) => ({
            ...p,
            status: "approved",
            decidedBy: "you",
            outcome: "Sent to the robots. 9E37 is heading to Dock 1.",
          }))
        }
        onReject={async () => setProposal((p) => ({ ...p, status: "rejected", decidedBy: "you" }))}
        {...props}
        proposal={proposal}
      />
    </AppShell>
  )
}
