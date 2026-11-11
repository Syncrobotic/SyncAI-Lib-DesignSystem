import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Download, Plus, Trash2 } from "lucide-react";

import { Badge } from "./badge";
import { Button } from "./button";
import { DataGrid, type DataGridColumn, type DataGridProps } from "./data-grid";

/* ---------------------------------------------------------------------------
 * DataGrid 是 Table 加上一整套操作：搜尋、排序、選取、分頁、批次動作。資料只有
 * 幾列、而且不需要這些的時候用 Table —— 一個工具列加一條分頁，對五列資料來說只
 * 是多兩塊空白。
 *
 * 選取之後工具列會換成另一條：左邊是選了幾筆，右邊是對這幾筆能做的事。那不是在
 * 原本的工具列旁邊再加按鈕，是整條換掉 —— 選取狀態下，「新增」不該跟「刪除選取
 * 的三筆」排在一起。
 * ------------------------------------------------------------------------- */

type Deployment = {
  id: string;
  service: string;
  region: string;
  status: "執行中" | "已停止" | "失敗";
  cost: number;
};

const DATA: Deployment[] = [
  { id: "dep-91", service: "排程器", region: "台北", status: "執行中", cost: 128.4 },
  { id: "dep-88", service: "推論 API", region: "東京", status: "執行中", cost: 1042.0 },
  { id: "dep-74", service: "批次匯出", region: "新加坡", status: "已停止", cost: 16.2 },
  { id: "dep-70", service: "影像處理", region: "法蘭克福", status: "失敗", cost: 302.8 },
  { id: "dep-66", service: "向量索引", region: "台北", status: "執行中", cost: 88.0 },
  { id: "dep-61", service: "報表產生", region: "東京", status: "已停止", cost: 4.5 },
  { id: "dep-58", service: "通知寄送", region: "新加坡", status: "執行中", cost: 22.1 },
];

const TONE = {
  執行中: "success",
  已停止: "info",
  失敗: "error",
} as const;

const COLUMNS: DataGridColumn<Deployment>[] = [
  { id: "service", header: "服務", accessor: (row) => row.service, sortable: true, frozen: true },
  { id: "region", header: "區域", accessor: (row) => row.region, sortable: true },
  {
    id: "status",
    header: "狀態",
    accessor: (row) => (
      <Badge tone="soft" size="sm" variant={TONE[row.status]}>
        {row.status}
      </Badge>
    ),
    // accessor 回傳的是一個 Badge，不是字串，所以排序與搜尋要另外給值 ——
    // 少了這個，這一欄會變成搜不到也排不動。
    sortValue: (row) => row.status,
  },
  {
    id: "cost",
    header: "本月費用",
    align: "right",
    accessor: (row) => `$${row.cost.toFixed(2)}`,
    sortable: true,
    sortValue: (row) => row.cost,
  },
];

const meta = {
  title: "資料展示/Data Grid",
  component: DataGrid,
  tags: ["autodocs"],
  parameters: { layout: "padded" },
  args: {
    columns: COLUMNS,
    data: DATA,
    getRowId: (row: Deployment) => row.id,
    searchPlaceholder: "搜尋服務",
    pageSize: 5,
  },
  argTypes: {
    columns: { control: false },
    data: { control: false },
    getRowId: { control: false },
    selectable: { control: "boolean", description: "多一欄勾選框，表頭是全選。" },
    reorderable: { control: "boolean", description: "多一欄拖曳握把，可以手動排序。" },
    hideToolbar: { control: "boolean" },
    hidePagination: { control: "boolean" },
    pageSize: { control: "number" },
  },
} satisfies Meta<DataGridProps<Deployment>>;

export default meta;
/* 泛型元件：`StoryObj<typeof meta>` 會把 TData 推成 unknown，於是每一欄的
   accessor 都對不上型別。直接寫出 props 的型別，TData 才綁得住。 */
type Story = StoryObj<DataGridProps<Deployment>>;

/** 預設型態：工具列、可排序的欄、分頁。 */
export const Playground: Story = {};

/* ----------------------------- 選取 ----------------------------- */

/**
 * 選了之後工具列整條換掉。沒有選取時能做的是「新增」「匯出」，有選取時能做的是
 * 針對那幾筆的事 —— 兩組不該同時出現。
 */
export const Selectable: Story = {
  args: {
    selectable: true,
    defaultSelectedIds: ["dep-88"],
    toolbarActions: [
      { label: "新增部署", icon: Plus },
      { label: "匯出", icon: Download, variant: "secondary" },
    ],
    contextualActions: [{ label: "刪除", icon: Trash2, variant: "destructive" }],
  },
};

/* ----------------------------- 欄 ----------------------------- */

/**
 * 第一欄是凍結的。往右捲的時候它留在原地，邊緣會出現一道陰影表示「後面還有東
 * 西」—— 沒有那道陰影的話，凍結欄看起來只是一條線。
 */
export const FrozenColumn: Story = {
  args: {
    columns: [
      ...COLUMNS,
      { id: "id", header: "部署編號", accessor: (row: Deployment) => row.id },
      { id: "owner", header: "負責人", accessor: () => "Evelyn Hsu" },
      { id: "updated", header: "最後更新", accessor: () => "2026-03-18 09:14" },
    ],
    containerClassName: "max-w-[36rem]",
  },
};

/** 拖曳握把那一欄。順序是使用者自己的，不是資料的 —— 排序欄一開就該關掉它。 */
export const Reorderable: Story = {
  args: { reorderable: true, hidePagination: true },
};

/** 每一列尾端的動作。放的是只對那一列有意義的事。 */
export const RowActions: Story = {
  args: {
    rowActions: () => (
      <Button variant="ghost" size="sm">
        查看
      </Button>
    ),
    rowActionsLabel: "操作",
  },
};

/* ----------------------------- 版型 ----------------------------- */

/** 嵌在卡片裡、外面已經有自己的標題與分頁時，把兩條都關掉。 */
export const Bare: Story = {
  args: { hideToolbar: true, hidePagination: true, data: DATA.slice(0, 4) },
};

/** 沒有資料時不要只留一列空白 —— 說清楚是「還沒有」還是「篩掉了」。 */
export const Empty: Story = {
  args: { data: [], emptyMessage: "還沒有任何部署" },
};
