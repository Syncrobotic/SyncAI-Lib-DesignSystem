// @syncrobotic/device-enrolment-demo v0.64.0 · update: npx shadcn add @syncrobotic/device-enrolment-demo --overwrite
"use client"

import * as React from "react"
import { Server } from "lucide-react"
import type { ListQuery } from "@/registry/syncrobotic/lib/list-query"
import { AppShell, sampleUser, type AppNavGroup } from "@/registry/syncrobotic/blocks/app-shell"
import {
  DeviceEnrolmentContent,
  type EnrolmentFilter,
  type EnrolmentRequest,
  sampleEnrolmentRequests,
} from "@/registry/syncrobotic/blocks/device-enrolment"

// DeviceEnrolmentContent on sample data in a sample app shell: the device-enrolment demo, to see it working or to start
// a prototype.

// ---------- Sample ----------

const sampleNowAt = Date.parse("2026-11-21T14:00:00Z")

/** A device console's navigation, for the sample shell. */
export const deviceNav: AppNavGroup[] = [
  {
    items: [{ label: "Devices", href: "#devices", icon: Server, items: [{ label: "Enrolment", href: "#enrolment" }] }],
  },
]

/**
 * The queue of machines that enrolled themselves and the review of one: its claims beside the record, a name you give it,
 * then approve or reject. This is DeviceEnrolmentContent on sample data, in a sample shell.
 */
export function DeviceEnrolment() {
  const [items, setItems] = React.useState(sampleEnrolmentRequests)
  const [filter, setFilter] = React.useState<EnrolmentFilter>("all")
  const [query, setQuery] = React.useState<ListQuery>({ page: 1, limit: 4 })
  const shown = items.filter((r) => filter === "all" || r.state === filter)
  const decide = async (r: EnrolmentRequest) => setItems((all) => all.filter((x) => x.id !== r.id))
  return (
    <AppShell product="Device console" nav={deviceNav} current="#enrolment" title="Devices" user={sampleUser}>
      <DeviceEnrolmentContent
        headingLevel={2}
        requests={{ items: shown, total: shown.length }}
        query={query}
        onQueryChange={setQuery}
        filter={filter}
        onFilterChange={setFilter}
        counts={{
          all: items.length,
          pending: items.filter((r) => r.state === "pending").length,
          "awaiting-claim": items.filter((r) => r.state === "awaiting-claim").length,
        }}
        defaultSelectedId="r1"
        slug="acme-factory-tpe"
        onRegisterOffline={() => {}}
        rejectCooldownMs={7 * 86_400_000}
        seatsLeft={3}
        now={sampleNowAt}
        timeZone="Asia/Taipei"
        onApprove={decide}
        onReject={decide}
      />
    </AppShell>
  )
}
