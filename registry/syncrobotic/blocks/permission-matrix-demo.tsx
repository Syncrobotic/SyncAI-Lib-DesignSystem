// @syncrobotic/permission-matrix-demo v0.61.0 · update: npx shadcn add @syncrobotic/permission-matrix-demo --overwrite
"use client"

import { Building2, ShieldCheck, Users } from "lucide-react"
import { AppShell, sampleUser, type AppNavGroup } from "@/registry/syncrobotic/blocks/app-shell"
import { PermissionMatrixContent, samplePermissionAxes } from "@/registry/syncrobotic/blocks/permission-matrix"

// PermissionMatrixContent on sample data in a sample app shell: the permission-matrix demo, to see it working or to
// start a prototype.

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
 * Which role holds which permission, as a read-only reference: platform roles and project roles in two tables, never
 * one grid. This is PermissionMatrixContent on sample data, in a sample shell.
 */
export function PermissionMatrix() {
  return (
    <AppShell product="Platform admin" nav={adminNav} current="#permissions" title="Permissions" user={sampleUser}>
      <div className="flex max-w-5xl flex-col gap-4">
        <PermissionMatrixContent axes={samplePermissionAxes} />
      </div>
    </AppShell>
  )
}
