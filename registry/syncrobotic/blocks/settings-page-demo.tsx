// @syncrobotic/settings-page-demo v0.64.0 · update: npx shadcn add @syncrobotic/settings-page-demo --overwrite
"use client"

import * as React from "react"
import { AppShell, sampleNav, sampleUser } from "@/registry/syncrobotic/blocks/app-shell"
import { Toaster } from "@/registry/syncrobotic/ui/toast"
import {
  SettingsPageContent,
  type SettingsSwitch,
  type SettingsValues,
} from "@/registry/syncrobotic/blocks/settings-page"

// SettingsPageContent on sample data in a sample app shell: the settings-page demo, to see it working or to start a
// prototype.

const sampleTimeZones = [
  { value: "Asia/Taipei", label: "Taipei (UTC+8)" },
  { value: "Asia/Tokyo", label: "Tokyo (UTC+9)" },
  { value: "Europe/Berlin", label: "Berlin (UTC+1)" },
]

/**
 * Settings in sections beside their explanation: switches apply at once, text fields collect into a save bar that
 * appears only when something changed, and a danger zone names the consequence. This is SettingsPageContent on sample
 * values, in a sample shell.
 */
export function SettingsPage() {
  const [values, setValues] = React.useState<SettingsValues>({ name: "North site", timeZone: "Asia/Taipei" })
  const [switches, setSwitches] = React.useState<SettingsSwitch[]>([
    { id: "n-critical", label: "Critical alarms by SMS", hint: "Every critical alarm, day and night.", checked: true },
    {
      id: "n-daily",
      label: "Daily summary email",
      hint: "Patrols, events and battery health at 08:00.",
      checked: false,
    },
  ])
  return (
    <AppShell product="Fleet console" nav={sampleNav} current="#settings" title="Settings" user={sampleUser}>
      <SettingsPageContent
        values={values}
        timeZones={sampleTimeZones}
        onSave={async (v) => setValues(v)}
        switches={switches}
        onSwitchChange={async (id, on) =>
          setSwitches((all) => all.map((s) => (s.id === id ? { ...s, checked: on } : s)))
        }
        onDelete={async () => {}}
        labels={{
          deleteBody: "Removes its maps, routes and 14 days of recordings.",
          confirmBody: "Its 12 routes, 3 maps and 14 days of recordings are deleted. Robots stay in the fleet.",
        }}
      />
      <Toaster />
    </AppShell>
  )
}
