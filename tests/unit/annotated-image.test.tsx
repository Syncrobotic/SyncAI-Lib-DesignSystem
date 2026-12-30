import * as React from "react"
import { createHash } from "node:crypto"
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react"
import { afterEach, describe, expect, it, vi } from "vitest"
import { AnnotatedImage, AnnotationLegend, type Annotation } from "@/registry/syncrobotic/ui/annotated-image"

afterEach(cleanup)

const src = "data:image/gif;base64,R0lGODlhAQABAAAAACw="
const annotations: Annotation[] = [
  { id: "fork", kind: "truth", label: "forklift", shape: { type: "box", x: 300, y: 200, width: 200, height: 180 } },
  {
    id: "person",
    kind: "predicted",
    label: "person",
    score: 0.923,
    shape: { type: "box", x: 100, y: 150, width: 80, height: 240 },
  },
  { id: "spill", kind: "predicted", label: "spill", score: 0.6, shape: { type: "point", x: 400, y: 440 } },
]

function Selectable({ onChange }: { onChange?: (id: string | null) => void }) {
  const [selected, setSelected] = React.useState<string | null>(null)
  return (
    <AnnotatedImage
      src={src}
      width={640}
      height={480}
      label="Camera 2"
      annotations={annotations}
      selectedId={selected}
      onSelectedChange={(id) => {
        setSelected(id)
        onChange?.(id)
      }}
    />
  )
}

describe("AnnotatedImage", () => {
  it("is one image named by its label and a summary in reading order, with nothing focusable", () => {
    const { container } = render(
      <AnnotatedImage src={src} width={640} height={480} label="Camera 2" annotations={annotations} />,
    )
    expect(
      screen.getByRole("img", {
        name: "Camera 2. 3 annotations: person, predicted, 0.92; forklift, ground truth; spill, predicted, 0.60",
      }),
    ).toBeTruthy()
    expect(container.querySelectorAll("[tabindex]")).toHaveLength(0)
    expect(screen.queryAllByRole("button")).toHaveLength(0)
  })

  it("names the overlays after the annotations, and says when there are none", () => {
    render(
      <AnnotatedImage
        src={src}
        width={640}
        height={480}
        label="Camera 2"
        annotations={[]}
        overlays={[{ src, label: "Depth" }]}
      />,
    )
    expect(screen.getByRole("img", { name: "Camera 2. No annotations. Layers: Depth" })).toBeTruthy()
  })

  it("writes the class word and score on the picture, for all, only the selected one, or none", () => {
    const props = { src, width: 640, height: 480, label: "Camera 2", annotations, selectedId: "fork" }
    const { container, rerender } = render(<AnnotatedImage {...props} />)
    const words = () => [...container.querySelectorAll("span.absolute.block")].map((s) => s.textContent)
    expect(words()).toEqual(["person 0.92", "forklift", "spill 0.60"])
    rerender(<AnnotatedImage {...props} showLabels="selected" />)
    expect(words()).toEqual(["forklift"])
    rerender(<AnnotatedImage {...props} showLabels="none" />)
    expect(words()).toEqual([])
  })

  it("with onSelectedChange: a group of buttons with one Tab stop; arrows move in reading order, Enter and Space select", () => {
    const changed = vi.fn()
    render(<Selectable onChange={changed} />)
    const group = screen.getByRole("group", { name: "Camera 2" })
    const buttons = screen.getAllByRole("button")
    expect(buttons.map((b) => b.getAttribute("aria-label"))).toEqual([
      "person, predicted, 0.92",
      "forklift, ground truth",
      "spill, predicted, 0.60",
    ])
    expect(group.querySelectorAll('[tabindex="0"]')).toHaveLength(1)
    expect(buttons[0].getAttribute("tabindex")).toBe("0")

    buttons[0].focus()
    fireEvent.keyDown(buttons[0], { key: "ArrowRight" })
    expect(document.activeElement).toBe(buttons[1])
    expect(buttons[1].getAttribute("tabindex")).toBe("0")
    expect(buttons[0].getAttribute("tabindex")).toBe("-1")
    fireEvent.keyDown(buttons[1], { key: "Enter" })
    expect(changed).toHaveBeenLastCalledWith("fork")
    expect(buttons[1].getAttribute("aria-pressed")).toBe("true")

    fireEvent.keyDown(buttons[1], { key: "End" })
    expect(document.activeElement).toBe(buttons[2])
    fireEvent.keyDown(buttons[2], { key: " " })
    expect(changed).toHaveBeenLastCalledWith("spill")
    fireEvent.keyDown(buttons[2], { key: "Home" })
    expect(document.activeElement).toBe(buttons[0])
  })

  it("Esc clears the selection, and only stops the key when there was one", () => {
    const changed = vi.fn()
    const outside = vi.fn()
    render(
      <div onKeyDown={outside}>
        <Selectable onChange={changed} />
      </div>,
    )
    const [, fork] = screen.getAllByRole("button")
    fireEvent.click(fork)
    expect(changed).toHaveBeenLastCalledWith("fork")
    fireEvent.keyDown(fork, { key: "Escape" })
    expect(changed).toHaveBeenLastCalledWith(null)
    expect(fork.getAttribute("aria-pressed")).toBe("false")
    expect(outside).not.toHaveBeenCalled()
    // Nothing selected: Esc goes on, e.g. to close the dialog the picture is in.
    fireEvent.keyDown(fork, { key: "Escape" })
    expect(outside).toHaveBeenCalledTimes(1)
    expect(changed).toHaveBeenCalledTimes(2)
  })

  it("lists only the kinds present in the legend, each with its word", () => {
    render(<AnnotatedImage src={src} width={640} height={480} label="Camera 2" annotations={annotations} />)
    const legend = screen.getByRole("list", { name: "Line styles" })
    expect([...legend.querySelectorAll("li")].map((li) => li.textContent)).toEqual(["Predicted", "Ground truth"])
    cleanup()
    render(
      <AnnotationLegend
        kinds={["previous", "predicted"]}
        labels={{ predicted: "模型預測", previous: "上一版", legend: "線條樣式" }}
      />,
    )
    expect(
      [...screen.getByRole("list", { name: "線條樣式" }).querySelectorAll("li")].map((li) => li.textContent),
    ).toEqual(["上一版", "模型預測"])
  })

  it("makes each legend entry a toggle with onHiddenKindsChange, keeping hidden kinds listed", () => {
    const changed = vi.fn()
    render(
      <AnnotationLegend kinds={["truth", "predicted"]} hiddenKinds={["predicted"]} onHiddenKindsChange={changed} />,
    )
    const truth = screen.getByRole("button", { name: "Ground truth" })
    const predicted = screen.getByRole("button", { name: "Predicted" })
    expect(truth.getAttribute("aria-pressed")).toBe("true")
    expect(predicted.getAttribute("aria-pressed")).toBe("false")
    fireEvent.click(truth)
    expect(changed).toHaveBeenLastCalledWith(["predicted", "truth"])
    fireEvent.click(predicted)
    expect(changed).toHaveBeenLastCalledWith([])
  })

  it("hides the annotations, words and legend when the picture fails, and says so", () => {
    const { container } = render(
      <AnnotatedImage
        src="data:image/png;base64,broken"
        width={640}
        height={480}
        label="Camera 2"
        annotations={annotations}
      />,
    )
    // jsdom may already report it broken when it mounts (the server-rendered case); otherwise the error event does.
    const img = container.querySelector("img")
    if (img) fireEvent.error(img)
    expect(screen.getByText("The picture could not be loaded")).toBeTruthy()
    expect(container.querySelector("path[vector-effect]")).toBeNull()
    expect(screen.queryByRole("list")).toBeNull()
    expect(screen.queryByText("person 0.92")).toBeNull()
  })

  it("tells the app once when the failed state shows (onLoadError), and again for a new src that fails", () => {
    const onLoadError = vi.fn()
    const props = { width: 640, height: 480, label: "Camera 2", annotations, onLoadError }
    const { container, rerender } = render(<AnnotatedImage src="data:image/png;base64,broken" {...props} />)
    const img = container.querySelector("img")
    if (img) {
      fireEvent.error(img)
      fireEvent.error(img)
    }
    expect(screen.getByText("The picture could not be loaded")).toBeTruthy()
    expect(onLoadError).toHaveBeenCalledTimes(1)
    rerender(<AnnotatedImage src="data:image/png;base64,broken2" {...props} />)
    const next = container.querySelector("img")
    if (next) fireEvent.error(next)
    expect(onLoadError).toHaveBeenCalledTimes(2)
  })

  it("loads the picture and its overlays lazily, and does not call onLoadError while it loads", () => {
    const onLoadError = vi.fn()
    const { container } = render(
      <AnnotatedImage
        src={src}
        overlays={[{ src, label: "Heat map" }]}
        width={640}
        height={480}
        label="Camera 2"
        annotations={annotations}
        onLoadError={onLoadError}
      />,
    )
    const imgs = [...container.querySelectorAll("img")]
    expect(imgs).toHaveLength(2)
    expect(imgs.every((i) => i.getAttribute("loading") === "lazy")).toBe(true)
    expect(onLoadError).not.toHaveBeenCalled()
  })

  it("loading: a busy box at the picture's aspect ratio that says what it waits for", () => {
    const { container } = render(<AnnotatedImage loading width={640} height={480} label="Camera 2" annotations={[]} />)
    expect(container.querySelector('[aria-busy="true"]')).toBeTruthy()
    expect(screen.getByRole("status").textContent).toBe("Loading picture")
    expect((container.querySelector("[style]") as HTMLElement).style.aspectRatio).toBe("640 / 480")
  })

  it("draws in the picture's pixel space with non-scaling strokes, previous faded", () => {
    const { container } = render(
      <AnnotatedImage
        src={src}
        width={640}
        height={480}
        label="Camera 2"
        annotations={[
          { id: "v2", kind: "previous", label: "person", shape: { type: "box", x: 1, y: 2, width: 3, height: 4 } },
        ]}
      />,
    )
    const svg = container.querySelector("svg[aria-hidden]")!
    expect(svg.getAttribute("viewBox")).toBe("0 0 640 480")
    for (const p of svg.querySelectorAll("path")) expect(p.getAttribute("vector-effect")).toBe("non-scaling-stroke")
    expect((svg.querySelector('[data-kind="previous"]') as SVGGElement).style.opacity).toBe("var(--annotate-fade)")
  })
})

describe("AnnotatedImage, linked from outside", () => {
  const lit = (c: HTMLElement) =>
    [...c.querySelectorAll<SVGGElement>("svg[aria-hidden] g[data-highlighted]")].map((g) => g.dataset.id)
  const faded = (c: HTMLElement) =>
    [...c.querySelectorAll<SVGGElement>("svg[aria-hidden] g[data-kind]")]
      .filter((g) => g.style.opacity)
      .map((g) => g.dataset.id)

  it("draws highlighted annotations in the selected ink at 3 px, in their own line style, and fades the rest", () => {
    const { container } = render(
      <AnnotatedImage
        src={src}
        width={640}
        height={480}
        label="Camera 2"
        annotations={annotations}
        highlighted={["fork", "nope"]}
      />,
    )
    expect(lit(container)).toEqual(["fork"])
    expect(faded(container).sort()).toEqual(["person", "spill"])
    const ink = container.querySelector('g[data-id="fork"] path.stroke-annotate-selected')!
    expect(ink.getAttribute("stroke-width")).toBe("3")
    expect(ink.getAttribute("stroke-dasharray")).toBe("6 4")
    // No handles: those mean selected.
    expect(container.querySelectorAll('g[data-id="fork"] path[stroke-linecap="square"]')).toHaveLength(0)
  })

  it('shows the highlighted ones\' words with showLabels="selected"', () => {
    const { container } = render(
      <AnnotatedImage
        src={src}
        width={640}
        height={480}
        label="Camera 2"
        annotations={annotations}
        highlighted={["spill"]}
        showLabels="selected"
      />,
    )
    expect([...container.querySelectorAll("span.absolute.block")].map((s) => s.textContent)).toEqual(["spill 0.60"])
  })

  it("reports the annotation under the mouse (not a touch), and its description is read after its name", () => {
    const active = vi.fn()
    render(
      <AnnotatedImage
        src={src}
        width={640}
        height={480}
        label="Camera 2"
        annotations={annotations.map((a) => (a.id === "spill" ? { ...a, description: "In the text: a wet patch" } : a))}
        onSelectedChange={() => {}}
        onActiveChange={active}
      />,
    )
    const spill = screen.getByRole("button", { name: "spill, predicted, 0.60" })
    expect(document.getElementById(spill.getAttribute("aria-describedby")!)!.textContent).toBe(
      "In the text: a wet patch",
    )
    expect(screen.getByRole("button", { name: "forklift, ground truth" }).getAttribute("aria-describedby")).toBeNull()
    fireEvent.pointerEnter(spill, { pointerType: "touch" })
    expect(active).not.toHaveBeenCalled()
    fireEvent.pointerEnter(spill, { pointerType: "mouse" })
    expect(active).toHaveBeenLastCalledWith("spill")
    fireEvent.pointerLeave(spill, { pointerType: "mouse" })
    expect(active).toHaveBeenLastCalledWith(null)
  })
})

describe("AnnotatedImage zoom", () => {
  // The frame is 320 × 240 on screen: the 640 × 480 picture fitted is half its size, so 1:1 is 2× the fitted size.
  const frameBox = () =>
    vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockReturnValue({
      x: 0,
      y: 0,
      left: 0,
      top: 0,
      right: 320,
      bottom: 240,
      width: 320,
      height: 240,
      toJSON: () => ({}),
    })
  afterEach(() => {
    vi.restoreAllMocks()
    vi.useRealTimers()
  })

  const marked: Annotation[] = [
    ...annotations.map((a) => (a.id === "person" ? { ...a, description: "In the text: a person" } : a)),
    {
      id: "old",
      kind: "previous",
      label: "spill",
      shape: {
        type: "polygon",
        points: [
          [1, 2],
          [30, 4],
          [5, 60],
        ],
      },
    },
  ]
  const hash = (html: string) =>
    createHash("sha256")
      .update(html.replace(/_r_[0-9a-z]+_/g, "ID"))
      .digest("hex")
  // jsdom's WheelEvent drops the mouse fields (position, Ctrl), so the test builds the event the browser would send.
  let clock = 0
  const wheel = (
    el: Element,
    init: { deltaY: number; clientX: number; clientY: number; ctrlKey?: boolean; deltaX?: number; deltaMode?: number },
  ) => {
    const e = new Event("wheel", { bubbles: true, cancelable: true })
    // Far enough apart that each event is a gesture of its own, unless a test moves the clock itself.
    clock += 1000
    const fields = { deltaMode: 0, deltaX: 0, ctrlKey: false, metaKey: false, timeStamp: clock, ...init }
    for (const [k, value] of Object.entries(fields)) Object.defineProperty(e, k, { value })
    let passed = true
    act(() => {
      passed = el.dispatchEvent(e)
    })
    return passed
  }
  const stage = () => document.querySelector<HTMLElement>("[data-slot=annotated-image-stage]")!
  const frame = () => document.querySelector<HTMLElement>("[data-slot=annotated-image-frame]")!
  const zoomed = (props: Partial<React.ComponentProps<typeof AnnotatedImage>> = {}) => (
    <AnnotatedImage src={src} width={640} height={480} label="Camera 2" annotations={annotations} zoom {...props} />
  )

  it("is off by default: the markup is byte for byte what it was before zoom (0.64.0), with zoom={false} too", () => {
    // Hashes of 0.64.0's markup, plus 0.85.0's solid halo under a dashed line (useId values masked). A change here changes every page that does not ask for zoom, or
    // for editing: `tool` and `newAnnotation` without `onAnnotationsChange` change nothing either.
    const plain = { src, width: 640, height: 480, label: "Camera 2", annotations: marked }
    const before = {
      plain: "bdcab5a4db8a5a61f1fdef663909c333a051bbb336b98ef8947012ebbdfaa234",
      selectable: "09fc95699fb987b6f9b09e6d30e88db35cfcf0af6af6f52f9307f480adfe62bc",
    }
    for (const zoom of [undefined, false]) {
      const edit = zoom === false ? ({ tool: "polygon", newAnnotation: { label: "plate" } } as const) : {}
      const a = render(<AnnotatedImage {...plain} {...edit} overlays={[{ src, label: "Depth" }]} zoom={zoom} />)
      expect(hash(a.container.innerHTML)).toBe(before.plain)
      expect(a.container.querySelectorAll("[tabindex], button")).toHaveLength(0)
      cleanup()
      const b = render(
        <AnnotatedImage
          {...plain}
          selectedId="fork"
          highlighted={["person"]}
          onSelectedChange={() => {}}
          showLabels="selected"
          zoom={zoom}
          {...edit}
        />,
      )
      expect(hash(b.container.innerHTML)).toBe(before.selectable)
      cleanup()
    }
  })

  it("is a focusable picture with its name, the keys described, and four named buttons", () => {
    render(zoomed())
    const img = screen.getByRole("img", { name: /^Camera 2\. 3 annotations/ })
    expect(img.tabIndex).toBe(0)
    // Its focus ring is drawn over the picture, after it, since its own outline would sit under the zoomed stage.
    expect(img.nextElementSibling!.className).toMatch(/peer-focus-visible:block/)
    expect(document.getElementById(img.getAttribute("aria-describedby")!)!.textContent).toMatch(/^Plus and minus zoom/)
    expect(screen.getAllByRole("button").map((b) => b.getAttribute("aria-label"))).toEqual([
      "Zoom in",
      "Zoom out",
      "Show the whole picture",
      "Actual pixels, 1:1",
    ])
    expect(screen.getByRole("button", { name: "Actual pixels, 1:1" }).textContent).toBe("1:1")
    // Under the picture, beside the legend, so they never cover a mark or its word.
    const zoomIn = screen.getByRole("button", { name: "Zoom in" })
    expect(img.parentElement!.contains(zoomIn)).toBe(false)
    const row = zoomIn.closest("[data-slot=annotated-image-toolbar]")!
    expect(row.querySelector("[data-slot=annotation-legend]")).not.toBeNull()
    // Fitted: nothing to zoom out of, and the stage is the frame.
    expect(screen.getByRole("button", { name: "Zoom out" }).hasAttribute("disabled")).toBe(true)
    expect(stage().style.width).toBe("100%")
    expect(stage().style.left).toBe("0%")
  })

  // #530: a review screen answers with digits; a focused picture took 1 for 1:1, and Enter saved the earlier answer.
  it("leaves the bare digits to the page, so a focused picture never takes an answer key", () => {
    frameBox()
    render(zoomed())
    const f = frame()
    const page = vi.fn()
    window.addEventListener("keydown", page)
    for (const key of ["0", "1", "2", "9"]) expect(fireEvent.keyDown(f, { key, code: `Digit${key}` })).toBe(true)
    expect(page).toHaveBeenCalledTimes(4)
    expect(stage().style.width).toBe("100%")
    window.removeEventListener("keydown", page)
  })

  it("buttons zoom in and out around the centre, fit, and show 1:1; zoom stops at `max`", () => {
    frameBox()
    render(zoomed({ zoom: { max: 3 } }))
    const button = (name: string) => screen.getByRole("button", { name })
    fireEvent.click(button("Zoom in"))
    expect(stage().style.width).toBe("150%")
    expect(stage().style.left).toBe("-25%")
    fireEvent.click(button("Zoom in"))
    fireEvent.click(button("Zoom in"))
    expect(stage().style.width).toBe("300%")
    expect(button("Zoom in").hasAttribute("disabled")).toBe(true)
    fireEvent.click(button("Zoom out"))
    expect(stage().style.width).toBe("200%")
    fireEvent.click(button("Show the whole picture"))
    expect(stage().style.width).toBe("100%")
    // 1:1: one pixel of the 640 px picture to one CSS pixel of the 320 px frame.
    fireEvent.click(button("Actual pixels, 1:1"))
    expect(stage().style.width).toBe("200%")
  })

  it("1:1 is reachable past `max`", () => {
    frameBox()
    render(zoomed({ zoom: { max: 1.5 } }))
    fireEvent.click(screen.getByRole("button", { name: "Actual pixels, 1:1" }))
    expect(stage().style.width).toBe("200%")
  })

  it("1:1 of a picture smaller than its frame shows its own pixels, centred, and says 100 % (#641)", () => {
    vi.useFakeTimers()
    frameBox()
    render(zoomed({ src: `${src}#small`, width: 160, height: 120 }))
    const f = frame()
    // 160 px in a 320 px frame: half the fitted size, in the middle.
    fireEvent.keyDown(f, { key: ")", code: "Digit0", shiftKey: true })
    expect([stage().style.width, stage().style.left, stage().style.top]).toEqual(["50%", "25%", "25%"])
    act(() => vi.advanceTimersByTime(500))
    expect(document.querySelector("[data-slot=annotated-image-zoom-level]")?.textContent).toBe("100 %")
    // The button does the same.
    fireEvent.keyDown(f, { key: "!", code: "Digit1", shiftKey: true })
    expect(stage().style.width).toBe("100%")
    fireEvent.click(screen.getByRole("button", { name: "Actual pixels, 1:1" }))
    expect(stage().style.width).toBe("50%")
    // Zoom out stays put there; zoom in grows from it, not straight back to fitted.
    fireEvent.keyDown(f, { key: "-" })
    expect(stage().style.width).toBe("50%")
    fireEvent.keyDown(f, { key: "+" })
    expect(parseFloat(stage().style.width)).toBeCloseTo(75)
    expect(parseFloat(stage().style.left)).toBeCloseTo(12.5)
    vi.useRealTimers()
  })

  it("keys on the picture: + and - zoom, Shift+0 shows 1:1, Shift+1 fits, arrows pan only when zoomed and stop at the edge", () => {
    frameBox()
    render(zoomed())
    const f = frame()
    // Fitted, the arrows are left to the page.
    expect(fireEvent.keyDown(f, { key: "ArrowRight" })).toBe(true)
    expect(fireEvent.keyDown(f, { key: "+" })).toBe(false)
    expect(stage().style.width).toBe("150%")
    fireEvent.keyDown(f, { key: "-" })
    expect(stage().style.width).toBe("100%")
    fireEvent.keyDown(f, { key: "=" })
    fireEvent.keyDown(f, { key: ")", code: "Digit0", shiftKey: true })
    expect(stage().style.width).toBe("200%")
    expect(stage().style.left).toBe("-50%")
    expect(fireEvent.keyDown(f, { key: "ArrowRight" })).toBe(false)
    // A fifth of the frame: 64 px.
    expect(stage().style.left).toBe("-70%")
    for (let i = 0; i < 5; i++) fireEvent.keyDown(f, { key: "ArrowRight" })
    // The right edge of the picture stays on the frame's right edge.
    expect(stage().style.left).toBe("-100%")
    for (let i = 0; i < 9; i++) fireEvent.keyDown(f, { key: "ArrowUp" })
    expect(stage().style.top).toBe("0%")
    // With a modifier the keys are the browser's.
    expect(fireEvent.keyDown(f, { key: "0", ctrlKey: true })).toBe(true)
    fireEvent.keyDown(f, { key: "!", code: "Digit1", shiftKey: true })
    expect(stage().style.width).toBe("100%")
    expect(stage().style.left).toBe("0%")
  })

  it("buttons and keys glide; the wheel and a drag follow the hand", () => {
    frameBox()
    render(zoomed())
    fireEvent.keyDown(frame(), { key: "+" })
    expect(stage().className).toMatch(/transition-\[width,height,left,top\].*motion-reduce:transition-none/)
    wheel(frame(), { deltaY: -100, ctrlKey: true, clientX: 160, clientY: 120 })
    expect(stage().className).not.toMatch(/transition/)
  })

  it("a mouse wheel zooms around the pointer with no click first, and zooming out a fitted picture scrolls the page", () => {
    frameBox()
    render(zoomed())
    const f = frame()
    // Fitted, zooming out is the page's scroll.
    expect(wheel(f, { deltaY: 100, clientX: 0, clientY: 0 })).toBe(true)
    expect(wheel(f, { deltaY: -100, clientX: 0, clientY: 0 })).toBe(false)
    // Around the top-left corner: the corner stays put.
    expect(parseFloat(stage().style.width)).toBeCloseTo(Math.exp(0.2) * 100)
    expect(parseFloat(stage().style.left)).toBeCloseTo(0)
    expect(parseFloat(stage().style.top)).toBeCloseTo(0)
    // The picture's point under the pointer stays under it; a pinch (Ctrl + wheel) the same.
    const under = () => (100 - parseFloat(stage().style.left)) / parseFloat(stage().style.width)
    const before = under()
    wheel(f, { deltaY: -100, ctrlKey: true, clientX: 320, clientY: 240 })
    expect(parseFloat(stage().style.width)).toBeCloseTo(Math.exp(0.4) * 100)
    expect(under()).toBeCloseTo(before)
    // A line-mode notch (Firefox) zooms too.
    expect(wheel(f, { deltaY: -3, deltaMode: 1, clientX: 320, clientY: 240 })).toBe(false)
    expect(parseFloat(stage().style.width)).toBeCloseTo(Math.exp(0.4 + 0.096) * 100)
  })

  it("a trackpad's two-finger move pans a zoomed picture 1:1 on both axes, and scrolls the page past a fitted one", () => {
    frameBox()
    render(zoomed())
    const f = frame()
    expect(wheel(f, { deltaX: 3, deltaY: 7.5, clientX: 0, clientY: 0 })).toBe(true)
    expect(stage().style.width).toBe("100%")
    fireEvent.keyDown(f, { key: "+" })
    const [left, top] = [parseFloat(stage().style.left), parseFloat(stage().style.top)]
    // 32 px right and 24 px down of a 320 x 240 frame: the picture moves 10 % of the frame left and up.
    expect(wheel(f, { deltaX: 32, deltaY: 24, clientX: 0, clientY: 0 })).toBe(false)
    expect(parseFloat(stage().style.left)).toBeCloseTo(left - 10)
    expect(parseFloat(stage().style.top)).toBeCloseTo(top - 10)
    // A whole-pixel straight scroll right after it is the same gesture, not a mouse notch.
    clock -= 950
    const width = stage().style.width
    wheel(f, { deltaY: 60, clientX: 0, clientY: 0 })
    expect(stage().style.width).toBe(width)
  })

  it("wheel pins what a plain wheel does", () => {
    frameBox()
    const { rerender } = render(zoomed({ zoom: { wheel: "pan" } }))
    const f = frame()
    wheel(f, { deltaY: -100, clientX: 0, clientY: 0 })
    expect(stage().style.width).toBe("100%")
    rerender(zoomed({ zoom: { wheel: "zoom" } }))
    wheel(f, { deltaX: 3, deltaY: -7.5, clientX: 0, clientY: 0 })
    expect(parseFloat(stage().style.width)).toBeGreaterThan(100)
  })

  it("Safari's pinch (gesture events) zooms around the fingers, and its Ctrl + wheel copies are ignored", () => {
    frameBox()
    render(zoomed())
    const f = frame()
    const gesture = (type: string, scale: number) => {
      const e = new Event(type, { bubbles: true, cancelable: true })
      for (const [k, value] of Object.entries({ scale, clientX: 0, clientY: 0 })) Object.defineProperty(e, k, { value })
      let passed = true
      act(() => {
        passed = f.dispatchEvent(e)
      })
      return passed
    }
    expect(gesture("gesturestart", 1)).toBe(false)
    gesture("gesturechange", 1.5)
    wheel(f, { deltaY: -100, ctrlKey: true, clientX: 0, clientY: 0 })
    gesture("gesturechange", 2)
    gesture("gestureend", 2)
    expect(parseFloat(stage().style.width)).toBeCloseTo(200)
    expect(parseFloat(stage().style.left)).toBeCloseTo(0)
  })

  it("a drag pans a zoomed picture and its click does not select; a press that does not move still selects", () => {
    frameBox()
    const changed = vi.fn()
    render(zoomed({ onSelectedChange: changed }))
    const f = frame()
    const person = screen.getByRole("button", { name: "person, predicted, 0.92" })
    // Fitted, a drag is left to the page.
    fireEvent.pointerDown(person, { pointerId: 1, button: 0, clientX: 100, clientY: 100 })
    fireEvent.pointerMove(person, { pointerId: 1, clientX: 50, clientY: 100 })
    fireEvent.pointerUp(person, { pointerId: 1, clientX: 50, clientY: 100 })
    expect(stage().style.left).toBe("0%")
    fireEvent.keyDown(f, { key: ")", code: "Digit0", shiftKey: true })
    expect(stage().style.left).toBe("-50%")
    fireEvent.pointerDown(person, { pointerId: 1, button: 0, clientX: 100, clientY: 100 })
    fireEvent.pointerMove(person, { pointerId: 1, clientX: 68, clientY: 100 })
    fireEvent.pointerUp(person, { pointerId: 1, clientX: 68, clientY: 100 })
    fireEvent.click(person)
    // 32 px of a 320 px frame is 10 % of it.
    expect(stage().style.left).toBe("-60%")
    expect(changed).not.toHaveBeenCalled()
    fireEvent.pointerDown(person, { pointerId: 1, button: 0, clientX: 100, clientY: 100 })
    fireEvent.pointerMove(person, { pointerId: 1, clientX: 102, clientY: 100 })
    fireEvent.pointerUp(person, { pointerId: 1, clientX: 102, clientY: 100 })
    fireEvent.click(person)
    expect(changed).toHaveBeenCalledWith("person")
  })

  it("two pointers pinch around their middle, fitted or not", () => {
    frameBox()
    render(zoomed())
    const f = frame()
    fireEvent.pointerDown(f, { pointerId: 1, pointerType: "touch", clientX: 140, clientY: 120 })
    fireEvent.pointerDown(f, { pointerId: 2, pointerType: "touch", clientX: 180, clientY: 120 })
    fireEvent.pointerMove(f, { pointerId: 2, pointerType: "touch", clientX: 220, clientY: 120 })
    // From 40 px apart to 80: twice the size, around the middle of the fingers.
    expect(stage().style.width).toBe("200%")
    expect(parseFloat(stage().style.left)).toBeCloseTo(-43.75)
    fireEvent.pointerUp(f, { pointerId: 1, pointerType: "touch" })
    fireEvent.pointerUp(f, { pointerId: 2, pointerType: "touch" })
  })

  it("the same <img>, no other request; the marks' strokes keep their width on screen", () => {
    frameBox()
    const { container } = render(zoomed({ selectedId: "fork" }))
    const img = container.querySelector("img")!
    const strokes = () =>
      [...container.querySelectorAll("svg[aria-hidden] path")].map(
        (p) => `${p.getAttribute("stroke-width")} ${p.getAttribute("vector-effect")}`,
      )
    const before = strokes()
    fireEvent.click(screen.getByRole("button", { name: "Zoom in" }))
    fireEvent.click(screen.getByRole("button", { name: "Zoom in" }))
    expect(container.querySelector("img")).toBe(img)
    expect(container.querySelectorAll("img")).toHaveLength(1)
    expect(img.getAttribute("src")).toBe(src)
    expect(container.querySelector("a")).toBeNull()
    // The marks are drawn in the stage, which grows with the zoom; every stroke is non-scaling, at its own width.
    expect(stage().contains(container.querySelector("svg[aria-hidden]"))).toBe(true)
    expect(strokes()).toEqual(before)
    expect(before.every((s) => s.endsWith("non-scaling-stroke"))).toBe(true)
  })

  it("starts fitted again when `src` changes", () => {
    frameBox()
    const { rerender } = render(zoomed())
    fireEvent.click(screen.getByRole("button", { name: "Zoom in" }))
    expect(stage().style.width).toBe("150%")
    rerender(zoomed({ src: `${src}#next` }))
    expect(stage().style.width).toBe("100%")
    expect(screen.getByRole("button", { name: "Zoom out" }).hasAttribute("disabled")).toBe(true)
  })

  it("says the zoom level politely once it settles, in percent of the picture's own pixels", () => {
    frameBox()
    vi.useFakeTimers()
    render(zoomed({ labels: { zoomLevel: (n) => `${n}%!` } }))
    const live = document.querySelector("[data-slot=annotated-image-zoom-level]")!
    expect(live.getAttribute("aria-live")).toBe("polite")
    fireEvent.keyDown(frame(), { key: "+" })
    fireEvent.keyDown(frame(), { key: "+" })
    act(() => vi.advanceTimersByTime(400))
    expect(live.textContent).toBe("")
    fireEvent.keyDown(frame(), { key: ")", code: "Digit0", shiftKey: true })
    act(() => vi.advanceTimersByTime(500))
    // Fitted, the 640 px picture is 320 px wide (50 %); 1:1 is 100 %. Only the level it settled on is said.
    expect(live.textContent).toBe("100%!")
  })

  it("an annotation reached by the keyboard while zoomed in is moved into view", () => {
    frameBox()
    vi.spyOn(Element.prototype, "matches").mockReturnValue(true)
    render(zoomed({ onSelectedChange: () => {} }))
    fireEvent.keyDown(frame(), { key: ")", code: "Digit0", shiftKey: true })
    fireEvent.keyDown(frame(), { key: "0", ctrlKey: true })
    expect(stage().style.left).toBe("-50%")
    // The person's box is at 100–180 px of 640, left of the 1:1 view (the middle half).
    act(() => screen.getByRole("button", { name: "person, predicted, 0.92" }).focus())
    expect(stage().style.left).toBe("0%")
  })
})
