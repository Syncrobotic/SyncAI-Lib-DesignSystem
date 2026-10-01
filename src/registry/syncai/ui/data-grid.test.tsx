import { render, screen, fireEvent } from "@testing-library/react";
import { DataGrid, type DataGridColumn } from "./data-grid";

type Alert = { id: string; name: string; count: number };

const rows: Alert[] = [
  { id: "a", name: "人物靠近告警", count: 12 },
  { id: "b", name: "生產環境告警", count: 43 },
  { id: "c", name: "聊天嬉鬧告警", count: 234 },
  { id: "d", name: "清潔作業告警", count: 87 },
  { id: "e", name: "車輛違停告警", count: 5 },
];

const columns: DataGridColumn<Alert>[] = [
  { id: "name", header: "告警名稱", accessor: (row) => row.name },
  { id: "count", header: "次數", accessor: (row) => row.count, sortable: true, sortValue: (row) => row.count },
];

function firstBodyRowText() {
  const cells = screen.getAllByText("次數")[0].closest("table")!.querySelectorAll("tbody tr");
  return cells[0].textContent;
}

describe("DataGrid", () => {
  it("renders a data-slot marker and every row on the first page", () => {
    render(<DataGrid columns={columns} data={rows} getRowId={(r) => r.id} pageSize={10} />);
    expect(screen.getByText("人物靠近告警").closest('[data-slot="data-grid"]')).toBeInTheDocument();
    rows.forEach((row) => expect(screen.getByText(row.name)).toBeInTheDocument());
  });

  it("sorts rows ascending then descending when the sortable header is clicked", () => {
    render(<DataGrid columns={columns} data={rows} getRowId={(r) => r.id} pageSize={10} />);
    const header = screen.getByText("次數").closest('[data-slot="table-head"]')!;
    // The affordance is a button inside the cell, so that is what a click has
    // to land on; the th keeps aria-sort.
    const button = header.querySelector("button")!;

    fireEvent.click(button);
    expect(header).toHaveAttribute("aria-sort", "ascending");
    expect(firstBodyRowText()).toContain("車輛違停告警");

    fireEvent.click(button);
    expect(header).toHaveAttribute("aria-sort", "descending");
    expect(firstBodyRowText()).toContain("聊天嬉鬧告警");
  });

  it("filters rows via the search box", () => {
    render(
      <DataGrid
        columns={columns}
        data={rows}
        getRowId={(r) => r.id}
        pageSize={10}
        toolbarActions={[{ label: "新增項目" }]}
      />,
    );
    fireEvent.change(screen.getByPlaceholderText("輸入關鍵字..."), { target: { value: "生產" } });
    expect(screen.getByText("生產環境告警")).toBeInTheDocument();
    expect(screen.queryByText("人物靠近告警")).not.toBeInTheDocument();
  });

  it("searches a column that renders a rich cell, via its sortValue", () => {
    // The cell is an element, so `String(accessor(row))` is "[object Object]";
    // the column's sortValue is what carries its text.
    const rich: DataGridColumn<Alert>[] = [
      {
        id: "name",
        header: "告警名稱",
        accessor: (row) => <span>{row.name}</span>,
        sortValue: (row) => row.name,
      },
      { id: "count", header: "次數", accessor: (row) => row.count },
    ];
    render(
      <DataGrid
        columns={rich}
        data={rows}
        getRowId={(r) => r.id}
        pageSize={10}
        toolbarActions={[{ label: "新增項目" }]}
      />,
    );
    fireEvent.change(screen.getByPlaceholderText("輸入關鍵字..."), { target: { value: "生產" } });
    expect(screen.getByText("生產環境告警")).toBeInTheDocument();
    expect(screen.queryByText("人物靠近告警")).not.toBeInTheDocument();
  });

  it("selects rows via checkbox, supports select-all, and reports selection changes", () => {
    const onSelectedIdsChange = vi.fn();
    render(
      <DataGrid
        columns={columns}
        data={rows}
        getRowId={(r) => r.id}
        pageSize={10}
        selectable
        onSelectedIdsChange={onSelectedIdsChange}
      />,
    );
    fireEvent.click(screen.getByRole("checkbox", { name: "選取 a" }));
    expect(onSelectedIdsChange).toHaveBeenCalledWith(["a"]);

    fireEvent.click(screen.getByRole("checkbox", { name: "選取全部" }));
    expect(onSelectedIdsChange).toHaveBeenLastCalledWith(expect.arrayContaining(rows.map((r) => r.id)));
  });

  it("shows the contextual toolbar with a live selection count once a row is selected", () => {
    render(
      <DataGrid
        columns={columns}
        data={rows}
        getRowId={(r) => r.id}
        pageSize={10}
        selectable
        contextualActions={[{ label: "確認為警報" }]}
      />,
    );
    expect(screen.queryByText(/已選取/)).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("checkbox", { name: "選取 a" }));
    expect(screen.getByText("已選取 1 個項目")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "確認為警報" })).toBeInTheDocument();

    fireEvent.click(screen.getByText("取消"));
    expect(screen.queryByText(/已選取/)).not.toBeInTheDocument();
  });

  it("paginates rows and disables the prev/next controls at the edges", () => {
    render(<DataGrid columns={columns} data={rows} getRowId={(r) => r.id} pageSize={2} />);
    expect(screen.getByText("人物靠近告警")).toBeInTheDocument();
    expect(screen.queryByText("聊天嬉鬧告警")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "上一頁" })).toBeDisabled();

    fireEvent.click(screen.getByRole("button", { name: "2" }));
    expect(screen.getByText("聊天嬉鬧告警")).toBeInTheDocument();
    expect(screen.queryByText("人物靠近告警")).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "3" }));
    expect(screen.getByText("車輛違停告警")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "下一頁" })).toBeDisabled();
  });
});
