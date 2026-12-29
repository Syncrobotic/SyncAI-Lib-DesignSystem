// What a product relies on from PhoneInput: the number formatted as you type, an E.164 value with its country, a
// pasted international number switching the country, and a country list it can limit.
import { cleanup, fireEvent, render, screen } from "@testing-library/react"
import { afterEach, describe, expect, it, vi } from "vitest"
import { Field } from "@/registry/syncrobotic/ui/field"
import { isPhoneValid, PhoneInput } from "@/registry/syncrobotic/ui/phone-input"

afterEach(cleanup)

const box = () => screen.getByRole("textbox", { name: "Phone number" }) as HTMLInputElement
const country = () => screen.getByRole("combobox", { name: "Country" })

describe("PhoneInput", () => {
  it("in a Field, the label names the number box, not the country (WCAG 2.5.3)", () => {
    render(
      <Field label="On-call phone">
        <PhoneInput />
      </Field>,
    )
    const number = screen.getByRole("textbox", { name: "On-call phone" })
    expect(document.querySelectorAll(`[id="${number.id}"]`)).toHaveLength(1)
    expect(country().id).not.toBe(number.id)
  })
  it("formats as you type and reports E.164 with the country", () => {
    const onValueChange = vi.fn()
    render(<PhoneInput onValueChange={onValueChange} />)
    expect(country().textContent).toContain("+886")
    fireEvent.change(box(), { target: { value: "0912345678" } })
    expect(box().value).toBe("0912 345 678")
    expect(onValueChange).toHaveBeenLastCalledWith("+886912345678", "TW")
  })

  it("reports no value while the number is still too short to be one", () => {
    const onValueChange = vi.fn()
    render(<PhoneInput onValueChange={onValueChange} />)
    fireEvent.change(box(), { target: { value: "0" } })
    expect(onValueChange).toHaveBeenLastCalledWith(undefined, "TW")
  })

  it("an international number switches the country and shows the national form", () => {
    const onValueChange = vi.fn()
    render(<PhoneInput onValueChange={onValueChange} />)
    fireEvent.change(box(), { target: { value: " +1 415 555 2671" } })
    expect(onValueChange).toHaveBeenLastCalledWith("+14155552671", "US")
    expect(box().value).toBe("(415) 555-2671")
    expect(country().textContent).toContain("+1")
  })

  it("starts from an E.164 value, in its own country", () => {
    render(<PhoneInput value="+442071838750" />)
    expect(box().value).toBe("020 7183 8750")
    expect(country().textContent).toContain("+44")
  })

  it("choosing another country reads the typed digits again for it", () => {
    const onValueChange = vi.fn()
    render(<PhoneInput onValueChange={onValueChange} countryOptions={["TW", "JP"]} />)
    fireEvent.change(box(), { target: { value: "0312345678" } })
    fireEvent.keyDown(country(), { key: "Enter" })
    expect(screen.getAllByRole("option").map((o) => o.textContent)).toEqual(["🇯🇵Japan+81", "🇹🇼Taiwan+886"])
    fireEvent.click(screen.getByRole("option", { name: /Japan/ }))
    expect(country().textContent).toContain("+81")
    expect(onValueChange).toHaveBeenLastCalledWith("+81312345678", "JP")
  })

  it("names its countries in the locale's language", () => {
    render(<PhoneInput locale="ja" countryOptions={["JP"]} />)
    fireEvent.keyDown(country(), { key: "Enter" })
    expect(screen.getByRole("option").textContent).toContain("日本")
  })

  it("read-only stays readable but locks the number and the country", () => {
    render(<PhoneInput value="+886912345678" readOnly />)
    expect(box().readOnly).toBe(true)
    expect(box().disabled).toBe(false)
    expect((country() as HTMLButtonElement).disabled).toBe(true)
  })

  it("disabled turns off both parts", () => {
    render(<PhoneInput disabled aria-label="On-call phone" placeholder="Number" />)
    const input = screen.getByRole("textbox", { name: "On-call phone" }) as HTMLInputElement
    expect(input.disabled).toBe(true)
    expect(input.placeholder).toBe("Number")
    expect((country() as HTMLButtonElement).disabled).toBe(true)
  })
})

describe("isPhoneValid", () => {
  it("is true only for a complete, valid number", () => {
    expect(isPhoneValid("+886912345678")).toBe(true)
    expect(isPhoneValid("+8869123")).toBe(false)
    expect(isPhoneValid("not a number")).toBe(false)
    expect(isPhoneValid(undefined)).toBe(false)
    expect(isPhoneValid("")).toBe(false)
  })
})
