"use client"

import * as React from "react"
import { DocumentEditor } from "@/registry/syncrobotic/blocks/document-editor"
import { Toaster } from "@/registry/syncrobotic/ui/toast"

const handover = `<h1>Night shift handover</h1>
<p>Warehouse B, 22:00 to 06:00. Read this before you start the first patrol; questions go to <a href="mailto:ops@example.com">ops@example.com</a>.</p>
<h2>What happened</h2>
<ul>
<li><p><strong>AMR-07</strong> stopped twice at dock 4: <mark>the floor marker is worn</mark>. Its route skips dock 4 until it is repainted.</p></li>
<li><p>The charger in bay 2 is slow; robots there take <em>about 40 minutes</em> longer to fill.</p></li>
</ul>
<h2>Before you start</h2>
<ul data-type="taskList">
<li data-type="taskItem" data-checked="true"><p>Check the e-stop on every robot in bay 1</p></li>
<li data-type="taskItem" data-checked="false"><p>Confirm the dock 4 detour on the map</p></li>
<li data-type="taskItem" data-checked="false"><p>Log the charger readings at 02:00</p></li>
</ul>
<p>Charger readings go to <span data-type="mention" data-id="mlin" data-label="Mei Lin">@Mei Lin</span> by 06:30.</p>
<blockquote><p>Never clear a fault on a robot you cannot see.</p></blockquote>
<p>To restart a stuck patrol, run <code>fleet patrol resume --site B</code>.</p>`

const team = [
  { id: "mlin", label: "Mei Lin", description: "Shift lead" },
  { id: "rcosta", label: "Rui Costa", description: "Fleet engineer" },
  { id: "achen", label: "Amy Chen", description: "Site manager" },
  { id: "jokafor", label: "Jide Okafor", description: "Maintenance" },
]

/** The document-editor preview: a handover note, saved a moment after each change. */
export function DocumentEditorDemo() {
  const [saved, setSaved] = React.useState(true)
  const timer = React.useRef<ReturnType<typeof setTimeout>>(undefined)
  React.useEffect(() => () => clearTimeout(timer.current), [])
  return (
    <>
      <DocumentEditor
        title="Night shift handover"
        defaultContent={handover}
        onChange={() => {
          setSaved(false)
          clearTimeout(timer.current)
          timer.current = setTimeout(() => setSaved(true), 800)
        }}
        status={saved ? "Saved" : "Saving…"}
        mentions={(q) => team.filter((p) => p.label.toLowerCase().includes(q.toLowerCase()))}
        className="h-132"
      />
      {/* Clearing the document says so, with Undo. */}
      <Toaster />
    </>
  )
}
