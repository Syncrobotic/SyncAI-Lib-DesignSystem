"use client";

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
import { PreviewPanel, ShowcaseSection } from "@/components/components/showcase-section";
import { Reveal } from "@/components/motion/reveal";

const brandTabs = [
  { label: "SYNCROBOTIC", active: true },
  { label: "ORBIE", active: false },
  { label: "LOCALMIND", active: false },
];

function RowActions({ label = "更多操作" }: { label?: string }) {
  return (
    <button
      type="button"
      tabIndex={-1}
      aria-label={label}
      className="inline-flex size-7 items-center justify-center rounded text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
    >
      <MoreVertical className="size-4" aria-hidden="true" />
    </button>
  );
}

/* --------------------------------------- 01. Sizing --------------------------------------- */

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
        <TableRow>
          <TableCell compact={compact}>Core Service Alpha</TableCell>
          <TableCell compact={compact} className={statusVariant ? "uppercase" : undefined}>
            0.0.1-stable
          </TableCell>
        </TableRow>
      </TableBody>
    </Table>
  );
}

function SizingDemo({ statusVariant }: { statusVariant?: boolean }) {
  return (
    <div className="flex w-full flex-col gap-6">
      <div className="flex flex-col gap-3">
        <p className="font-ui text-xs font-bold tracking-[1.2px] text-muted-foreground uppercase">Standard</p>
        <SizingTable />
      </div>
      <div className="flex flex-col gap-3">
        <p className="font-ui text-xs font-bold tracking-[1.2px] text-muted-foreground uppercase">Compact</p>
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

const selectionRows = [
  { id: "NODE-882", selected: false },
  { id: "NODE-882", selected: true },
  { id: "NODE-882", selected: true },
  { id: "NODE-882", selected: true },
];

function SelectionDemo() {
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
        {selectionRows.map((row, index) => (
          <TableRow key={index} selected={row.selected}>
            <TableCell>
              <Checkbox defaultChecked={row.selected} aria-label={`選取第 ${index + 1} 列`} />
            </TableCell>
            <TableCell>{row.id}</TableCell>
            <TableCell align="right">
              <RowActions />
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

/* ---------------------------------------- 04. Switch ---------------------------------------- */

function WebhookRow({ on }: { on?: boolean }) {
  return (
    <TableRow selected={on}>
      <TableCell>
        <Switch defaultChecked={on} aria-label="啟用 Webhook" />
      </TableCell>
      <TableCell>生產環境告警</TableCell>
      <TableCell>https://api.mya...</TableCell>
      <TableCell align="right">
        <RowActions />
      </TableCell>
    </TableRow>
  );
}

function SwitchDemo() {
  return (
    <Table>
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
      </TableBody>
    </Table>
  );
}

/* ----------------------------------- 05. Column Sorting ----------------------------------- */

const sortingRows = [
  { id: "NODE-882", first: 56, second: 234 },
  { id: "NODE-885", first: 76, second: 145 },
];

function ColumnSortingDemo() {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead sortable sorted={false}>
            Unsorted
          </TableHead>
          <TableHead sortable sorted="desc">
            Value
          </TableHead>
          <TableHead sortable sorted="asc">
            Value
          </TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {sortingRows.map((row) => (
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
          <p className="font-ui text-xs font-bold uppercase tracking-[2.4px] text-(--fc-eyebrow)">
            Components &gt; <span>Table</span>
          </p>
          <h1 className="font-brand text-6xl font-black tracking-[2px] text-(--fc-anchor-grey)">Table</h1>
          <p className="max-w-prose text-lg leading-[1.6] text-(--fc-body)">
            Table的任務是在極有限的螢幕空間內，結構化地呈現大量同質性的多維度數據，並為用戶提供絕對精準的橫向閱讀動線與高效的資料穿透力，遵循數據為本、線條克制、對齊嚴謹的原則，透過極其低調的物理外殼，將介面噪音降至最低，幫助需要長時間凝視螢幕的用戶快速識別數據異常、降低眼部視覺疲勞。
          </p>
        </header>
      </Reveal>

      {/* Brand switcher */}
      <div className="inline-flex w-fit items-start rounded-[8px] border border-(--neutral-200) bg-(--neutral-100) p-[5px]">
        {brandTabs.map((tab) => (
          <span
            key={tab.label}
            className={`rounded-[4px] px-6 py-2 font-ui text-xs font-bold tracking-[1.2px] uppercase ${
              tab.active
                ? "border-b-2 border-(--fc-eyebrow) bg-primary/10 text-(--fc-eyebrow)"
                : "text-(--neutral-400)"
            }`}
          >
            {tab.label}
          </span>
        ))}
      </div>

      {/* Showcase sections */}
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
    </div>
  );
}
