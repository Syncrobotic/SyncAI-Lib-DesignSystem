"use client"

import * as React from "react"
import { PageEditor } from "@/registry/syncrobotic/blocks/page-editor"
import { Avatar, AvatarFallback, AvatarGroup } from "@/registry/syncrobotic/ui/avatar"
import { Toaster } from "@/registry/syncrobotic/ui/toast"

const playbook = `<h1>Stuck robot runbook</h1>
<p>What to do when a robot stops on its route and does not recover by itself. Page the fleet engineer on call if a step below does not clear it in 15 minutes.</p>
<nav data-type="contents"></nav>
<h2>Who does what</h2>
<table><tbody>
<tr><th><p>Severity</p></th><th><p>Who answers</p></th><th><p>Within</p></th></tr>
<tr><td><p>Blocks an aisle</p></td><td><p>Shift lead</p></td><td><p>5 minutes</p></td></tr>
<tr><td><p>Stops one route</p></td><td><p>Fleet engineer</p></td><td><p>30 minutes</p></td></tr>
<tr><td><p>Cosmetic</p></td><td><p>Maintenance</p></td><td><p>Next shift</p></td></tr>
</tbody></table>
<h2>First five minutes</h2>
<ul data-type="taskList">
<li data-type="taskItem" data-checked="true"><p>Find the robot on the map and keep people out of its lane</p></li>
<li data-type="taskItem" data-checked="false"><p>Read the last fault on its detail page</p></li>
<li data-type="taskItem" data-checked="false"><p>Tell <span data-type="mention" data-id="mlin" data-label="Mei Lin">@Mei Lin</span> which aisle is closed</p></li>
</ul>
<blockquote><p>Never clear a fault on a robot you cannot see.</p></blockquote>
<h3>Resume the route</h3>
<p>When the lane is clear, resume it from the console: <code>fleet route resume --robot AMR-07</code>. A robot that stops again on the <mark>same marker</mark> needs the floor checked, not another restart.</p>
<h2>After it is moving</h2>
<ol>
<li><p>Note the time, the aisle and the fault in the shift log.</p></li>
<li><p>If it happened twice this week, open a maintenance ticket.</p></li>
</ol>`

const team = [
  { id: "mlin", label: "Mei Lin", description: "Shift lead" },
  { id: "rcosta", label: "Rui Costa", description: "Fleet engineer" },
  { id: "achen", label: "Amy Chen", description: "Site manager" },
  { id: "jokafor", label: "Jide Okafor", description: "Maintenance" },
]

/** The page-editor preview: a runbook on a site's procedures wiki, saved a moment after each change. */
export function PageEditorDemo() {
  const [saved, setSaved] = React.useState(true)
  const timer = React.useRef<ReturnType<typeof setTimeout>>(undefined)
  React.useEffect(() => () => clearTimeout(timer.current), [])
  return (
    <>
      <PageEditor
        title="Stuck robot runbook"
        context="Warehouse B procedures"
        status={saved ? "Saved" : "Saving…"}
        defaultContent={playbook}
        onChange={() => {
          setSaved(false)
          clearTimeout(timer.current)
          timer.current = setTimeout(() => setSaved(true), 800)
        }}
        mentions={(q) => team.filter((p) => p.label.toLowerCase().includes(q.toLowerCase()))}
        actions={
          <AvatarGroup className="hidden sm:flex">
            {team.slice(0, 3).map((p) => (
              <Avatar key={p.id} size="sm" title={p.label}>
                <AvatarFallback>
                  {p.label
                    .split(" ")
                    .map((w) => w[0])
                    .join("")}
                </AvatarFallback>
              </Avatar>
            ))}
          </AvatarGroup>
        }
        className="h-160"
      />
      {/* Clearing the page says so, with Undo. */}
      <Toaster />
    </>
  )
}
