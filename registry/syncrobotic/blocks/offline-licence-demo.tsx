// @syncrobotic/offline-licence-demo v0.64.0 · update: npx shadcn add @syncrobotic/offline-licence-demo --overwrite
"use client"

import * as React from "react"
import { Server } from "lucide-react"
import { AppShell, sampleUser, type AppNavGroup } from "@/registry/syncrobotic/blocks/app-shell"
import {
  type LicenceFile,
  type LicenceOrder,
  OfflineLicenceContent,
  sampleLicenceModules,
  sampleOfflineLicences,
} from "@/registry/syncrobotic/blocks/offline-licence"

// OfflineLicenceContent on sample data in a sample app shell: the offline-licence demo, to see it working or to start a
// prototype.

// ---------- Sample ----------

const sampleAt = Date.parse("2026-11-27T06:00:00Z")
const DAY = 86_400_000

const nav: AppNavGroup[] = [{ items: [{ label: "Devices", href: "#devices", icon: Server }] }]

// The sample's stand-in for a signed file: a real one comes from your API, once, in the issue response.
const fakeBlob = (seed: string) =>
  `LMLIC1.${btoa(seed).replace(/=+$/, "")}.eyJhbGciOiJFZERTQSJ9.${"Q2x2ZW5kb3Jfa2V5XzIwMjZh".repeat(3)}`

/**
 * A device's module licences, signed here and carried to it: issue, renew and revoke, the signed file as a download
 * or a QR code that says downloading is not applying. This is OfflineLicenceContent on sample data, in a sample shell.
 */
export function OfflineLicence() {
  const [licences, setLicences] = React.useState(sampleOfflineLicences)
  const [order, setOrder] = React.useState<LicenceOrder | null>(null)
  const issue = (modules: readonly string[] | null, expiresAt: string | null): LicenceFile => {
    const id = `lic_${licences.length + 1}`
    setLicences((all) => [{ id, modules, issuedAt: sampleAt, expiresAt, state: "active", delivery: "issued" }, ...all])
    setOrder({ desired: `Licence ${id}`, reported: "Running its previous licence", orderedAt: sampleAt })
    return { blob: fakeBlob(id), fileName: `hsinchu-lab-4-${id}.lic` }
  }
  return (
    <AppShell product="Device console" nav={nav} current="#devices" title="Hsinchu lab 4" user={sampleUser}>
      <div className="flex max-w-5xl flex-col gap-4">
        <OfflineLicenceContent
          device={{ id: "d4", name: "Hsinchu lab 4", connectivity: "air-gapped" }}
          modules={sampleLicenceModules}
          entitled={["vision", "speech", "search", "agents"]}
          licences={licences}
          order={order}
          now={sampleAt}
          timeZone="Asia/Taipei"
          onIssue={async ({ modules, expiresAt }) => issue(modules, expiresAt)}
          onRenew={async (x) => issue(x.modules, new Date(sampleAt + 365 * DAY).toISOString())}
          onRevoke={async (x) => {
            setLicences((all) => all.map((y) => (y.id === x.id ? { ...y, state: "revoked" } : y)))
            setOrder({ desired: `Licence ${x.id} revoked`, reported: "Running it", orderedAt: sampleAt })
            return { blob: fakeBlob(`revoke-${x.id}`), fileName: `hsinchu-lab-4-revoke-${x.id}.lic` }
          }}
          onDownloaded={() => setLicences((all) => all.map((y, i) => (i === 0 ? { ...y, delivery: "downloaded" } : y)))}
        />
      </div>
    </AppShell>
  )
}
