import * as React from "react"
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import {
  AnnotatedImage,
  type Annotation,
  type AnnotationChange,
  type AnnotationTool,
} from "@/registry/syncrobotic/ui/annotated-image"

// The picture is 640 × 480 and, unless a test says otherwise, shown at 640 × 480 from the page's top-left corner: one
// client pixel is one picture pixel, so the numbers below read the same in both.
const src = "data:image/gif;base64,R0lGODlhAQABAAAAACw="
const rect = (left: number, top: number, width: number, height: number) =>
  ({
    x: left,
    y: top,
    left,
    top,
    width,
    height,
    right: left + width,
    bottom: top + height,
    toJSON: () => ({}),
  }) as DOMRect
let svgRect = rect(0, 0, 640, 480)
beforeEach(() => {
  svgRect = rect(0, 0, 640, 480)
  vi.spyOn(Element.prototype, "getBoundingClientRect").mockImplementation(function (this: Element) {
    return this instanceof SVGSVGElement ? svgRect : rect(0, 0, 640, 480)
  })
})
afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

const start: Annotation[] = [
  { id: "fork", kind: "truth", label: "forklift", shape: { type: "box", x: 300, y: 200, width: 200, height: 180 } },
  {
    id: "person",
    kind: "predicted",
    label: "person",
    score: 0.92,
    shape: { type: "box", x: 100, y: 150, width: 80, height: 240 },
  },
  {
    id: "zone",
    kind: "truth",
    label: "walkway",
    shape: {
      type: "polygon",
      points: [
        [10, 10],
        [110, 10],
        [110, 110],
        [10, 110],
      ],
    },
  },
  { id: "old", kind: "previous", label: "person", shape: { type: "box", x: 400, y: 20, width: 40, height: 40 } },
]

type Props = Partial<React.ComponentProps<typeof AnnotatedImage>>
const changes: [Annotation[], AnnotationChange][] = []
afterEach(() => {
  changes.length = 0
})
function Editor({ annotations = start, ...props }: Props) {
  const [list, setList] = React.useState(annotations)
  return (
    <AnnotatedImage
      src={src}
      width={640}
      height={480}
      label="Camera 2"
      annotations={list}
      onAnnotationsChange={(next, change) => {
        changes.push([next, change])
        setList(next)
      }}
      newAnnotation={{ label: "plate", id: () => "new" }}
      {...props}
    />
  )
}
const last = () => changes[changes.length - 1]!
const shapeOf = (id: string) => last()[0].find((a) => a.id === id)!.shape
const svg = () => document.querySelector<SVGSVGElement>("svg[role=none]")!
const mark = (name: RegExp | string) => screen.getByRole("button", { name })
const handle = (key: string) => document.querySelector<HTMLElement>(`[data-handle="${key}"]`)!
const said = () => document.querySelector("[data-slot=annotated-image-announce]")!.textContent
const at = (x: number, y: number, more: object = {}) => ({
  pointerId: 1,
  button: 0,
  pointerType: "mouse",
  clientX: x,
  clientY: y,
  ...more,
})
/** A press at `from`, moved through `to`, released at the last point; then the click the browser sends. */
function drag(on: Element, from: [number, number], ...to: [number, number][]) {
  fireEvent.pointerDown(on, at(...from))
  for (const p of to) fireEvent.pointerMove(svg(), at(...p))
  const end = to[to.length - 1] ?? from
  fireEvent.pointerUp(svg(), at(...end))
  fireEvent.click(on, { detail: 1 })
}
const tap = (x: number, y: number, on: Element = svg()) => drag(on, [x, y])

describe("AnnotatedImage editing", () => {
  it("makes every mark a button with its keys described, selected by the component itself without selectedId", () => {
    const selected = vi.fn()
    render(<Editor onSelectedChange={selected} />)
    const person = mark("person, predicted, 0.92")
    expect(document.getElementById(person.getAttribute("aria-describedby")!)!.textContent).toMatch(
      /^Selected, the arrows/,
    )
    // The previous version selects but does not change: no keys to describe.
    expect(mark("person, previous version").getAttribute("aria-describedby")).toBeNull()
    tap(120, 200, person)
    expect(person.getAttribute("aria-pressed")).toBe("true")
    expect(selected).toHaveBeenCalledTimes(1)
    expect(selected).toHaveBeenCalledWith("person")
    // A box has eight handles: four corners and four edges, 24 px, 44 on touch, never a Tab stop.
    const handles = document.querySelectorAll("[data-handle]")
    expect([...handles].map((h) => h.getAttribute("data-handle"))).toEqual(["n", "s", "e", "w", "nw", "se", "ne", "sw"])
    expect(handles[0]!.className).toMatch(/size-6 .*any-pointer-coarse:size-\(--h-md\)/)
    expect(handles[0]!.closest("[aria-hidden=true]")).not.toBeNull()
    expect(document.querySelectorAll("[data-handle][tabindex]")).toHaveLength(0)
    expect(changes).toHaveLength(0)
    // A click on the picture away from the marks clears the selection.
    tap(600, 460)
    expect(person.getAttribute("aria-pressed")).toBe("false")
    expect(document.querySelector("[data-handle]")).toBeNull()
  })

  it("defaultSelectedId selects a mark at first, with its handles", () => {
    render(<Editor defaultSelectedId="fork" />)
    expect(mark("forklift, ground truth").getAttribute("aria-pressed")).toBe("true")
    expect(document.querySelectorAll("[data-handle]")).toHaveLength(8)
  })

  it("a drag on a mark selects and moves it, and calls onAnnotationsChange once, when it ends", () => {
    render(<Editor />)
    const person = mark("person, predicted, 0.92")
    fireEvent.pointerDown(person, at(100, 200))
    fireEvent.pointerMove(svg(), at(110, 205))
    fireEvent.pointerMove(svg(), at(130, 210))
    expect(changes).toHaveLength(0)
    fireEvent.pointerUp(svg(), at(130, 210))
    fireEvent.click(person, { detail: 1 })
    expect(changes).toHaveLength(1)
    const [next, change] = last()
    expect(change).toEqual({ type: "move", id: "person", source: "pointer" })
    expect(next.find((a) => a.id === "person")).toEqual({
      ...start[1],
      shape: { type: "box", x: 130, y: 160, width: 80, height: 240 },
      edited: true,
    })
    // Only the changed mark is new; the order is the app's.
    expect(next.map((a) => a.id)).toEqual(["fork", "person", "zone", "old"])
    expect(next[0]).toBe(start[0])
    expect(said()).toBe("person moved to 130, 160")
    expect(mark("person, predicted, edited, 0.92").getAttribute("aria-pressed")).toBe("true")
  })

  it("a press that does not move selects and changes nothing; the previous version never moves", () => {
    render(<Editor />)
    tap(100, 200, mark("person, predicted, 0.92"))
    drag(mark("person, previous version"), [400, 30], [420, 60])
    expect(changes).toHaveLength(0)
    expect(mark("person, previous version").getAttribute("aria-pressed")).toBe("true")
    expect(document.querySelector("[data-handle]")).toBeNull()
  })

  it("corner and edge handles resize a box; past the opposite edge it turns over; all within the picture", () => {
    render(<Editor />)
    tap(100, 200, mark("person, predicted, 0.92"))
    drag(handle("se"), [180, 390], [200, 400])
    expect(last()[1]).toEqual({ type: "resize", id: "person", source: "pointer" })
    expect(shapeOf("person")).toEqual({ type: "box", x: 100, y: 150, width: 100, height: 250 })
    expect(said()).toBe("person resized to 100 by 250")
    drag(handle("e"), [200, 275], [250, 300])
    expect(shapeOf("person")).toEqual({ type: "box", x: 100, y: 150, width: 150, height: 250 })
    drag(handle("w"), [100, 275], [300, 275])
    expect(shapeOf("person")).toEqual({ type: "box", x: 250, y: 150, width: 50, height: 250 })
    drag(handle("nw"), [250, 150], [-900, -900])
    expect(shapeOf("person")).toEqual({ type: "box", x: 0, y: 0, width: 300, height: 400 })
  })

  it("a move stops at the picture's edges", () => {
    render(<Editor />)
    drag(mark("person, predicted, 0.92"), [100, 200], [2000, 2000])
    expect(shapeOf("person")).toEqual({ type: "box", x: 560, y: 240, width: 80, height: 240 })
  })

  it("the inside of the selected box drags it too", () => {
    render(<Editor />)
    tap(100, 200, mark("person, predicted, 0.92"))
    const inside = svg().querySelector("path[pointer-events=fill]")!
    drag(inside, [140, 270], [150, 270])
    expect(shapeOf("person")).toEqual({ type: "box", x: 110, y: 150, width: 80, height: 240 })
  })

  it("draws a box with a drag, as a person's mark with the app's class, and selects it", () => {
    render(<Editor tool="box" />)
    drag(svg(), [10, 20], [30, 40], [60, 90])
    const [next, change] = last()
    expect(change).toEqual({ type: "add", id: "new", source: "pointer" })
    expect(next[next.length - 1]).toEqual({
      id: "new",
      kind: "truth",
      label: "plate",
      shape: { type: "box", x: 10, y: 20, width: 50, height: 70 },
      edited: true,
    })
    expect(said()).toBe("plate added")
    expect(mark("plate, ground truth, edited").getAttribute("aria-pressed")).toBe("true")
  })

  it("draws a box with two clicks on opposite corners, without a drag (WCAG 2.5.7); Esc cancels", () => {
    render(<Editor tool="box" />)
    tap(60, 90)
    expect(changes).toHaveLength(0)
    expect(said()).toBe("First corner placed. Click the opposite corner.")
    expect(document.querySelector("[data-slot=annotated-image-draft]")).not.toBeNull()
    // A click on a mark in a draw tool draws too: it does not select.
    tap(120, 200, mark("person, predicted, 0.92"))
    expect(shapeOf("new")).toEqual({ type: "box", x: 60, y: 90, width: 60, height: 110 })
    expect(document.querySelector("[data-slot=annotated-image-draft]")).toBeNull()
    tap(5, 5)
    fireEvent.keyDown(document.body, { key: "Escape" })
    expect(said()).toBe("Drawing cancelled")
    tap(50, 50)
    expect(changes).toHaveLength(1)
  })

  it("draws a polygon point by point: Enter closes, Backspace takes back a point, Esc cancels", () => {
    render(<Editor tool="polygon" />)
    tap(10, 300)
    tap(80, 300)
    expect(said()).toBe("2 points. Enter or the first point closes it, Esc cancels.")
    // Two points do not close.
    fireEvent.keyDown(document.body, { key: "Enter" })
    expect(changes).toHaveLength(0)
    tap(99, 99)
    fireEvent.keyDown(document.body, { key: "Backspace" })
    tap(80, 400)
    fireEvent.keyDown(document.body, { key: "Enter" })
    expect(last()[1]).toEqual({ type: "add", id: "new", source: "keyboard" })
    expect(shapeOf("new")).toEqual({
      type: "polygon",
      points: [
        [10, 300],
        [80, 300],
        [80, 400],
      ],
    })
    tap(500, 400)
    tap(600, 400)
    fireEvent.keyDown(document.body, { key: "Escape" })
    fireEvent.keyDown(document.body, { key: "Enter" })
    expect(changes).toHaveLength(1)
  })

  it("a click on a polygon's first point closes it; a drag in the polygon tool places nothing", () => {
    render(<Editor tool="polygon" />)
    tap(200, 300)
    drag(svg(), [250, 300], [300, 350])
    tap(260, 300)
    tap(260, 360)
    tap(206, 304)
    expect(last()[1].type).toBe("add")
    expect(shapeOf("new")).toEqual({
      type: "polygon",
      points: [
        [200, 300],
        [260, 300],
        [260, 360],
      ],
    })
  })

  it("places a point with one click, at the pointer and clamped to the picture; selected, and the tool stays", () => {
    let n = 0
    render(<Editor tool="point" newAnnotation={{ label: "head", id: () => `pt${++n}` }} />)
    tap(60.5, 90)
    const [next, change] = last()
    expect(change).toEqual({ type: "add", id: "pt1", source: "pointer" })
    expect(next[next.length - 1]).toEqual({
      id: "pt1",
      kind: "truth",
      label: "head",
      shape: { type: "point", x: 60.5, y: 90 },
      edited: true,
    })
    expect(said()).toBe("head added")
    expect(mark("head, ground truth, edited").getAttribute("aria-pressed")).toBe("true")
    expect(document.querySelector("[data-slot=annotated-image-draft]")).toBeNull()
    // The tool stays: the next click places another, on a mark too; past the picture's edge it lands on the edge.
    tap(120, 200, mark("person, predicted, 0.92"))
    expect(shapeOf("pt2")).toEqual({ type: "point", x: 120, y: 200 })
    tap(700, -20)
    expect(shapeOf("pt3")).toEqual({ type: "point", x: 640, y: 0 })
    // A drag places nothing: a point is a click.
    drag(svg(), [10, 10], [60, 60])
    expect(changes).toHaveLength(3)
  })

  it("a point in the select tool: drags, arrows move it (Alt 10), Delete removes it, Esc lets go", () => {
    const head: Annotation = { id: "head", kind: "truth", label: "head", shape: { type: "point", x: 600, y: 300 } }
    render(<Editor annotations={[...start, head]} />)
    drag(mark("head, ground truth"), [600, 300], [610, 305], [620, 310])
    expect(last()[1]).toEqual({ type: "move", id: "head", source: "pointer" })
    expect(shapeOf("head")).toEqual({ type: "point", x: 620, y: 310 })
    expect(said()).toBe("head moved to 620, 310")
    const point = () => mark("head, ground truth, edited")
    expect(point().getAttribute("aria-pressed")).toBe("true")
    fireEvent.keyDown(point(), { key: "ArrowLeft" })
    expect(last()[1]).toEqual({ type: "move", id: "head", source: "keyboard" })
    expect(shapeOf("head")).toEqual({ type: "point", x: 619, y: 310 })
    // Alt is 10 pixels, and the picture's edge stops it.
    fireEvent.keyDown(point(), { key: "ArrowRight", altKey: true })
    expect(shapeOf("head")).toEqual({ type: "point", x: 629, y: 310 })
    fireEvent.keyDown(point(), { key: "ArrowRight", altKey: true })
    fireEvent.keyDown(point(), { key: "ArrowRight", altKey: true })
    fireEvent.keyDown(point(), { key: "ArrowDown", altKey: true })
    expect(shapeOf("head")).toEqual({ type: "point", x: 640, y: 320 })
    // Shift with the arrows resizes a box only: a point stays.
    const count = changes.length
    fireEvent.keyDown(point(), { key: "ArrowRight", shiftKey: true })
    expect(changes).toHaveLength(count)
    expect(fireEvent.keyDown(point(), { key: "Escape" })).toBe(false)
    expect(point().getAttribute("aria-pressed")).toBe("false")
    fireEvent.keyDown(point(), { key: "Enter" })
    fireEvent.keyDown(point(), { key: "Delete" })
    expect(last()[1]).toEqual({ type: "delete", id: "head", source: "keyboard" })
    expect(last()[0].map((a) => a.id)).toEqual(["fork", "person", "zone", "old"])
    expect(said()).toBe("head removed")
  })

  it("draws a quad with four clicks, each corner then draggable", () => {
    render(<Editor tool="quad" />)
    tap(100, 400)
    expect(said()).toBe("Point 1 of 4")
    tap(200, 410)
    tap(205, 450)
    expect(changes).toHaveLength(0)
    tap(95, 440)
    expect(shapeOf("new")).toEqual({
      type: "quad",
      points: [
        [100, 400],
        [200, 410],
        [205, 450],
        [95, 440],
      ],
    })
    cleanup()
    changes.length = 0
    const plate: Annotation = {
      id: "plate",
      kind: "predicted",
      label: "plate",
      shape: {
        type: "quad",
        points: [
          [100, 400],
          [200, 410],
          [205, 450],
          [95, 440],
        ],
      },
    }
    render(<Editor annotations={[plate]} selectedId="plate" />)
    // Four corners, no points to add.
    expect([...document.querySelectorAll("[data-handle]")].map((h) => h.getAttribute("data-handle"))).toEqual([
      "v0",
      "v1",
      "v2",
      "v3",
    ])
    drag(handle("v2"), [205, 450], [210, 470])
    expect(last()[1]).toEqual({ type: "vertex", action: "move", index: 2, id: "plate", source: "pointer" })
    expect(shapeOf("plate")).toEqual({
      type: "quad",
      points: [
        [100, 400],
        [200, 410],
        [210, 470],
        [95, 440],
      ],
    })
  })

  it("polygon points: drag one, add one between two, remove a held one with Delete, never below three", () => {
    render(<Editor selectedId="zone" />)
    expect(document.querySelectorAll("[data-handle^=i]")).toHaveLength(4)
    drag(handle("v1"), [110, 10], [120, 0])
    expect(last()[1]).toEqual({ type: "vertex", action: "move", index: 1, id: "zone", source: "pointer" })
    expect(said()).toBe("Point of walkway moved to 120, 0")
    // The point between the first two: a click adds it there.
    tap(65, 5, handle("i0"))
    expect(last()[1]).toEqual({ type: "vertex", action: "add", index: 1, id: "zone", source: "pointer" })
    expect(shapeOf("zone")).toEqual({
      type: "polygon",
      points: [
        [10, 10],
        [65, 5],
        [120, 0],
        [110, 110],
        [10, 110],
      ],
    })
    expect(said()).toBe("Point added to walkway, 5 points")
    const zone = mark(/^walkway/)
    for (const [i, key] of [
      [0, "Delete"],
      [0, "Backspace"],
    ] as const) {
      tap(10, 10, handle(`v${i}`))
      fireEvent.keyDown(zone, { key })
    }
    expect(last()[1]).toEqual({ type: "vertex", action: "delete", index: 0, id: "zone", source: "keyboard" })
    expect(said()).toBe("Point removed from walkway, 3 points")
    expect(shapeOf("zone")).toEqual({
      type: "polygon",
      points: [
        [120, 0],
        [110, 110],
        [10, 110],
      ],
    })
    const before = changes.length
    tap(120, 0, handle("v0"))
    fireEvent.keyDown(zone, { key: "Delete" })
    expect(changes).toHaveLength(before)
    // A held point moves with the arrows; Esc lets go of it, and then the arrows move the whole shape.
    fireEvent.keyDown(zone, { key: "ArrowDown" })
    expect(shapeOf("zone")).toEqual({
      type: "polygon",
      points: [
        [120, 1],
        [110, 110],
        [10, 110],
      ],
    })
    fireEvent.keyDown(zone, { key: "Escape" })
    fireEvent.keyDown(zone, { key: "ArrowLeft" })
    expect(last()[1]).toEqual({ type: "move", id: "zone", source: "keyboard" })
  })

  it("keys on the selected mark: arrows move, Shift resizes, Alt is 10 pixels, Delete removes, Esc lets go", () => {
    render(<Editor />)
    const person = () => mark(/^person, predicted/)
    // Not selected, the arrows move between marks, as before.
    act(() => person().focus())
    fireEvent.keyDown(person(), { key: "ArrowRight" })
    expect(changes).toHaveLength(0)
    act(() => person().focus())
    fireEvent.keyDown(person(), { key: "Enter" })
    fireEvent.keyDown(person(), { key: "ArrowRight" })
    expect(last()[1]).toEqual({ type: "move", id: "person", source: "keyboard" })
    expect(shapeOf("person")).toMatchObject({ x: 101, y: 150 })
    expect(said()).toBe("person moved to 101, 150")
    fireEvent.keyDown(person(), { key: "ArrowDown", altKey: true })
    expect(shapeOf("person")).toMatchObject({ x: 101, y: 160, width: 80, height: 240 })
    fireEvent.keyDown(person(), { key: "ArrowRight", shiftKey: true })
    expect(last()[1]).toEqual({ type: "resize", id: "person", source: "keyboard" })
    expect(shapeOf("person")).toMatchObject({ x: 101, y: 160, width: 81, height: 240 })
    fireEvent.keyDown(person(), { key: "ArrowUp", shiftKey: true, altKey: true })
    expect(shapeOf("person")).toMatchObject({ width: 81, height: 230 })
    expect(said()).toBe("person resized to 81 by 230")
    // Clamped: at most to the picture's edge, at least 1 px.
    for (let i = 0; i < 60; i++) fireEvent.keyDown(person(), { key: "ArrowRight", shiftKey: true, altKey: true })
    expect(shapeOf("person")).toMatchObject({ x: 101, width: 539 })
    for (let i = 0; i < 60; i++) fireEvent.keyDown(person(), { key: "ArrowLeft", shiftKey: true, altKey: true })
    expect(shapeOf("person")).toMatchObject({ width: 1 })
    // With Ctrl or ⌘ the arrows change nothing.
    const count = changes.length
    fireEvent.keyDown(person(), { key: "ArrowLeft", ctrlKey: true })
    expect(changes).toHaveLength(count)
    fireEvent.keyDown(person(), { key: "Delete" })
    expect(last()[1]).toEqual({ type: "delete", id: "person", source: "keyboard" })
    expect(last()[0].map((a) => a.id)).toEqual(["fork", "zone", "old"])
    expect(said()).toBe("person removed")
    // Focus goes to the next mark in reading order, not to the page.
    expect(document.activeElement).toBe(mark("forklift, ground truth"))
    fireEvent.keyDown(mark("forklift, ground truth"), { key: "Enter" })
    expect(mark("forklift, ground truth").getAttribute("aria-pressed")).toBe("true")
    expect(fireEvent.keyDown(mark("forklift, ground truth"), { key: "Escape" })).toBe(false)
    expect(mark("forklift, ground truth").getAttribute("aria-pressed")).toBe("false")
  })

  it("[ and ] hold a polygon's points one by one, wrapping round; the arrows move it, Delete removes it, Esc lets go", () => {
    render(<Editor selectedId="zone" />)
    const zone = mark(/^walkway/)
    fireEvent.keyDown(zone, { key: "]" })
    expect(said()).toBe("Point 1 of 4")
    fireEvent.keyDown(zone, { key: "[" })
    expect(said()).toBe("Point 4 of 4")
    fireEvent.keyDown(zone, { key: "]" })
    expect(said()).toBe("Point 1 of 4")
    fireEvent.keyDown(zone, { key: "]" })
    fireEvent.keyDown(zone, { key: "ArrowRight", altKey: true })
    expect(last()[1]).toEqual({ type: "vertex", action: "move", index: 1, id: "zone", source: "keyboard" })
    expect(shapeOf("zone")).toMatchObject({
      points: [
        [10, 10],
        [120, 10],
        [110, 110],
        [10, 110],
      ],
    })
    fireEvent.keyDown(zone, { key: "Delete" })
    expect(last()[1]).toEqual({ type: "vertex", action: "delete", index: 1, id: "zone", source: "keyboard" })
    expect(shapeOf("zone")).toMatchObject({
      points: [
        [10, 10],
        [110, 110],
        [10, 110],
      ],
    })
    // At three points it stays; Esc lets go, and the arrows move the whole shape again.
    fireEvent.keyDown(zone, { key: "[" })
    const count = changes.length
    fireEvent.keyDown(zone, { key: "Delete" })
    expect(changes).toHaveLength(count)
    fireEvent.keyDown(zone, { key: "Escape" })
    expect(zone.getAttribute("aria-pressed")).toBe("true")
    fireEvent.keyDown(zone, { key: "ArrowDown" })
    expect(last()[1]).toEqual({ type: "move", id: "zone", source: "keyboard" })
  })

  it("a quad keeps its four points: [ ] and the arrows move one, Delete removes none", () => {
    const plate: Annotation = {
      id: "plate",
      kind: "predicted",
      label: "plate",
      shape: {
        type: "quad",
        points: [
          [100, 400],
          [200, 410],
          [205, 450],
          [95, 440],
        ],
      },
    }
    render(<Editor annotations={[plate]} selectedId="plate" />)
    const quad = mark(/^plate/)
    fireEvent.keyDown(quad, { key: "[" })
    expect(said()).toBe("Point 4 of 4")
    fireEvent.keyDown(quad, { key: "ArrowUp" })
    expect(shapeOf("plate")).toMatchObject({
      points: [
        [100, 400],
        [200, 410],
        [205, 450],
        [95, 439],
      ],
    })
    const count = changes.length
    fireEvent.keyDown(quad, { key: "Delete" })
    fireEvent.keyDown(quad, { key: "Backspace" })
    expect(changes).toHaveLength(count)
    expect(screen.getByRole("button", { name: /^plate/ })).toBeTruthy()
  })

  it("a mark a person changed is dashed and read as edited, also when only shown", () => {
    const edited: Annotation = { ...start[1]!, edited: true }
    const { container } = render(
      <AnnotatedImage src={src} width={640} height={480} label="Camera 2" annotations={[edited]} />,
    )
    expect(screen.getByRole("img", { name: "Camera 2. 1 annotation: person, predicted, edited, 0.92" })).toBeTruthy()
    const ink = container.querySelector('g[data-id="person"] path:nth-child(2)')!
    expect(ink.getAttribute("class")).toBe("stroke-annotate-predicted")
    expect(ink.getAttribute("stroke-dasharray")).toBe("6 4")
    expect(ink.getAttribute("stroke-width")).toBe("2")
  })

  it("selected while editing: 3 px with every handle, the held point solid", () => {
    const { container } = render(<Editor selectedId="zone" />)
    const paths = () => [...container.querySelectorAll('g[data-id="zone"] path')]
    expect(paths()[1]!.getAttribute("stroke-width")).toBe("3")
    // The line, its halo, three paths for the points to add and three for the points.
    expect(paths()).toHaveLength(8)
    tap(10, 10, handle("v0"))
    const centres = paths()[7]!.getAttribute("d")
    expect(centres).toBe("M110 10h0M110 110h0M10 110h0")
  })

  it("Esc in a draw tool with nothing drawn asks the app for the select tool", () => {
    const toolChange = vi.fn()
    render(<Editor tool="box" onToolChange={toolChange} />)
    fireEvent.keyDown(mark("forklift, ground truth"), { key: "Escape" })
    expect(toolChange).toHaveBeenCalledWith("select")
  })

  it("a new tool drops a drawing in progress", () => {
    function Switch() {
      const [tool, setTool] = React.useState<AnnotationTool>("polygon")
      return (
        <>
          <button type="button" onClick={() => setTool(tool === "polygon" ? "box" : "polygon")}>
            Switch
          </button>
          <Editor tool={tool} />
        </>
      )
    }
    render(<Switch />)
    tap(10, 300)
    expect(document.querySelector("[data-slot=annotated-image-draft]")).not.toBeNull()
    fireEvent.click(screen.getByRole("button", { name: "Switch" }))
    fireEvent.click(screen.getByRole("button", { name: "Switch" }))
    expect(document.querySelector("[data-slot=annotated-image-draft]")).toBeNull()
  })

  it("shows the edited mark moving during a drag, once a frame", async () => {
    const { container } = render(<Editor />)
    const person = mark("person, predicted, 0.92")
    const fork = container.querySelector('g[data-id="fork"]')
    fireEvent.pointerDown(person, at(100, 200))
    fireEvent.pointerMove(svg(), at(150, 200))
    await act(() => new Promise((r) => requestAnimationFrame(r)))
    expect(container.querySelector('g[data-id="person"] path')!.getAttribute("d")).toBe("M150 150h80v240h-80Z")
    expect(changes).toHaveLength(0)
    expect(container.querySelector('g[data-id="fork"]')).toBe(fork)
    fireEvent.pointerCancel(svg(), at(150, 200))
    expect(container.querySelector('g[data-id="person"] path')!.getAttribute("d")).toBe("M100 150h80v240h-80Z")
    expect(changes).toHaveLength(0)
  })
})

describe("AnnotatedImage editing, zoomed", () => {
  // Zoomed to 2× the fitted size around the middle: the 1280 × 960 stage sits 320 px left and 240 px up of the frame.
  const zoomIn = () => {
    fireEvent.click(screen.getByRole("button", { name: "Zoom in" }))
    fireEvent.click(screen.getByRole("button", { name: "Zoom in" }))
    expect(stage().style.width).toBe("200%")
    svgRect = rect(-320, -240, 1280, 960)
  }
  const stage = () => document.querySelector<HTMLElement>("[data-slot=annotated-image-stage]")!
  const frame = () => document.querySelector<HTMLElement>("[data-slot=annotated-image-frame]")!

  it("a drag on a mark edits in picture pixels and does not pan; on the empty picture it pans", () => {
    render(<Editor zoom={{ max: 2 }} />)
    zoomIn()
    const left = stage().style.left
    // Client x 0 is picture x 160 at 2×; 20 client pixels are 10 picture pixels.
    drag(mark("person, predicted, 0.92"), [0, 200], [20, 200])
    expect(shapeOf("person")).toEqual({ type: "box", x: 110, y: 150, width: 80, height: 240 })
    expect(stage().style.left).toBe(left)
    const count = changes.length
    fireEvent.pointerDown(svg(), at(300, 50))
    fireEvent.pointerMove(svg(), at(250, 50))
    fireEvent.pointerUp(svg(), at(250, 50))
    expect(stage().style.left).not.toBe(left)
    expect(changes).toHaveLength(count)
    expect(frame()).toBeTruthy()
  })

  it("in a draw tool a drag draws, and Space with a drag pans", () => {
    render(<Editor zoom={{ max: 2 }} tool="box" />)
    zoomIn()
    const left = stage().style.left
    drag(svg(), [0, 0], [40, 40])
    expect(shapeOf("new")).toEqual({ type: "box", x: 160, y: 120, width: 20, height: 20 })
    expect(stage().style.left).toBe(left)
    const count = changes.length
    fireEvent.pointerEnter(document.querySelector("[data-slot=annotated-image]")!)
    fireEvent.keyDown(document.body, { key: " " })
    fireEvent.pointerDown(svg(), at(100, 100))
    fireEvent.pointerMove(svg(), at(60, 100))
    fireEvent.pointerUp(svg(), at(60, 100))
    fireEvent.keyUp(document.body, { key: " " })
    expect(changes).toHaveLength(count)
    expect(stage().style.left).not.toBe(left)
  })

  it("in the point tool a click places in picture pixels, and Space with a drag pans", () => {
    render(<Editor zoom={{ max: 2 }} tool="point" />)
    zoomIn()
    const left = stage().style.left
    tap(40, 20)
    expect(shapeOf("new")).toEqual({ type: "point", x: 180, y: 130 })
    expect(stage().style.left).toBe(left)
    fireEvent.pointerEnter(document.querySelector("[data-slot=annotated-image]")!)
    fireEvent.keyDown(document.body, { key: " " })
    fireEvent.pointerDown(svg(), at(100, 100))
    fireEvent.pointerMove(svg(), at(60, 100))
    fireEvent.pointerUp(svg(), at(60, 100))
    fireEvent.keyUp(document.body, { key: " " })
    expect(changes).toHaveLength(1)
    expect(stage().style.left).not.toBe(left)
  })

  it("a second finger ends an edit drag and pinches", () => {
    render(<Editor zoom />)
    const person = mark("person, predicted, 0.92")
    fireEvent.pointerDown(person, at(100, 200, { pointerType: "touch" }))
    fireEvent.pointerDown(frame(), at(140, 120, { pointerId: 2, pointerType: "touch" }))
    fireEvent.pointerMove(frame(), at(180, 120, { pointerId: 2, pointerType: "touch" }))
    fireEvent.pointerUp(svg(), at(100, 200, { pointerType: "touch" }))
    fireEvent.pointerUp(frame(), at(180, 120, { pointerId: 2, pointerType: "touch" }))
    expect(changes).toHaveLength(0)
    expect(stage().style.width).not.toBe("100%")
  })
})
