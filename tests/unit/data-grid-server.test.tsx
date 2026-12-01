import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react"
import {
  createPaginatedRowModel,
  createSortedRowModel,
  tableFeatures,
  useTable,
  type PaginationState,
  type SortingState,
} from "@tanstack/react-table"
import { afterEach, describe, expect, it, vi } from "vitest"
import type { ListPage, ListQuery } from "@/registry/syncrobotic/lib/list-query"
import {
  DataGrid,
  DataGridColumnHeader,
  DataGridPagination,
  DataGridTable,
  dataGridFeatures,
  type DataGridColumnDef,
} from "@/registry/syncrobotic/ui/data-grid"

// DataGrid over a server that pages and sorts (the list-query contract): the table holds one page, its count comes from
// the server's `total` through `rowCount`, and paging or sorting goes out as a new query instead of reordering rows here.

type Robot = { id: string; name: string; km: number }
const features = tableFeatures({
  ...dataGridFeatures,
  sortedRowModel: createSortedRowModel(),
  paginatedRowModel: createPaginatedRowModel(),
})
const columns: DataGridColumnDef<Robot, typeof features>[] = [
  {
    accessorKey: "name",
    header: ({ column }) => <DataGridColumnHeader column={column} title="Robot" />,
    meta: { label: "Robot" },
  },
  {
    accessorKey: "km",
    header: ({ column }) => <DataGridColumnHeader column={column} title="Odometer" />,
    meta: { align: "right", label: "Odometer" },
  },
]
const onePage: Robot[] = ["Robot Q", "Robot B", "Robot M", "Robot A", "Robot Z"].map((name, i) => ({
  id: `r${i}`,
  name,
  km: 100 + i,
}))

function ServerGrid({
  page,
  query,
  onQueryChange,
}: {
  page: ListPage<Robot>
  query: ListQuery
  onQueryChange: (q: ListQuery) => void
}) {
  const pagination: PaginationState = { pageIndex: query.page - 1, pageSize: query.limit }
  const sorting: SortingState = query.sortBy ? [{ id: query.sortBy, desc: query.order === "desc" }] : []
  const table = useTable({
    features,
    data: page.items,
    columns,
    getRowId: (r) => r.id,
    manualPagination: true,
    manualSorting: true,
    rowCount: page.total,
    state: { pagination, sorting },
    onPaginationChange: (u) => {
      const next = typeof u === "function" ? u(pagination) : u
      onQueryChange({ ...query, page: next.pageIndex + 1, limit: next.pageSize })
    },
    onSortingChange: (u) => {
      const [s] = typeof u === "function" ? u(sorting) : u
      onQueryChange({ ...query, page: 1, sortBy: s?.id, order: s ? (s.desc ? "desc" : "asc") : undefined })
    },
  })
  return (
    <DataGrid table={table}>
      <DataGridTable aria-label="Robots" />
      <DataGridPagination />
    </DataGrid>
  )
}

const flush = () => act(async () => new Promise((r) => setTimeout(r, 10)))
const names = () =>
  within(screen.getByRole("region", { name: "Robots" }))
    .getAllByRole("row")
    .slice(1)
    .map((r) => r.querySelector("td")?.textContent)

afterEach(() => {
  cleanup()
  fireEvent.pointerDown(document.body)
})

describe("DataGrid over a server's pages", () => {
  const page = { items: onePage, total: 135 }

  it("counts from the server's total and pages by asking for the next page", async () => {
    const onQueryChange = vi.fn()
    render(<ServerGrid page={page} query={{ page: 1, limit: 5 }} onQueryChange={onQueryChange} />)
    expect(screen.getByText("1–5 of 135")).toBeTruthy()
    fireEvent.click(screen.getByRole("button", { name: /next/i }))
    await flush()
    expect(onQueryChange).toHaveBeenLastCalledWith({ page: 2, limit: 5 })
    // The rows in hand stay as the server sent them until it answers.
    expect(names()).toEqual(onePage.map((r) => r.name))
  })

  it("sends a sort out as sortBy and order, back to page 1, without reordering the page here", async () => {
    const onQueryChange = vi.fn()
    render(<ServerGrid page={page} query={{ page: 4, limit: 5 }} onQueryChange={onQueryChange} />)
    expect(screen.getByText("16–20 of 135")).toBeTruthy()
    fireEvent.pointerDown(screen.getByRole("button", { name: "Robot" }), { button: 0, pointerType: "mouse" })
    await flush()
    fireEvent.click(screen.getByRole("menuitem", { name: "Ascending" }))
    await flush()
    expect(onQueryChange).toHaveBeenLastCalledWith({ page: 1, limit: 5, sortBy: "name", order: "asc" })
    expect(names()).toEqual(onePage.map((r) => r.name))
  })

  it("marks the sort the server applied from the query", () => {
    render(
      <ServerGrid page={page} query={{ page: 1, limit: 5, sortBy: "km", order: "desc" }} onQueryChange={() => {}} />,
    )
    expect(screen.getAllByRole("columnheader")[1]!.getAttribute("aria-sort")).toBe("descending")
  })
})
