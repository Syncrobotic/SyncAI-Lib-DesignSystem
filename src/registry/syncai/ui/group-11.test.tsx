import * as React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { AllOrSomeField } from "./all-or-some-field";
import { Checkbox } from "./checkbox";
import { ChoiceField, FieldSet } from "./choice-field";
import { QuotaField, formatQuota } from "./quota-field";

const OPTIONS = [
  { value: "vision", label: "Vision" },
  { value: "speech", label: "Speech" },
];

function AllOrSome({ initial }: { initial: string[] | null }) {
  const [value, setValue] = React.useState(initial);
  return (
    <>
      <AllOrSomeField legend="Modules" options={OPTIONS} value={value} onValueChange={setValue} />
      <output>{JSON.stringify(value)}</output>
    </>
  );
}

function Quota({ initial, used }: { initial: number | null; used?: number }) {
  const [value, setValue] = React.useState(initial);
  return (
    <>
      <QuotaField legend="Seats" value={value} onValueChange={setValue} used={used} max={20} />
      <output>{JSON.stringify(value)}</output>
    </>
  );
}

describe("ChoiceField", () => {
  it("names the control by its label, describes it, and toggles from anywhere on the row", () => {
    render(
      <FieldSet legend="Status" hint="Pick any.">
        <ChoiceField label="Docked" description="At the charger" trailing={2} control={<Checkbox />} />
      </FieldSet>,
    );
    const box = screen.getByRole("checkbox", { name: "Docked" });
    expect(box).toHaveAccessibleDescription("At the charger");
    fireEvent.click(screen.getByText("At the charger"));
    expect(box).toHaveAttribute("data-state", "checked");
    expect(screen.getByRole("group", { name: "Status" })).toHaveAccessibleDescription("Pick any.");
  });
});

describe("AllOrSomeField", () => {
  it("keeps a full list as a list, and brings it back after a trip to All", () => {
    render(<AllOrSome initial={["vision"]} />);
    fireEvent.click(screen.getByRole("checkbox", { name: "Speech" }));
    expect(screen.getByText('["vision","speech"]')).toBeInTheDocument();
    fireEvent.click(screen.getByRole("radio", { name: "All, including future ones" }));
    expect(screen.getByText("null")).toBeInTheDocument();
    expect(screen.queryByRole("checkbox")).toBeNull();
    fireEvent.click(screen.getByRole("radio", { name: "Only these" }));
    expect(screen.getByText('["vision","speech"]')).toBeInTheDocument();
  });

  it("says nothing is included when the list is empty", () => {
    render(<AllOrSome initial={[]} />);
    expect(screen.getByText("None picked: nothing is included.")).toBeInTheDocument();
  });
});

describe("QuotaField", () => {
  it("keeps the last number across Unlimited, and an emptied box sends nothing", () => {
    render(<Quota initial={10} />);
    const box = screen.getByRole("textbox", { name: "Limit" });
    fireEvent.change(box, { target: { value: "" } });
    expect(screen.getByText("10")).toBeInTheDocument();
    fireEvent.blur(box);
    expect(box).toHaveValue("10");
    fireEvent.change(box, { target: { value: "99" } });
    expect(screen.getByText("20")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("switch", { name: "Unlimited" }));
    expect(screen.getByText("null")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("switch", { name: "Unlimited" }));
    expect(screen.getByText("20")).toBeInTheDocument();
  });

  it("steps with the buttons, stops at zero and warns when over the limit", () => {
    render(<Quota initial={1} used={3} />);
    expect(screen.getByText("3 in use, over the limit of 1. Nothing new can be added.")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Decrease" }));
    expect(screen.getByText("0")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Decrease" })).toBeDisabled();
  });

  it("formats a limit", () => {
    expect(formatQuota(null)).toBe("Unlimited");
    expect(formatQuota(1200, "en", "devices")).toBe("1,200 devices");
  });
});
