import { render, screen } from "@testing-library/react";
import {
  Sidebar,
  SidebarHeader,
  SidebarBrand,
  SidebarToggle,
  SidebarNav,
  SidebarSection,
  SidebarGroup,
  SidebarNestedItem,
  SidebarFooter,
  SidebarAction,
  SidebarUser,
} from "./sidebar";

function Demo({ collapsed }: { collapsed?: boolean }) {
  return (
    <Sidebar collapsed={collapsed} data-testid="sidebar">
      <SidebarHeader>
        <SidebarBrand title="Components" version="v1.0.4-alpha" />
        <SidebarToggle />
      </SidebarHeader>
      <SidebarNav>
        <SidebarSection label="FOUNDATIONS">
          <SidebarGroup label="基礎元素" />
        </SidebarSection>
        <SidebarSection label="COMPONENTS">
          <SidebarGroup label="導航" active defaultOpen>
            <SidebarNestedItem>Top Bar</SidebarNestedItem>
            <SidebarNestedItem active>Sidebar</SidebarNestedItem>
          </SidebarGroup>
        </SidebarSection>
      </SidebarNav>
      <SidebarFooter>
        <SidebarAction href="#">View GitHub</SidebarAction>
        <SidebarUser name="Demo User" role="資訊部主管" />
      </SidebarFooter>
    </Sidebar>
  );
}

describe("Sidebar", () => {
  it("renders the shell with data-slot markers", () => {
    render(<Demo />);
    const root = screen.getByTestId("sidebar");
    expect(root).toHaveAttribute("data-slot", "sidebar");
    expect(root.querySelector('[data-slot="sidebar-header"]')).toBeInTheDocument();
    expect(root.querySelector('[data-slot="sidebar-nav"]')).toBeInTheDocument();
    expect(root.querySelector('[data-slot="sidebar-footer"]')).toBeInTheDocument();
  });

  it("shows brand text, section labels and nested items when expanded", () => {
    render(<Demo />);
    expect(screen.getByText("Components")).toBeInTheDocument();
    expect(screen.getByText("v1.0.4-alpha")).toBeInTheDocument();
    expect(screen.getByText("FOUNDATIONS")).toBeInTheDocument();
    expect(screen.getByText("Top Bar")).toBeInTheDocument();
    expect(screen.getByText("Sidebar")).toBeInTheDocument();
    expect(screen.getByText("View GitHub")).toBeInTheDocument();
  });

  it("marks the active group and nested item with aria-current/data-state", () => {
    render(<Demo />);
    const activeGroup = screen.getByText("導航").closest('[data-slot="sidebar-group"]');
    expect(activeGroup).toHaveAttribute("data-state", "active");
    expect(screen.getByText("Sidebar")).toHaveAttribute("aria-current", "page");
    expect(screen.getByText("Top Bar")).not.toHaveAttribute("aria-current");
  });

  it("collapses to a fixed rail width and hides text labels", () => {
    render(<Demo collapsed />);
    const root = screen.getByTestId("sidebar");
    expect(root).toHaveAttribute("data-collapsed", "true");
    expect(root).toHaveClass("w-[72px]");
    expect(screen.queryByText("Components")).not.toBeInTheDocument();
    expect(screen.queryByText("FOUNDATIONS")).not.toBeInTheDocument();
    expect(screen.queryByText("Top Bar")).not.toBeInTheDocument();
    expect(screen.queryByText("View GitHub")).not.toBeInTheDocument();
  });

  it("still renders SidebarUser's avatar slot without the name/role text when collapsed", () => {
    render(
      <Sidebar collapsed>
        <SidebarFooter>
          <SidebarUser name="Demo User" avatar={<span data-testid="avatar" />} />
        </SidebarFooter>
      </Sidebar>,
    );
    expect(screen.getByTestId("avatar")).toBeInTheDocument();
    expect(screen.queryByText("Demo User")).not.toBeInTheDocument();
  });

  it("toggles the aria-label and rendered icon based on collapsed state", () => {
    const { rerender } = render(<Demo />);
    expect(screen.getByRole("button", { name: "收合側邊欄" })).toBeInTheDocument();
    rerender(<Demo collapsed />);
    expect(screen.getByRole("button", { name: "展開側邊欄" })).toBeInTheDocument();
  });
});
