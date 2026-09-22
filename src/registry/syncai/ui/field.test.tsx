import { render, screen } from "@testing-library/react";
import { Field, fieldControlProps } from "./field";
import { Input } from "./input";

describe("Field", () => {
  it("labels the control and describes it with the hint", () => {
    render(
      <Field id="name" label="節點名稱" hint="建立後仍可修改。">
        <Input {...fieldControlProps("name", { hint: "建立後仍可修改。" })} />
      </Field>,
    );
    const input = screen.getByLabelText("節點名稱");
    expect(input).toHaveAttribute("aria-describedby", "name-help");
    expect(input).not.toHaveAttribute("aria-invalid");
    expect(screen.getByText("建立後仍可修改。")).toHaveAttribute("id", "name-help");
  });

  it("replaces the hint with the error rather than adding to it", () => {
    render(
      <Field id="name" label="節點名稱" hint="建立後仍可修改。" error="名稱不能空白。">
        <Input {...fieldControlProps("name", { error: "名稱不能空白。" })} />
      </Field>,
    );
    expect(screen.queryByText("建立後仍可修改。")).not.toBeInTheDocument();
    const message = screen.getByRole("alert");
    expect(message).toHaveTextContent("名稱不能空白。");
    expect(screen.getByLabelText("節點名稱")).toHaveAttribute("aria-invalid", "true");
  });

  it("marks a required field without borrowing the error colour", () => {
    const { container, rerender } = render(
      <Field id="name" label="節點名稱" required>
        <Input {...fieldControlProps("name")} />
      </Field>,
    );
    const mark = container.querySelector('[data-slot="field-required"]');
    expect(mark).toHaveTextContent("*");
    expect(mark).toHaveClass("text-[color:var(--in-label-muted-fg)]");

    // It joins the error only when there is one.
    rerender(
      <Field id="name" label="節點名稱" required error="名稱不能空白。">
        <Input {...fieldControlProps("name", { error: "名稱不能空白。" })} />
      </Field>,
    );
    expect(container.querySelector('[data-slot="field-required"]')).toHaveClass("text-[color:var(--in-error)]");
  });

  it("keeps the aria wiring when the label lives elsewhere", () => {
    render(
      <Field id="ws" error="不能空白。">
        <Input aria-label="工作區名稱" {...fieldControlProps("ws", { error: "不能空白。" })} />
      </Field>,
    );
    const input = screen.getByLabelText("工作區名稱");
    expect(input).toHaveAttribute("aria-describedby", "ws-help");
    expect(input).toHaveAttribute("aria-invalid", "true");
  });
});
