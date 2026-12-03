import * as React from "react"
import { cleanup, fireEvent, render, screen } from "@testing-library/react"
import { afterEach, describe, expect, it, vi } from "vitest"
import {
  AnnotatedImage,
  type Annotation,
  type AnnotationTool,
} from "@/registry/syncrobotic/ui/annotated-image?react-compiler"

// Products build with the React Compiler. vitest.config.ts compiles this file and annotated-image imported with
// ?react-compiler, so these check that the zoom, which keeps its view in a ref for the wheel and pointer handlers, still
// follows the buttons, the keys and a new picture once compiled.

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

const src = "data:image/gif;base64,R0lGODlhAQABAAAAACw="
const stage = () => document.querySelector<HTMLElement>("[data-slot=annotated-image-stage]")!

function Viewer() {
  const [picture, setPicture] = React.useState(src)
  return (
    <>
      <button type="button" onClick={() => setPicture(`${src}#next`)}>
        Next
      </button>
      <AnnotatedImage
        src={picture}
        width={640}
        height={480}
        label="Camera 2"
        zoom
        annotations={[{ id: "a", kind: "predicted", label: "person", shape: { type: "point", x: 10, y: 10 } }]}
      />
    </>
  )
}

describe("annotated-image zoom, compiled", () => {
  it("buttons and keys zoom, and a new picture from the page's own state starts fitted", () => {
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
    render(<Viewer />)
    fireEvent.click(screen.getByRole("button", { name: "Zoom in" }))
    expect(stage().style.width).toBe("150%")
    fireEvent.keyDown(screen.getByRole("img"), { key: ")", code: "Digit0", shiftKey: true })
    expect(stage().style.width).toBe("200%")
    fireEvent.keyDown(screen.getByRole("img"), { key: "ArrowLeft" })
    expect(stage().style.left).toBe("-30%")
    fireEvent.click(screen.getByRole("button", { name: "Next" }))
    expect(stage().style.width).toBe("100%")
    expect(screen.getByRole("button", { name: "Zoom out" }).hasAttribute("disabled")).toBe(true)
  })
})

function Editor({ onChange }: { onChange: (next: Annotation[]) => void }) {
  const [list, setList] = React.useState<Annotation[]>([])
  const [tool, setTool] = React.useState<AnnotationTool>("box")
  return (
    <AnnotatedImage
      src={src}
      width={640}
      height={480}
      label="Camera 2"
      annotations={list}
      tool={tool}
      onToolChange={setTool}
      newAnnotation={{ label: "plate", id: () => "new" }}
      onAnnotationsChange={(next) => {
        setList(next)
        onChange(next)
      }}
    />
  )
}

describe("annotated-image editing, compiled", () => {
  it("two clicks draw a box, the keys move it, and a drag moves it again", () => {
    vi.spyOn(Element.prototype, "getBoundingClientRect").mockReturnValue({
      x: 0,
      y: 0,
      left: 0,
      top: 0,
      right: 640,
      bottom: 480,
      width: 640,
      height: 480,
      toJSON: () => ({}),
    })
    const onChange = vi.fn()
    render(<Editor onChange={onChange} />)
    const svg = document.querySelector("svg[role=none]")!
    for (const [x, y] of [
      [10, 20],
      [60, 90],
    ]) {
      fireEvent.pointerDown(svg, { pointerId: 1, button: 0, pointerType: "mouse", clientX: x, clientY: y })
      fireEvent.pointerUp(svg, { pointerId: 1, button: 0, pointerType: "mouse", clientX: x, clientY: y })
    }
    expect(onChange).toHaveBeenLastCalledWith([
      expect.objectContaining({ shape: { type: "box", x: 10, y: 20, width: 50, height: 70 } }),
    ])
    const plate = screen.getByRole("button", { name: "plate, ground truth, edited" })
    fireEvent.keyDown(plate, { key: "Escape" })
    fireEvent.keyDown(plate, { key: "Escape" })
    fireEvent.pointerDown(plate, { pointerId: 1, button: 0, pointerType: "mouse", clientX: 10, clientY: 50 })
    fireEvent.pointerMove(svg, { pointerId: 1, pointerType: "mouse", clientX: 30, clientY: 50 })
    fireEvent.pointerUp(svg, { pointerId: 1, pointerType: "mouse", clientX: 30, clientY: 50 })
    expect(onChange).toHaveBeenLastCalledWith([
      expect.objectContaining({ shape: { type: "box", x: 30, y: 20, width: 50, height: 70 } }),
    ])
    fireEvent.keyDown(screen.getByRole("button", { name: /^plate/ }), { key: "ArrowDown" })
    expect(onChange).toHaveBeenLastCalledWith([
      expect.objectContaining({ shape: { type: "box", x: 30, y: 21, width: 50, height: 70 } }),
    ])
  })
})
