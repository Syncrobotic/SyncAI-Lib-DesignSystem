import { render, screen } from "@testing-library/react";
import { Avatar, AvatarGroup } from "./avatar";

describe("Avatar", () => {
  it("renders initials fallback with default data attributes", () => {
    render(<Avatar initials="PJ" data-testid="root" />);
    const wrapper = screen.getByText("PJ").closest('[data-slot="avatar"]');
    expect(wrapper).not.toBeNull();
    const root = screen.getByTestId("root");
    expect(root).toHaveAttribute("data-size", "md");
    expect(root).toHaveAttribute("data-shape", "circle");
  });

  it("falls back to a generic icon when no image or initials are supplied", () => {
    render(<Avatar data-testid="root" />);
    const root = screen.getByTestId("root");
    expect(root.querySelector("svg")).not.toBeNull();
  });

  it("renders a custom icon fallback", () => {
    render(<Avatar icon={<span data-testid="custom-icon" />} />);
    expect(screen.getByTestId("custom-icon")).toBeInTheDocument();
  });

  it("applies size and shape variant classes", () => {
    render(<Avatar data-testid="root" size="xl" shape="square" />);
    const root = screen.getByTestId("root");
    expect(root).toHaveClass("size-16", "rounded-sm");
  });

  it("renders a status dot with the correct data-status", () => {
    render(<Avatar initials="AB" status="online" />);
    const dot = document.querySelector('[data-slot="avatar-status"]');
    expect(dot).toHaveAttribute("data-status", "online");
    expect(dot).toHaveClass("bg-(--avatar-status-online)");
  });

  it("omits the status dot when no status is supplied", () => {
    render(<Avatar initials="AB" />);
    expect(document.querySelector('[data-slot="avatar-status"]')).toBeNull();
  });

  it("merges a caller className with variant classes on the outer wrapper", () => {
    render(<Avatar initials="AB" className="mt-4" data-testid="root" />);
    const wrapper = screen.getByTestId("root").closest('[data-slot="avatar"]');
    expect(wrapper).toHaveClass("mt-4");
  });
});

describe("AvatarGroup", () => {
  it("renders all avatars when under the max", () => {
    render(
      <AvatarGroup data-testid="group">
        <Avatar initials="A" />
        <Avatar initials="B" />
      </AvatarGroup>,
    );
    expect(screen.getByText("A")).toBeInTheDocument();
    expect(screen.getByText("B")).toBeInTheDocument();
    expect(document.querySelectorAll('[data-slot="avatar"]')).toHaveLength(2);
  });

  it("collapses avatars past max into a +N overflow avatar", () => {
    render(
      <AvatarGroup max={2}>
        <Avatar initials="A" />
        <Avatar initials="B" />
        <Avatar initials="C" />
        <Avatar initials="D" />
      </AvatarGroup>,
    );
    expect(screen.getByText("A")).toBeInTheDocument();
    expect(screen.getByText("B")).toBeInTheDocument();
    expect(screen.queryByText("C")).not.toBeInTheDocument();
    expect(screen.getByText("+2")).toBeInTheDocument();
    expect(document.querySelectorAll('[data-slot="avatar"]')).toHaveLength(3);
  });
});
