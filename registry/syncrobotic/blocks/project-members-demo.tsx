// @syncrobotic/project-members-demo v0.64.0 · update: npx shadcn add @syncrobotic/project-members-demo --overwrite
"use client"

import * as React from "react"
import { KeyRound, Server, Users, Webhook } from "lucide-react"
import { AppShell, sampleUser, type AppNavGroup } from "@/registry/syncrobotic/blocks/app-shell"
import {
  type PendingOwnershipTransfer,
  type ProjectMember,
  ProjectMembersContent,
  type ProjectRole,
} from "@/registry/syncrobotic/blocks/project-members"

// ProjectMembersContent on sample data in a sample app shell: the project-members demo, to see it working or to start a
// prototype.

const sampleRoles: ProjectRole[] = [
  {
    id: "owner",
    name: "Owner",
    description: "Everything, including deleting the project",
    permissions: ["project:delete", "project:transfer-ownership", "members:write", "devices:write"],
  },
  {
    id: "admin",
    name: "Admin",
    description: "Members, devices, keys and webhooks",
    permissions: ["members:write", "devices:write"],
  },
  { id: "member", name: "Member", description: "Work with the project's resources", permissions: ["resources:write"] },
  { id: "viewer", name: "Viewer", description: "See everything, change nothing", permissions: ["project:read"] },
]

const sampleMembers: ProjectMember[] = [
  { id: "u1", name: "Mei Lin", email: "mei.lin@example.com", roleId: "owner" },
  { id: "u2", name: "Kai Chen", email: "kai@example.com", roleId: "admin" },
  { id: "u3", name: "Ana Ruiz", email: "ana@example.com", roleId: "member" },
  { id: "u4", name: "Tom Okafor", email: "tom@example.com", roleId: "viewer" },
  { id: "u5", name: "", email: "night.shift@example.com", roleId: "viewer", invited: true },
]

export const projectNav: AppNavGroup[] = [
  {
    label: "Project",
    items: [
      { label: "Devices", href: "#devices", icon: Server },
      { label: "Members", href: "#members", icon: Users },
      { label: "API keys", href: "#api-keys", icon: KeyRound },
      { label: "Webhooks", href: "#webhooks", icon: Webhook },
    ],
  },
]

/**
 * A project's members: the owner's row, roles changed in place within the viewer's own permissions, and ownership
 * handed to an existing member, who must accept. This is ProjectMembersContent on sample data, in a sample shell.
 */
export function ProjectMembers() {
  const [list, setList] = React.useState(sampleMembers)
  const [pending, setPending] = React.useState<PendingOwnershipTransfer | null>(null)
  return (
    <AppShell product="Device console" nav={projectNav} current="#members" title="Members" user={sampleUser}>
      <div className="flex max-w-5xl flex-col gap-4">
        <ProjectMembersContent
          members={{ items: list, total: list.length }}
          roles={sampleRoles}
          ownerRoleId="owner"
          currentUserId="u1"
          timeZone="Asia/Taipei"
          onRoleChange={async (u, roleId) => setList((all) => all.map((x) => (x.id === u.id ? { ...x, roleId } : x)))}
          onRemove={async (u) => setList((all) => all.filter((x) => x.id !== u.id))}
          onTransfer={async ({ to }) => setPending({ toMemberId: to.id, expiresAt: "2026-12-04T00:00:00Z" })}
          pendingTransfer={pending}
          onCancelTransfer={async () => setPending(null)}
        />
      </div>
    </AppShell>
  )
}
