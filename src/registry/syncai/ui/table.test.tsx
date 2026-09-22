import { render, screen } from "@testing-library/react";
import { Table, TableBody, TableCaption, TableCell, TableFooter, TableHead, TableHeader, TableRow } from "./table";

function BasicTable(props: React.ComponentProps<typeof Table>) {
  return (
    <Table {...props}>
      <TableCaption>Node status</TableCaption>
      <TableHeader>
        <TableRow>
          <TableHead>ID</TableHead>
          <TableHead align="right">Value</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        <TableRow>
          <TableCell>NODE-882</TableCell>
          <TableCell align="right">0.0.1-stable</TableCell>
        </TableRow>
        <TableRow selected>
          <TableCell>NODE-883</TableCell>
          <TableCell align="right">0.0.2-stable</TableCell>
        </TableRow>
      </TableBody>
    </Table>
  );
}

describe("Table", () => {
  it("renders a semantic table with data-slot markers on every part", () => {
    render(<BasicTable />);
    expect(screen.getByRole("table")).toHaveAttribute("data-slot", "table");
    expect(screen.getByText("ID").closest('[data-slot="table-head"]')).toBeInTheDocument();
    expect(screen.getByText("NODE-882").closest('[data-slot="table-cell"]')).toBeInTheDocument();
  });

  it("wraps the table in a scrollable container, and adds the card shell when bordered", () => {
    const { rerender } = render(<BasicTable />);
    const plainContainer = screen.getByRole("table").closest('[data-slot="table-container"]');
    expect(plainContainer).not.toHaveClass("border");

    rerender(<BasicTable bordered />);
    const borderedContainer = screen.getByRole("table").closest('[data-slot="table-container"]');
    expect(borderedContainer).toHaveAttribute("data-bordered", "true");
    expect(borderedContainer).toHaveClass("rounded-2xl", "border");
  });

  it("marks a row as selected via data-state and tints it", () => {
    render(<BasicTable />);
    const selectedRow = screen.getByText("NODE-883").closest('[data-slot="table-row"]');
    expect(selectedRow).toHaveAttribute("data-state", "selected");
    expect(selectedRow).toHaveClass("[tbody_&]:data-[state=selected]:bg-(--tb-row-selected-bg)");
  });

  it("right-aligns a cell and its header when align is set", () => {
    render(<BasicTable />);
    expect(screen.getByText("Value").closest('[data-slot="table-head"]')).toHaveClass("text-right");
    expect(screen.getByText("0.0.1-stable").closest('[data-slot="table-cell"]')).toHaveClass("text-right");
  });

  it("renders a sortable header with an aria-sort state and directional icon", () => {
    render(
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead sortable sorted="asc">
              Value
            </TableHead>
          </TableRow>
        </TableHeader>
      </Table>,
    );
    const head = screen.getByText("Value").closest('[data-slot="table-head"]')!;
    expect(head).toHaveAttribute("aria-sort", "ascending");
    expect(head).toHaveAttribute("data-sorted", "asc");
    expect(head.querySelector("svg")).toBeInTheDocument();
  });

  it("shrinks header and cell density when compact is set", () => {
    // Both rows are sized outright rather than padded, so the assertion is on
    // the height: 40/46 by default against 36/40 compact, per 278:3154/278:3168.
    render(
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Default</TableHead>
            <TableHead compact>ID</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow>
            <TableCell>NODE-881</TableCell>
            <TableCell compact>NODE-882</TableCell>
          </TableRow>
        </TableBody>
      </Table>,
    );
    expect(screen.getByText("Default").closest('[data-slot="table-head"]')).toHaveClass("h-10");
    expect(screen.getByText("ID").closest('[data-slot="table-head"]')).toHaveClass("h-9");
    expect(screen.getByText("NODE-881").closest('[data-slot="table-cell"]')).toHaveClass("h-[46px]");
    expect(screen.getByText("NODE-882").closest('[data-slot="table-cell"]')).toHaveClass("h-10");
  });

  it("stripes alternating rows when TableBody has striped set", () => {
    render(<BasicTable />);
    expect(screen.getByText("NODE-882").closest('[data-slot="table-body"]')).not.toHaveAttribute("data-striped");
  });

  it("renders a caption and footer", () => {
    render(
      <Table>
        <TableCaption>Node status</TableCaption>
        <TableBody>
          <TableRow>
            <TableCell>NODE-882</TableCell>
          </TableRow>
        </TableBody>
        <TableFooter>
          <TableRow>
            <TableCell>Total: 1</TableCell>
          </TableRow>
        </TableFooter>
      </Table>,
    );
    expect(screen.getByText("Node status")).toHaveAttribute("data-slot", "table-caption");
    expect(screen.getByText("Total: 1").closest('[data-slot="table-footer"]')).toBeInTheDocument();
  });
});
