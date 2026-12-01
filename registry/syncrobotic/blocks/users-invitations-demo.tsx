// @syncrobotic/users-invitations-demo v0.64.0 · update: npx shadcn add @syncrobotic/users-invitations-demo --overwrite
"use client"

import * as React from "react"
import { AppShell, sampleNav, sampleUser } from "@/registry/syncrobotic/blocks/app-shell"
import { Toaster } from "@/registry/syncrobotic/ui/toast"
import {
  type Invitation,
  type InvitationRole,
  UsersInvitationsContent,
} from "@/registry/syncrobotic/blocks/users-invitations"

// UsersInvitationsContent on sample data in a sample app shell: the users-invitations demo, to see it working or to
// start a prototype.

const sampleRoles: InvitationRole[] = [
  {
    id: "supervisor",
    name: "Supervisor",
    description: "Everything an Operator does, plus schedules and routes.",
    permissions: ["devices:write", "routes:write"],
  },
  {
    id: "operator",
    name: "Operator",
    description: "Runs missions, acknowledges alarms, stops and releases robots.",
    permissions: ["devices:write"],
  },
  {
    id: "viewer",
    name: "Viewer",
    description: "Sees robots, maps and logs; changes nothing.",
    permissions: ["devices:read"],
  },
]

/** The clock the sample is written against. */
const sampleNow = new Date("2026-11-20T10:00:00+08:00")

const sampleInvitations: Invitation[] = [
  {
    id: "i1",
    email: "night.shift@example.com",
    roleId: "operator",
    invitedBy: "Mei Lin",
    sentAt: "2026-11-20T09:00:00+08:00",
    expiresAt: "2026-11-27T09:00:00+08:00",
  },
  {
    id: "i2",
    email: "contractor@partner.example",
    roleId: "viewer",
    invitedBy: "Kai Chen",
    sentAt: "2026-11-12T11:00:00+08:00",
    expiresAt: "2026-11-22T11:00:00+08:00",
  },
  {
    id: "i3",
    email: "ana.ruiz@example.com",
    roleId: "supervisor",
    invitedBy: "Mei Lin",
    sentAt: "2026-11-03T15:00:00+08:00",
    expiresAt: "2026-11-10T15:00:00+08:00",
  },
]

/**
 * Pending invitations: invite in one row with what the role allows, then the list, where expired ones say so and
 * revoking can be undone. A table where there is room, a list on a phone; an expired invitation offers to send it
 * again. This is UsersInvitationsContent on sample data, in a sample shell.
 */
export function UsersInvitations() {
  const [invites, setInvites] = React.useState(sampleInvitations)
  const week = (from: number) => new Date(from + 7 * 86_400_000).toISOString()
  return (
    <AppShell product="Fleet console" nav={sampleNav} current="#invitations" title="Invitations" user={sampleUser}>
      <UsersInvitationsContent
        invitations={{ items: invites, total: invites.length }}
        roles={sampleRoles}
        inviteRoleId="operator"
        now={sampleNow}
        timeZone="Asia/Taipei"
        onInvite={async ({ email, roleId }) =>
          setInvites((l) => [
            {
              id: crypto.randomUUID(),
              email,
              roleId,
              invitedBy: "Mei Lin",
              sentAt: sampleNow.toISOString(),
              expiresAt: week(sampleNow.getTime()),
            },
            ...l,
          ])
        }
        onResend={async (i) =>
          setInvites((l) =>
            l.map((x) =>
              x.id === i.id ? { ...x, sentAt: sampleNow.toISOString(), expiresAt: week(sampleNow.getTime()) } : x,
            ),
          )
        }
        onRevoke={async (i) => setInvites((l) => l.filter((x) => x.id !== i.id))}
        onRestore={async (i) => setInvites((l) => [...l, i])}
      />
      <Toaster />
    </AppShell>
  )
}
