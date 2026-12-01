// @syncrobotic/device-detail-demo v0.64.0 · update: npx shadcn add @syncrobotic/device-detail-demo --overwrite
"use client"

import * as React from "react"
import { Server } from "lucide-react"
import { formatCount } from "@/registry/syncrobotic/lib/format-number"
import { AppShell, sampleUser, type AppNavGroup } from "@/registry/syncrobotic/blocks/app-shell"
import { type HeartbeatBucket } from "@/registry/syncrobotic/ui/heartbeat-strip"
import {
  DeviceDetailContent,
  type DeviceOrder,
  sampleDevice,
  sampleDeviceLicences,
  sampleDeviceReport,
} from "@/registry/syncrobotic/blocks/device-detail"

// DeviceDetailContent on sample data in a sample app shell: the device-detail demo, to see it working or to start a
// prototype.

// ---------- Sample ----------

const sampleNowAt = Date.parse("2026-11-21T14:00:00Z")
const HOUR = 3_600_000

// A day in hours: steady, an hour with some missed, a two-hour gap around a restart, and the disk filling at the end.
const sampleBuckets: HeartbeatBucket[] = Array.from({ length: 24 }, (_, i) => {
  const at = new Date(sampleNowAt - (24 - i) * HOUR).toISOString()
  if (i === 9 || i === 10) return { at, beats: 0, expected: 60 }
  if (i === 11) return { at, beats: 41, expected: 60 }
  if (i >= 21) return { at, beats: 60, expected: 60, level: "warning" as const, note: "Disk 94 % full" }
  return { at, beats: 60, expected: 60 }
})

const sampleOrder: DeviceOrder = {
  desired: "Revoked: every module off",
  reported: `Running ${formatCount(4)} modules`,
  orderedAt: new Date(sampleNowAt - 4 * 60_000).toISOString(),
}

const nav: AppNavGroup[] = [
  {
    items: [{ label: "Devices", href: "#devices", icon: Server, items: [{ label: "Enrolment", href: "#enrolment" }] }],
  },
]

/**
 * One device: what the server knows first, then what the device claims with how old it is, check-ins full width,
 * licences with ordered beside in effect, and lifecycle actions in a menu. This is DeviceDetailContent on sample data.
 */
export function DeviceDetail() {
  const [device, setDevice] = React.useState(sampleDevice)
  const [order, setOrder] = React.useState<DeviceOrder | null>(sampleOrder)
  const [range, setRange] = React.useState("24h")
  return (
    <AppShell product="Device console" nav={nav} current="#devices" title="Devices" user={sampleUser}>
      <DeviceDetailContent
        headingLevel={2}
        device={device}
        report={sampleDeviceReport}
        thresholds={{ laggingAfterMs: 2 * 60_000, staleAfterMs: 10 * 60_000 }}
        heartbeat={{
          buckets: sampleBuckets,
          bucketMs: HOUR,
          events: [{ at: new Date(sampleNowAt - 13.5 * HOUR).toISOString(), label: "Restarted, 2.4.0 → 2.4.1" }],
          windows: [
            { value: "24h", label: "24 h" },
            { value: "7d", label: "7 d" },
            { value: "30d", label: "30 d" },
          ],
          window: range,
          onWindowChange: setRange,
        }}
        licences={sampleDeviceLicences}
        order={order}
        overdueAfterMs={15 * 60_000}
        now={sampleNowAt}
        timeZone="Asia/Taipei"
        onIssueLicence={() => {}}
        onRevoke={async () => setOrder({ ...sampleOrder, orderedAt: new Date(sampleNowAt).toISOString() })}
        onRemove={async (d) => setDevice({ ...d, lifecycle: "removing" })}
        onCancelRemoval={async (d) => setDevice({ ...d, lifecycle: "active" })}
        onForceRemove={async (d) => setDevice({ ...d, lifecycle: "removed" })}
      />
    </AppShell>
  )
}
