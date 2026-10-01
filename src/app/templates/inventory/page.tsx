"use client";

import * as React from "react";
import { createPortal } from "react-dom";
import { ArrowLeftRight, Check, FileClock, MoreVertical, PackageCheck, Plus, Truck } from "lucide-react";
import { Bar, BarChart, CartesianGrid, Legend, XAxis, YAxis } from "recharts";

import {
  Alert,
  AlertBody,
  AlertDescription,
  AlertIcon,
  AlertMain,
  AlertTitle,
} from "@/registry/syncai/ui/alert";
import { Badge } from "@/registry/syncai/ui/badge";
import { Button } from "@/registry/syncai/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/registry/syncai/ui/card";
import {
  ChartContainer,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/registry/syncai/ui/chart";
import { DataGrid, type DataGridColumn } from "@/registry/syncai/ui/data-grid";
import {
  DescriptionDetails,
  DescriptionItem,
  DescriptionList,
  DescriptionTerm,
} from "@/registry/syncai/ui/description-list";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/registry/syncai/ui/dialog";
import {
  Drawer,
  DrawerBody,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
} from "@/registry/syncai/ui/drawer";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/registry/syncai/ui/dropdown-menu";
import { Field, fieldControlProps } from "@/registry/syncai/ui/field";
import { Input } from "@/registry/syncai/ui/input";
import {
  List,
  ListItem,
  ListItemContent,
  ListItemDescription,
  ListItemTitle,
  ListItemTrailing,
} from "@/registry/syncai/ui/list";
import { Progress } from "@/registry/syncai/ui/progress";
import { Segmented } from "@/registry/syncai/ui/segmented";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/registry/syncai/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/registry/syncai/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/registry/syncai/ui/tabs";
import {
  Timeline,
  TimelineContent,
  TimelineHeader,
  TimelineItem,
  TimelineTime,
  TimelineTitle,
} from "@/registry/syncai/ui/timeline";
import {
  Toast,
  ToastBody,
  ToastClose,
  ToastDescription,
  ToastIcon,
  ToastMain,
  ToastProvider,
  ToastTitle,
  ToastViewport,
  type ToastPosition,
  type ToastVariant,
} from "@/registry/syncai/ui/toast";

/* ---------------------------------------------------------------------------
 * Templates > 庫存管理.
 *
 * 一整頁，不是一段示範：一套多倉庫存系統的五個面 —— 看現況、補貨、倉間調撥、
 * 進貨驗收、批號效期。
 *
 * 五個分頁共用同一份庫存：調撥簽收與進貨入庫會真的改到數量，總覽與補貨警示當
 * 場跟著變。可用庫存、預估售罄天數、建議採購量全部是算出來的，沒有一個是填在
 * 資料裡的結果。
 *
 * 每一塊都是既有的元件：DataGrid、Table、Card、Dialog、Drawer、Timeline、
 * Progress、Segmented、Select、Field、Input、List、DescriptionList、Alert、
 * Badge、Chip、DropdownMenu、Toast、Tabs、Button。
 * ------------------------------------------------------------------------- */

const VIEWS = [
  { value: "matrix", tab: "庫存總覽", title: "多倉庫存動態", lead: "現有、預留、可用與安全線，切倉看或合併看" },
  { value: "reorder", tab: "補貨警示", title: "庫存偏低與採購建議", lead: "低於安全線的品項、預估售罄天數、建議採購量" },
  { value: "transfer", tab: "調撥", title: "庫存調撥與跨倉轉移", lead: "發起調撥、追蹤物流、簽收時校對數量" },
  { value: "receiving", tab: "進貨驗收", title: "採購單比對與入庫", lead: "實到對預計、瑕疵標記、一鍵入庫" },
  { value: "lots", tab: "批號效期", title: "批號與有效期限追蹤", lead: "即期警示、先進先出、退貨追溯" },
] as const;

type ViewValue = (typeof VIEWS)[number]["value"];

/* --- 倉庫與商品 --------------------------------------------------------- */

const WAREHOUSES = [
  { id: "w_tpe", name: "台北倉", short: "台北" },
  { id: "w_txg", name: "台中倉", short: "台中" },
  { id: "w_ec", name: "線上官網倉", short: "線上" },
] as const;

type WarehouseId = (typeof WAREHOUSES)[number]["id"];

const warehouseName = (id: WarehouseId) => WAREHOUSES.find((w) => w.id === id)?.name ?? id;

type Sku = {
  id: string;
  name: string;
  spec: string;
  supplier: string;
  /** 安全庫存：低於它就該補。每個品項自己一個值，不是全站一條線。 */
  safety: number;
  /** 最小起訂量。建議採購量一定是它的整數倍 —— 算出 37 個但 MOQ 是 24，
   *  下單只能是 48。 */
  moq: number;
  /** 每日平均出貨量，預估售罄天數用它算。 */
  daily: number;
};

const SKUS: Sku[] = [
  { id: "SKU-1001", name: "藍莓風味乳酸飲", spec: "280ml × 24 入", supplier: "晨光食品", safety: 180, moq: 120, daily: 42 },
  { id: "SKU-1014", name: "有機燕麥脆片", spec: "400g", supplier: "穀然農產", safety: 120, moq: 60, daily: 18 },
  { id: "SKU-1023", name: "冷壓橄欖油", spec: "500ml", supplier: "地中海選品", safety: 80, moq: 48, daily: 9 },
  { id: "SKU-1037", name: "保濕精華液", spec: "30ml", supplier: "柏研生技", safety: 150, moq: 100, daily: 31 },
  { id: "SKU-1042", name: "胺基酸洗面乳", spec: "120g", supplier: "柏研生技", safety: 200, moq: 100, daily: 55 },
  { id: "SKU-1055", name: "益生菌膠囊", spec: "60 粒", supplier: "恆康製藥", safety: 100, moq: 50, daily: 23 },
  { id: "SKU-1061", name: "冷萃咖啡液", spec: "1L", supplier: "晨光食品", safety: 90, moq: 60, daily: 14 },
  { id: "SKU-1078", name: "蜂蜜檸檬含片", spec: "24 片", supplier: "恆康製藥", safety: 60, moq: 40, daily: 7 },
];

const skuOf = (id: string) => SKUS.find((s) => s.id === id) ?? SKUS[0];

/** 水位分三級。卡片的計數、表格的徽章、篩選器讀的都是這一個判斷 —— 三邊各寫
 *  一次的話，卡片說 3 個而表格列出 4 個的那天遲早會到。 */
type Level = "out" | "low" | "ok";

const LEVELS: { id: Level; label: string; tone: "error" | "warning" | "success" }[] = [
  { id: "out", label: "已缺貨", tone: "error" },
  { id: "low", label: "低於安全線", tone: "warning" },
  { id: "ok", label: "充足", tone: "success" },
];

function levelOf(available: number, safety: number): Level {
  if (available <= 0) return "out";
  return available < safety ? "low" : "ok";
}

const LEVEL_CHART = {
  available: { label: "可用", color: "var(--chart-1)" },
  safety: { label: "安全線", color: "var(--chart-2)" },
} satisfies ChartConfig;

/** 每一個倉別的現有與預留。可用庫存不存在這裡 —— 它是算出來的。 */
type StockCell = { onHand: number; reserved: number };
type Stock = Record<string, Record<WarehouseId, StockCell>>;

const INITIAL_STOCK: Stock = {
  "SKU-1001": { w_tpe: { onHand: 96, reserved: 24 }, w_txg: { onHand: 48, reserved: 12 }, w_ec: { onHand: 32, reserved: 18 } },
  "SKU-1014": { w_tpe: { onHand: 140, reserved: 16 }, w_txg: { onHand: 62, reserved: 8 }, w_ec: { onHand: 44, reserved: 10 } },
  "SKU-1023": { w_tpe: { onHand: 58, reserved: 6 }, w_txg: { onHand: 34, reserved: 4 }, w_ec: { onHand: 21, reserved: 3 } },
  "SKU-1037": { w_tpe: { onHand: 72, reserved: 30 }, w_txg: { onHand: 26, reserved: 9 }, w_ec: { onHand: 18, reserved: 11 } },
  "SKU-1042": { w_tpe: { onHand: 210, reserved: 52 }, w_txg: { onHand: 88, reserved: 21 }, w_ec: { onHand: 64, reserved: 28 } },
  "SKU-1055": { w_tpe: { onHand: 164, reserved: 18 }, w_txg: { onHand: 71, reserved: 7 }, w_ec: { onHand: 52, reserved: 12 } },
  "SKU-1061": { w_tpe: { onHand: 52, reserved: 11 }, w_txg: { onHand: 28, reserved: 5 }, w_ec: { onHand: 19, reserved: 6 } },
  "SKU-1078": { w_tpe: { onHand: 118, reserved: 9 }, w_txg: { onHand: 54, reserved: 3 }, w_ec: { onHand: 37, reserved: 5 } },
};

/* --- 調撥 ---------------------------------------------------------------- */

type TransferStatus = "pending" | "transit" | "received";

const TRANSFER_FLOW: { status: TransferStatus; label: string; next?: string }[] = [
  { status: "pending", label: "待出貨", next: "標記出貨" },
  { status: "transit", label: "運送中", next: "簽收" },
  { status: "received", label: "已簽收" },
];

type Transfer = {
  id: string;
  from: WarehouseId;
  to: WarehouseId;
  sku: string;
  qty: number;
  status: TransferStatus;
  /** 簽收時實際收到的數量。未簽收前是 null，不是 0 —— 那是兩件事。 */
  actual: number | null;
  when: string;
};

const INITIAL_TRANSFERS: Transfer[] = [
  { id: "TR-2041", from: "w_tpe", to: "w_txg", sku: "SKU-1042", qty: 60, status: "transit", actual: null, when: "9/29 10:20" },
  { id: "TR-2038", from: "w_tpe", to: "w_ec", sku: "SKU-1001", qty: 36, status: "pending", actual: null, when: "9/30 08:05" },
  { id: "TR-2033", from: "w_txg", to: "w_tpe", sku: "SKU-1055", qty: 40, status: "received", actual: 38, when: "9/26 15:40" },
];

/* --- 進貨驗收 ------------------------------------------------------------ */

type PoLine = { sku: string; expected: number; actual: number; damaged: number };

type PurchaseOrder = {
  id: string;
  supplier: string;
  to: WarehouseId;
  eta: string;
  received: boolean;
  lines: PoLine[];
};

const INITIAL_POS: PurchaseOrder[] = [
  {
    id: "PO-5521",
    supplier: "柏研生技",
    to: "w_tpe",
    eta: "今天",
    received: false,
    lines: [
      { sku: "SKU-1037", expected: 200, actual: 200, damaged: 0 },
      { sku: "SKU-1042", expected: 300, actual: 288, damaged: 6 },
    ],
  },
  {
    id: "PO-5518",
    supplier: "晨光食品",
    to: "w_txg",
    eta: "明天",
    received: false,
    lines: [
      { sku: "SKU-1001", expected: 240, actual: 240, damaged: 0 },
      { sku: "SKU-1061", expected: 120, actual: 120, damaged: 0 },
    ],
  },
  {
    id: "PO-5502",
    supplier: "恆康製藥",
    to: "w_tpe",
    eta: "9/27",
    received: true,
    lines: [
      { sku: "SKU-1055", expected: 150, actual: 150, damaged: 0 },
      { sku: "SKU-1078", expected: 80, actual: 76, damaged: 4 },
    ],
  },
];

/* --- 批號與效期 ---------------------------------------------------------- */

/** 今天固定成這一天，示範的「剩幾天」才不會每次打開都不一樣。 */
const TODAY = new Date("2026-10-01T00:00:00+08:00");

type Lot = { id: string; sku: string; qty: number; expiry: string; at: WarehouseId; from: string };

const LOTS: Lot[] = [
  { id: "L-2609A", sku: "SKU-1001", qty: 48, expiry: "2026-10-12", at: "w_tpe", from: "PO-5466" },
  { id: "L-2608C", sku: "SKU-1001", qty: 72, expiry: "2026-11-28", at: "w_tpe", from: "PO-5481" },
  { id: "L-2607B", sku: "SKU-1014", qty: 60, expiry: "2026-10-05", at: "w_txg", from: "PO-5452" },
  { id: "L-2610D", sku: "SKU-1037", qty: 90, expiry: "2027-03-18", at: "w_tpe", from: "PO-5521" },
  { id: "L-2606E", sku: "SKU-1055", qty: 50, expiry: "2026-09-28", at: "w_tpe", from: "PO-5440" },
  { id: "L-2609F", sku: "SKU-1055", qty: 110, expiry: "2027-01-09", at: "w_tpe", from: "PO-5502" },
  { id: "L-2608G", sku: "SKU-1061", qty: 36, expiry: "2026-10-22", at: "w_ec", from: "PO-5478" },
  { id: "L-2605H", sku: "SKU-1078", qty: 24, expiry: "2026-12-30", at: "w_txg", from: "PO-5431" },
];

const TRACE: Record<string, { what: string; when: string; status: "done" | "current" | "error" }[]> = {
  "L-2606E": [
    { what: "退貨入庫（通路退回 12 瓶）", when: "9/24", status: "error" },
    { what: "出貨至線上官網倉 30 瓶", when: "9/12", status: "done" },
    { what: "驗收入庫 50 瓶（PO-5440）", when: "8/30", status: "done" },
  ],
  "L-2609A": [
    { what: "標記為即期，優先出貨", when: "9/30", status: "current" },
    { what: "驗收入庫 48 入（PO-5466）", when: "9/08", status: "done" },
  ],
  "L-2607B": [
    { what: "標記為即期，優先出貨", when: "9/29", status: "current" },
    { what: "驗收入庫 60 包（PO-5452）", when: "8/22", status: "done" },
  ],
};

function daysLeft(expiry: string) {
  const d = new Date(`${expiry}T00:00:00+08:00`);
  return Math.round((d.getTime() - TODAY.getTime()) / 86_400_000);
}

/** 效期只有三段：已過期、30 天內即期、其餘正常。三個語意色各講一件事。 */
function expiryTone(days: number) {
  if (days < 0) return { tone: "error" as const, label: "已過期" };
  if (days <= 30) return { tone: "warning" as const, label: `剩 ${days} 天` };
  return { tone: "success" as const, label: `剩 ${days} 天` };
}

/* --- 提示 ---------------------------------------------------------------- */

type Note = { id: number; variant: ToastVariant; position: ToastPosition; title?: string; body: string };

function useIsClient() {
  return React.useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
}

function useNotes() {
  const isClient = useIsClient();
  const [notes, setNotes] = React.useState<Note[]>([]);
  const next = React.useRef(0);

  const notify = React.useCallback((note: Omit<Note, "id">) => {
    setNotes((all) => [...all, { id: next.current++, ...note }]);
  }, []);

  const drop = (id: number) => setNotes((all) => all.filter((note) => note.id !== id));

  const stack = isClient
    ? createPortal(
        <>
          {(["top-right", "bottom-center"] as ToastPosition[]).map((position) => (
            <ToastProvider key={position} duration={4000} swipeDirection="right">
              {notes
                .filter((note) => note.position === position)
                .map((note) => (
                  <Toast
                    key={note.id}
                    variant={note.variant}
                    onOpenChange={(open) => {
                      if (!open) drop(note.id);
                    }}
                  >
                    {note.variant === "simple" ? (
                      note.body
                    ) : (
                      <>
                        <ToastMain>
                          <ToastIcon />
                          <ToastBody>
                            {note.title ? <ToastTitle>{note.title}</ToastTitle> : null}
                            <ToastDescription>{note.body}</ToastDescription>
                          </ToastBody>
                        </ToastMain>
                        <ToastClose />
                      </>
                    )}
                  </Toast>
                ))}
              <ToastViewport position={position} />
            </ToastProvider>
          ))}
        </>,
        document.body,
      )
    : null;

  return { notify, stack };
}

export default function InventoryTemplate() {
  const { notify, stack } = useNotes();
  const [host, setHost] = React.useState<HTMLDivElement | null>(null);
  const [view, setView] = React.useState<ViewValue>("matrix");

  const [stock, setStock] = React.useState<Stock>(INITIAL_STOCK);
  const [scope, setScope] = React.useState<WarehouseId | "all">("all");
  const [level, setLevel] = React.useState<Level | "all">("all");

  const [transfers, setTransfers] = React.useState(INITIAL_TRANSFERS);
  const [from, setFrom] = React.useState<WarehouseId>("w_tpe");
  const [to, setTo] = React.useState<WarehouseId>("w_txg");
  const [moveSku, setMoveSku] = React.useState(SKUS[0].id);
  const [moveQty, setMoveQty] = React.useState("");
  const [signing, setSigning] = React.useState<Transfer | null>(null);
  const [signQty, setSignQty] = React.useState("");

  const [pos, setPos] = React.useState(INITIAL_POS);
  const [openPo, setOpenPo] = React.useState<string | null>(null);

  const [trace, setTrace] = React.useState<Lot | null>(null);

  const current = VIEWS.find((v) => v.value === view) ?? VIEWS[0];

  /** 一個品項在目前檢視範圍下的數字。合併檢視就是把三個倉加起來 —— 可用庫存
   *  永遠是「現有 − 預留」，不會另外存一份可能對不上的值。 */
  const figures = React.useCallback(
    (skuId: string) => {
      const cells = stock[skuId];
      const list = scope === "all" ? WAREHOUSES.map((w) => cells[w.id]) : [cells[scope]];
      const onHand = list.reduce((s, c) => s + c.onHand, 0);
      const reserved = list.reduce((s, c) => s + c.reserved, 0);
      const available = onHand - reserved;
      const sku = skuOf(skuId);
      // 安全庫存是整體的設定；切到單一倉看時按三個倉平均分攤，不然單倉永遠「不足」。
      const safety = scope === "all" ? sku.safety : Math.round(sku.safety / WAREHOUSES.length);
      const daily = scope === "all" ? sku.daily : sku.daily / WAREHOUSES.length;
      const days = daily > 0 ? Math.floor(available / daily) : Infinity;
      return { onHand, reserved, available, safety, days, low: available < safety, level: levelOf(available, safety) };
    },
    [stock, scope],
  );

  /** 卡片的四個數字。全部從同一個 figures 算 —— 沒有一個是寫死的。 */
  const counts = LEVELS.map((l) => ({ ...l, n: SKUS.filter((s) => figures(s.id).level === l.id).length }));
  const shownSkus = level === "all" ? SKUS : SKUS.filter((s) => figures(s.id).level === level);

  /** 每個倉的可用總量對上它分攤到的安全線 —— 哪一個倉整體吃緊，一眼看得出來。 */
  const byWarehouse = WAREHOUSES.map((w) => ({
    name: w.short,
    available: SKUS.reduce((sum, s) => sum + (stock[s.id][w.id].onHand - stock[s.id][w.id].reserved), 0),
    safety: Math.round(SKUS.reduce((sum, s) => sum + s.safety, 0) / WAREHOUSES.length),
  }));

  const lowItems = SKUS.map((s) => ({ sku: s, f: figures(s.id) }))
    .filter((x) => x.f.low)
    .sort((a, b) => a.f.days - b.f.days);

  /** 建議採購量：補到安全線的兩倍，再往上取到 MOQ 的整數倍。 */
  const suggest = (skuId: string) => {
    const sku = skuOf(skuId);
    const f = figures(skuId);
    const need = Math.max(0, sku.safety * 2 - f.available);
    return Math.ceil(need / sku.moq) * sku.moq;
  };

  // 欄寬 = 內容需要 + 平均的一份。合計檢視多一個「倉別分佈」欄，切到單一倉時
  // 它消失，空出來的 216 必須由其餘欄位分掉 —— 不然那幾欄會突然變得很空。所以
  // 這裡是兩套寬度，不是一套。
  const col = scope === "all"
    ? { sku: "w-56", num: "w-26", split: "w-54", state: "w-31" }
    : { sku: "w-64", num: "w-35", split: "", state: "w-40" };

  const matrixColumns: DataGridColumn<Sku>[] = [
    {
      id: "sku",
      header: "商品",
      sortable: true,
      sortValue: (r) => r.name,
      className: col.sku,
      accessor: (r) => (
        <span className="flex flex-col gap-1">
          <span>{r.name}</span>
          <span className="font-mono text-xs text-(--text-secondary)">
            {r.id}・{r.spec}
          </span>
        </span>
      ),
    },
    {
      id: "onHand",
      header: "現有",
      align: "right",
      sortable: true,
      sortValue: (r) => figures(r.id).onHand,
      className: col.num,
      accessor: (r) => <span className="tabular-nums">{figures(r.id).onHand}</span>,
    },
    {
      id: "reserved",
      header: "預留",
      align: "right",
      sortable: true,
      sortValue: (r) => figures(r.id).reserved,
      className: col.num,
      accessor: (r) => <span className="tabular-nums text-(--text-secondary)">{figures(r.id).reserved}</span>,
    },
    {
      id: "available",
      header: "可用",
      align: "right",
      sortable: true,
      sortValue: (r) => figures(r.id).available,
      className: col.num,
      accessor: (r) => <span className="font-bold tabular-nums">{figures(r.id).available}</span>,
    },
    {
      id: "safety",
      header: "安全線",
      align: "right",
      className: col.num,
      accessor: (r) => <span className="tabular-nums text-(--text-secondary)">{figures(r.id).safety}</span>,
    },
    ...(scope === "all"
      ? [
          {
            id: "split",
            header: "倉別分佈",
            className: col.split,
            // 合計檢視把三個倉加成一列，看不出貨在哪 —— 這一欄就是「多倉矩陣」
            // 要回答的事。印的是各倉的可用，跟左邊那一欄的加總對得上。
            accessor: (r: Sku) => (
              <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
                {WAREHOUSES.map((w) => {
                  const cell = stock[r.id][w.id];
                  return (
                    <span key={w.id} className="font-sans text-xs text-(--text-secondary)">
                      {w.short}{" "}
                      <span className="font-bold tabular-nums text-(--fc-body)">
                        {cell.onHand - cell.reserved}
                      </span>
                    </span>
                  );
                })}
              </span>
            ),
          } satisfies DataGridColumn<Sku>,
        ]
      : []),
    {
      id: "state",
      header: "水位",
      align: "center",
      className: col.state,
      accessor: (r) => {
        const l = LEVELS.find((x) => x.id === figures(r.id).level) ?? LEVELS[2];
        return (
          <Badge variant={l.tone} tone="soft" size="md">
            {l.label}
          </Badge>
        );
      },
    },
  ];

  const receive = (po: PurchaseOrder) => {
    setStock((all) => {
      const next = { ...all };
      po.lines.forEach((line) => {
        const cell = next[line.sku][po.to];
        // 入庫的是「實到扣掉瑕疵」—— 瑕疵品不進可售庫存，那是退貨的事。
        next[line.sku] = { ...next[line.sku], [po.to]: { ...cell, onHand: cell.onHand + line.actual - line.damaged } };
      });
      return next;
    });
    setPos((all) => all.map((p) => (p.id === po.id ? { ...p, received: true } : p)));
    setOpenPo(null);
    notify({
      variant: "simple",
      position: "bottom-center",
      body: `${po.id} 已入庫至${warehouseName(po.to)}`,
    });
  };

  const advance = (t: Transfer) => {
    if (t.status === "pending") {
      setTransfers((all) => all.map((x) => (x.id === t.id ? { ...x, status: "transit" } : x)));
      // 出貨當下就從出庫倉扣掉，不等簽收 —— 貨已經不在那個倉裡了。
      setStock((all) => {
        const cell = all[t.sku][t.from];
        return { ...all, [t.sku]: { ...all[t.sku], [t.from]: { ...cell, onHand: cell.onHand - t.qty } } };
      });
      notify({ variant: "simple", position: "bottom-center", body: `${t.id} 已出貨` });
      return;
    }
    setSigning(t);
    setSignQty(String(t.qty));
  };

  const sign = () => {
    if (!signing) return;
    const actual = Number(signQty) || 0;
    setTransfers((all) => all.map((x) => (x.id === signing.id ? { ...x, status: "received", actual } : x)));
    setStock((all) => {
      const cell = all[signing.sku][signing.to];
      return { ...all, [signing.sku]: { ...all[signing.sku], [signing.to]: { ...cell, onHand: cell.onHand + actual } } };
    });
    const gap = actual - signing.qty;
    notify({
      variant: "simple",
      position: "bottom-center",
      body: gap === 0 ? `${signing.id} 已簽收，數量相符` : `${signing.id} 已簽收，短少 ${Math.abs(gap)}`,
    });
    setSigning(null);
  };

  const createTransfer = (event: React.FormEvent) => {
    event.preventDefault();
    const qty = Number(moveQty) || 0;
    if (qty <= 0 || from === to) return;
    const id = `TR-${2050 + transfers.length}`;
    setTransfers((all) => [{ id, from, to, sku: moveSku, qty, status: "pending", actual: null, when: "剛剛" }, ...all]);
    setMoveQty("");
    notify({ variant: "simple", position: "bottom-center", body: `${id} 已建立，待出貨` });
  };

  const onHandAt = (skuId: string, w: WarehouseId) => stock[skuId][w].onHand;
  const moveMax = onHandAt(moveSku, from);
  const qtyBad = moveQty !== "" && (Number(moveQty) <= 0 || Number(moveQty) > moveMax);

  return (
    <Tabs
      ref={setHost}
      value={view}
      onValueChange={(next) => setView(next as ViewValue)}
      className="flex flex-col gap-4 px-6 py-6 sm:px-10"
    >
      <header className="flex flex-col gap-4">
        {/* 五顆膠囊比前幾頁更長，窄螢幕一定排不下 —— 整條自己橫捲。 */}
        <div className="-mx-6 overflow-x-auto px-6 sm:mx-0 sm:px-0">
          <TabsList variant="capsule" className="w-fit">
            {VIEWS.map((v) => (
              <TabsTrigger key={v.value} value={v.value}>
                {v.tab}
              </TabsTrigger>
            ))}
          </TabsList>
        </div>
        <div className="flex flex-col gap-1">
          <h1 className="font-sans text-2xl font-bold text-(--fc-page-title)">{current.title}</h1>
          <p className="font-sans text-sm text-(--fc-body)">{current.lead}</p>
        </div>
      </header>

      {/* ---- 庫存總覽 ----------------------------------------------------- */}
      <TabsContent value="matrix" className="flex flex-col gap-4">
        {/* 四張卡片同時是摘要與篩選器 —— 點一張就只看那個水位的品項，再點一次
            放開。多開一排篩選控制項只是把同一件事說兩次，而卡片本來就在那裡。 */}
        <div className="flex flex-col gap-2">
          <div className="grid grid-cols-[minmax(0,1fr)] gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[{ id: "all" as const, label: "全部品項", tone: "primary" as const, n: SKUS.length }, ...counts].map((card) => {
            const on = level === card.id;
            return (
              <Card
                key={card.id}
                variant="outlined"
                hoverable
                className={on ? "relative gap-3 p-5 ring-2 ring-(--brand-active)" : "relative gap-3 p-5"}
              >
                <CardHeader className="p-0">
                  <CardTitle className="text-sm/[1.2] font-normal text-(--text-secondary)">
                    <button
                      type="button"
                      aria-pressed={on}
                      className="text-left after:absolute after:inset-0 after:content-[''] focus-visible:underline focus-visible:outline-none"
                      onClick={() => setLevel(on ? "all" : card.id)}
                    >
                      {card.label}
                    </button>
                  </CardTitle>
                </CardHeader>
                <CardContent className="flex flex-wrap items-baseline justify-between gap-2 p-0">
                  <span className="font-sans text-3xl font-bold tabular-nums text-(--fc-page-title)">{card.n}</span>
                  {/* 只有被選中的那張掛徽章。三張都掛「點一下只看這些」是同一句
                      話說三次，而且會跟真正在表達狀態的那一顆搶份量。 */}
                  {on && card.id !== "all" ? (
                    <Badge variant={card.tone} tone="soft" size="md">
                      篩選中
                    </Badge>
                  ) : null}
                </CardContent>
              </Card>
            );
          })}
          </div>
          <p className="font-sans text-xs text-(--text-secondary)">點一張卡片，下面的清單只留那個水位的品項。</p>
        </div>

        <Card variant="outlined" className="gap-4 p-6">
          <CardHeader className="p-0">
            <CardTitle className="text-base/[1.2]">各倉可用量對安全線</CardTitle>
          </CardHeader>
          <CardContent className="h-[260px] p-0">
            {/* 成對的長條：哪一個倉整體吃緊，比在表格裡逐列加總快得多。安全線是
                全品項合計除以倉數，跟表格裡單倉檢視用的是同一個分攤規則。 */}
            <ChartContainer config={LEVEL_CHART} className="h-full">
              <BarChart data={byWarehouse} margin={{ top: 8, right: 24, left: 8, bottom: 0 }} barGap={2} barCategoryGap="30%">
                <CartesianGrid vertical={false} />
                <XAxis dataKey="name" tickLine={false} axisLine={false} tickMargin={8} fontSize={10} interval={0} />
                <YAxis tickLine={false} axisLine={false} tickMargin={8} fontSize={10} width={48} />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Bar dataKey="available" fill="var(--color-available)" radius={[4, 4, 0, 0]} maxBarSize={44} />
                <Bar dataKey="safety" fill="var(--color-safety)" radius={[4, 4, 0, 0]} maxBarSize={44} />
                <Legend itemSorter={null} content={<ChartLegendContent />} />
              </BarChart>
            </ChartContainer>
          </CardContent>
        </Card>

        <Card variant="outlined" className="gap-4 p-6">
          <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-3 p-0">
            <span className="flex flex-wrap items-center gap-3">
              <CardTitle className="text-base/[1.2]">
                {scope === "all" ? "全部倉別合計" : warehouseName(scope)}
              </CardTitle>
              {/* 篩選中就把它說出來，並且給得出回去的路 —— 看到 3 列卻不知道為什麼
                  只有 3 列，是最容易被當成壞掉的情況。 */}
              {level === "all" ? null : (
                <Button variant="secondary" size="sm" onClick={() => setLevel("all")}>
                  只看「{LEVELS.find((l) => l.id === level)?.label}」・清除
                </Button>
              )}
            </span>
            <Segmented
              options={[{ value: "all", label: "全部" }, ...WAREHOUSES.map((w) => ({ value: w.id, label: w.name }))]}
              value={scope}
              onValueChange={(next) => setScope(next as WarehouseId | "all")}
            />
          </CardHeader>
          <CardContent className="flex flex-col gap-4 p-0">
            {/* 可用 = 現有 − 預留，安全線在單倉檢視下按倉數分攤。規則印在畫面上，
                因為「低於安全線」這四個字自己說不出它是怎麼判斷的。 */}
            <p className="font-sans text-xs text-(--text-secondary)">
              可用 = 現有 − 預留。
              {scope === "all"
                ? "合計檢視比的是整體安全線。"
                : `單倉檢視下，安全線按 ${WAREHOUSES.length} 個倉平均分攤。`}
            </p>
            <DataGrid
              key={`${scope}-${level}`}
              data={shownSkus}
              columns={matrixColumns}
              getRowId={(r) => r.id}
              portalContainer={host}
              searchPlaceholder="搜尋商品名稱或 SKU..."
              pageSize={8}
              pageSizeOptions={[8, 12, 24]}
              pageSizeSuffix="個品項"
              rowActionsLabel="操作"
              rowActions={(row) => (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label={`${row.name} 的操作`}
                      className="size-7 rounded text-muted-foreground hover:bg-muted hover:text-foreground"
                    >
                      <MoreVertical aria-hidden="true" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" container={host}>
                    <DropdownMenuItem
                      onSelect={() => {
                        setMoveSku(row.id);
                        setView("transfer");
                      }}
                    >
                      發起調撥
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      disabled={!figures(row.id).low}
                      onSelect={() => setView("reorder")}
                    >
                      看補貨建議
                    </DropdownMenuItem>
                    <DropdownMenuItem onSelect={() => navigator.clipboard?.writeText(row.id)}>
                      複製 SKU
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              )}
            />
          </CardContent>
        </Card>
      </TabsContent>

      {/* ---- 補貨警示 ----------------------------------------------------- */}
      <TabsContent value="reorder" className="flex flex-col gap-4">
        {lowItems.length === 0 ? (
          <Card variant="outlined" className="items-center gap-3 p-10 text-center">
            <CardTitle className="text-base/[1.2]">沒有低於安全線的品項</CardTitle>
            <p className="font-sans text-sm text-(--fc-body)">
              目前檢視的是{scope === "all" ? "全部倉別合計" : warehouseName(scope)}。切到單一倉可能會看到不同結果。
            </p>
          </Card>
        ) : (
          <>
            <Alert variant="warning">
              <AlertMain>
                <AlertIcon />
                <AlertBody>
                  <AlertTitle>{lowItems.length} 個品項低於安全線</AlertTitle>
                  <AlertDescription>
                    依預估售罄天數由短到長排序 —— 最快賣完的排在最前面，那才是先該下單的。
                  </AlertDescription>
                </AlertBody>
              </AlertMain>
            </Alert>

            <Card variant="outlined" className="gap-4 p-6">
              <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-3 p-0">
                <CardTitle className="text-base/[1.2]">補貨清單</CardTitle>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() =>
                    notify({
                      variant: "simple",
                      position: "bottom-center",
                      body: `已產生 ${new Set(lowItems.map((x) => x.sku.supplier)).size} 張採購單草稿`,
                    })
                  }
                >
                  <Plus aria-hidden="true" />
                  全部產生採購單草稿
                </Button>
              </CardHeader>
              <CardContent className="p-0">
                <Table>
                  <TableHeader>
                    <TableRow>
                      {/* 欄寬 = 內容需要 + 平均的一份。內容總共要 620、表格是
                          1054，多出的 434 分成七份，每欄各加約 62 —— 按比例分
                          的話寬欄會拿走更多，餘裕就不平均了。 */}
                      <TableHead className="w-48">商品</TableHead>
                      <TableHead align="right" className="w-30">
                        可用
                      </TableHead>
                      <TableHead align="right" className="w-34">
                        安全線
                      </TableHead>
                      <TableHead className="w-37">預估售罄</TableHead>
                      <TableHead align="right" className="w-37">
                        建議採購
                      </TableHead>
                      <TableHead className="w-38">供應商</TableHead>
                      <TableHead align="right" className="w-40">
                        操作
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {lowItems.map(({ sku, f }) => {
                      const qty = suggest(sku.id);
                      return (
                        <TableRow key={sku.id}>
                          <TableCell>
                            <span className="flex flex-col gap-1">
                              <span>{sku.name}</span>
                              <span className="font-mono text-xs text-(--text-secondary)">{sku.id}</span>
                            </span>
                          </TableCell>
                          <TableCell align="right" className="tabular-nums">
                            {f.available}
                          </TableCell>
                          <TableCell align="right" className="tabular-nums text-(--text-secondary)">
                            {f.safety}
                          </TableCell>
                          <TableCell>
                            {/* 天數配一條軌道：7 天跟 21 天的差別，用看的比讀數字快。
                                軌道以 30 天為滿格。 */}
                            <span className="flex items-center gap-3">
                              <Progress
                                value={Math.min(100, (f.days / 30) * 100)}
                                size="sm"
                                status={f.days <= 7 ? "error" : "warning"}
                                className="min-w-0 flex-1"
                              />
                              <span className="w-14 shrink-0 text-right font-sans text-sm tabular-nums">
                                {f.days} 天
                              </span>
                            </span>
                          </TableCell>
                          <TableCell align="right">
                            <span className="flex flex-col items-end gap-1">
                              <span className="font-bold tabular-nums">{qty}</span>
                              <span className="font-sans text-xs text-(--text-secondary)">MOQ {sku.moq}</span>
                            </span>
                          </TableCell>
                          <TableCell className="text-(--text-secondary)">{sku.supplier}</TableCell>
                          <TableCell align="right">
                            <Button
                              variant="secondary"
                              size="sm"
                              onClick={() =>
                                notify({
                                  variant: "simple",
                                  position: "bottom-center",
                                  body: `已建立 ${sku.name} 的採購單草稿（${qty} 件）`,
                                })
                              }
                            >
                              採購單草稿
                            </Button>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>

            <p className="font-sans text-xs text-(--text-secondary)">
              建議採購量 = 補到安全線的兩倍，再往上取到最小起訂量的整數倍。所以算出 37 件而 MOQ 是 24 時，下單是 48。
            </p>
          </>
        )}
      </TabsContent>

      {/* ---- 調撥 --------------------------------------------------------- */}
      <TabsContent value="transfer" className="flex flex-col gap-4">
        <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-4 xl:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
          <Card variant="outlined" className="gap-4 p-6">
            <CardHeader className="p-0">
              <CardTitle className="text-base/[1.2]">發起調撥</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <form noValidate className="flex flex-col gap-4" onSubmit={createTransfer}>
                <Field id="tr-from" label="出庫倉">
                  <Select value={from} onValueChange={(next) => setFrom(next as WarehouseId)}>
                    <SelectTrigger {...fieldControlProps("tr-from")} className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent container={host}>
                      {WAREHOUSES.map((w) => (
                        <SelectItem key={w.id} value={w.id}>
                          {w.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </Field>
                <Field
                  id="tr-to"
                  label="入庫倉"
                  error={from === to ? "出庫與入庫不能是同一個倉。" : undefined}
                >
                  <Select value={to} onValueChange={(next) => setTo(next as WarehouseId)}>
                    <SelectTrigger {...fieldControlProps("tr-to")} className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent container={host}>
                      {WAREHOUSES.map((w) => (
                        <SelectItem key={w.id} value={w.id} disabled={w.id === from}>
                          {w.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </Field>
                <Field id="tr-sku" label="品項">
                  <Select value={moveSku} onValueChange={setMoveSku}>
                    <SelectTrigger {...fieldControlProps("tr-sku")} className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent container={host}>
                      {SKUS.map((s) => (
                        <SelectItem key={s.id} value={s.id}>
                          {s.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </Field>
                <Field
                  id="tr-qty"
                  label="數量"
                  hint={`${warehouseName(from)}現有 ${moveMax}`}
                  error={qtyBad ? `只能調 1 到 ${moveMax} 之間。` : undefined}
                >
                  <Input
                    {...fieldControlProps("tr-qty", { error: qtyBad ? "x" : undefined })}
                    inputMode="numeric"
                    value={moveQty}
                    onChange={(e) => setMoveQty(e.target.value.replace(/\D/g, ""))}
                    placeholder="0"
                  />
                </Field>
                <Button type="submit" disabled={from === to || qtyBad || moveQty === ""}>
                  <ArrowLeftRight aria-hidden="true" />
                  建立調撥單
                </Button>
              </form>
            </CardContent>
          </Card>

          <Card variant="outlined" className="gap-4 p-6">
            <CardHeader className="p-0">
              <CardTitle className="text-base/[1.2]">調撥單</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <List variant="divided">
                {transfers.map((t) => {
                  const step = TRANSFER_FLOW.find((s) => s.status === t.status);
                  const gap = t.actual === null ? null : t.actual - t.qty;
                  return (
                    <ListItem key={t.id}>
                      <ListItemContent>
                        <ListItemTitle>
                          <span className="flex flex-wrap items-center gap-2">
                            {skuOf(t.sku).name}
                            <span className="font-mono text-xs text-(--text-secondary)">{t.id}</span>
                          </span>
                        </ListItemTitle>
                        <ListItemDescription>
                          {warehouseName(t.from)} → {warehouseName(t.to)}・{t.qty} 件・{t.when}
                          {gap !== null && gap !== 0 ? `・實收 ${t.actual}，短少 ${Math.abs(gap)}` : ""}
                        </ListItemDescription>
                      </ListItemContent>
                      <ListItemTrailing>
                        <span className="flex items-center gap-3">
                          <Badge
                            variant={t.status === "received" ? (gap ? "warning" : "success") : t.status === "transit" ? "info" : "primary"}
                            tone="soft"
                            size="md"
                          >
                            {step?.label}
                          </Badge>
                          {step?.next ? (
                            <Button variant="secondary" size="sm" onClick={() => advance(t)}>
                              {t.status === "pending" ? <Truck aria-hidden="true" /> : <Check aria-hidden="true" />}
                              {step.next}
                            </Button>
                          ) : null}
                        </span>
                      </ListItemTrailing>
                    </ListItem>
                  );
                })}
              </List>
            </CardContent>
          </Card>
        </div>
      </TabsContent>

      {/* ---- 進貨驗收 ----------------------------------------------------- */}
      <TabsContent value="receiving" className="flex flex-col gap-4">
        {pos.map((po) => {
          const open = openPo === po.id;
          const diff = po.lines.reduce((s, l) => s + (l.actual - l.expected), 0);
          const damaged = po.lines.reduce((s, l) => s + l.damaged, 0);
          return (
            <Card key={po.id} variant="outlined" className="gap-4 p-6">
              <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-3 p-0">
                <span className="flex flex-col gap-1">
                  <CardTitle className="text-base/[1.2]">
                    {po.supplier}・{po.id}
                  </CardTitle>
                  <span className="font-sans text-xs text-(--text-secondary)">
                    入 {warehouseName(po.to)}・預計 {po.eta} 到貨
                  </span>
                </span>
                <span className="flex flex-wrap items-center gap-3">
                  {po.received ? (
                    <Badge variant="success" tone="soft" size="md">
                      已入庫
                    </Badge>
                  ) : diff !== 0 || damaged > 0 ? (
                    <Badge variant="warning" tone="soft" size="md">
                      有差異
                    </Badge>
                  ) : (
                    <Badge variant="info" tone="soft" size="md">
                      待驗收
                    </Badge>
                  )}
                  <Button variant="secondary" size="sm" onClick={() => setOpenPo(open ? null : po.id)}>
                    {open ? "收合" : "展開比對"}
                  </Button>
                </span>
              </CardHeader>

              {open ? (
                <CardContent className="flex flex-col gap-4 p-0">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        {/* 內容只要 462，表格是 1054 —— 多出的 592 分成六份，每欄
                            各加約 99。 */}
                        <TableHead className="w-54">品項</TableHead>
                        <TableHead align="right" className="w-39">
                          預計
                        </TableHead>
                        <TableHead align="right" className="w-39">
                          實到
                        </TableHead>
                        <TableHead align="right" className="w-39">
                          瑕疵
                        </TableHead>
                        <TableHead align="center" className="w-49">
                          差異
                        </TableHead>
                        <TableHead align="right" className="w-43">
                          可入庫
                        </TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {po.lines.map((line) => {
                        const d = line.actual - line.expected;
                        return (
                          <TableRow key={line.sku}>
                            <TableCell>
                              <span className="flex flex-col gap-1">
                                <span>{skuOf(line.sku).name}</span>
                                <span className="font-mono text-xs text-(--text-secondary)">{line.sku}</span>
                              </span>
                            </TableCell>
                            <TableCell align="right" className="tabular-nums text-(--text-secondary)">
                              {line.expected}
                            </TableCell>
                            <TableCell align="right" className="tabular-nums">
                              {line.actual}
                            </TableCell>
                            <TableCell align="right" className="tabular-nums">
                              {line.damaged === 0 ? "—" : line.damaged}
                            </TableCell>
                            <TableCell align="center">
                              {d === 0 && line.damaged === 0 ? (
                                <Badge variant="success" tone="soft" size="md">
                                  相符
                                </Badge>
                              ) : (
                                <Badge variant="warning" tone="soft" size="md">
                                  {d !== 0 ? `${d > 0 ? "+" : ""}${d}` : ""}
                                  {d !== 0 && line.damaged > 0 ? "・" : ""}
                                  {line.damaged > 0 ? `瑕疵 ${line.damaged}` : ""}
                                </Badge>
                              )}
                            </TableCell>
                            <TableCell align="right" className="font-bold tabular-nums">
                              {line.actual - line.damaged}
                            </TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>

                  {/* 入庫的是「實到扣掉瑕疵」。這句話要寫在按鈕旁邊，不是等按完才
                      發現數字跟實到不一樣。 */}
                  <div className="flex flex-wrap items-center justify-between gap-3 border-t border-(--fc-hairline) pt-4">
                    <span className="font-sans text-xs text-(--text-secondary)">
                      瑕疵品不計入可售庫存，走退貨（RTV）流程處理。
                    </span>
                    <Button disabled={po.received} onClick={() => receive(po)}>
                      <PackageCheck aria-hidden="true" />
                      {po.received ? "已完成入庫" : "確認入庫"}
                    </Button>
                  </div>
                </CardContent>
              ) : null}
            </Card>
          );
        })}
      </TabsContent>

      {/* ---- 批號效期 ----------------------------------------------------- */}
      <TabsContent value="lots" className="flex flex-col gap-4">
        <Alert variant="info">
          <AlertMain>
            <AlertIcon />
            <AlertBody>
              <AlertTitle>依到期日排序，就是出貨順序</AlertTitle>
              <AlertDescription>
                先進先出：這張表由到期日最近的排到最遠，出貨時從最上面那一批開始扣。排序本身就是規則，不另外標一個「優先」欄位。
              </AlertDescription>
            </AlertBody>
          </AlertMain>
        </Alert>

        <Card variant="outlined" className="gap-4 p-6">
          <CardHeader className="p-0">
            <CardTitle className="text-base/[1.2]">批號清單</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-37">批號</TableHead>
                  <TableHead className="w-47">商品</TableHead>
                  <TableHead className="w-40">倉別</TableHead>
                  <TableHead align="right" className="w-29">
                    數量
                  </TableHead>
                  <TableHead className="w-40">到期日</TableHead>
                  <TableHead align="center" className="w-35">
                    效期
                  </TableHead>
                  <TableHead align="right" className="w-35">
                    追溯
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {[...LOTS]
                  .sort((a, b) => daysLeft(a.expiry) - daysLeft(b.expiry))
                  .map((lot) => {
                    const d = daysLeft(lot.expiry);
                    const tone = expiryTone(d);
                    return (
                      <TableRow key={lot.id}>
                        <TableCell className="font-mono text-sm">{lot.id}</TableCell>
                        <TableCell>{skuOf(lot.sku).name}</TableCell>
                        <TableCell className="text-(--text-secondary)">{warehouseName(lot.at)}</TableCell>
                        <TableCell align="right" className="tabular-nums">
                          {lot.qty}
                        </TableCell>
                        <TableCell className="tabular-nums text-(--text-secondary)">{lot.expiry}</TableCell>
                        <TableCell align="center">
                          <Badge variant={tone.tone} tone="soft" size="md">
                            {tone.label}
                          </Badge>
                        </TableCell>
                        <TableCell align="right">
                          {/* 沒有追溯紀錄的批號，按鈕是停用的 —— 不是點了才說沒有。 */}
                          <Button
                            variant="secondary"
                            size="sm"
                            disabled={!TRACE[lot.id]}
                            onClick={() => setTrace(lot)}
                          >
                            <FileClock aria-hidden="true" />
                            紀錄
                          </Button>
                        </TableCell>
                      </TableRow>
                    );
                  })}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </TabsContent>

      {/* ---- 簽收對話框 --------------------------------------------------- */}
      <Dialog open={signing !== null} onOpenChange={(next) => (next ? null : setSigning(null))}>
        <DialogContent size="sm" container={host}>
          <DialogHeader>
            <DialogTitle>簽收 {signing?.id}</DialogTitle>
            <DialogDescription>
              {signing ? `${skuOf(signing.sku).name}・出貨 ${signing.qty} 件` : ""}
            </DialogDescription>
          </DialogHeader>
          <div className="flex flex-col gap-4 py-4">
            <Field
              id="sign-qty"
              label="實際收到"
              hint="跟出貨數量不同時，差額會記在這張調撥單上。"
            >
              <Input
                {...fieldControlProps("sign-qty")}
                inputMode="numeric"
                value={signQty}
                onChange={(e) => setSignQty(e.target.value.replace(/\D/g, ""))}
              />
            </Field>
            {signing && Number(signQty) !== signing.qty ? (
              <Alert variant="warning">
                <AlertMain>
                  <AlertIcon />
                  <AlertBody>
                    <AlertTitle>
                      與出貨數量差 {Math.abs(Number(signQty) - signing.qty)} 件
                    </AlertTitle>
                    <AlertDescription>
                      入庫的是實收數量，差額會留在這張單上，不會自動補平。
                    </AlertDescription>
                  </AlertBody>
                </AlertMain>
              </Alert>
            ) : null}
          </div>
          <DialogFooter>
            <Button onClick={sign}>確認簽收</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ---- 追溯側邊欄 --------------------------------------------------- */}
      <Drawer open={trace !== null} onOpenChange={(next) => (next ? null : setTrace(null))}>
        <DrawerContent side="right" size="lg">
          <DrawerHeader className="h-auto flex-col items-start justify-center gap-1 py-4">
            <DrawerTitle className="font-mono">{trace?.id}</DrawerTitle>
            <DrawerDescription>{trace ? skuOf(trace.sku).name : ""}</DrawerDescription>
          </DrawerHeader>
          <DrawerBody className="flex flex-col gap-8">
            <DescriptionList>
              <DescriptionItem>
                <DescriptionTerm>數量</DescriptionTerm>
                <DescriptionDetails>{trace?.qty}</DescriptionDetails>
              </DescriptionItem>
              <DescriptionItem>
                <DescriptionTerm>倉別</DescriptionTerm>
                <DescriptionDetails>{trace ? warehouseName(trace.at) : ""}</DescriptionDetails>
              </DescriptionItem>
              <DescriptionItem>
                <DescriptionTerm>到期日</DescriptionTerm>
                <DescriptionDetails>
                  {trace ? `${trace.expiry}（${expiryTone(daysLeft(trace.expiry)).label}）` : ""}
                </DescriptionDetails>
              </DescriptionItem>
              <DescriptionItem>
                <DescriptionTerm>來源採購單</DescriptionTerm>
                <DescriptionDetails>{trace?.from}</DescriptionDetails>
              </DescriptionItem>
            </DescriptionList>

            <div className="flex flex-col gap-3">
              <p className="font-sans text-sm font-bold text-(--fc-page-title)">追溯歷程</p>
              <Timeline>
                {(trace && TRACE[trace.id] ? TRACE[trace.id] : []).map((e) => (
                  <TimelineItem key={e.what} status={e.status} size="compact">
                    <TimelineContent>
                      <TimelineHeader>
                        <TimelineTitle>{e.what}</TimelineTitle>
                        <TimelineTime>{e.when}</TimelineTime>
                      </TimelineHeader>
                    </TimelineContent>
                  </TimelineItem>
                ))}
              </Timeline>
            </div>
          </DrawerBody>
          <DrawerFooter>
            <Button variant="secondary" onClick={() => setTrace(null)}>
              關閉
            </Button>
          </DrawerFooter>
        </DrawerContent>
      </Drawer>

      {stack}
    </Tabs>
  );
}
