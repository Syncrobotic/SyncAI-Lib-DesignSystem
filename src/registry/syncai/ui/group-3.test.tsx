import { fireEvent, render, screen } from "@testing-library/react";
import { Alarm } from "./alarm";
import { ContextMenu, ContextMenuContent, ContextMenuItem, ContextMenuShortcut, ContextMenuTrigger } from "./context-menu";
import { GroupedListRow, GroupedListSection } from "./grouped-list";
import { InputGroup, InputGroupButton, InputGroupInput } from "./input-group";
import { Item } from "./item";

describe("Alarm", () => {
  it("offers Acknowledge until the alarm is acknowledged", () => {
    const onAcknowledge = vi.fn();
    const { rerender } = render(
      <Alarm severity="critical" time="14:32" title="E-stop" onAcknowledge={onAcknowledge} />,
    );
    // the severity is said in words, not only in colour
    expect(screen.getByText("Critical")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Acknowledge" }));
    expect(onAcknowledge).toHaveBeenCalledOnce();

    rerender(<Alarm severity="critical" state="acknowledged" time="14:32" title="E-stop" onAcknowledge={onAcknowledge} />);
    expect(screen.queryByRole("button", { name: "Acknowledge" })).toBeNull();
  });
});

describe("ContextMenu", () => {
  it("opens on right-click and runs an item", () => {
    const onSelect = vi.fn();
    render(
      <ContextMenu>
        <ContextMenuTrigger>target</ContextMenuTrigger>
        <ContextMenuContent>
          <ContextMenuItem onSelect={onSelect}>
            Edit
            <ContextMenuShortcut>E</ContextMenuShortcut>
          </ContextMenuItem>
        </ContextMenuContent>
      </ContextMenu>,
    );
    expect(screen.queryByRole("menu")).toBeNull();
    fireEvent.contextMenu(screen.getByText("target"));
    fireEvent.click(screen.getByRole("menuitem", { name: /Edit/ }));
    expect(onSelect).toHaveBeenCalledOnce();
  });
});

describe("InputGroup", () => {
  it("keeps its buttons from submitting the form around it", () => {
    const onSubmit = vi.fn((e: React.FormEvent) => e.preventDefault());
    render(
      <form onSubmit={onSubmit}>
        <InputGroup>
          <InputGroupInput aria-label="q" />
          <InputGroupButton aria-label="clear" />
        </InputGroup>
      </form>,
    );
    fireEvent.click(screen.getByRole("button", { name: "clear" }));
    expect(onSubmit).not.toHaveBeenCalled();
  });
});

describe("Item", () => {
  it("becomes the link it is given, keeping its content", () => {
    render(
      <Item asChild>
        <a href="/missions/7">Night patrol</a>
      </Item>,
    );
    const link = screen.getByRole("link", { name: "Night patrol" });
    expect(link).toHaveAttribute("data-slot", "item");
  });
});

describe("GroupedList", () => {
  it("labels each group's list with its heading and fills a link row", () => {
    render(
      <GroupedListSection label="Account">
        <GroupedListRow asChild title="Preferences" meta="Language">
          <a href="/settings" />
        </GroupedListRow>
      </GroupedListSection>,
    );
    expect(screen.getByRole("region", { name: "Account" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Preferences/ })).toHaveAttribute("href", "/settings");
  });
});
