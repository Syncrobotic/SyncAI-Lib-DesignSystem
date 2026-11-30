// @syncrobotic/governance-todo-demo v0.61.0 · update: npx shadcn add @syncrobotic/governance-todo-demo --overwrite
"use client"

import { dataNav } from "@/registry/syncrobotic/blocks/data-catalog-demo"
import { AppShell, sampleUser } from "@/registry/syncrobotic/blocks/app-shell"
import { GovernanceTodoContent, type GovernanceTodoProps } from "@/registry/syncrobotic/blocks/governance-todo"

// GovernanceTodoContent on sample data in a sample app shell: the governance-todo demo, to see it working or to start a
// prototype.

/**
 * What needs a maintainer or the compliance reviewer, most blocking first, read-only for viewers; GovernanceTodoContent
 * drops the sample frame for your own shell. Done items leave the list.
 */
export function GovernanceTodo(props: GovernanceTodoProps) {
  return (
    <AppShell product="DataCore" nav={dataNav} current="#governance" title="Governance" user={sampleUser}>
      <GovernanceTodoContent {...props} />
    </AppShell>
  )
}
