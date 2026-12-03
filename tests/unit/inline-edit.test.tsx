import * as React from "react"
import { cleanup, fireEvent, render, screen } from "@testing-library/react"
import { afterEach, describe, expect, it, vi } from "vitest"
import { InlineEdit } from "@/registry/syncrobotic/ui/inline-edit"

afterEach(cleanup)

function Controlled({ onChange }: { onChange: (v: string) => void }) {
  const [value, setValue] = React.useState("Batch 12")
  return (
    <>
      <InlineEdit
        value={value}
        label="Rename batch"
        onChange={(v) => {
          onChange(v)
          setValue(v)
        }}
      />
      <button type="button">Elsewhere</button>
    </>
  )
}

const setup = () => {
  const onChange = vi.fn()
  render(<Controlled onChange={onChange} />)
  return { onChange, text: () => screen.getByRole("button", { name: "Batch 12" }) }
}
const field = () => screen.getByRole("textbox", { name: "Rename batch" })

describe("InlineEdit", () => {
  it("at rest is the text as a button, described by what editing does, with no field", () => {
    const { text } = setup()
    const hint = document.getElementById(text().getAttribute("aria-describedby") ?? "")
    expect(hint?.textContent).toBe("Rename batch")
    expect(screen.queryByRole("textbox")).toBeNull()
  })

  it("a click opens a field holding the text, focused and selected", () => {
    const { text } = setup()
    fireEvent.click(text())
    const input = field() as HTMLInputElement
    expect(input.value).toBe("Batch 12")
    expect(document.activeElement).toBe(input)
    expect([input.selectionStart, input.selectionEnd]).toEqual([0, 8])
  })

  it("F2 on the text opens the field", () => {
    const { text } = setup()
    fireEvent.keyDown(text(), { key: "F2" })
    expect(field()).toBeTruthy()
  })

  it("Enter saves the trimmed text once and gives focus back to the text", () => {
    const { onChange } = setup()
    fireEvent.click(screen.getByRole("button", { name: "Batch 12" }))
    fireEvent.change(field(), { target: { value: "  Batch 13  " } })
    fireEvent.keyDown(field(), { key: "Enter" })
    expect(onChange).toHaveBeenCalledTimes(1)
    expect(onChange).toHaveBeenCalledWith("Batch 13")
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Batch 13" }))
  })

  it("leaving the field saves without pulling focus back", () => {
    const { onChange, text } = setup()
    fireEvent.click(text())
    fireEvent.change(field(), { target: { value: "Batch 13" } })
    const elsewhere = screen.getByRole("button", { name: "Elsewhere" })
    elsewhere.focus()
    fireEvent.blur(field())
    expect(onChange).toHaveBeenCalledWith("Batch 13")
    expect(document.activeElement).toBe(elsewhere)
  })

  it("Esc puts the text back, saves nothing and stops there", () => {
    const { onChange, text } = setup()
    const outer = vi.fn()
    document.addEventListener("keydown", outer)
    fireEvent.click(text())
    fireEvent.change(field(), { target: { value: "Batch 13" } })
    fireEvent.keyDown(field(), { key: "Escape" })
    document.removeEventListener("keydown", outer)
    expect(onChange).not.toHaveBeenCalled()
    expect(outer).not.toHaveBeenCalled()
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Batch 12" }))
  })

  it("saves nothing when the text is empty or unchanged", () => {
    const { onChange, text } = setup()
    fireEvent.click(text())
    fireEvent.change(field(), { target: { value: "   " } })
    fireEvent.keyDown(field(), { key: "Enter" })
    fireEvent.click(text())
    fireEvent.keyDown(field(), { key: "Enter" })
    expect(onChange).not.toHaveBeenCalled()
    expect(text()).toBeTruthy()
  })

  it("an empty value is named by its label", () => {
    render(<InlineEdit value="" label="Rename batch" onChange={() => {}} />)
    expect(screen.getByRole("button", { name: "Rename batch" })).toBeTruthy()
  })
})
