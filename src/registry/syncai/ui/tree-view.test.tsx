import { render, screen, fireEvent } from "@testing-library/react";
import { TreeView, type TreeViewNode } from "./tree-view";

const data: TreeViewNode[] = [
  {
    id: "src",
    label: "src",
    type: "folder",
    children: [
      { id: "a", label: "Alpha.tsx", type: "file", size: "1kb" },
      { id: "b", label: "Beta.tsx", type: "file", size: "2kb" },
    ],
  },
  { id: "readme", label: "README.md", type: "file" },
];

describe("TreeView", () => {
  it("renders a semantic tree with data-slot markers, hiding collapsed children", () => {
    render(<TreeView data={data} />);
    expect(screen.getByRole("tree")).toHaveAttribute("data-slot", "tree-view");
    expect(screen.getByText("src").closest('[data-slot="tree-item"]')).toBeInTheDocument();
    expect(screen.getByText("README.md")).toBeInTheDocument();
    expect(screen.queryByText("Alpha.tsx")).not.toBeInTheDocument();
  });

  it("expands a folder on click to reveal its children", () => {
    render(<TreeView data={data} />);
    fireEvent.click(screen.getByText("src"));
    expect(screen.getByText("Alpha.tsx")).toBeInTheDocument();
    expect(screen.getByText("src").closest('[data-slot="tree-item"]')).toHaveAttribute("aria-expanded", "true");
  });

  it("starts expanded when the id is in defaultExpandedIds", () => {
    render(<TreeView data={data} defaultExpandedIds={["src"]} />);
    expect(screen.getByText("Alpha.tsx")).toBeInTheDocument();
  });

  it("highlights the selected row and calls onSelectedIdChange", () => {
    const onSelectedIdChange = vi.fn();
    render(<TreeView data={data} onSelectedIdChange={onSelectedIdChange} />);
    fireEvent.click(screen.getByText("README.md"));
    expect(onSelectedIdChange).toHaveBeenCalledWith("readme");
    expect(screen.getByText("README.md").closest('[data-slot="tree-item"]')).toHaveAttribute(
      "data-state",
      "selected",
    );
  });

  it("shows folder/file icons and byte-size labels only when showIcons is set", () => {
    const { rerender } = render(
      <TreeView data={data} defaultExpandedIds={["src"]} showIcons />,
    );
    expect(screen.getByText("1kb")).toBeInTheDocument();
    expect(screen.getByText("Alpha.tsx").closest('[data-slot="tree-item"]')?.querySelector("svg")).toBeInTheDocument();

    rerender(<TreeView data={data} defaultExpandedIds={["src"]} showIcons={false} />);
    expect(screen.queryByText("1kb")).not.toBeInTheDocument();
  });

  it("renders a checkbox per row when checkable, and cascades check state to descendants", () => {
    render(<TreeView data={data} checkable defaultExpandedIds={["src"]} />);
    const srcCheckbox = screen.getByRole("checkbox", { name: "選取 src" });
    expect(srcCheckbox).toHaveAttribute("data-state", "unchecked");

    fireEvent.click(srcCheckbox);
    expect(screen.getByRole("checkbox", { name: "選取 Alpha.tsx" })).toHaveAttribute("data-state", "checked");
    expect(screen.getByRole("checkbox", { name: "選取 Beta.tsx" })).toHaveAttribute("data-state", "checked");
    expect(srcCheckbox).toHaveAttribute("data-state", "checked");
  });

  it("marks a folder indeterminate when only some descendants are checked", () => {
    render(<TreeView data={data} checkable defaultExpandedIds={["src"]} defaultCheckedIds={["a"]} />);
    expect(screen.getByRole("checkbox", { name: "選取 src" })).toHaveAttribute("data-state", "indeterminate");
  });

  it("unchecking a checked folder clears all of its descendants", () => {
    render(
      <TreeView data={data} checkable defaultExpandedIds={["src"]} defaultCheckedIds={["a", "b", "src"]} />,
    );
    fireEvent.click(screen.getByRole("checkbox", { name: "選取 src" }));
    expect(screen.getByRole("checkbox", { name: "選取 Alpha.tsx" })).toHaveAttribute("data-state", "unchecked");
    expect(screen.getByRole("checkbox", { name: "選取 Beta.tsx" })).toHaveAttribute("data-state", "unchecked");
  });

  it("moves the roving tabindex focus with ArrowDown/ArrowUp", () => {
    render(<TreeView data={data} />);
    const src = screen.getByText("src").closest('[data-slot="tree-item"]') as HTMLElement;
    const readme = screen.getByText("README.md").closest('[data-slot="tree-item"]') as HTMLElement;
    expect(src).toHaveAttribute("tabindex", "0");
    expect(readme).toHaveAttribute("tabindex", "-1");

    fireEvent.keyDown(src, { key: "ArrowDown" });
    expect(readme).toHaveAttribute("tabindex", "0");

    fireEvent.keyDown(readme, { key: "ArrowUp" });
    expect(src).toHaveAttribute("tabindex", "0");
  });

  it("expands a folder with ArrowRight and collapses it with ArrowLeft", () => {
    render(<TreeView data={data} />);
    const src = screen.getByText("src").closest('[data-slot="tree-item"]') as HTMLElement;

    fireEvent.keyDown(src, { key: "ArrowRight" });
    expect(screen.getByText("Alpha.tsx")).toBeInTheDocument();

    fireEvent.keyDown(src, { key: "ArrowLeft" });
    expect(screen.queryByText("Alpha.tsx")).not.toBeInTheDocument();
  });
});
