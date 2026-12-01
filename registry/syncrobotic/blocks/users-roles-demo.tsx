// @syncrobotic/users-roles-demo v0.64.0 · update: npx shadcn add @syncrobotic/users-roles-demo --overwrite
"use client"

import * as React from "react"
import { AppShell, sampleNav, sampleUser } from "@/registry/syncrobotic/blocks/app-shell"
import { Toaster } from "@/registry/syncrobotic/ui/toast"
import { type Member, type MemberRole, UsersRolesContent } from "@/registry/syncrobotic/blocks/users-roles"

// UsersRolesContent on sample data in a sample app shell: the users-roles demo, to see it working or to start a
// prototype.

const sampleRoles: MemberRole[] = [
  {
    id: "admin",
    name: "Admin",
    description: "Everything, including users and billing",
    permissions: ["members:write", "devices:write", "billing:write"],
  },
  {
    id: "operator",
    name: "Operator",
    description: "Run missions and stop or release robots",
    permissions: ["devices:write"],
  },
  { id: "viewer", name: "Viewer", description: "See everything, change nothing", permissions: ["devices:read"] },
]

const sampleMembers: Member[] = [
  { id: "u1", name: "Mei Lin", email: "mei@example.com", roleId: "admin" },
  { id: "u2", name: "Kai Chen", email: "kai@example.com", roleId: "operator" },
  { id: "u3", name: "Ana Ruiz", email: "ana@example.com", roleId: "operator" },
  { id: "u4", name: "", email: "night.shift@example.com", roleId: "viewer", invited: true },
]

/**
 * Who can do what: change a role in place, invite by email in a dialog, remove from the row menu with undo. The row
 * menu puts remove last, after a separator. This is UsersRolesContent on sample data, in a sample shell.
 */
export function UsersRoles() {
  const [users, setUsers] = React.useState(sampleMembers)
  return (
    <AppShell product="Fleet console" nav={sampleNav} current="#users" title="Users" user={sampleUser}>
      <div className="flex max-w-5xl flex-col gap-4">
        <UsersRolesContent
          members={{ items: users, total: users.length }}
          roles={sampleRoles}
          onRoleChange={async (u, roleId) =>
            setUsers((list) => list.map((x) => (x.id === u.id ? { ...x, roleId } : x)))
          }
          onInvite={async ({ email, roleId }) =>
            setUsers((u) => [...u, { id: crypto.randomUUID(), name: "", email, roleId, invited: true }])
          }
          onRemove={async (u) => setUsers((list) => list.filter((x) => x.id !== u.id))}
          onRestore={async (u) => setUsers((list) => [...list, u])}
          onResend={async () => {}}
          onViewActivity={() => {}}
        />
      </div>
      <Toaster />
    </AppShell>
  )
}
