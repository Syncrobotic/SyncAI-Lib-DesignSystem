// @syncrobotic/maintenance-work-order-demo v0.64.0 · update: npx shadcn add @syncrobotic/maintenance-work-order-demo --overwrite
"use client"

import * as React from "react"
import { AppShell, sampleNav, sampleUser } from "@/registry/syncrobotic/blocks/app-shell"
import { MaintenanceWorkOrderContent, sampleWorkOrder } from "@/registry/syncrobotic/blocks/maintenance-work-order"

// MaintenanceWorkOrderContent on sample data in a sample app shell: the maintenance-work-order demo, to see it working
// or to start a prototype.

/**
 * A work order at the bench: steps as a checklist, parts used, notes, and sign-off that says why it is not ready yet.
 * This is MaintenanceWorkOrderContent on sample data in a sample shell.
 */
export function MaintenanceWorkOrder() {
  const [order, setOrder] = React.useState(sampleWorkOrder)
  return (
    <AppShell product="Fleet console" nav={sampleNav} current="#maintenance" title={order.id} user={sampleUser}>
      <MaintenanceWorkOrderContent
        order={order}
        timeZone="Asia/Taipei"
        onStepChange={async (step, done) =>
          setOrder((o) => ({ ...o, steps: o.steps.map((s) => (s.id === step.id ? { ...s, done } : s)) }))
        }
        onNotesChange={() => {}}
        onSignOff={async () => setOrder((o) => ({ ...o, signedOffBy: sampleUser.name }))}
      />
    </AppShell>
  )
}
