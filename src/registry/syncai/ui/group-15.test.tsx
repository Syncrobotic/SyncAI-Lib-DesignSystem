import * as React from "react";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { ProjectSwitcher, type SwitcherProject } from "./project-switcher";
import { ScopePicker, boundScopes, groupScopes } from "./scope-picker";

const SCOPES = [
  { value: "devices:read", label: "Read devices" },
  { value: "devices:write", label: "Change devices" },
  { value: "webhooks:read", label: "Read webhooks" },
  { value: "members:manage", label: "Manage people" },
];
const HELD = ["devices:read", "devices:write", "webhooks:read"];

function Scopes({ initial, allowAll }: { initial: string[] | null; allowAll?: boolean }) {
  const [value, setValue] = React.useState(initial);
  return (
    <>
      <ScopePicker
        legend="What it may do"
        scopes={SCOPES}
        allowedScopes={HELD}
        allowAll={allowAll}
        value={value}
        onValueChange={setValue}
        resourceLabels={{ devices: "Devices", webhooks: "Webhooks", members: "Members" }}
      />
      <output>{JSON.stringify(value)}</output>
    </>
  );
}

describe("ScopePicker", () => {
  it("groups by the part before the colon and keeps scopes the viewer lacks out of reach", () => {
    expect(groupScopes(SCOPES).map((g) => g.resource)).toEqual(["devices", "webhooks", "members"]);
    expect(boundScopes(["devices:read", "members:manage"], HELD)).toEqual(["devices:read"]);
    expect(boundScopes(null, HELD)).toBeNull();

    render(<Scopes initial={["devices:read"]} />);
    const manage = screen.getByRole("checkbox", { name: "Manage people" });
    expect(manage).toBeDisabled();
    expect(manage).toHaveAccessibleDescription("members:manage Not in your own permissions, so you cannot grant it.");
    expect(screen.getByRole("checkbox", { name: "Members" })).toBeDisabled();
    expect(screen.getByText("1 scope selected")).toBeInTheDocument();
  });

  it("picks and drops a whole group from its box, showing the mixed state between", () => {
    render(<Scopes initial={["devices:read"]} />);
    const devices = screen.getByRole("checkbox", { name: "Devices" });
    expect(devices).toHaveAttribute("data-state", "indeterminate");
    fireEvent.click(devices);
    expect(screen.getByText('["devices:read","devices:write"]')).toBeInTheDocument();
    expect(within(screen.getByRole("group", { name: "Devices" })).getByText("2/2")).toBeInTheDocument();
    fireEvent.click(devices);
    expect(screen.getByText("[]")).toBeInTheDocument();
    expect(screen.getByText("0 scopes selected")).toBeInTheDocument();
  });

  it("offers all, including future ones, as null and brings the list back", () => {
    render(<Scopes initial={["webhooks:read"]} allowAll />);
    fireEvent.click(screen.getByRole("radio", { name: "All, including future ones" }));
    expect(screen.getByText("null")).toBeInTheDocument();
    expect(screen.queryByRole("checkbox")).toBeNull();
    fireEvent.click(screen.getByRole("radio", { name: "Only these" }));
    expect(screen.getByText('["webhooks:read"]')).toBeInTheDocument();
  });
});

const PROJECTS: SwitcherProject[] = [
  { id: "tpe", name: "Taipei DC", detail: "Warehouse" },
  { id: "khh", name: "Kaohsiung Port", detail: "Yard" },
  { id: "tch", name: "Taichung Plant" },
];

describe("ProjectSwitcher", () => {
  it("shows recent first, filters as you type, and switches with Enter", () => {
    const onSelect = vi.fn();
    const onCreate = vi.fn();
    render(
      <ProjectSwitcher
        projects={PROJECTS}
        current={PROJECTS[0]}
        recent={[PROJECTS[1]]}
        onSelect={onSelect}
        onCreate={onCreate}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Switch project: Taipei DC" }));
    expect(screen.getByRole("group", { name: "Recent" })).toBeInTheDocument();
    expect(screen.getByRole("option", { name: /New project/ })).toBeInTheDocument();

    const input = screen.getByRole("textbox", { name: "Search projects" });
    fireEvent.change(input, { target: { value: "tai" } });
    expect(screen.queryByRole("group", { name: "Recent" })).toBeNull();
    expect(screen.getAllByRole("option").map((o) => o.textContent)).toEqual([
      expect.stringContaining("Taipei DC"),
      expect.stringContaining("Taichung Plant"),
      expect.stringContaining("New project"),
    ]);
    fireEvent.keyDown(input, { key: "ArrowDown" });
    fireEvent.keyDown(input, { key: "Enter" });
    expect(onSelect).toHaveBeenCalledWith(PROJECTS[2]);
    expect(screen.queryByRole("textbox", { name: "Search projects" })).toBeNull();
  });

  it("leaves a server search to the caller and says when nothing matches", () => {
    const onSearchChange = vi.fn();
    render(
      <ProjectSwitcher
        projects={[]}
        current={PROJECTS[0]}
        onSelect={() => {}}
        search="zzz"
        onSearchChange={onSearchChange}
        loading
        defaultOpen
      />,
    );
    expect(screen.getByText("No projects match")).toBeInTheDocument();
    fireEvent.change(screen.getByRole("textbox", { name: "Search projects" }), { target: { value: "zz" } });
    expect(onSearchChange).toHaveBeenCalledWith("zz");
  });
});
