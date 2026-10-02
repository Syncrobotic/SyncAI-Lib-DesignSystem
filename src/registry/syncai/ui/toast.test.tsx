import { render, screen, fireEvent } from "@testing-library/react";
import {
  Toast,
  ToastAction,
  ToastActions,
  ToastBody,
  ToastDescription,
  ToastDismiss,
  ToastIcon,
  ToastMain,
  ToastProvider,
  ToastTitle,
  ToastViewport,
} from "./toast";

/* 顏色與對比是在真的瀏覽器裡量的（jsdom 不跑 cascade）；這裡擋的是另一種壞法：
 * 兩顆按鈕的語意被寫錯，或是強弱階層接錯變體。 */

function Card({
  variant = "warning",
  children,
  onOpenChange,
}: {
  variant?: "info" | "success" | "warning" | "error" | "neutral" | "simple";
  children: React.ReactNode;
  onOpenChange?: (open: boolean) => void;
}) {
  return (
    <ToastProvider duration={Infinity}>
      <Toast variant={variant} open onOpenChange={onOpenChange}>
        <ToastMain>
          <ToastIcon />
          <ToastBody>
            <ToastTitle>已刪除 12 個檔案</ToastTitle>
            <ToastDescription>可以在離開這一頁之前復原。</ToastDescription>
            {children}
          </ToastBody>
        </ToastMain>
      </Toast>
      <ToastViewport />
    </ToastProvider>
  );
}

describe("ToastAction", () => {
  it("is outlined unless told otherwise, so one button needs no decision", () => {
    render(
      <Card>
        <ToastActions>
          <ToastAction altText="復原">復原</ToastAction>
        </ToastActions>
      </Card>,
    );
    expect(screen.getByRole("button", { name: "復原" })).toHaveAttribute("data-tone", "outline");
  });

  it("fills with the card's own semantic colour, not a colour of its own", () => {
    const { rerender } = render(
      <Card variant="warning">
        <ToastActions>
          <ToastAction altText="復原" tone="solid">
            復原
          </ToastAction>
        </ToastActions>
      </Card>,
    );
    expect(screen.getByRole("button", { name: "復原" }).className).toContain("--semantic-warning-fill");

    rerender(
      <Card variant="error">
        <ToastActions>
          <ToastAction altText="重試" tone="solid">
            重試
          </ToastAction>
        </ToastActions>
      </Card>,
    );
    expect(screen.getByRole("button", { name: "重試" }).className).toContain("--semantic-error-fill");
  });

  it("takes its fill from the inverted chip when there is no semantic colour", () => {
    render(
      <ToastProvider duration={Infinity}>
        <Toast variant="simple" open>
          <ToastDescription>訊息已送出</ToastDescription>
          <ToastAction altText="復原" tone="solid">
            復原
          </ToastAction>
        </Toast>
        <ToastViewport />
      </ToastProvider>,
    );
    expect(screen.getByRole("button", { name: "復原" }).className).toContain("--toast-simple-fg");
  });
});

describe("ToastDismiss", () => {
  it("closes the toast rather than announcing itself as an action", () => {
    const onOpenChange = vi.fn();
    render(
      <Card onOpenChange={onOpenChange}>
        <ToastActions>
          <ToastAction altText="復原" tone="solid">
            復原
          </ToastAction>
          <ToastDismiss>略過</ToastDismiss>
        </ToastActions>
      </Card>,
    );
    const dismiss = screen.getByRole("button", { name: "略過" });
    expect(dismiss).toHaveAttribute("data-slot", "toast-dismiss");
    // Radix's Action carries the alt text an Action needs; a Close must not,
    // or assistive tech reads "dismiss" out as a pending task.
    expect(dismiss).not.toHaveAttribute("altText");

    fireEvent.click(dismiss);
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it("lays its buttons out in one row under the message", () => {
    const { container } = render(
      <Card>
        <ToastActions>
          <ToastAction altText="復原" tone="solid">
            復原
          </ToastAction>
          <ToastDismiss>略過</ToastDismiss>
        </ToastActions>
      </Card>,
    );
    const row = container.querySelector("[data-slot=toast-actions]");
    expect(row).toBeTruthy();
    // inside the body, below the description — not in the card's outer row,
    // which belongs to the close.
    expect(row?.closest("[data-slot=toast-body]")).toBeTruthy();
    expect(row?.children).toHaveLength(2);
  });
});
