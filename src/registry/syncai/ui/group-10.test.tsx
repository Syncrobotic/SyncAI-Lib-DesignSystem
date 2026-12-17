import { act, fireEvent, render, screen } from "@testing-library/react";
import { InlineEdit } from "./inline-edit";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "./input-otp";
import { PhoneInput, isPhoneValid } from "./phone-input";

beforeAll(() => {
  // input-otp measures itself and the country list scrolls; jsdom has none of these.
  vi.stubGlobal(
    "ResizeObserver",
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  );
  document.elementFromPoint ??= () => null;
  Element.prototype.scrollIntoView ??= () => {};
});
afterAll(() => vi.unstubAllGlobals());

describe("InlineEdit", () => {
  it("opens on click, saves the trimmed text once on Enter, and gives focus back", () => {
    const onChange = vi.fn();
    render(<InlineEdit value="Night shift" onChange={onChange} label="Rename dataset" />);
    const button = screen.getByRole("button", { name: "Night shift", description: "Rename dataset" });
    fireEvent.click(button);
    const field = screen.getByRole("textbox", { name: "Rename dataset" });
    fireEvent.change(field, { target: { value: "  Day shift " } });
    fireEvent.keyDown(field, { key: "Enter" });
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenCalledWith("Day shift");
    expect(document.activeElement).toBe(screen.getByRole("button"));
  });

  it("puts the text back on Esc, and saves nothing empty or unchanged", () => {
    const onChange = vi.fn();
    render(<InlineEdit value="Night shift" onChange={onChange} label="Rename dataset" />);
    fireEvent.keyDown(screen.getByRole("button"), { key: "F2" });
    fireEvent.change(screen.getByRole("textbox"), { target: { value: "Other" } });
    fireEvent.keyDown(screen.getByRole("textbox"), { key: "Escape" });
    fireEvent.click(screen.getByRole("button"));
    fireEvent.change(screen.getByRole("textbox"), { target: { value: "   " } });
    fireEvent.blur(screen.getByRole("textbox"));
    fireEvent.click(screen.getByRole("button"));
    fireEvent.blur(screen.getByRole("textbox"));
    expect(onChange).not.toHaveBeenCalled();
    expect(screen.getByRole("button")).toHaveTextContent("Night shift");
  });

  it("takes Enter as a new line when multiline and saves on Ctrl+Enter, empty included", () => {
    const onChange = vi.fn();
    render(<InlineEdit multiline value="Check the dock" onChange={onChange} label="Edit note" />);
    fireEvent.click(screen.getByRole("button"));
    const field = screen.getByRole("textbox");
    fireEvent.keyDown(field, { key: "Enter" });
    expect(onChange).not.toHaveBeenCalled();
    fireEvent.change(field, { target: { value: "" } });
    fireEvent.keyDown(field, { key: "Enter", ctrlKey: true });
    expect(onChange).toHaveBeenCalledWith("");
  });
});

describe("InputOTP", () => {
  it("draws what the one input holds, a dot per character when masked", () => {
    const { container, rerender } = render(
      <InputOTP maxLength={4} value="12" onChange={() => {}} aria-label="PIN">
        <InputOTPGroup>
          {[0, 1, 2, 3].map((i) => (
            <InputOTPSlot key={i} index={i} />
          ))}
        </InputOTPGroup>
      </InputOTP>,
    );
    const slots = container.querySelectorAll("[data-slot=input-otp-slot]");
    expect(slots).toHaveLength(4);
    expect(slots[0]).toHaveTextContent("1");
    expect(screen.getByLabelText("PIN")).toHaveAttribute("autocomplete", "one-time-code");
    rerender(
      <InputOTP mask maxLength={4} value="12" onChange={() => {}} aria-label="PIN">
        <InputOTPGroup>
          {[0, 1, 2, 3].map((i) => (
            <InputOTPSlot key={i} index={i} />
          ))}
        </InputOTPGroup>
      </InputOTP>,
    );
    expect(container.querySelectorAll("[data-slot=input-otp-slot]")[0]).toHaveTextContent("");
  });
});

describe("PhoneInput", () => {
  it("formats as typed and reports E.164", () => {
    const onValueChange = vi.fn();
    render(<PhoneInput onValueChange={onValueChange} />);
    const box = screen.getByRole("textbox", { name: "Phone number" });
    act(() => {
      fireEvent.change(box, { target: { value: "0912345678" } });
    });
    expect(box).toHaveValue("0912 345 678");
    expect(onValueChange).toHaveBeenLastCalledWith("+886912345678", "TW");
    expect(isPhoneValid("+886912345678")).toBe(true);
    expect(isPhoneValid("+88691234")).toBe(false);
    expect(isPhoneValid(undefined)).toBe(false);
  });

  it("shows a stored number in its own country, and a Field's label names the box", () => {
    render(
      <>
        <label htmlFor="call">On-call phone</label>
        <PhoneInput id="call" value="+81312345678" />
      </>,
    );
    expect(screen.getByRole("textbox", { name: "On-call phone" })).toHaveValue("03-1234-5678");
    expect(screen.getByRole("button", { name: "Country" })).toHaveTextContent("+81");
  });

  it("finds a country by name, code or dial code and switches the number to it", () => {
    const onValueChange = vi.fn();
    render(<PhoneInput value="+886912345678" onValueChange={onValueChange} />);
    fireEvent.click(screen.getByRole("button", { name: "Country" }));
    const search = screen.getByRole("combobox", { name: "Search country or code" });
    fireEvent.change(search, { target: { value: "+81" } });
    expect(screen.getAllByRole("option").map((o) => o.textContent)).toEqual(["🇯🇵Japan+81"]);
    fireEvent.change(search, { target: { value: "nowhere" } });
    expect(screen.queryAllByRole("option")).toHaveLength(0);
    expect(screen.getByText("No country found")).toBeInTheDocument();
    fireEvent.change(search, { target: { value: "jap" } });
    fireEvent.keyDown(search, { key: "Enter" });
    expect(screen.getByRole("button", { name: "Country" })).toHaveTextContent("+81");
    expect(onValueChange).toHaveBeenLastCalledWith(expect.stringMatching(/^\+81/), "JP");
  });

  it("takes the digit before a space the formatter put in when Backspace lands on it", () => {
    render(<PhoneInput value="+886912345678" />);
    const box = screen.getByRole("textbox");
    act(() => {
      fireEvent.change(box, { target: { value: "0912 345678" } });
    });
    expect(box).toHaveValue("0912 345 67");
  });
});
