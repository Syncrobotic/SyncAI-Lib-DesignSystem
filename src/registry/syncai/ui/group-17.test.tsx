import * as React from "react";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { ResponsiveTable, type ResponsiveTableColumn } from "./responsive-table";
import { Sortable, SortableHandle, SortableItem, SortablePosition } from "./sortable";

globalThis.ResizeObserver ??= class {
  observe() {}
  unobserve() {}
  disconnect() {}
};

type Robot = { id: string; name: string; site: string; state: string; missions: number };
const ROBOTS: Robot[] = [
  { id: "a", name: "Patrol dog 7F3A", site: "North gate", state: "Patrolling", missions: 1284 },
  { id: "b", name: "Courier 2B19", site: "Hall B", state: "Low battery", missions: 9876 },
];
const COLUMNS: ResponsiveTableColumn<Robot>[] = [
  { key: "name", header: "Robot", cell: (r) => r.name },
  { key: "state", header: "Status", cell: (r) => r.state, phone: "trailing" },
  { key: "site", header: "Site", cell: (r) => r.site, phone: "meta" },
  { key: "missions", header: "Missions", cell: (r) => String(r.missions), align: "end", phone: "hidden" },
];

describe("ResponsiveTable", () => {
  it("draws a named table with every column", () => {
    render(<ResponsiveTable label="Robots" layout="table" rows={ROBOTS} columns={COLUMNS} rowKey={(r) => r.id} />);
    const table = screen.getByRole("table", { name: "Robots" });
    expect(within(table).getAllByRole("columnheader").map((h) => h.textContent)).toEqual(["Robot", "Status", "Site", "Missions"]);
    expect(within(table).getByText("9876").closest("td")).toHaveClass("text-right");
    expect(screen.queryByRole("region")).toBeNull();
  });

  it("puts the title, meta and trailing columns on a phone row and leaves hidden ones out", () => {
    render(<ResponsiveTable label="Robots" layout="list" rows={ROBOTS} columns={COLUMNS} rowKey={(r) => r.id} />);
    const list = screen.getByRole("region", { name: "Robots" });
    const first = within(list).getAllByRole("listitem")[0];
    expect(first).toHaveTextContent("Patrol dog 7F3A");
    expect(first).toHaveTextContent("North gate");
    expect(first).toHaveTextContent("Patrolling");
    expect(first).not.toHaveTextContent("1284");
    expect(screen.queryByRole("table")).toBeNull();
  });

  it("opens a row from the title button in the table and the whole row on a phone, actions outside it", () => {
    const open = vi.fn();
    const { rerender } = render(
      <ResponsiveTable label="Robots" layout="table" rows={ROBOTS} columns={COLUMNS} rowKey={(r) => r.id} onRowClick={open} />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Courier 2B19" }));
    expect(open).toHaveBeenLastCalledWith(ROBOTS[1]);
    rerender(
      <ResponsiveTable
        label="Robots"
        layout="list"
        rows={ROBOTS}
        columns={COLUMNS}
        rowKey={(r) => r.id}
        onRowClick={open}
        rowActions={(r) => <button type="button">More for {r.name}</button>}
      />,
    );
    const row = screen.getByRole("button", { name: /^Patrol dog 7F3A/ });
    fireEvent.click(row);
    expect(open).toHaveBeenLastCalledWith(ROBOTS[0]);
    expect(row).not.toContainElement(screen.getByRole("button", { name: "More for Patrol dog 7F3A" }));
  });

  it("shows only the empty state without rows", () => {
    render(<ResponsiveTable label="Robots" rows={[]} columns={COLUMNS} rowKey={(r) => r.id} empty={<p>No robots yet</p>} />);
    expect(screen.getByText("No robots yet")).toBeInTheDocument();
    expect(screen.queryByRole("table")).toBeNull();
  });
});

function Waypoints({ onChange }: { onChange?: (v: string[]) => void }) {
  const [value, setValue] = React.useState(["Dock A", "North gate", "Hall B"]);
  return (
    <Sortable
      value={value}
      onValueChange={(next) => {
        setValue(next);
        onChange?.(next);
      }}
      getId={(w) => w}
      getLabel={(w) => w}
    >
      {value.map((w) => (
        <SortableItem key={w} id={w}>
          <SortableHandle label={`Move ${w}`} />
          <SortablePosition format={(n) => `Step ${n}`} />
          {w}
        </SortableItem>
      ))}
    </Sortable>
  );
}

describe("Sortable", () => {
  it("numbers the items and names each handle", () => {
    render(<Waypoints />);
    const items = screen.getAllByRole("listitem");
    expect(items.map((i) => i.textContent)).toEqual(["Step 1Dock A", "Step 2North gate", "Step 3Hall B"]);
    expect(screen.getByRole("button", { name: "Move North gate" })).toHaveAttribute("data-slot", "sortable-handle");
  });

  it("moves an item from the handle's menu and says where it went", () => {
    const onChange = vi.fn();
    render(<Waypoints onChange={onChange} />);
    fireEvent.click(screen.getByRole("button", { name: "Move Dock A" }), { detail: 1 });
    expect(screen.getByRole("menuitem", { name: "Move up" })).toHaveAttribute("data-disabled");
    fireEvent.click(screen.getByRole("menuitem", { name: "Move down" }));
    expect(onChange).toHaveBeenCalledWith(["North gate", "Dock A", "Hall B"]);
    expect(screen.getByText("Dock A moved to position 2 of 3.")).toBeInTheDocument();
  });

  it("does not open the menu on the click a keyboard lift makes", () => {
    render(<Waypoints />);
    fireEvent.click(screen.getByRole("button", { name: "Move Hall B" }), { detail: 0 });
    expect(screen.queryByRole("menu")).toBeNull();
  });
});
