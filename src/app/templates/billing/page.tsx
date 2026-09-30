"use client";

import * as React from "react";
import { createPortal } from "react-dom";
import { CreditCard, Download, Landmark, MoreVertical, Plus, RefreshCw, Wallet } from "lucide-react";
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Legend, XAxis, YAxis } from "recharts";

import {
  Alert,
  AlertAction,
  AlertBody,
  AlertClose,
  AlertDescription,
  AlertIcon,
  AlertMain,
  AlertTitle,
} from "@/registry/syncai/ui/alert";
import { Badge } from "@/registry/syncai/ui/badge";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/registry/syncai/ui/breadcrumb";
import { Button } from "@/registry/syncai/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/registry/syncai/ui/card";
import {
  ChartContainer,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/registry/syncai/ui/chart";
import { Chip } from "@/registry/syncai/ui/chip";
import { DataGrid, type DataGridColumn } from "@/registry/syncai/ui/data-grid";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/registry/syncai/ui/dropdown-menu";
import { Progress } from "@/registry/syncai/ui/progress";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/registry/syncai/ui/select";
import {
  Statistic,
  StatisticHeader,
  StatisticLabel,
  StatisticSparkline,
  StatisticTrend,
  StatisticValue,
} from "@/registry/syncai/ui/statistic";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/registry/syncai/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/registry/syncai/ui/tabs";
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
 * Templates > 用量與帳務.
 *
 * 一整頁，不是一段示範：一個按用量收費的 SaaS，帳務這一段從頭到尾。四個分頁
 * 是四個不同的人在問四件事 —— 用戶看自己用了多少、換一張卡、找一張發票，管理
 * 員看整站的收入。它們共用頁首與同一個計費週期。
 *
 * 每一塊都是既有的元件：Statistic、Progress、Chart、Card、Table、DataGrid、
 * Alert、Badge、Chip、Toast、DropdownMenu、Select、Tabs、Button。這一頁自己沒
 * 有寫任何尺寸、圓角或色碼。
 * ------------------------------------------------------------------------- */

const VIEWS = [
  {
    value: "usage",
    tab: "用量與台帳",
    title: "用量計費與台帳明細",
    lead: "這個週期用掉多少、還剩多少、超出去要付多少",
  },
  {
    value: "payment",
    tab: "支付方式",
    title: "支付方式與扣款維護",
    lead: "綁定與更換付款方式，處理過期的卡片與失敗的扣款",
  },
  {
    value: "invoices",
    tab: "發票與交易",
    title: "發票與交易歷史紀錄",
    lead: "下載過往發票，查看每一次扣款的結果",
  },
  {
    value: "revenue",
    tab: "營運戰情室",
    title: "平台營運與收入戰情室",
    lead: "給平台管理員：全站的收入、流失與訂閱狀態",
  },
] as const;

type ViewValue = (typeof VIEWS)[number]["value"];

type Cycle = "2026-09" | "2026-08" | "2026-07";

const CYCLE_LABEL: Record<Cycle, string> = {
  "2026-09": "2026 年 9 月",
  "2026-08": "2026 年 8 月",
  "2026-07": "2026 年 7 月",
};

/** 一個週期有幾天、走到第幾天 —— 額度用得快不快要看這個，不是只看百分比。 */
const CYCLE_PROGRESS: Record<Cycle, { day: number; days: number }> = {
  "2026-09": { day: 23, days: 30 },
  "2026-08": { day: 31, days: 31 },
  "2026-07": { day: 31, days: 31 },
};

const NT = (n: number) => `NT$ ${n.toLocaleString("en-US")}`;

/* --- 分頁一：用量與台帳 -------------------------------------------------- */

/** 三支計量表。included 是方案含的額度，rate 是超出之後每一單位的價格。
 *  超額費用不是寫死的數字，是 (used - included) x rate 算出來的。 */
type Meter = {
  key: string;
  label: string;
  unit: string;
  used: number;
  included: number;
  /** 超出額度後每一單位的價格。 */
  rate: number;
  /** 顯示用的縮放：API 與 Token 以百萬為單位讀才不會是一串零。 */
  scale?: { by: number; suffix: string };
};

const METERS: Record<Cycle, Meter[]> = {
  "2026-09": [
    { key: "api", label: "API 呼叫", unit: "次", used: 4_620_000, included: 5_000_000, rate: 0.00004, scale: { by: 1_000_000, suffix: "M" } },
    { key: "storage", label: "儲存空間", unit: "GB", used: 1_184, included: 1_000, rate: 2.4 },
    { key: "token", label: "Token 消耗", unit: "個", used: 18_400_000, included: 20_000_000, rate: 0.000012, scale: { by: 1_000_000, suffix: "M" } },
  ],
  "2026-08": [
    { key: "api", label: "API 呼叫", unit: "次", used: 5_310_000, included: 5_000_000, rate: 0.00004, scale: { by: 1_000_000, suffix: "M" } },
    { key: "storage", label: "儲存空間", unit: "GB", used: 962, included: 1_000, rate: 2.4 },
    { key: "token", label: "Token 消耗", unit: "個", used: 21_800_000, included: 20_000_000, rate: 0.000012, scale: { by: 1_000_000, suffix: "M" } },
  ],
  "2026-07": [
    { key: "api", label: "API 呼叫", unit: "次", used: 3_940_000, included: 5_000_000, rate: 0.00004, scale: { by: 1_000_000, suffix: "M" } },
    { key: "storage", label: "儲存空間", unit: "GB", used: 806, included: 1_000, rate: 2.4 },
    { key: "token", label: "Token 消耗", unit: "個", used: 14_200_000, included: 20_000_000, rate: 0.000012, scale: { by: 1_000_000, suffix: "M" } },
  ],
};

const PLAN_FEE = 24_000;

const meterAmount = (m: Meter) => Math.round(Math.max(0, m.used - m.included) * m.rate);
const meterPct = (m: Meter) => (m.used / m.included) * 100;
const meterShow = (m: Meter, n: number) =>
  m.scale ? `${(n / m.scale.by).toFixed(1)}${m.scale.suffix}` : n.toLocaleString("en-US");

/** 三支計量表逐月的用量，換算成「佔額度的百分比」才放得進同一張圖 —— 次數、GB
 *  與 Token 的絕對值差了六個數量級。100% 那條線就是額度。 */
const USAGE_TREND = [
  { x: "4 月", api: 62, storage: 71, token: 48 },
  { x: "5 月", api: 71, storage: 76, token: 59 },
  { x: "6 月", api: 68, storage: 79, token: 64 },
  { x: "7 月", api: 79, storage: 81, token: 71 },
  { x: "8 月", api: 106, storage: 96, token: 109 },
  { x: "9 月", api: 92, storage: 118, token: 92 },
];

const USAGE_CONFIG = {
  api: { label: "API 呼叫", color: "var(--chart-1)" },
  storage: { label: "儲存空間", color: "var(--chart-2)" },
  token: { label: "Token 消耗", color: "var(--chart-3)" },
} satisfies ChartConfig;

/** 台帳：一筆一筆的流水，不是彙總。金額是 數量 x 單價 算出來的。 */
type LedgerRow = { at: string; meter: string; source: string; qty: number; unit: string; rate: number };

const LEDGER: LedgerRow[] = [
  { at: "09/23 14:02", meter: "API 呼叫", source: "prod-gateway", qty: 182_400, unit: "次", rate: 0.00004 },
  { at: "09/23 09:41", meter: "Token 消耗", source: "assistant-api", qty: 940_000, unit: "個", rate: 0.000012 },
  { at: "09/22 23:10", meter: "儲存空間", source: "asset-bucket", qty: 34, unit: "GB", rate: 2.4 },
  { at: "09/22 16:28", meter: "API 呼叫", source: "batch-import", qty: 96_800, unit: "次", rate: 0.00004 },
  { at: "09/22 08:05", meter: "Token 消耗", source: "report-writer", qty: 412_000, unit: "個", rate: 0.000012 },
  { at: "09/21 19:33", meter: "儲存空間", source: "backup-vault", qty: 58, unit: "GB", rate: 2.4 },
];

/* --- 分頁二：支付方式 ---------------------------------------------------- */

/** 持卡人一律是這份範本虛構的公司。示範資料不掛真人的身分 —— 這一頁會被公開
 *  閱讀，而且範本是給人整段搬走的。 */
type Method = {
  id: string;
  kind: "card" | "bank";
  brand: string;
  tail: string;
  holder: string;
  expires: string;
  expired: boolean;
  /** 3D Secure：已驗證、待驗證、不適用（轉帳沒有這一項）。 */
  secure: "verified" | "pending" | "n/a";
};

const INITIAL_METHODS: Method[] = [
  { id: "pm_visa", kind: "card", brand: "Visa", tail: "4242", holder: "SYNCROBOTIC CO LTD", expires: "09 / 28", expired: false, secure: "verified" },
  { id: "pm_master", kind: "card", brand: "Mastercard", tail: "8817", holder: "SYNCROBOTIC CO LTD", expires: "08 / 26", expired: true, secure: "verified" },
  { id: "pm_jcb", kind: "card", brand: "JCB", tail: "0391", holder: "SYNCROBOTIC CO LTD", expires: "03 / 29", expired: false, secure: "pending" },
  { id: "pm_bank", kind: "bank", brand: "台北富邦", tail: "6620", holder: "賽科睿博特股份有限公司", expires: "—", expired: false, secure: "n/a" },
];

const SECURE_LABEL: Record<Method["secure"], { label: string; tone: "success" | "warning" | "info" }> = {
  verified: { label: "3D Secure 已驗證", tone: "success" },
  pending: { label: "3D Secure 待驗證", tone: "warning" },
  "n/a": { label: "不適用 3D Secure", tone: "info" },
};

/* --- 分頁三：發票與交易 -------------------------------------------------- */

type Invoice = {
  id: string;
  issued: string;
  period: string;
  net: number;
  tax: number;
  status: "已付款" | "待付款" | "失敗";
};

const INVOICES: Invoice[] = [
  { id: "INV-2026-0912", issued: "2026/09/01", period: "2026 年 8 月", net: 31_240, tax: 1_562, status: "失敗" },
  { id: "INV-2026-0811", issued: "2026/08/01", period: "2026 年 7 月", net: 24_000, tax: 1_200, status: "已付款" },
  { id: "INV-2026-0710", issued: "2026/07/01", period: "2026 年 6 月", net: 26_880, tax: 1_344, status: "已付款" },
  { id: "INV-2026-0609", issued: "2026/06/01", period: "2026 年 5 月", net: 24_000, tax: 1_200, status: "已付款" },
  { id: "INV-2026-0508", issued: "2026/05/01", period: "2026 年 4 月", net: 24_000, tax: 1_200, status: "已付款" },
  { id: "INV-2026-0407", issued: "2026/04/01", period: "2026 年 3 月", net: 22_400, tax: 1_120, status: "已付款" },
  { id: "INV-2026-0306", issued: "2026/03/01", period: "2026 年 2 月", net: 22_400, tax: 1_120, status: "已付款" },
  { id: "INV-2026-1013", issued: "2026/10/01", period: "2026 年 9 月", net: 28_416, tax: 1_420, status: "待付款" },
];

const INVOICE_TONE: Record<Invoice["status"], "success" | "warning" | "error"> = {
  已付款: "success",
  待付款: "warning",
  失敗: "error",
};

/* --- 分頁四：營運戰情室 -------------------------------------------------- */

type RevenueStat = {
  label: string;
  term: string;
  value: string;
  suffix: string;
  trend?: { direction: "up" | "down"; value: string };
  /** 給「往下才是好事」的指標用 —— 見下面流失率那一列的註解。 */
  good?: string;
  spark: number[];
};

const REVENUE_STATS: RevenueStat[] = [
  { label: "月重複性收入", term: "MRR", value: "8.42", suffix: "M", trend: { direction: "up" as const, value: "6.8%" }, spark: [6.1, 6.4, 6.9, 7.2, 7.6, 7.9, 8.1, 8.42] },
  { label: "年化收入", term: "ARR", value: "101.0", suffix: "M", trend: { direction: "up" as const, value: "6.8%" }, spark: [73, 77, 83, 86, 91, 95, 97, 101] },
  { label: "客戶終身價值", term: "LTV", value: "486", suffix: "K", trend: { direction: "up" as const, value: "2.4%" }, spark: [441, 448, 452, 460, 466, 471, 478, 486] },
  // 流失率沒有 trend：StatisticTrend 只看方向給顏色，往下一律是負面的那一色，
  // 而流失率往下是好事。這一張改掛一顆 success 的徽章，顏色才說得對。
  { label: "月流失率", term: "Churn Rate", value: "3.1", suffix: "%", good: "−0.6pt", spark: [4.6, 4.4, 4.1, 3.9, 3.7, 3.5, 3.3, 3.1] },
];

const MRR_TREND = [
  { x: "2月", mrr: 6.12, churn: 4.6 },
  { x: "3月", mrr: 6.44, churn: 4.4 },
  { x: "4月", mrr: 6.91, churn: 4.1 },
  { x: "5月", mrr: 7.18, churn: 3.9 },
  { x: "6月", mrr: 7.63, churn: 3.7 },
  { x: "7月", mrr: 7.94, churn: 3.5 },
  { x: "8月", mrr: 8.07, churn: 3.3 },
  { x: "9月", mrr: 8.42, churn: 3.1 },
];

const MRR_CONFIG = {
  mrr: { label: "MRR（百萬）", color: "var(--chart-1)" },
  churn: { label: "流失率（%）", color: "var(--chart-2)" },
} satisfies ChartConfig;

type Account = {
  id: string;
  name: string;
  plan: string;
  mrr: number;
  renews: string;
  status: "訂閱中" | "試用中" | "待續約" | "已流失";
};

const ACCOUNTS: Account[] = [
  { id: "acc_orbie", name: "Orbie Labs", plan: "Enterprise", mrr: 186_000, renews: "2026/11/30", status: "訂閱中" },
  { id: "acc_localmind", name: "LocalMind", plan: "Growth", mrr: 72_000, renews: "2026/10/14", status: "待續約" },
  { id: "acc_northwind", name: "Northwind Retail", plan: "Enterprise", mrr: 214_000, renews: "2027/01/09", status: "訂閱中" },
  { id: "acc_pinecrest", name: "Pinecrest Health", plan: "Growth", mrr: 68_000, renews: "2026/10/02", status: "待續約" },
  { id: "acc_harbor", name: "Harbor Logistics", plan: "Starter", mrr: 18_000, renews: "2026/12/21", status: "訂閱中" },
  { id: "acc_bluefin", name: "Bluefin Studio", plan: "Starter", mrr: 0, renews: "2026/09/18", status: "已流失" },
  { id: "acc_vellum", name: "Vellum Press", plan: "Growth", mrr: 0, renews: "2026/10/08", status: "試用中" },
  { id: "acc_kestrel", name: "Kestrel Robotics", plan: "Enterprise", mrr: 156_000, renews: "2026/11/02", status: "訂閱中" },
];

const ACCOUNT_TONE: Record<Account["status"], "success" | "info" | "warning" | "error"> = {
  訂閱中: "success",
  試用中: "info",
  待續約: "warning",
  已流失: "error",
};

/* --- 提示 ---------------------------------------------------------------- */

type Note = { id: number; variant: ToastVariant; position: ToastPosition; title?: string; body: string };

function useIsClient() {
  return React.useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
}

/** 跟 Settings 範本同一套：動作要說出它做了什麼，不然按鈕跟死的一樣。 */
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

export default function BillingTemplate() {
  const { notify, stack } = useNotes();
  const [host, setHost] = React.useState<HTMLDivElement | null>(null);
  const [view, setView] = React.useState<ViewValue>("usage");
  const [cycle, setCycle] = React.useState<Cycle>("2026-09");
  const [methods, setMethods] = React.useState(INITIAL_METHODS);
  const [defaultId, setDefaultId] = React.useState("pm_visa");
  const [failure, setFailure] = React.useState(true);
  const [picked, setPicked] = React.useState<string[]>([]);

  const current = VIEWS.find((v) => v.value === view) ?? VIEWS[0];
  const meters = METERS[cycle];
  const period = CYCLE_PROGRESS[cycle];

  /** 預估帳單 = 方案月費 + 每一支計量表的超額。全部算出來，沒有寫死的總額。 */
  const overage = meters.reduce((sum, m) => sum + meterAmount(m), 0);
  const estimate = PLAN_FEE + overage;
  const overMeters = meters.filter((m) => m.used > m.included);

  const download = (what: string) =>
    notify({ variant: "simple", position: "bottom-center", body: `開始下載 ${what}` });

  // 欄寬 = 內容需要 + 平均的一份，只在「資料欄」之間平均。checkbox 與操作欄裝的
  // 是固定大小的控制項（一個勾選框、一顆圖示鍵），跟著一起加寬只會變成兩塊空白，
  // 所以它們留自己該有的寬度就好。
  const invoiceColumns: DataGridColumn<Invoice>[] = [
    {
      id: "id",
      header: "發票號碼",
      sortable: true,
      sortValue: (row) => row.id,
      className: "w-42",
      accessor: (row) => <span className="font-mono text-sm">{row.id}</span>,
    },
    { id: "issued", header: "開立日", sortable: true, sortValue: (row) => row.issued, className: "w-33", accessor: (row) => row.issued },
    { id: "period", header: "計費期間", className: "w-34", accessor: (row) => row.period },
    {
      id: "net",
      header: "金額",
      align: "right",
      sortable: true,
      sortValue: (row) => row.net,
      className: "w-33",
      accessor: (row) => <span className="tabular-nums">{NT(row.net)}</span>,
    },
    {
      id: "tax",
      header: "稅額",
      align: "right",
      className: "w-30",
      accessor: (row) => <span className="tabular-nums text-(--text-secondary)">{NT(row.tax)}</span>,
    },
    {
      id: "total",
      header: "應付總額",
      align: "right",
      sortable: true,
      sortValue: (row) => row.net + row.tax,
      className: "w-33",
      accessor: (row) => <span className="font-bold tabular-nums">{NT(row.net + row.tax)}</span>,
    },
    {
      id: "status",
      header: "狀態",
      align: "center",
      className: "w-24",
      accessor: (row) => (
        <Badge variant={INVOICE_TONE[row.status]} tone="soft" size="md">
          {row.status}
        </Badge>
      ),
    },
  ];

  const accountColumns: DataGridColumn<Account>[] = [
    { id: "name", header: "客戶", sortable: true, sortValue: (row) => row.name, className: "w-56", accessor: (row) => row.name },
    {
      id: "plan",
      header: "方案",
      sortable: true,
      sortValue: (row) => row.plan,
      className: "w-44",
      accessor: (row) => (
        <Chip variant="secondary" size="sm">
          {row.plan}
        </Chip>
      ),
    },
    {
      id: "mrr",
      header: "MRR",
      align: "right",
      sortable: true,
      sortValue: (row) => row.mrr,
      className: "w-50",
      accessor: (row) => <span className="tabular-nums">{row.mrr === 0 ? "—" : NT(row.mrr)}</span>,
    },
    { id: "renews", header: "續約日", sortable: true, sortValue: (row) => row.renews, className: "w-49", accessor: (row) => row.renews },
    {
      id: "status",
      header: "狀態",
      align: "center",
      className: "w-39",
      accessor: (row) => (
        <Badge variant={ACCOUNT_TONE[row.status]} tone="soft" size="md">
          {row.status}
        </Badge>
      ),
    },
  ];

  return (
    // 跟另外兩份範本同一套節奏：整頁一個垂直間距 16，四周留 24。Tabs 的 root 就
    // 是這個外框 —— TabsList 在頁首、TabsContent 在公告下面，要同一個 root 才連
    // 得起來。計費週期是四個檢視共用的。
    <Tabs
      ref={setHost}
      value={view}
      onValueChange={(next) => setView(next as ViewValue)}
      className="flex flex-col gap-4 px-6 py-6 sm:px-10"
    >
      <header className="flex flex-col gap-4">
        <div className="flex flex-col gap-3">
          <Breadcrumb>
            <BreadcrumbList>
              <BreadcrumbItem>
                <BreadcrumbLink href="#">Syncrobotic Cloud</BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                <BreadcrumbPage>用量與帳務</BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
          {/* 四顆膠囊在 390 要 468，畫面扣掉留白只剩 342 —— 整條讓它自己橫捲，
              而不是把頁面推寬。負邊距讓它捲到螢幕邊緣，才看得出後面還有東西。
              膠囊的滑動標記是絕對定位的，所以是捲動不是換行。 */}
          <div className="-mx-6 overflow-x-auto px-6 sm:mx-0 sm:px-0">
            <TabsList variant="capsule" className="w-fit">
              {VIEWS.map((v) => (
                <TabsTrigger key={v.value} value={v.value}>
                  {v.tab}
                </TabsTrigger>
              ))}
            </TabsList>
          </div>
        </div>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="flex flex-col gap-1">
            <h1 className="font-sans text-2xl font-bold text-(--fc-page-title)">{current.title}</h1>
            <p className="font-sans text-sm text-(--fc-body)">
              {current.lead}・{CYCLE_LABEL[cycle]}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Select value={cycle} onValueChange={(next) => setCycle(next as Cycle)}>
              <SelectTrigger aria-label="計費週期" className="w-[160px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent container={host}>
                {(Object.keys(CYCLE_LABEL) as Cycle[]).map((key) => (
                  <SelectItem key={key} value={key}>
                    {CYCLE_LABEL[key]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button variant="secondary" onClick={() => download(`${CYCLE_LABEL[cycle]}對帳單`)}>
              <Download aria-hidden="true" />
              下載對帳單
            </Button>
          </div>
        </div>
      </header>

      {/* 扣款失敗會擋住整個帳戶，所以不管在哪一個分頁都要看得到。 */}
      {failure ? (
        <Alert variant="error">
          <AlertMain>
            <AlertIcon />
            <AlertBody>
              <AlertTitle>INV-2026-0912 扣款失敗</AlertTitle>
              <AlertDescription>
                Mastercard •••• 8817 已於 2026/08 過期。7 天內未完成付款，API 金鑰會轉為唯讀。
              </AlertDescription>
            </AlertBody>
          </AlertMain>
          <AlertAction
            onClick={() => {
              setView("payment");
              notify({ variant: "simple", position: "bottom-center", body: "已帶你到支付方式" });
            }}
          >
            更新付款方式
          </AlertAction>
          <AlertClose onClick={() => setFailure(false)} />
        </Alert>
      ) : null}

      {/* ---- 用量與台帳 --------------------------------------------------- */}
      <TabsContent value="usage" className="flex flex-col gap-4">
        {/* 三支計量表各一張卡。百分比自己不會說「用太快了」—— 所以每張卡都把
            「週期走了幾成」印在旁邊，兩個數字擺在一起才讀得出節奏。 */}
        <div className="grid grid-cols-[minmax(0,1fr)] gap-4 lg:grid-cols-3">
          {meters.map((m) => {
            const pct = meterPct(m);
            const over = m.used > m.included;
            return (
              <Card key={m.key} variant="outlined" className="gap-4 p-6">
                <CardHeader className="flex flex-row items-start justify-between p-0">
                  <CardTitle className="text-base/[1.2]">{m.label}</CardTitle>
                  <Badge variant={over ? "error" : "info"} tone="soft" size="md">
                    {pct.toFixed(0)}%
                  </Badge>
                </CardHeader>
                <CardContent className="flex flex-col gap-3 p-0">
                  <p className="font-sans text-2xl font-bold tabular-nums text-(--fc-page-title)">
                    {meterShow(m, m.used)}
                    <span className="pl-1 text-sm font-normal text-(--text-secondary)">
                      / {meterShow(m, m.included)} {m.unit}
                    </span>
                  </p>
                  <Progress value={Math.min(100, pct)} status={over ? "error" : "default"} />
                  <p className="font-sans text-xs text-(--text-secondary)">
                    週期走了 {((period.day / period.days) * 100).toFixed(0)}%
                    {over ? `・超出 ${meterShow(m, m.used - m.included)} ${m.unit}，約 ${NT(meterAmount(m))}` : `・剩 ${meterShow(m, m.included - m.used)} ${m.unit}`}
                  </p>
                </CardContent>
              </Card>
            );
          })}
        </div>

        <div className="grid grid-cols-[minmax(0,1fr)] items-stretch gap-4 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
          <Card variant="outlined" className="gap-4 p-6">
            <CardHeader className="p-0">
              <CardTitle className="text-base/[1.2]">歷史用量・佔額度的百分比</CardTitle>
            </CardHeader>
            <CardContent className="h-[280px] p-0">
              {/* 三支表的絕對值差了六個數量級（次、GB、個），換算成佔額度的百分比
                  才放得進同一張圖，而 100 這條線剛好就是額度。 */}
              <ChartContainer config={USAGE_CONFIG} className="h-full">
                <BarChart data={USAGE_TREND} margin={{ top: 8, right: 24, left: 8, bottom: 0 }} barGap={2} barCategoryGap="22%">
                  <CartesianGrid vertical={false} />
                  <XAxis dataKey="x" tickLine={false} axisLine={false} tickMargin={8} fontSize={10} interval={0} />
                  <YAxis tickLine={false} axisLine={false} tickMargin={8} fontSize={10} width={40} unit="%" />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Bar dataKey="api" fill="var(--color-api)" radius={[4, 4, 0, 0]} maxBarSize={18} />
                  <Bar dataKey="storage" fill="var(--color-storage)" radius={[4, 4, 0, 0]} maxBarSize={18} />
                  <Bar dataKey="token" fill="var(--color-token)" radius={[4, 4, 0, 0]} maxBarSize={18} />
                  <Legend itemSorter={null} content={<ChartLegendContent />} />
                </BarChart>
              </ChartContainer>
            </CardContent>
          </Card>

          {/* 預估帳單：方案月費加上每一支表的超額，逐項列出來 —— 一個總額說不出
              它為什麼是這個數字。 */}
          <Card variant="outlined" className="gap-4 p-6">
            <CardHeader className="p-0">
              <CardTitle className="text-base/[1.2]">本期預估帳單</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-1 flex-col gap-4 p-0">
              {/* 大數字是含稅的應付金額 —— 未稅小計放在下面的明細裡拆解，
                  一個人看這張卡是想知道會被扣多少。 */}
              <p className="font-sans text-3xl font-bold tabular-nums text-(--fc-page-title)">
                {NT(Math.round(estimate * 1.05))}
              </p>
              <ul className="flex flex-col gap-3">
                <li className="flex items-baseline justify-between gap-3">
                  <span className="font-sans text-sm text-(--fc-body)">方案月費</span>
                  <span className="font-sans text-sm tabular-nums text-(--fc-body)">{NT(PLAN_FEE)}</span>
                </li>
                {overMeters.length === 0 ? (
                  <li className="font-sans text-sm text-(--text-secondary)">這個週期沒有超出額度。</li>
                ) : (
                  overMeters.map((m) => (
                    <li key={m.key} className="flex items-baseline justify-between gap-3">
                      <span className="font-sans text-sm text-(--fc-body)">
                        {m.label}超額
                        <span className="pl-2 text-xs text-(--text-secondary)">
                          {meterShow(m, m.used - m.included)} {m.unit}
                        </span>
                      </span>
                      <span className="font-sans text-sm tabular-nums text-(--fc-body)">{NT(meterAmount(m))}</span>
                    </li>
                  ))
                )}
                <li className="flex items-baseline justify-between gap-3 border-t border-(--fc-hairline) pt-3">
                  <span className="font-sans text-sm text-(--fc-body)">未稅小計</span>
                  <span className="font-sans text-sm tabular-nums text-(--fc-body)">{NT(estimate)}</span>
                </li>
                <li className="flex items-baseline justify-between gap-3">
                  <span className="font-sans text-sm text-(--fc-body)">營業稅 5%</span>
                  <span className="font-sans text-sm tabular-nums text-(--fc-body)">{NT(Math.round(estimate * 0.05))}</span>
                </li>
                <li className="flex items-baseline justify-between gap-3">
                  <span className="font-sans text-sm font-bold text-(--fc-page-title)">應付總額</span>
                  <span className="font-sans text-sm font-bold tabular-nums text-(--fc-page-title)">
                    {NT(Math.round(estimate * 1.05))}
                  </span>
                </li>
              </ul>
              <p className="mt-auto font-sans text-xs text-(--text-secondary)">
                以 {CYCLE_LABEL[cycle]} 第 {period.day} 天的用量估算，實際金額以開立的發票為準。
              </p>
            </CardContent>
          </Card>
        </div>

        <Card variant="outlined" className="gap-4 p-6">
          <CardHeader className="flex flex-row items-center justify-between p-0">
            <CardTitle className="text-base/[1.2]">用量台帳</CardTitle>
            <Button variant="secondary" size="sm" onClick={() => download("用量台帳 CSV")}>
              <Download aria-hidden="true" />
              匯出 CSV
            </Button>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                {/* 欄寬 = 內容需要 + 平均的一份。內容總共要 653、表格是 1043，
                    多出來的 390 分成六份，每欄各加 65 —— 按比例分的話寬欄會拿走
                    更多，餘裕就不平均了。外層有 overflow-x-auto，窄螢幕是捲動。 */}
                <TableRow>
                  <TableHead className="w-43">時間</TableHead>
                  <TableHead className="w-42">計量項目</TableHead>
                  <TableHead className="w-52">來源</TableHead>
                  <TableHead align="right" className="w-41">
                    用量
                  </TableHead>
                  <TableHead align="right" className="w-46">
                    單價
                  </TableHead>
                  <TableHead align="right" className="w-38">
                    小計
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {LEDGER.map((row) => (
                  <TableRow key={`${row.at}-${row.source}`}>
                    <TableCell className="tabular-nums">{row.at}</TableCell>
                    <TableCell>{row.meter}</TableCell>
                    <TableCell className="font-mono text-sm">{row.source}</TableCell>
                    <TableCell align="right" className="tabular-nums">
                      {row.qty.toLocaleString("en-US")} {row.unit}
                    </TableCell>
                    <TableCell align="right" className="tabular-nums text-(--text-secondary)">
                      {row.rate} / {row.unit}
                    </TableCell>
                    <TableCell align="right" className="tabular-nums">
                      {NT(Math.round(row.qty * row.rate))}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </TabsContent>

      {/* ---- 支付方式 ----------------------------------------------------- */}
      <TabsContent value="payment" className="flex flex-col gap-4">
        <div className="grid grid-cols-[minmax(0,1fr)] gap-4 xl:grid-cols-2">
          {methods.map((m) => {
            const isDefault = m.id === defaultId;
            const secure = SECURE_LABEL[m.secure];
            return (
              <Card key={m.id} variant="outlined" className="gap-4 p-6">
                <CardHeader className="flex flex-row items-start justify-between p-0">
                  <span className="flex items-center gap-3">
                    {/* 卡別用文字，不用品牌圖示：那些是註冊商標，不屬於這個系統。 */}
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-md bg-(--fc-chip-bg)">
                      {m.kind === "card" ? (
                        <CreditCard className="size-5 text-(--fc-nav-muted)" aria-hidden="true" />
                      ) : (
                        <Landmark className="size-5 text-(--fc-nav-muted)" aria-hidden="true" />
                      )}
                    </span>
                    <span className="flex flex-col gap-1">
                      <CardTitle className="text-base/[1.2]">
                        {m.brand} •••• {m.tail}
                      </CardTitle>
                      <span className="font-sans text-xs text-(--text-secondary)">{m.holder}</span>
                    </span>
                  </span>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label={`${m.brand} ${m.tail} 的操作`}
                        className="size-7 rounded text-muted-foreground hover:bg-muted hover:text-foreground"
                      >
                        <MoreVertical aria-hidden="true" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" container={host}>
                      <DropdownMenuItem
                        disabled={isDefault || m.expired}
                        onSelect={() => {
                          setDefaultId(m.id);
                          notify({ variant: "simple", position: "bottom-center", body: `預設扣款改為 ${m.brand} •••• ${m.tail}` });
                        }}
                      >
                        設為預設扣款
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        onSelect={() =>
                          notify({ variant: "simple", position: "bottom-center", body: `已寄出 ${m.brand} •••• ${m.tail} 的驗證連結` })
                        }
                      >
                        重新驗證
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem
                        variant="destructive"
                        disabled={isDefault}
                        onSelect={() => {
                          setMethods((all) => all.filter((x) => x.id !== m.id));
                          notify({ variant: "simple", position: "bottom-center", body: `已移除 ${m.brand} •••• ${m.tail}` });
                        }}
                      >
                        移除
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </CardHeader>
                <CardContent className="flex flex-col gap-4 p-0">
                  <div className="flex flex-wrap items-center gap-2">
                    {isDefault ? (
                      <Badge variant="primary" tone="soft" size="md">
                        預設扣款
                      </Badge>
                    ) : null}
                    <Badge variant={secure.tone} tone="soft" size="md">
                      {secure.label}
                    </Badge>
                    {m.expired ? (
                      <Badge variant="error" tone="soft" size="md">
                        已過期
                      </Badge>
                    ) : null}
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <span className="font-sans text-sm text-(--text-secondary)">有效期限 {m.expires}</span>
                    {m.expired ? (
                      <Button
                        size="sm"
                        onClick={() =>
                          notify({ variant: "simple", position: "bottom-center", body: `開始更新 ${m.brand} •••• ${m.tail}` })
                        }
                      >
                        <RefreshCw aria-hidden="true" />
                        更新卡片
                      </Button>
                    ) : (
                      <Button
                        variant="secondary"
                        size="sm"
                        disabled={isDefault}
                        onClick={() => {
                          setDefaultId(m.id);
                          notify({ variant: "simple", position: "bottom-center", body: `預設扣款改為 ${m.brand} •••• ${m.tail}` });
                        }}
                      >
                        {isDefault ? "目前的預設" : "設為預設"}
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            );
          })}

          {/* 新增的入口跟卡片同一個格線，不是漂在下面的一顆按鈕。 */}
          <Card variant="outlined" className="items-center justify-center gap-3 border-dashed p-6">
            <span className="flex size-10 items-center justify-center rounded-md bg-(--fc-chip-bg)">
              <Wallet className="size-5 text-(--fc-nav-muted)" aria-hidden="true" />
            </span>
            <p className="font-sans text-sm text-(--text-secondary)">再綁一張卡或一個轉帳帳戶</p>
            <Button
              variant="secondary"
              onClick={() => notify({ variant: "simple", position: "bottom-center", body: "開啟新增支付方式" })}
            >
              <Plus aria-hidden="true" />
              新增支付方式
            </Button>
          </Card>
        </div>
      </TabsContent>

      {/* ---- 發票與交易 --------------------------------------------------- */}
      <TabsContent value="invoices" className="flex flex-col gap-4">
        <Card variant="outlined" className="gap-4 p-6">
          <CardHeader className="flex flex-row items-center justify-between p-0">
            <CardTitle className="text-base/[1.2]">交易歷史</CardTitle>
            <Button variant="secondary" size="sm" onClick={() => download("全部發票（ZIP）")}>
              <Download aria-hidden="true" />
              全部下載
            </Button>
          </CardHeader>
          <CardContent className="p-0">
            {/* 選起來之後工具列換成批次下載 —— 這一頁最常做的事就是一次抓一整季
                的發票去報帳。 */}
            <DataGrid
              data={INVOICES}
              columns={invoiceColumns}
              getRowId={(row) => row.id}
              portalContainer={host}
              selectable
              onSelectedIdsChange={setPicked}
              searchPlaceholder="搜尋發票號碼或期間..."
              pageSize={8}
              pageSizeOptions={[8, 12, 24]}
              pageSizeSuffix="張發票"
              rowActionsLabel="操作"
              contextualActions={[
                { label: "批次下載 PDF", icon: Download, onClick: () => download(`${picked.length} 張發票`) },
              ]}
              rowActions={(row) => (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label={`${row.id} 的操作`}
                      className="size-7 rounded text-muted-foreground hover:bg-muted hover:text-foreground"
                    >
                      <MoreVertical aria-hidden="true" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" container={host}>
                    <DropdownMenuItem onSelect={() => download(`${row.id}.pdf`)}>下載 PDF</DropdownMenuItem>
                    <DropdownMenuItem
                      disabled={row.status === "已付款"}
                      onSelect={() =>
                        notify({ variant: "simple", position: "bottom-center", body: `重新扣款 ${row.id}` })
                      }
                    >
                      重新扣款
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onSelect={() => navigator.clipboard?.writeText(row.id)}>
                      複製發票號碼
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              )}
            />
          </CardContent>
        </Card>
      </TabsContent>

      {/* ---- 營運戰情室 --------------------------------------------------- */}
      <TabsContent value="revenue" className="flex flex-col gap-4">
        <div className="grid grid-cols-[minmax(0,1fr)] gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {REVENUE_STATS.map((stat) => (
            <Statistic key={stat.term} variant="card" className="gap-3 p-5">
              <StatisticHeader>
                {/* 固定兩行：中文一行、術語一行，都不斷詞 —— 跟 Analytics 那一頁
                    同一套，四張才等高而且數值落在同一條基線上。 */}
                <StatisticLabel>
                  <span className="block whitespace-nowrap">{stat.label}</span>
                  <span className="block whitespace-nowrap">{stat.term}</span>
                </StatisticLabel>
                {stat.trend ? (
                  <StatisticTrend direction={stat.trend.direction} value={stat.trend.value} />
                ) : (
                  <Badge variant="success" tone="soft" size="md">
                    {stat.good}
                  </Badge>
                )}
              </StatisticHeader>
              <StatisticValue value={stat.value} suffix={stat.suffix} />
              <StatisticSparkline data={stat.spark} />
            </Statistic>
          ))}
        </div>

        <Card variant="outlined" className="gap-4 p-6">
          <CardHeader className="p-0">
            <CardTitle className="text-base/[1.2]">MRR 與流失率</CardTitle>
          </CardHeader>
          <CardContent className="h-[280px] p-0">
            {/* 兩個系列都是填色的 Area，前期淡一階畫在下面 —— 同樣濃度疊起來會變
                一整片暗塊，交叉點就看不見了。 */}
            <ChartContainer config={MRR_CONFIG} className="h-full">
              <AreaChart data={MRR_TREND} margin={{ top: 8, right: 24, left: 8, bottom: 0 }}>
                <CartesianGrid vertical={false} />
                <XAxis dataKey="x" tickLine={false} axisLine={false} tickMargin={8} fontSize={10} interval={0} />
                {/* 兩條軸，不是一條：MRR 的單位是百萬、流失率是百分點，擠在同一
                    條軸上會把 3.1% 畫成「三百萬」。左軸給 MRR、右軸給流失率。 */}
                <YAxis yAxisId="mrr" tickLine={false} axisLine={false} tickMargin={8} fontSize={10} width={40} unit="M" />
                <YAxis
                  yAxisId="churn"
                  orientation="right"
                  tickLine={false}
                  axisLine={false}
                  tickMargin={8}
                  fontSize={10}
                  width={40}
                  unit="%"
                  domain={[0, 8]}
                />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Area
                  yAxisId="churn"
                  type="monotone"
                  dataKey="churn"
                  stroke="var(--color-churn)"
                  fill="var(--color-churn)"
                  fillOpacity={0.1}
                  strokeWidth={2}
                />
                <Area
                  yAxisId="mrr"
                  type="monotone"
                  dataKey="mrr"
                  stroke="var(--color-mrr)"
                  fill="var(--color-mrr)"
                  fillOpacity={0.22}
                  strokeWidth={2}
                />
                <Legend itemSorter={null} content={<ChartLegendContent />} />
              </AreaChart>
            </ChartContainer>
          </CardContent>
        </Card>

        <Card variant="outlined" className="gap-4 p-6">
          <CardHeader className="p-0">
            <CardTitle className="text-base/[1.2]">客戶訂閱狀態</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <DataGrid
              data={ACCOUNTS}
              columns={accountColumns}
              getRowId={(row) => row.id}
              portalContainer={host}
              searchPlaceholder="搜尋客戶或方案..."
              pageSize={8}
              pageSizeOptions={[8, 12, 24]}
              pageSizeSuffix="個客戶"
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
                      onSelect={() => notify({ variant: "simple", position: "bottom-center", body: `開啟 ${row.name} 的帳務` })}
                    >
                      查看帳務
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      disabled={row.status === "已流失"}
                      onSelect={() => notify({ variant: "simple", position: "bottom-center", body: `已寄出 ${row.name} 的續約提醒` })}
                    >
                      寄送續約提醒
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onSelect={() => download(`${row.name} 的用量報表`)}>
                      下載用量報表
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              )}
            />
          </CardContent>
        </Card>
      </TabsContent>

      {stack}
    </Tabs>
  );
}
