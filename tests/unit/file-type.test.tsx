// What a file list relies on from FileTypeIcon: robot formats get their own family, the extension is read from any
// name, and a name with no known extension still gets an icon.
import { cleanup, render } from "@testing-library/react"
import { afterEach, describe, expect, it } from "vitest"
import { extensionOf, familyOf, FileTypeIcon } from "@/registry/syncrobotic/ui/file-type"

afterEach(cleanup)

describe("extensionOf and familyOf", () => {
  it("read the extension from a name or a path, in lower case", () => {
    expect(extensionOf("Hall-B.PGM")).toBe("pgm")
    expect(extensionOf("logs/run.2.mcap")).toBe("mcap")
    expect(extensionOf("C:\\maps\\site.geojson")).toBe("geojson")
    expect(extensionOf(".env")).toBe("env")
    expect(extensionOf("Makefile")).toBe("")
  })

  it("know the robot formats, from a name or a bare extension", () => {
    expect(familyOf("run.bag")).toBe("data")
    expect(familyOf("MCAP")).toBe("data")
    expect(familyOf("floor.pcd")).toBe("map")
    expect(familyOf("policy.onnx")).toBe("model")
    expect(familyOf("robot.urdf")).toBe("code")
    expect(familyOf("notes.xyz")).toBe("other")
    expect(familyOf("Makefile")).toBe("other")
  })
})

describe("FileTypeIcon", () => {
  it("the tile is decorative and writes the extension only at the large size, at most five letters", () => {
    const { container, rerender } = render(<FileTypeIcon name="map.geojson" />)
    const tile = container.querySelector("[data-slot=file-type]")!
    expect(tile.getAttribute("aria-hidden")).toBe("true")
    expect(tile.textContent).toBe("")
    rerender(<FileTypeIcon name="map.geojson" size="lg" />)
    expect(container.textContent).toBe("GEOJS")
  })

  it("the label variant writes the given label, or FILE when there is no extension", () => {
    const { container, rerender } = render(<FileTypeIcon name="db3" variant="label" label="ros 2" />)
    expect(container.textContent).toBe("ROS 2")
    rerender(<FileTypeIcon name="Makefile" variant="label" />)
    expect(container.textContent).toBe("MAKEF")
    rerender(<FileTypeIcon name="archive." variant="label" />)
    expect(container.textContent).toBe("FILE")
  })

  it("the icon variant is a hidden glyph sized to match", () => {
    const { container } = render(<FileTypeIcon name="a.png" variant="icon" size="sm" />)
    const svg = container.querySelector("svg")!
    expect(svg.getAttribute("aria-hidden")).toBe("true")
    expect(svg.getAttribute("class")).toContain("size-4")
  })
})
