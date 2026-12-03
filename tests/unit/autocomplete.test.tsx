// What a product relies on from Autocomplete: a WAI-ARIA combobox that filters as you type, keyboard picking, Escape
// restoring the pick, clearing, groups, and server search with debounce and loading.
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react"
import * as React from "react"
import { afterEach, describe, expect, it, vi } from "vitest"
import { Autocomplete, type AutocompleteOption } from "@/registry/syncrobotic/ui/autocomplete"
import { Field } from "@/registry/syncrobotic/ui/field"

const options: AutocompleteOption[] = [
  { value: "dog", label: "Patrol dog", description: "Quadruped", group: "Robots" },
  { value: "arm", label: "Arm 02", group: "Robots", disabled: true },
  { value: "drone", label: "Drone", group: "Robots" },
  { value: "dock", label: "Dock A", group: "Places" },
]

function Controlled(props: Partial<React.ComponentProps<typeof Autocomplete>>) {
  const [value, setValue] = React.useState<string | undefined>(props.value)
  return (
    <Autocomplete
      aria-label="Robot"
      options={options}
      {...props}
      value={value}
      onValueChange={(v) => {
        setValue(v)
        props.onValueChange?.(v)
      }}
    />
  )
}

const box = () => screen.getByRole("combobox", { name: "Robot" })
const names = () => screen.queryAllByRole("option").map((o) => o.textContent)

afterEach(() => {
  cleanup()
  vi.useRealTimers()
})

describe("Autocomplete", () => {
  it("is a closed combobox tied to its list, with the placeholder", () => {
    render(<Controlled />)
    expect(box().getAttribute("aria-expanded")).toBe("false")
    expect(box().getAttribute("aria-autocomplete")).toBe("list")
    expect(box().getAttribute("placeholder")).toBe("Search")
    expect(screen.queryByRole("listbox")).toBeNull()
  })

  it("filters by label and description as you type, case-insensitively, under group names", () => {
    render(<Controlled />)
    fireEvent.change(box(), { target: { value: "QUAD" } })
    expect(box().getAttribute("aria-expanded")).toBe("true")
    expect(names()).toEqual(["Patrol dogQuadruped"])
    fireEvent.change(box(), { target: { value: "do" } })
    expect(names()).toEqual(["Patrol dogQuadruped", "Dock A"])
    expect(screen.getByRole("group", { name: "Robots" })).toBeTruthy()
    expect(screen.getByRole("group", { name: "Places" })).toBeTruthy()
  })

  it("says so when nothing matches, with emptyText winning over labels.empty", () => {
    render(<Controlled emptyText="Nothing here" labels={{ empty: "Ignored" }} />)
    fireEvent.change(box(), { target: { value: "zzz" } })
    expect(screen.getByText("Nothing here")).toBeTruthy()
    expect(names()).toEqual([])
  })

  it("arrows open the list, then move the highlight round the enabled options, and Enter picks", () => {
    const onValueChange = vi.fn()
    render(<Controlled onValueChange={onValueChange} />)
    fireEvent.keyDown(box(), { key: "ArrowDown" })
    expect(box().getAttribute("aria-expanded")).toBe("true")
    const active = () => document.getElementById(box().getAttribute("aria-activedescendant")!)?.textContent
    expect(active()).toBe("Patrol dogQuadruped")
    fireEvent.keyDown(box(), { key: "ArrowDown" })
    expect(active()).toBe("Drone")
    fireEvent.keyDown(box(), { key: "ArrowUp" })
    fireEvent.keyDown(box(), { key: "ArrowUp" })
    expect(active()).toBe("Dock A")
    fireEvent.keyDown(box(), { key: "Enter" })
    expect(onValueChange).toHaveBeenCalledWith("dock")
    expect((box() as HTMLInputElement).value).toBe("Dock A")
    expect(box().getAttribute("aria-expanded")).toBe("false")
  })

  it("Escape closes and puts back the picked label", () => {
    render(<Controlled value="drone" />)
    expect((box() as HTMLInputElement).value).toBe("Drone")
    fireEvent.change(box(), { target: { value: "Pat" } })
    fireEvent.keyDown(box(), { key: "Escape" })
    expect((box() as HTMLInputElement).value).toBe("Drone")
    expect(box().getAttribute("aria-expanded")).toBe("false")
  })

  it("leaving the field closed puts back the picked label", () => {
    render(<Controlled value="drone" />)
    fireEvent.change(box(), { target: { value: "Pat" } })
    fireEvent.blur(box())
    expect((box() as HTMLInputElement).value).toBe("Pat")
    fireEvent.click(screen.getByRole("button", { name: "Show all" }))
    fireEvent.blur(box())
    expect((box() as HTMLInputElement).value).toBe("Drone")
  })

  it("a click picks an option, a disabled one does nothing, and the picked one is selected", () => {
    const onValueChange = vi.fn()
    render(<Controlled onValueChange={onValueChange} />)
    fireEvent.click(screen.getByRole("button", { name: "Show all" }))
    const arm = screen.getByRole("option", { name: "Arm 02" })
    expect(arm.getAttribute("aria-disabled")).toBe("true")
    fireEvent.mouseEnter(arm)
    fireEvent.click(arm)
    expect(onValueChange).not.toHaveBeenCalled()
    const drone = screen.getByRole("option", { name: "Drone" })
    fireEvent.mouseEnter(drone)
    expect(box().getAttribute("aria-activedescendant")).toBe(drone.id)
    fireEvent.click(drone)
    expect(onValueChange).toHaveBeenCalledWith("drone")
    fireEvent.click(screen.getByRole("button", { name: "Show all" }))
    expect(screen.getByRole("option", { name: "Drone" }).getAttribute("aria-selected")).toBe("true")
  })

  it("the clear button appears with text, empties the value and the query, and focuses the field", () => {
    const onValueChange = vi.fn()
    const onQueryChange = vi.fn()
    render(<Controlled value="dog" onValueChange={onValueChange} onQueryChange={onQueryChange} />)
    const clear = screen.getByRole("button", { name: "Clear" })
    fireEvent.click(clear)
    expect(onValueChange).toHaveBeenCalledWith(undefined)
    expect(onQueryChange).toHaveBeenLastCalledWith("")
    expect((box() as HTMLInputElement).value).toBe("")
    expect(document.activeElement).toBe(box())
    expect(screen.queryByRole("button", { name: "Clear" })).toBeNull()
  })

  it("debounces onQueryChange while typing, and clearing cancels the pending call", () => {
    vi.useFakeTimers()
    const onQueryChange = vi.fn()
    render(<Controlled filter={false} debounce={300} onQueryChange={onQueryChange} />)
    fireEvent.change(box(), { target: { value: "d" } })
    fireEvent.change(box(), { target: { value: "dr" } })
    expect((box() as HTMLInputElement).value).toBe("dr")
    expect(onQueryChange).not.toHaveBeenCalled()
    act(() => vi.advanceTimersByTime(300))
    expect(onQueryChange).toHaveBeenCalledTimes(1)
    expect(onQueryChange).toHaveBeenCalledWith("dr")
    fireEvent.change(box(), { target: { value: "dro" } })
    fireEvent.click(screen.getByRole("button", { name: "Clear" }))
    act(() => vi.advanceTimersByTime(300))
    expect(onQueryChange.mock.calls.map((c) => c[0])).toEqual(["dr", ""])
  })

  it("with filter off, shows the options as given; while loading with none, says it is searching", () => {
    const { rerender } = render(<Autocomplete aria-label="Robot" options={options} filter={false} />)
    fireEvent.change(box(), { target: { value: "zzz" } })
    expect(names()).toHaveLength(4)
    rerender(<Autocomplete aria-label="Robot" options={[]} filter={false} loading />)
    expect(screen.getByText("Searching…")).toBeTruthy()
    expect(screen.getByRole("status", { name: "Searching" })).toBeTruthy()
  })

  it("names the list Suggestions when the field has no aria-label", () => {
    render(<Autocomplete options={options} />)
    fireEvent.keyDown(screen.getByRole("combobox"), { key: "ArrowDown" })
    expect(
      within(screen.getByRole("dialog", { name: "Suggestions" })).getByRole("listbox", { name: "Suggestions" }),
    ).toBeTruthy()
  })

  it("disabled: no clear button, no list, and the chevron is off", () => {
    render(<Controlled value="dog" disabled />)
    expect((box() as HTMLInputElement).disabled).toBe(true)
    expect(screen.queryByRole("button", { name: "Clear" })).toBeNull()
    expect((screen.getByRole("button", { name: "Show all" }) as HTMLButtonElement).disabled).toBe(true)
  })

  it("inside a Field, takes the label, the error and its description", () => {
    render(
      <Field label="Robot" error="Pick a robot">
        <Autocomplete options={options} showTrigger={false} clearable={false} />
      </Field>,
    )
    const input = screen.getByRole("combobox", { name: "Robot" })
    expect(input.getAttribute("aria-invalid")).toBe("true")
    expect(document.getElementById(input.getAttribute("aria-describedby")!)?.textContent).toContain("Pick a robot")
    expect(screen.queryByRole("button")).toBeNull()
  })
})
