// @syncrobotic/webhook-deliveries-demo v0.64.0 · update: npx shadcn add @syncrobotic/webhook-deliveries-demo --overwrite
"use client"

import * as React from "react"
import { Webhook } from "lucide-react"
import type { ListQuery } from "@/registry/syncrobotic/lib/list-query"
import { AppShell, sampleUser, type AppNavGroup } from "@/registry/syncrobotic/blocks/app-shell"
import { Toaster } from "@/registry/syncrobotic/ui/toast"
import {
  type DeliveryStatus,
  WebhookDeliveriesContent,
  type WebhookDeliveryDetail,
  type WebhookDeliveryFilters,
  type WebhookDeliveryRecord,
  sampleDeliveries,
} from "@/registry/syncrobotic/blocks/webhook-deliveries"

// WebhookDeliveriesContent on sample data in a sample app shell: the webhook-deliveries demo, to see it working or to
// start a prototype.

const sampleEndpoints = [
  { id: "e1", url: "https://ops.example.com/hooks/devices" },
  { id: "e2", url: "https://alerts.example.net/syncrobotic" },
]

const nav: AppNavGroup[] = [
  {
    label: "Project",
    items: [
      { label: "Webhooks", href: "#webhooks", icon: Webhook, items: [{ label: "Deliveries", href: "#deliveries" }] },
    ],
  },
]
const sampleEvents = [
  { value: "device.enrolled" },
  { value: "device.offline" },
  { value: "licence.issued" },
  { value: "member.added" },
]

const detailOf = (d: WebhookDeliveryRecord): WebhookDeliveryDetail => ({
  ...d,
  request: {
    headers: { "Content-Type": "application/json", "X-Signature": "t=1764223200,v1=5b1e8f3a…" },
    body: JSON.stringify({ id: d.id, type: d.event, created: d.at, data: { deviceId: "dev_7f3a9c21" } }, null, 2),
  },
  response:
    d.httpStatus === null
      ? null
      : { headers: { "Content-Type": "text/plain" }, body: d.status === "succeeded" ? "ok" : "Service Unavailable" },
})

/**
 * Every delivery of a project's webhooks, a page at a time: filtered by status, event and endpoint, each opened to its
 * request and response, and sent again. This is WebhookDeliveriesContent on sample data, in a sample shell.
 */
export function WebhookDeliveries() {
  const [query, setQuery] = React.useState<ListQuery>({ page: 1, limit: 20 })
  const [filters, setFilters] = React.useState<WebhookDeliveryFilters>({})
  const [selected, setSelected] = React.useState<string | null>(null)
  const others = (d: WebhookDeliveryRecord) =>
    (!filters.event || d.event === filters.event) && (!filters.endpointId || d.endpointId === filters.endpointId)
  // The sample's stand-in for the server: it filters and counts what a real API would.
  const rows = sampleDeliveries.filter((d) => others(d) && (!filters.status || d.status === filters.status))
  const count = (s?: DeliveryStatus) => sampleDeliveries.filter((d) => others(d) && (!s || d.status === s)).length
  const found = sampleDeliveries.find((d) => d.id === selected)
  return (
    <AppShell product="Device console" nav={nav} current="#deliveries" title="Webhook deliveries" user={sampleUser}>
      <div className="flex max-w-5xl flex-col gap-4">
        <WebhookDeliveriesContent
          deliveries={{ items: rows, total: rows.length }}
          counts={{ all: count(), failed: count("failed"), pending: count("pending"), succeeded: count("succeeded") }}
          query={query}
          onQueryChange={setQuery}
          filters={filters}
          onFiltersChange={setFilters}
          events={sampleEvents}
          endpoints={sampleEndpoints}
          selectedId={selected}
          onSelectedChange={setSelected}
          detail={found ? detailOf(found) : null}
          onRedeliver={async () => {}}
          timeZone="Asia/Taipei"
        />
      </div>
      <Toaster />
    </AppShell>
  )
}
