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

  it("marks a required field in its own red, which the error does not change", () => {
    const { container, rerender } = render(
      <Field id="name" label="節點名稱" required>
        <Input {...fieldControlProps("name")} />
      </Field>,
    );
    const mark = container.querySelector('[data-slot="field-required"]');
    expect(mark).toHaveTextContent("*");
    expect(mark).toHaveClass("text-[color:var(--in-required-fg)]");

    // 「這欄要填」和「這欄填錯了」是兩件事，所以星號不跟著 error 變色 ——
    // 錯誤本來就由邊框和底下那行訊息負責說。
    rerender(
      <Field id="name" label="節點名稱" required error="名稱不能空白。">
        <Input {...fieldControlProps("name", { error: "名稱不能空白。" })} />
      </Field>,
    );
    const after = container.querySelector('[data-slot="field-required"]');
    expect(after).toHaveClass("text-[color:var(--in-required-fg)]");
    expect(after).not.toHaveClass("text-[color:var(--in-error)]");
  });

  it("writes the optional mark, and lets the caller say it in its own language", () => {
    const { container, rerender } = render(
      <Field id="nick" label="暱稱" marker="optional">
        <Input {...fieldControlProps("nick")} />
      </Field>,
    );
    expect(container.querySelector('[data-slot="field-optional"]')).toHaveTextContent("(optional)");

    rerender(
      <Field id="nick" label="暱稱" marker="optional" optionalLabel="（選填）">
        <Input {...fieldControlProps("nick")} />
      </Field>,
    );
    expect(container.querySelector('[data-slot="field-optional"]')).toHaveTextContent("（選填）");
  });

  it("keeps the info mark out of the accessibility tree", () => {
    const { container } = render(
      <Field id="zone" label="區域" marker="info" hint="跨區部署會增加延遲。">
        <Input {...fieldControlProps("zone", { hint: "跨區部署會增加延遲。" })} />
      </Field>,
    );
    // 圖示承諾的就是底下那行提示，而提示已經透過 aria-describedby 念出來了。
    // 圖示再報一次名字，讀螢幕的人會聽到同一件事兩遍。
    expect(container.querySelector('[data-slot="field-info"]')).toHaveAttribute("aria-hidden", "true");
    expect(screen.getByLabelText("區域")).toHaveAttribute("aria-describedby", "zone-help");
  });

  it("shows one mark at a time — marker wins over the required shorthand", () => {
    const { container } = render(
      <Field id="nick" label="暱稱" required marker="optional">
        <Input {...fieldControlProps("nick")} />
      </Field>,
    );
    expect(container.querySelector('[data-slot="field-optional"]')).toBeInTheDocument();
    expect(container.querySelector('[data-slot="field-required"]')).not.toBeInTheDocument();
  });

  it("writes the error in the required red and leaves --in-error to the border", () => {
    render(
      <Field id="name" label="節點名稱" error="名稱不能空白。">
        <Input {...fieldControlProps("name", { error: "名稱不能空白。" })} />
      </Field>,
    );
    const message = screen.getByRole("alert");
    expect(message).toHaveClass("text-[color:var(--in-required-fg)]");
    expect(message).not.toHaveClass("text-[color:var(--in-error)]");
  });

  it("greys the label, its mark and the hint when disabled", () => {
    const { container } = render(
      <Field id="name" label="節點名稱" required hint="建立後仍可修改。" disabled>
        <Input disabled {...fieldControlProps("name", { hint: "建立後仍可修改。" })} />
      </Field>,
    );
    expect(container.querySelector('[data-slot="field-label"]')).toHaveClass("text-(--text-disabled)");
    // 星號不另外上色，跟著標籤的灰。
    expect(container.querySelector('[data-slot="field-required"]')).not.toHaveClass(
      "text-[color:var(--in-required-fg)]",
    );
    expect(screen.getByText("建立後仍可修改。")).toHaveClass("text-(--text-disabled)");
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
