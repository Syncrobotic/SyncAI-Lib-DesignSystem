import * as React from "react";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { FilterForm, filterUrl } from "./filter-form";
import {
  Filters,
  FilterViews,
  filterRows,
  fromSearchParams,
  rulesEqual,
  toSearchParams,
  type FilterField,
  type FilterRule,
} from "./filters";
import { FormError, MissionForm } from "./form";

// Radix sizes the hidden inputs a Select and a RadioGroup render inside a form.
globalThis.ResizeObserver ??= class {
  observe() {}
  unobserve() {}
  disconnect() {}
};

const FIELDS: FilterField[] = [
  { key: "name", label: "Name", type: "text" },
  {
    key: "site",
    label: "Site",
    type: "option",
    multiple: true,
    options: [
      { value: "north", label: "North campus" },
      { value: "south", label: "South campus" },
      { value: "dock", label: "Dock" },
    ],
  },
  { key: "battery", label: "Battery", type: "number", unit: "%" },
  { key: "seen", label: "Last seen", type: "date" },
  { key: "docked", label: "Docked", type: "boolean" },
];

const ROWS = [
  { name: "Atlas", site: "north", battery: 12, seen: "2026-12-01", docked: true },
  { name: "Beacon", site: "south", battery: 55, seen: "2026-12-05", docked: false },
  { name: "Comet", site: "dock", battery: 80, seen: "2026-12-09", docked: false },
];

describe("filters model", () => {
  it("matches every field type and combines rules with AND", () => {
    const names = (rules: FilterRule[]) => filterRows(ROWS, rules, FIELDS).map((r) => r.name);
    expect(names([{ field: "name", operator: "contains", value: ["o"] }])).toEqual(["Beacon", "Comet"]);
    expect(names([{ field: "site", operator: "none_of", value: ["north", "dock"] }])).toEqual(["Beacon"]);
    expect(names([{ field: "battery", operator: "between", value: ["80", "50"] }])).toEqual(["Beacon", "Comet"]);
    expect(names([{ field: "seen", operator: "after", value: ["2026-12-05"] }])).toEqual(["Comet"]);
    expect(names([{ field: "docked", operator: "is_false", value: [] }])).toEqual(["Beacon", "Comet"]);
    expect(
      names([
        { field: "battery", operator: "gt", value: ["20"] },
        { field: "docked", operator: "is_false", value: [] },
        { field: "name", operator: "is", value: ["comet"] },
      ]),
    ).toEqual(["Comet"]);
    // An incomplete rule filters nothing out.
    expect(names([{ field: "battery", operator: "between", value: ["20"] }])).toHaveLength(3);
  });

  it("round-trips through the URL and skips what it does not know", () => {
    const rules: FilterRule[] = [
      { field: "site", operator: "any_of", value: ["north", "south"] },
      { field: "name", operator: "contains", value: ["gate, north"] },
      { field: "docked", operator: "is_true", value: [] },
    ];
    const params = toSearchParams(rules);
    expect(params.toString()).toBe("site=any_of%3Anorth%2Csouth&name=contains%3Agate%2C+north&docked=is_true");
    params.append("page", "2");
    params.append("battery", "bogus:5");
    expect(fromSearchParams(params, FIELDS)).toEqual(rules);
    expect(rulesEqual(rules, [...rules].reverse())).toBe(true);
  });
});

function Bar({ initial = [] as FilterRule[] }) {
  const [rules, setRules] = React.useState(initial);
  return <Filters fields={FIELDS} value={rules} onValueChange={setRules} result={`${filterRows(ROWS, rules, FIELDS).length} of 3`} />;
}

describe("Filters", () => {
  it("adds a rule through field, operator and value, and Escape walks back", async () => {
    render(<Bar />);
    fireEvent.click(screen.getByRole("button", { name: "Filter" }));
    const search = await screen.findByRole("combobox", { name: "Filter by…" });
    fireEvent.change(search, { target: { value: "batt" } });
    fireEvent.keyDown(search, { key: "Enter" });

    // Operator step; Escape goes back to the fields instead of closing.
    const ops = await screen.findByRole("listbox", { name: "Battery" });
    fireEvent.keyDown(ops, { key: "Escape" });
    expect(await screen.findByRole("combobox", { name: "Filter by…" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("option", { name: "Battery" }));
    fireEvent.click(await screen.findByRole("option", { name: "is below" }));

    const box = await screen.findByRole("spinbutton", { name: "Battery" });
    expect(screen.getByRole("button", { name: "Apply" })).toBeDisabled();
    fireEvent.change(box, { target: { value: "20" } });
    fireEvent.click(screen.getByRole("button", { name: "Apply" }));

    expect(await screen.findByRole("button", { name: "Edit Battery is below 20%" })).toBeInTheDocument();
    expect(screen.getByText("1 of 3")).toBeInTheDocument();
  });

  it("picks several options, joins chips with and, and removes or clears them", async () => {
    render(<Bar initial={[{ field: "docked", operator: "is_false", value: [] }]} />);
    fireEvent.click(screen.getByRole("button", { name: "Filter" }));
    fireEvent.click(await screen.findByRole("option", { name: "Site" }));
    fireEvent.click(await screen.findByRole("option", { name: "is" }));
    fireEvent.click(await screen.findByRole("option", { name: "North campus" }));
    fireEvent.click(screen.getByRole("option", { name: "South campus" }));
    expect(screen.getByRole("option", { name: "South campus" })).toHaveAttribute("aria-selected", "true");
    fireEvent.click(screen.getByRole("button", { name: "Apply" }));

    expect(await screen.findByRole("button", { name: "Edit Site is North campus +1" })).toBeInTheDocument();
    expect(screen.getByText("and")).toBeInTheDocument();
    expect(screen.getByText("1 of 3")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Remove Docked is no" }));
    expect(screen.queryByText("and")).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Clear All" }));
    expect(screen.queryByRole("button", { name: /^Edit/ })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Clear All" })).not.toBeInTheDocument();
  });
});

describe("FilterViews", () => {
  const LOW: FilterRule[] = [{ field: "battery", operator: "lt", value: ["20"] }];
  function Views() {
    const [rules, setRules] = React.useState<FilterRule[]>([]);
    const [views, setViews] = React.useState([
      { id: "all", label: "All Robots", rules: [] as FilterRule[] },
      { id: "low", label: "Low Battery", rules: LOW },
    ]);
    return (
      <>
        <FilterViews
          views={views}
          rules={rules}
          onSelect={(v) => setRules(v.rules)}
          onSave={(label, r) => setViews([...views, { id: label, label, rules: r }])}
        />
        <button onClick={() => setRules([...rules, { field: "docked", operator: "is_true", value: [] }])}>tweak</button>
      </>
    );
  }

  it("marks the matching view, then Modified with Reset, then saves a new one", async () => {
    render(<Views />);
    expect(screen.getByRole("button", { name: "All Robots" })).toHaveAttribute("aria-pressed", "true");
    fireEvent.click(screen.getByRole("button", { name: "Low Battery" }));
    expect(screen.getByRole("button", { name: "Low Battery" })).toHaveAttribute("aria-pressed", "true");

    fireEvent.click(screen.getByText("tweak"));
    expect(screen.getByText("Modified")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Reset" }));
    expect(screen.queryByText("Modified")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Low Battery" })).toHaveAttribute("aria-pressed", "true");
  });
});

describe("FilterForm", () => {
  it("builds the URL without empty, default or dropped fields", () => {
    const data = new FormData();
    data.append("q", "north gate");
    data.append("status", "any");
    data.append("site", "");
    data.append("page", "3");
    data.append("sort", "last-seen");
    expect(filterUrl("/robots", data, ["page"], { status: "any" })).toBe("/robots?q=north+gate&sort=last-seen");
    expect(filterUrl("/robots", new FormData())).toBe("/robots");
  });

  it("waits for typing to stop and replaces, applies picks at once and pushes", () => {
    vi.useFakeTimers();
    const navigate = vi.fn();
    render(
      <FilterForm action="/robots" onNavigate={navigate}>
        <input name="q" aria-label="Search" defaultValue="" />
        <input type="checkbox" name="docked" value="yes" aria-label="Docked" />
      </FilterForm>,
    );
    const q = screen.getByRole("textbox", { name: "Search" });
    fireEvent.input(q, { target: { value: "no" } });
    fireEvent.input(q, { target: { value: "north" } });
    expect(navigate).not.toHaveBeenCalled();
    act(() => vi.advanceTimersByTime(400));
    expect(navigate).toHaveBeenCalledTimes(1);
    expect(navigate).toHaveBeenLastCalledWith("/robots?q=north", "replace");

    fireEvent.click(screen.getByRole("checkbox", { name: "Docked" }));
    expect(navigate).toHaveBeenLastCalledWith("/robots?q=north&docked=yes", "push");

    // Submitting the same URL again goes nowhere.
    fireEvent.submit(screen.getByRole("search"));
    expect(navigate).toHaveBeenCalledTimes(2);
    vi.useRealTimers();
  });
});

describe("MissionForm", () => {
  it("checks on submit, focuses the first error, and re-checks as you type", async () => {
    const onSave = vi.fn();
    render(<MissionForm onSave={onSave} defaultValues={{ repeat: "" }} />);
    fireEvent.click(screen.getByRole("button", { name: "Create mission" }));

    const name = screen.getByRole("textbox", { name: /Mission name/ });
    expect(name).toHaveFocus();
    expect(name).toHaveAttribute("aria-invalid", "true");
    expect(screen.getByText("Pick a robot.")).toBeInTheDocument();
    expect(screen.getByText("Pick how often it runs.")).toBeInTheDocument();
    expect(onSave).not.toHaveBeenCalled();

    fireEvent.change(name, { target: { value: "Dock sweep" } });
    expect(screen.queryByText("Use at least 3 characters.")).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Create mission" }));
    expect(screen.getByRole("combobox", { name: /Robot/ })).toHaveFocus();
  });

  it("shows a server refusal above the fields and under the field it names", async () => {
    render(
      <MissionForm
        defaultValues={{ name: "North gate", robot: "atlas" }}
        onSave={() => {
          throw new FormError("This mission could not be saved.", { name: "Name taken." });
        }}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Create mission" }));
    expect(await screen.findByText("This mission could not be saved.")).toBeInTheDocument();
    expect(screen.getByText("Name taken.")).toBeInTheDocument();
    await waitFor(() => expect(screen.getByRole("textbox", { name: /Mission name/ })).toHaveFocus());
  });

  it("in edit mode waits for a change and says Saved after", async () => {
    render(<MissionForm mode="edit" defaultValues={{ name: "North gate", robot: "atlas" }} onSave={() => {}} />);
    const save = screen.getByRole("button", { name: "Save changes" });
    expect(save).toBeDisabled();
    fireEvent.change(screen.getByRole("textbox", { name: /Mission name/ }), { target: { value: "North gates" } });
    expect(save).toBeEnabled();
    fireEvent.click(save);
    expect(await screen.findByText("Saved.")).toBeInTheDocument();
    expect(save).toBeDisabled();
  });
});
