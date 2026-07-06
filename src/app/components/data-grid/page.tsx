"use client";

import { CheckCircle2, Download, Info, MoreVertical, Plus, Upload } from "lucide-react";
import { DataGrid, type DataGridColumn } from "@/registry/syncai/ui/data-grid";
import { PreviewPanel, ShowcaseSection } from "@/components/components/showcase-section";
import { Reveal } from "@/components/motion/reveal";

const brandTabs = [
  { label: "SYNCROBOTIC", active: true },
  { label: "ORBIE", active: false },
  { label: "LOCALMIND", active: false },
];

/* --------------------------------------- Shared demo data --------------------------------------- */

type AlertRow = {
  id: string;
  name: string;
  parameter: string;
  category: string;
  count: number;
  url: string;
};

const alertRows: AlertRow[] = [
  { id: "1", name: "人物靠近告警", parameter: "198.233", category: "安全", count: 12, url: "https://syncroboticai.net" },
  { id: "2", name: "生產環境告警", parameter: "183.499", category: "環境", count: 43, url: "https://syncroboticai.net" },
  { id: "3", name: "聊天嬉鬧告警", parameter: "394.031", category: "管理", count: 234, url: "https://syncroboticai.net" },
  { id: "4", name: "清潔作業告警", parameter: "322.340", category: "衛生", count: 87, url: "https://syncroboticai.net" },
  { id: "5", name: "車輛違停告警", parameter: "275.812", category: "安全", count: 19, url: "https://syncroboticai.net" },
  { id: "6", name: "溫濕度異常告警", parameter: "128.045", category: "環境", count: 56, url: "https://syncroboticai.net" },
  { id: "7", name: "未授權存取告警", parameter: "410.276", category: "管理", count: 8, url: "https://syncroboticai.net" },
  { id: "8", name: "廢棄物堆積告警", parameter: "356.190", category: "衛生", count: 31, url: "https://syncroboticai.net" },
  { id: "9", name: "人員跌倒告警", parameter: "201.774", category: "安全", count: 27, url: "https://syncroboticai.net" },
  { id: "10", name: "空調異常告警", parameter: "167.328", category: "環境", count: 63, url: "https://syncroboticai.net" },
  { id: "11", name: "權限變更告警", parameter: "289.501", category: "管理", count: 15, url: "https://syncroboticai.net" },
  { id: "12", name: "消毒作業告警", parameter: "342.667", category: "衛生", count: 92, url: "https://syncroboticai.net" },
];

function buildColumns(frozenFirst = false): DataGridColumn<AlertRow>[] {
  return [
    { id: "name", header: "告警名稱", accessor: (row) => row.name, frozen: frozenFirst, className: "min-w-[128px]" },
    { id: "parameter", header: "參數", accessor: (row) => row.parameter, className: "min-w-[100px]" },
    { id: "category", header: "類別", accessor: (row) => row.category, className: "min-w-[84px]" },
    {
      id: "count",
      header: "次數",
      accessor: (row) => row.count,
      sortable: true,
      sortValue: (row) => row.count,
      className: "min-w-[72px]",
    },
    { id: "url", header: "URL", accessor: (row) => row.url, className: "min-w-[210px]" },
  ];
}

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

const toolbarActions = [
  { label: "匯入", icon: Upload },
  { label: "匯出", icon: Download },
  { label: "新增項目", icon: Plus, variant: "default" as const },
];

const contextualActions = [
  { label: "確認為警報", icon: CheckCircle2 },
  { label: "回報為誤報", icon: Info },
];

/* --------------------------------------------- Page --------------------------------------------- */

export default function DataGridPage() {
  return (
    <div className="flex flex-col gap-16 pt-8">
      {/* Page header */}
      <Reveal>
        <header className="flex flex-col gap-5">
          <p className="font-ui text-xs font-bold uppercase tracking-[2.4px] text-(--fc-eyebrow)">
            Components &gt; <span>Data Grid</span>
          </p>
          <h1 className="font-brand text-6xl font-black tracking-[2px] text-(--fc-anchor-grey)">Data Grid</h1>
          <p className="max-w-prose text-lg leading-[1.6] text-(--fc-body)">
            Data Grid 專為處理海量數據與執行複雜業務流程而設計，在頁面中是一個絕對獨立存在、權重最高的實體個體，作為後台管理系統、ERP 或
            CRM 的核心資訊，Data Grid 不僅能消化長列表資料，更透過動態操控行為，賦予使用者自由重組數據視圖、實現高效批次處理的絕對權力。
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
            title="01. Default Toolbar"
            code={`<DataGrid\n  columns={columns}\n  data={alertRows}\n  getRowId={(row) => row.id}\n  pageSize={4}\n  toolbarActions={[\n    { label: "匯入", icon: Upload },\n    { label: "匯出", icon: Download },\n    { label: "新增項目", icon: Plus, variant: "default" },\n  ]}\n  rowActions={() => <RowActions />}\n/>`}
          >
            <PreviewPanel className="sm:col-span-2 flex-col items-stretch">
              <div className="w-full overflow-x-auto">
                <DataGrid
                  columns={buildColumns()}
                  data={alertRows}
                  getRowId={(row) => row.id}
                  pageSize={4}
                  toolbarActions={toolbarActions}
                  rowActions={() => <RowActions />}
                />
              </div>
            </PreviewPanel>
            <PreviewPanel dark className="sm:col-span-2 flex-col items-stretch">
              <div className="w-full overflow-x-auto">
                <DataGrid
                  columns={buildColumns()}
                  data={alertRows}
                  getRowId={(row) => row.id}
                  pageSize={4}
                  toolbarActions={toolbarActions}
                  rowActions={() => <RowActions />}
                />
              </div>
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>

        <Reveal>
          <ShowcaseSection
            title="02. Contextual Toolbar"
            code={`<DataGrid\n  columns={columns}\n  data={alertRows}\n  getRowId={(row) => row.id}\n  pageSize={4}\n  selectable\n  defaultSelectedIds={["2", "3"]}\n  contextualActions={[\n    { label: "確認為警報", icon: CheckCircle2 },\n    { label: "回報為誤報", icon: Info },\n  ]}\n  rowActions={() => <RowActions />}\n/>`}
          >
            <PreviewPanel className="sm:col-span-2 flex-col items-stretch">
              <div className="w-full overflow-x-auto">
                <DataGrid
                  columns={buildColumns()}
                  data={alertRows}
                  getRowId={(row) => row.id}
                  pageSize={4}
                  selectable
                  defaultSelectedIds={["2", "3"]}
                  contextualActions={contextualActions}
                  rowActions={() => <RowActions />}
                />
              </div>
            </PreviewPanel>
            <PreviewPanel dark className="sm:col-span-2 flex-col items-stretch">
              <div className="w-full overflow-x-auto">
                <DataGrid
                  columns={buildColumns()}
                  data={alertRows}
                  getRowId={(row) => row.id}
                  pageSize={4}
                  selectable
                  defaultSelectedIds={["2", "3"]}
                  contextualActions={contextualActions}
                  rowActions={() => <RowActions />}
                />
              </div>
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>

        <Reveal>
          <ShowcaseSection
            title="03. Frozen Columns"
            code={`<DataGrid\n  columns={[{ ...nameColumn, frozen: true }, ...restColumns]}\n  data={alertRows.slice(0, 4)}\n  getRowId={(row) => row.id}\n  hideToolbar\n  hidePagination\n  rowActions={() => <RowActions />}\n/>`}
          >
            <PreviewPanel className="sm:col-span-2 flex-col items-stretch">
              <div className="w-full overflow-x-auto">
                <DataGrid
                  columns={buildColumns(true)}
                  data={alertRows.slice(0, 4)}
                  getRowId={(row) => row.id}
                  hideToolbar
                  hidePagination
                  rowActions={() => <RowActions />}
                />
              </div>
            </PreviewPanel>
            <PreviewPanel dark className="sm:col-span-2 flex-col items-stretch">
              <div className="w-full overflow-x-auto">
                <DataGrid
                  columns={buildColumns(true)}
                  data={alertRows.slice(0, 4)}
                  getRowId={(row) => row.id}
                  hideToolbar
                  hidePagination
                  rowActions={() => <RowActions />}
                />
              </div>
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>

        <Reveal>
          <ShowcaseSection
            title="04. Column Management"
            code={`<DataGrid\n  columns={columns}\n  data={alertRows}\n  getRowId={(row) => row.id}\n  pageSize={4}\n  reorderable\n  toolbarActions={toolbarActions}\n  rowActions={() => <RowActions />}\n/>\n\n{/* Drag the grip handle to reorder rows */}`}
          >
            <PreviewPanel className="sm:col-span-2 flex-col items-stretch">
              <div className="w-full overflow-x-auto">
                <DataGrid
                  columns={buildColumns()}
                  data={alertRows}
                  getRowId={(row) => row.id}
                  pageSize={4}
                  reorderable
                  toolbarActions={toolbarActions}
                  rowActions={() => <RowActions />}
                />
              </div>
            </PreviewPanel>
            <PreviewPanel dark className="sm:col-span-2 flex-col items-stretch">
              <div className="w-full overflow-x-auto">
                <DataGrid
                  columns={buildColumns()}
                  data={alertRows}
                  getRowId={(row) => row.id}
                  pageSize={4}
                  reorderable
                  toolbarActions={toolbarActions}
                  rowActions={() => <RowActions />}
                />
              </div>
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>
      </div>
    </div>
  );
}
