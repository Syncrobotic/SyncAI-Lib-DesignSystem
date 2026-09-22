import { render, screen } from "@testing-library/react";
import { Input, Textarea } from "./input";

describe("Input", () => {
  it("renders with default data attributes", () => {
    render(<Input placeholder="請輸入內容..." />);
    const el = screen.getByPlaceholderText("請輸入內容...");
    expect(el).toHaveAttribute("data-slot", "input");
    expect(el).toHaveAttribute("type", "text");
  });

  it("supports type overrides", () => {
    render(<Input type="password" placeholder="請輸入密碼..." />);
    expect(screen.getByPlaceholderText("請輸入密碼...")).toHaveAttribute("type", "password");
  });

  it("applies invalid styling via aria-invalid", () => {
    render(<Input aria-invalid placeholder="err" />);
    expect(screen.getByPlaceholderText("err")).toHaveClass("aria-invalid:border-[color:var(--in-error)]");
  });

  it("disables the field", () => {
    render(<Input disabled placeholder="disabled" />);
    expect(screen.getByPlaceholderText("disabled")).toBeDisabled();
  });

  it("applies size variants", () => {
    render(<Input inputSize="sm" placeholder="small" />);
    expect(screen.getByPlaceholderText("small")).toHaveClass("h-8");
  });
});

describe("Textarea", () => {
  it("renders as a textarea with the input data-slot", () => {
    render(<Textarea placeholder="請輸入詳細描述..." />);
    const el = screen.getByPlaceholderText("請輸入詳細描述...");
    expect(el.tagName).toBe("TEXTAREA");
    expect(el).toHaveAttribute("data-slot", "input");
  });
});
