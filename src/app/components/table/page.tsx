"use client";

import * as React from "react";
import { MoreVertical } from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/registry/syncai/ui/table";
import { Checkbox } from "@/registry/syncai/ui/checkbox";
import { Switch } from "@/registry/syncai/ui/switch";
import { BrandScope } from "@/components/components/brand-tabs";
import { PreviewPanel, ShowcaseSection } from "@/components/components/showcase-section";
import { PropsTable } from "@/components/components/props-table";
import { Reveal } from "@/components/motion/reveal";

function RowActions({
  label = "更多操作",
  onClick,
}: {
  label?: string;
  onClick?: React.MouseEventHandler;
}) {
  return (
    <button
      type="button"
      tabIndex={-1}
      aria-label={label}
      onClick={onClick}
      className="inline-flex size-7 items-center justify-center rounded text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
    >
      <MoreVertical className="size-4" aria-hidden="true" />
    </button>
  );
}

/* --------------------------------------- 01. Sizing --------------------------------------- */

const sizingRows = [
  { label: "Core Service Alpha", value: "0.0.1-stable" },
  { label: "Edge Relay Beta", value: "1.2.0-beta" },
];

function SizingTable({ compact, statusVariant }: { compact?: boolean; statusVariant?: boolean }) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead compact={compact}>{statusVariant ? "ID" : "Label"}</TableHead>
          <TableHead compact={compact}>{statusVariant ? "Status" : "Value"}</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {/* Two rows, not the file's one: with a single row there is no rule
            between rows to see, and the divider is the whole point of the
            density comparison. */}
        {sizingRows.map((row) => (
          <TableRow key={row.label}>
            <TableCell compact={compact}>{row.label}</TableCell>
            {/* 278:3178 carries on the light card too, so the casing
                belongs to the compact row rather than to the dark variant — it
                was reading 0.0.1-stable on light against 0.0.1-STABLE on dark. */}
            <TableCell compact={compact} className={compact ? "" : undefined}>
              {row.value}
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

function SizingDemo({ statusVariant }: { statusVariant?: boolean }) {
  return (
    <div className="flex w-full flex-col gap-6">
      <div className="flex flex-col gap-3">
        <p className="font-sans text-xs font-bold tracking-[1.2px] text-muted-foreground">Standard</p>
        <SizingTable />
      </div>
      <div className="flex flex-col gap-3">
        <p className="font-sans text-xs font-bold tracking-[1.2px] text-muted-foreground">Compact</p>
        <SizingTable compact statusVariant={statusVariant} />
      </div>
    </div>
  );
}

/* --------------------------------------- 02. Actions --------------------------------------- */

function ActionsDemo() {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>ID</TableHead>
          <TableHead align="right">Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        <TableRow>
          <TableCell>NODE-882</TableCell>
          <TableCell align="right">
            <RowActions />
          </TableCell>
        </TableRow>
        <TableRow selected>
          <TableCell>NODE-882</TableCell>
          <TableCell align="right">
            <RowActions />
          </TableCell>
        </TableRow>
      </TableBody>
    </Table>
  );
}

/* -------------------------------------- 03. Selection -------------------------------------- */

const selectionIds = ["NODE-882", "NODE-882", "NODE-882", "NODE-882"];

// Mirrors the Checkbox page's Table Integration: the row itself is the click
// target, which is what a full-width hover tint promises, and selection is real
// state rather than four rows frozen in a pose. The checkbox and the action
// button stop the click bubbling — the checkbox already toggles through its own
// handler, so letting it bubble too would toggle twice and cancel out.
function SelectionDemo() {
  const [selected, setSelected] = React.useState([false, true, true, true]);
  const toggle = (index: number) =>
    setSelected((prev) => prev.map((v, i) => (i === index ? !v : v)));

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead aria-label="選取全部" />
          <TableHead>ID</TableHead>
          <TableHead align="right">Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {selectionIds.map((id, index) => (
          <TableRow
            key={index}
            selected={selected[index]}
            className="cursor-pointer"
            onClick={() => toggle(index)}
          >
            <TableCell>
              <Checkbox
                checked={selected[index]}
                onCheckedChange={() => toggle(index)}
                onClick={(event) => event.stopPropagation()}
                aria-label={`選取第 ${index + 1} 列`}
              />
            </TableCell>
            <TableCell>{id}</TableCell>
            <TableCell align="right">
              <RowActions onClick={(event) => event.stopPropagation()} />
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

/* ---------------------------------------- 04. Switch ---------------------------------------- */

// No `selected` here: the tinted row in 506:12200-12215 is the hover fill, not
// a selected one — the same reading the Checkbox page settled on. Leaving it on
// the row froze one row in a hover it never leaves.
function WebhookRow({ on }: { on?: boolean }) {
  return (
    <TableRow>
      <TableCell>
        <Switch defaultChecked={on} aria-label="啟用 Webhook" />
      </TableCell>
      <TableCell>生產環境告警</TableCell>
      <TableCell className="overflow-hidden text-ellipsis">https://api.mya...</TableCell>
      <TableCell align="right">
        <RowActions />
      </TableCell>
    </TableRow>
  );
}

function SwitchDemo() {
  return (
    // Left to size themselves these four columns overran the panel by 67px and
    // cut the Actions header off. 506:12201-12204 divides the row 77/114/133/48
    // of 372, but those are the file's widths for its own 398px table and its
    // Actions cell is narrower than the word it holds — Figma does not clip, so
    // the mock hides the problem. Measured here, the headers need 43/132/59/94
    // of the 375 available, which fits. So the split keeps every header legible
    // and gives the slack to the name column, leaving the URL — already an
    // elided sample — to truncate rather than push the row wider.
    <Table className="table-fixed">
      <colgroup>
        <col className="w-[21%]" />
        <col className="w-[36%]" />
        <col className="w-[18%]" />
        <col className="w-[25%]" />
      </colgroup>
      <TableHeader>
        <TableRow>
          <TableHead aria-label="啟用狀態" />
          <TableHead>Webhook 名稱</TableHead>
          <TableHead>URL</TableHead>
          <TableHead align="right">Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        <WebhookRow />
        <WebhookRow on />
        <WebhookRow />
        <WebhookRow />
      </TableBody>
    </Table>
  );
}

/* ----------------------------------- 05. Column Sorting ----------------------------------- */

const sortingRows = [
  { id: "NODE-882", first: 56, second: 234 },
  { id: "NODE-885", first: 76, second: 145 },
];

const sortColumns = ["Unsorted", "Value", "Value"] as const;
const sortKeys = ["id", "first", "second"] as const;

// One column sorts at a time. Each header used to keep its own state, with the
// row order taken from whichever column sat leftmost among those not unsorted —
// so clicking any other column moved its arrow but not the rows, and a column
// you came back to resumed mid-cycle instead of starting fresh. That is what
// made the first click or two look dead.
//
// Now the state is a single {column, direction}: clicking the sorted column
// advances it ascending → descending → unsorted, and clicking any other column
// takes the sort over, starting ascending. Every click changes the order.
type Sort = { index: number; direction: "asc" | "desc" } | null;

function ColumnSortingDemo() {
  const [sort, setSort] = React.useState<Sort>({ index: 1, direction: "desc" });
  const cycle = (index: number) =>
    setSort((prev) => {
      if (!prev || prev.index !== index) return { index, direction: "asc" };
      return prev.direction === "asc" ? { index, direction: "desc" } : null;
    });

  // The rows actually reorder, so the affordance is not just decoration: the
  // first column sorts on id and the other two on their own number.
  const rows = React.useMemo(() => {
    if (!sort) return sortingRows;
    const key = sortKeys[sort.index];
    const dir = sort.direction === "asc" ? 1 : -1;
    return [...sortingRows].sort((a, b) => (a[key] > b[key] ? dir : a[key] < b[key] ? -dir : 0));
  }, [sort]);

  return (
    <Table>
      <TableHeader>
        <TableRow>
          {sortColumns.map((label, index) => (
            <TableHead
              key={index}
              sortable
              sorted={sort?.index === index ? sort.direction : false}
              onSort={() => cycle(index)}
            >
              {label}
            </TableHead>
          ))}
        </TableRow>
      </TableHeader>
      <TableBody>
        {rows.map((row) => (
          <TableRow key={row.id}>
            <TableCell>{row.id}</TableCell>
            <TableCell>{row.first}</TableCell>
            <TableCell>{row.second}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

/* --------------------------------------------- Page --------------------------------------------- */

export default function TablePage() {
  return (
    <div className="flex flex-col gap-16 pt-8">
      {/* Page header */}
      <Reveal>
        <header className="flex flex-col gap-5">
          <h1 className="font-brand text-[64px]/[1.1] font-black tracking-[2px] text-(--fc-page-title)">Table</h1>
          <p className="text-base leading-[1.6] text-(--fc-body)">
            Table 是在極有限的螢幕空間內，結構化地呈現大量同質多維數據的傳統型容器，遵循數據為本、線條克制、對齊嚴謹的原則，透過極其低調的物理外殼將介面噪音降至最低，幫助需要長時間凝視螢幕的專業用戶快速識別數據異常、降低眼部疲勞。
          </p>
        </header>
      </Reveal>

      {/* Brand switcher + the previews it re-themes */}
      <BrandScope>
        <div className="flex flex-col gap-32">
          <Reveal>
            <ShowcaseSection
              title="01. Sizing"
              code={`<Table>\n  <TableHeader>\n    <TableRow>\n      <TableHead>Label</TableHead>\n      <TableHead>Value</TableHead>\n    </TableRow>\n  </TableHeader>\n  <TableBody>\n    <TableRow>\n      <TableCell>Core Service Alpha</TableCell>\n      <TableCell>0.0.1-stable</TableCell>\n    </TableRow>\n  </TableBody>\n</Table>\n\n{/* Pass compact to TableHead/TableCell for a denser row height */}`}
            >
              <PreviewPanel className="flex-col items-stretch">
                <SizingDemo />
              </PreviewPanel>
              <PreviewPanel dark className="flex-col items-stretch">
                <SizingDemo statusVariant />
              </PreviewPanel>
            </ShowcaseSection>
          </Reveal>

          <Reveal>
            <ShowcaseSection
              title="02. Actions"
              code={`<Table>\n  <TableHeader>\n    <TableRow>\n      <TableHead>ID</TableHead>\n      <TableHead align="right">Actions</TableHead>\n    </TableRow>\n  </TableHeader>\n  <TableBody>\n    <TableRow>\n      <TableCell>NODE-882</TableCell>\n      <TableCell align="right">\n        <RowActions />\n      </TableCell>\n    </TableRow>\n    <TableRow selected>...</TableRow>\n  </TableBody>\n</Table>`}
            >
              <PreviewPanel className="flex-col items-stretch">
                <ActionsDemo />
              </PreviewPanel>
              <PreviewPanel dark className="flex-col items-stretch">
                <ActionsDemo />
              </PreviewPanel>
            </ShowcaseSection>
          </Reveal>

          <Reveal>
            <ShowcaseSection
              title="03. Selection"
              code={`<TableRow selected={row.selected}>\n  <TableCell>\n    <Checkbox defaultChecked={row.selected} />\n  </TableCell>\n  <TableCell>{row.id}</TableCell>\n  <TableCell align="right">\n    <RowActions />\n  </TableCell>\n</TableRow>`}
            >
              <PreviewPanel className="flex-col items-stretch">
                <SelectionDemo />
              </PreviewPanel>
              <PreviewPanel dark className="flex-col items-stretch">
                <SelectionDemo />
              </PreviewPanel>
            </ShowcaseSection>
          </Reveal>

          <Reveal>
            <ShowcaseSection
              title="04. Switch"
              code={`<TableRow selected={webhook.enabled}>\n  <TableCell>\n    <Switch defaultChecked={webhook.enabled} />\n  </TableCell>\n  <TableCell>{webhook.name}</TableCell>\n  <TableCell>{webhook.url}</TableCell>\n  <TableCell align="right">\n    <RowActions />\n  </TableCell>\n</TableRow>`}
            >
              <PreviewPanel className="flex-col items-stretch">
                <SwitchDemo />
              </PreviewPanel>
              <PreviewPanel dark className="flex-col items-stretch">
                <SwitchDemo />
              </PreviewPanel>
            </ShowcaseSection>
          </Reveal>

          <Reveal>
            <ShowcaseSection
              title="05. Column Sorting"
              code={`<TableHead sortable sorted={false}>Unsorted</TableHead>\n<TableHead sortable sorted="desc">Value</TableHead>\n<TableHead sortable sorted="asc">Value</TableHead>`}
            >
              <PreviewPanel className="flex-col items-stretch">
                <ColumnSortingDemo />
              </PreviewPanel>
              <PreviewPanel dark className="flex-col items-stretch">
                <ColumnSortingDemo />
              </PreviewPanel>
            </ShowcaseSection>
          </Reveal>
        </div>
      </BrandScope>

      <Reveal>
        <PropsTable of={["Table", "TableBody", "TableRow", "TableHead", "TableCell"]} />
      </Reveal>
    </div>
  );
}
