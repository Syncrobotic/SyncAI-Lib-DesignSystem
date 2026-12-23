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
        onValueChange={(v) => {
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
    render(<InlineEdit value="" label="Rename batch" onValueChange={() => {}} />)
    expect(screen.getByRole("button", { name: "Rename batch" })).toBeTruthy()
  })
})

describe("InlineEdit multiline", () => {
  function Area({ onChange, initial = "Line one\nLine two" }: { onChange: (v: string) => void; initial?: string }) {
    const [value, setValue] = React.useState(initial)
    return (
      <InlineEdit
        multiline
        value={value}
        label="Edit the guideline"
        placeholder="Add a guideline"
        onValueChange={(v) => {
          onChange(v)
          setValue(v)
        }}
      />
    )
  }
  const area = () => screen.getByRole("textbox", { name: "Edit the guideline" })

  it("keeps Enter for a new line and saves on Ctrl+Enter, newlines kept", () => {
    const onChange = vi.fn()
    const { container } = render(<Area onChange={onChange} />)
    fireEvent.click(container.querySelector("[data-slot=inline-edit-trigger]")!)
    expect(area().tagName).toBe("TEXTAREA")
    fireEvent.change(area(), { target: { value: "Line one\nLine two\nLine three" } })
    fireEvent.keyDown(area(), { key: "Enter" })
    expect(onChange).not.toHaveBeenCalled()
    fireEvent.keyDown(area(), { key: "Enter", ctrlKey: true })
    expect(onChange).toHaveBeenCalledWith("Line one\nLine two\nLine three")
    expect(container.querySelector("[data-slot=inline-edit-text]")!.textContent).toBe("Line one\nLine two\nLine three")
  })

  it("Esc puts the text back; an emptied guideline saves as empty and shows the placeholder", () => {
    const onChange = vi.fn()
    const { container } = render(<Area onChange={onChange} />)
    const open = () => fireEvent.click(container.querySelector("[data-slot=inline-edit-trigger]")!)
    open()
    fireEvent.change(area(), { target: { value: "Changed" } })
    fireEvent.keyDown(area(), { key: "Escape" })
    expect(onChange).not.toHaveBeenCalled()
    open()
    fireEvent.change(area(), { target: { value: "   " } })
    fireEvent.blur(area())
    expect(onChange).toHaveBeenCalledWith("")
    // Named by the placeholder it shows (what voice control reads), described by its label.
    const trigger = screen.getByRole("button", { name: "Add a guideline" })
    expect(trigger.textContent).toBe("Add a guideline")
    expect(trigger.getAttribute("aria-describedby")).toBeTruthy()
  })

  it("caps a multi-line text at maxRows at rest too, as it does while editing", () => {
    render(<InlineEdit multiline maxRows={3} value={"a\nb\nc\nd\ne"} label="Edit guideline" onValueChange={() => {}} />)
    const rest = screen.getByRole("button")
    expect(rest.style.maxHeight).toBe("calc(3lh + 0.5rem)")
    fireEvent.click(rest)
    expect(screen.getByRole("textbox").style.maxHeight).toBe("calc(3lh + 0.5rem)")
  })
})

describe("InlineEdit's deprecated onChange", () => {
  it("is still called with the saved text", () => {
    const onChange = vi.fn()
    render(<InlineEdit value="Batch 12" label="Rename batch" onChange={onChange} />)
    fireEvent.click(screen.getByRole("button", { name: "Batch 12" }))
    fireEvent.change(field(), { target: { value: "Batch 13" } })
    fireEvent.keyDown(field(), { key: "Enter" })
    expect(onChange).toHaveBeenCalledWith("Batch 13")
  })
})
