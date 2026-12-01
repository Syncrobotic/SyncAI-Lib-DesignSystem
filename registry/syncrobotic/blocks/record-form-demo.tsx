// @syncrobotic/record-form-demo v0.64.0 · update: npx shadcn add @syncrobotic/record-form-demo --overwrite
"use client"

import { AppShell, sampleNav, sampleUser } from "@/registry/syncrobotic/blocks/app-shell"
import { RecordFormContent, type RecordFormContentProps } from "@/registry/syncrobotic/blocks/record-form"

// RecordFormContent on sample data in a sample app shell: the record-form demo, to see it working or to start a
// prototype.

export function RecordForm({ initial }: RecordFormContentProps) {
  return (
    <AppShell
      product="Fleet console"
      nav={sampleNav}
      current="#schedule"
      title={initial ? "Edit mission" : "New mission"}
      user={sampleUser}
    >
      <RecordFormContent initial={initial} />
    </AppShell>
  )
}
