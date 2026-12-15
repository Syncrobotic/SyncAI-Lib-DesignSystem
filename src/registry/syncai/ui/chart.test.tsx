import { render, screen } from "@testing-library/react";
import { ChartState } from "./chart";

describe("ChartState", () => {
  it("announces an empty chart politely, with its title and description", () => {
    render(<ChartState state="empty" title="暫無數據" description="請選擇時間範圍以查看圖表" />);
    const status = screen.getByRole("status");
    expect(status).toHaveAttribute("data-state", "empty");
    expect(status).toHaveTextContent("暫無數據");
    expect(status).toHaveTextContent("請選擇時間範圍以查看圖表");
  });

  it("announces a failed load as an alert and renders its action", () => {
    render(<ChartState state="error" title="數據載入失敗" action={<button type="button">重新載入</button>} />);
    expect(screen.getByRole("alert")).toHaveAttribute("data-state", "error");
    expect(screen.getByRole("button", { name: "重新載入" })).toBeInTheDocument();
  });
});
