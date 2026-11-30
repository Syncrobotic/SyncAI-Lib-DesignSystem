// @syncrobotic/agent-tool-permissions-demo v0.61.0 · update: npx shadcn add @syncrobotic/agent-tool-permissions-demo --overwrite
"use client"

import { AppShell, sampleNav, sampleUser } from "@/registry/syncrobotic/blocks/app-shell"
import { AgentToolPermissionsContent, type AgentToolPermissionsContentProps } from "@/registry/syncrobotic/blocks/agent-tool-permissions"

// AgentToolPermissionsContent on sample data in a sample app shell: the agent-tool-permissions demo, to see it working
// or to start a prototype.

/**
 * Which tools each AI agent may call (Auto, Ask or Blocked; robot-moving tools never Auto), with a password check
 * before loosening a policy and the call audit below.
 */
export function AgentToolPermissions(props: Omit<AgentToolPermissionsContentProps, "className">) {
  return (
    <AppShell product="Fleet console" nav={sampleNav} current="#agents" title="Agent tool access" user={sampleUser}>
      <AgentToolPermissionsContent {...props} />
    </AppShell>
  )
}
