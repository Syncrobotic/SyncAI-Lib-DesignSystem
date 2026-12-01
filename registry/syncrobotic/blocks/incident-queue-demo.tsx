// @syncrobotic/incident-queue-demo v0.64.0 · update: npx shadcn add @syncrobotic/incident-queue-demo --overwrite
"use client"

import * as React from "react"
import { Plus } from "lucide-react"
import { AppShell, sampleNav, sampleUser } from "@/registry/syncrobotic/blocks/app-shell"
import type { ListQuery } from "@/registry/syncrobotic/lib/list-query"
import { Button } from "@/registry/syncrobotic/ui/button"
import {
  type Incident,
  IncidentQueueContent,
  type IncidentQueueTab,
  sampleIncidents,
} from "@/registry/syncrobotic/blocks/incident-queue"

// IncidentQueueContent on sample data in a sample app shell: the incident-queue demo, to see it working or to start a
// prototype.

const order: Incident["state"][] = ["Unassigned", "Investigating", "Monitoring", "Resolved"]

/**
 * Open incidents, unowned first, then by severity and age; severity has a shape and a number, and nobody-owns-it is a
 * button. This is IncidentQueueContent on sample data in a sample shell, the sample sorting and counting as a server would.
 */
export function IncidentQueue({
  onOpen,
  onTake,
}: { onOpen?: (incident: Incident) => void; onTake?: (incident: Incident) => void } = {}) {
  const [tab, setTab] = React.useState<IncidentQueueTab>("open")
  const [query, setQuery] = React.useState<ListQuery>({ page: 1, limit: 20 })
  const [list, setList] = React.useState(sampleIncidents)
  const inTab = (t: IncidentQueueTab) =>
    list.filter((i) => (t === "open" ? i.state !== "Resolved" : i.state === "Resolved"))
  const rows = inTab(tab).sort((a, b) => order.indexOf(a.state) - order.indexOf(b.state) || a.severity - b.severity)
  return (
    <AppShell
      product="Fleet console"
      nav={sampleNav}
      current="#incidents"
      title="Incidents"
      user={sampleUser}
      actions={
        <Button size="sm">
          <Plus aria-hidden="true" />
          Declare incident
        </Button>
      }
    >
      <IncidentQueueContent
        page={{ items: rows, total: rows.length }}
        query={query}
        onQueryChange={setQuery}
        tab={tab}
        onTabChange={setTab}
        counts={{ open: inTab("open").length, resolved: inTab("resolved").length }}
        onOpen={onOpen}
        onTake={(i) => {
          onTake?.(i)
          setList((all) =>
            all.map((x) =>
              x.id === i.id
                ? { ...x, state: "Investigating", owner: { name: sampleUser.name, initials: sampleUser.initials } }
                : x,
            ),
          )
        }}
      />
    </AppShell>
  )
}
