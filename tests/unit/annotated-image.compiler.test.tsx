import * as React from "react"
import { cleanup, fireEvent, render, screen } from "@testing-library/react"
import { afterEach, describe, expect, it, vi } from "vitest"
import { AnnotatedImage } from "@/registry/syncrobotic/ui/annotated-image?react-compiler"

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
    fireEvent.keyDown(screen.getByRole("img"), { key: "1" })
    expect(stage().style.width).toBe("200%")
    fireEvent.keyDown(screen.getByRole("img"), { key: "ArrowLeft" })
    expect(stage().style.left).toBe("-30%")
    fireEvent.click(screen.getByRole("button", { name: "Next" }))
    expect(stage().style.width).toBe("100%")
    expect(screen.getByRole("button", { name: "Zoom out" }).hasAttribute("disabled")).toBe(true)
  })
})
