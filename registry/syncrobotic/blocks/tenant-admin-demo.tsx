// @syncrobotic/tenant-admin-demo v0.64.0 · update: npx shadcn add @syncrobotic/tenant-admin-demo --overwrite
"use client"

import * as React from "react"
import { Building2, ShieldCheck, Users } from "lucide-react"
import type { ListQuery } from "@/registry/syncrobotic/lib/list-query"
import { AppShell, sampleUser, type AppNavGroup } from "@/registry/syncrobotic/blocks/app-shell"
import { type AllOrSomeOption } from "@/registry/syncrobotic/ui/all-or-some-field"
import {
  TenantAdminContent,
  sampleDeletedProjects,
  sampleTenantProjects,
} from "@/registry/syncrobotic/blocks/tenant-admin"

// TenantAdminContent on sample data in a sample app shell: the tenant-admin demo, to see it working or to start a
// prototype.

// ---------- Sample ----------

const sampleAt = Date.parse("2026-11-27T06:00:00Z")

const sampleModules: AllOrSomeOption[] = [
  { value: "vision", label: "Vision" },
  { value: "speech", label: "Speech" },
  { value: "search", label: "Search" },
  { value: "agents", label: "Agents" },
  { value: "fine-tuning", label: "Fine-tuning" },
]

const adminNav: AppNavGroup[] = [
  {
    label: "Platform",
    items: [
      { label: "Projects", href: "#projects", icon: Building2 },
      { label: "Users", href: "#users", icon: Users },
      { label: "Permissions", href: "#permissions", icon: ShieldCheck },
    ],
  },
]

/**
 * Every project on the platform with its quotas, device seats and licensed modules, and deleted projects restorable
 * until the server's deadline. Unlimited is not 0, and all modules is not every box ticked. This is TenantAdminContent
 * on sample data, in a sample shell.
 */
export function TenantAdmin() {
  const [list, setList] = React.useState(sampleTenantProjects)
  const [gone, setGone] = React.useState(sampleDeletedProjects)
  const [query, setQuery] = React.useState<ListQuery>({ page: 1, limit: 20 })
  // The sample's stand-in for the server's search.
  const rows = list.filter(
    (p) => !query.search || `${p.name} ${p.slug} ${p.owner}`.toLowerCase().includes(query.search.toLowerCase()),
  )
  return (
    <AppShell product="Platform admin" nav={adminNav} current="#projects" title="Projects" user={sampleUser}>
      <div className="flex max-w-5xl flex-col gap-4">
        <TenantAdminContent
          projects={{ items: rows, total: rows.length }}
          query={query}
          onQueryChange={setQuery}
          modules={sampleModules}
          now={sampleAt}
          timeZone="Asia/Taipei"
          onSaveSeats={async (p, deviceSeats) =>
            setList((all) => all.map((x) => (x.id === p.id ? { ...x, deviceSeats } : x)))
          }
          onSaveModules={async (p, licensedModules) =>
            setList((all) => all.map((x) => (x.id === p.id ? { ...x, licensedModules } : x)))
          }
          deleted={gone}
          onRestore={async (p) => {
            setGone((all) => all.filter((x) => x.id !== p.id))
            setList((all) => [
              ...all,
              { id: p.id, name: p.name, slug: p.slug, devices: 0, deviceSeats: 5, licensedModules: [] },
            ])
          }}
        />
      </div>
    </AppShell>
  )
}
