import type * as React from "react"
import { cleanup, render } from "@testing-library/react"
import { afterEach, describe, expect, it } from "vitest"
import { Alert } from "@/registry/syncrobotic/ui/alert"
import { Attachment } from "@/registry/syncrobotic/ui/attachment"
import { Autocomplete } from "@/registry/syncrobotic/ui/autocomplete"
import { DescriptionList } from "@/registry/syncrobotic/ui/description-list"
import { FileTypeIcon } from "@/registry/syncrobotic/ui/file-type"
import { FreshnessStamp } from "@/registry/syncrobotic/ui/freshness-stamp"
import { Item } from "@/registry/syncrobotic/ui/item"
import { Marker, MarkerRow } from "@/registry/syncrobotic/ui/marker"
import { Message } from "@/registry/syncrobotic/ui/message"
import { Scrollspy } from "@/registry/syncrobotic/ui/scrollspy"
import { Stepper, StepperItem } from "@/registry/syncrobotic/ui/stepper"
import { ThemeToggle } from "@/registry/syncrobotic/ui/theme-toggle"

afterEach(cleanup)

// The root names its look: each string option that sets the look or the state, the default included.
const attrs = (el: React.ReactElement, slot: string, names: string[]) => {
  const { container } = render(el)
  const root = container.ownerDocument.querySelector(`[data-slot="${slot}"]`)
  const out = Object.fromEntries(names.map((n) => [n, root?.getAttribute(`data-${n}`) ?? null]))
  cleanup()
  return out
}

describe("look options are data attributes on the root", () => {
  it.each<[string, React.ReactElement, string, Record<string, string | null>]>([
    ["Alert", <Alert key="a" />, "alert", { tone: "neutral" }],
    ["Item", <Item key="a" />, "item", { variant: "default", size: "md" }],
    ["Marker", <Marker key="a">Shift</Marker>, "marker", { status: null, align: "center" }],
    [
      "Marker with a status",
      <Marker key="a" status="danger" align="start">
        Stop
      </Marker>,
      "marker",
      { status: "danger", align: "start" },
    ],
    ["MarkerRow", <MarkerRow key="a" status="warning" title="Low battery" />, "marker-row", { status: "warning" }],
    ["Attachment", <Attachment key="a" name="map.pgm" />, "attachment", { variant: "row" }],
    ["Attachment chip", <Attachment key="a" name="map.pgm" variant="chip" />, "attachment", { variant: "chip" }],
    ["Autocomplete", <Autocomplete key="a" aria-label="Site" options={[]} />, "autocomplete", { size: "md" }],
    [
      "DescriptionList",
      <DescriptionList key="a" items={[{ label: "Site", value: "Taichung" }]} />,
      "description-list",
      { variant: "plain" },
    ],
    ["FileTypeIcon", <FileTypeIcon key="a" name="map.pgm" />, "file-type", { size: "md", variant: "tile" }],
    [
      "FreshnessStamp",
      <FreshnessStamp key="a" lastAt={0} now={60_000} thresholds={{ laggingAfterMs: 30_000 }} />,
      "freshness-stamp",
      { variant: "text" },
    ],
    [
      "Message",
      <Message key="a" role="user">
        Hi
      </Message>,
      "message",
      { align: "start" },
    ],
    ["Scrollspy", <Scrollspy key="a" items={[{ id: "a", label: "A" }]} />, "scrollspy", { variant: "rail" }],
    [
      "Stepper",
      <Stepper key="a" value={1}>
        <StepperItem title="Connect" />
      </Stepper>,
      "stepper",
      { size: "md", align: "center" },
    ],
    [
      "ThemeToggle",
      <ThemeToggle key="a" value="dark" onValueChange={() => {}} />,
      "theme-toggle",
      { variant: "segmented" },
    ],
  ])("%s", (_name, el, slot, want) => {
    expect(attrs(el, slot, Object.keys(want))).toEqual(want)
  })
})
