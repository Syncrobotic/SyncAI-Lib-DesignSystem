"use client";

import * as React from "react";
import { ArrowUpRight, Download, MoreVertical, UserRoundCog } from "lucide-react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  XAxis,
  YAxis,
} from "recharts";

import {
  Alert,
  AlertBody,
  AlertClose,
  AlertDescription,
  AlertIcon,
  AlertMain,
  AlertTitle,
} from "@/registry/syncai/ui/alert";
import { Avatar } from "@/registry/syncai/ui/avatar";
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
import { Chip } from "@/registry/syncai/ui/chip";
import { DataGrid, type DataGridColumn } from "@/registry/syncai/ui/data-grid";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/registry/syncai/ui/dropdown-menu";
import {
  Drawer,
  DrawerBody,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
} from "@/registry/syncai/ui/drawer";
import { CircularProgress, Progress } from "@/registry/syncai/ui/progress";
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
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/registry/syncai/ui/tooltip";

/* ---------------------------------------------------------------------------
 * Templates > 數據分析.
 *
 * 一整頁，不是一段示範：產品團隊的 KPI 戰情室。三個分頁是同一批人一天之內會
 * 走過的三個問題 —— 指標現在怎麼樣、新用戶卡在哪一步、這些數字底下的埋點可不
 * 可信。所以它們共用一個頁首與同一個時間範圍，不是三份互不相干的報表。
 *
 * 每一塊都是既有的元件：Statistic、Chart、Card、Table、DataGrid、Progress、
 * Drawer、Alert、Badge、Chip、Avatar、Select、Tabs、Tooltip、Button。這一頁
 * 自己沒有寫任何尺寸、圓角或色碼。
 * ------------------------------------------------------------------------- */

/** 三個檢視。標題跟著分頁走 —— 麵包屑底下先選看哪一件事，再讀那件事的標題，
 *  所以 h1 不是固定的「數據分析」，那是麵包屑已經說過的話。 */
const VIEWS = [
  {
    value: "core",
    tab: "核心數據",
    title: "產品核心數據與風險監控",
    lead: "產品團隊日常的 KPI 戰情室",
  },
  {
    value: "funnel",
    tab: "轉換漏斗",
    title: "新用戶轉換漏斗",
    lead: "新用戶從註冊到成為活躍用戶，流失在哪一步",
  },
  {
    value: "events",
    tab: "事件總覽",
    title: "數據事件總覽",
    lead: "埋點系統的維護 —— 把 Event Catalog 當成資產",
  },
] as const;

type ViewValue = (typeof VIEWS)[number]["value"];

type Range = "7d" | "30d" | "90d";

const RANGE_LABEL: Record<Range, string> = {
  "7d": "過去 7 天",
  "30d": "過去 30 天",
  "90d": "過去 90 天",
};

/* --- 一份資料 ------------------------------------------------------------
 * 這一頁所有的比率、漏斗、圖表與排行，全部從下面這兩組「數人頭」的紀錄算出來：
 * 每個期間各階段有多少人，以及最後一期各來源分群各有多少人。
 *
 * 不存任何比率。62.4% 不是填的，是 15,475 / 24,800；漏斗的每一階轉換率是兩個
 * 人數相除；「本期對前期」是同一條序列往前錯一格。這樣分頁之間不可能對不上 ——
 * 它們讀的是同一組數字。
 * ------------------------------------------------------------------------ */

/** 一個期間的人頭數。由寬到窄：註冊 ⊇ 驗證 ⊇ 完成設定 ⊇ 建立專案 ⊇ 邀請夥伴。 */
type Period = {
  x: string;
  signups: number;
  verified: number;
  setup: number;
  project: number;
  invited: number;
  /** 7 日內回訪的人數。 */
  retained: number;
  /** 用過核心功能的人數。 */
  adopted: number;
  wau: number;
};

const period = (
  x: string,
  signups: number,
  verified: number,
  setup: number,
  project: number,
  invited: number,
  retained: number,
  adopted: number,
  wau: number,
): Period => ({ x, signups, verified, setup, project, invited, retained, adopted, wau });

const PERIODS: Record<Range, Period[]> = {
  "7d": [
    period("9/18", 3_420, 2_820, 1_888, 1_364, 836, 1_697, 677, 17_900),
    period("9/19", 3_510, 2_880, 2_051, 1_486, 912, 1_651, 758, 17_980),
    period("9/20", 3_380, 2_760, 1_822, 1_286, 779, 1_632, 841, 18_040),
    period("9/21", 3_610, 2_970, 2_191, 1_612, 1_003, 1_617, 809, 18_130),
    period("9/22", 3_540, 2_900, 2_021, 1_452, 889, 1_625, 949, 18_240),
    period("9/23", 3_660, 3_010, 2_335, 1_746, 1_095, 1_563, 926, 18_330),
    period("9/24", 3_680, 2_940, 2_296, 1_546, 916, 1_538, 1_052, 18_420),
  ],
  "30d": [
    period("第 1 週", 5_900, 4_900, 2_454, 1_792, 1_124, 3_475, 543, 17_200),
    period("第 2 週", 6_050, 5_010, 3_013, 2_230, 1_427, 3_279, 889, 17_500),
    period("第 3 週", 6_180, 5_070, 2_738, 1_971, 1_244, 3_065, 1_180, 17_800),
    period("第 4 週", 6_300, 5_200, 3_572, 2_679, 1_740, 2_841, 1_499, 18_100),
    period("本週", 6_370, 5_100, 3_975, 2_676, 1_588, 2_663, 1_822, 18_420),
  ],
  "90d": [
    period("7月初", 21_400, 17_655, 7_319, 5_855, 4_039, 13_589, 1_305, 15_200),
    period("7月底", 22_100, 18_122, 10_122, 8_098, 5_587, 12_641, 2_519, 15_900),
    period("8月初", 22_900, 18_778, 9_068, 7_254, 4_933, 13_694, 3_641, 16_400),
    period("8月底", 23_600, 19_352, 12_296, 9_837, 6_689, 11_894, 4_295, 17_100),
    period("9月初", 24_200, 19_990, 14_012, 11_280, 7_676, 11_301, 5_929, 17_800),
    period("9月底", 24_800, 19_840, 15_475, 10_420, 6_180, 10_366, 7_093, 18_420),
  ],
};

/** 各來源分群：名稱與目標是固定的，人頭數每個時間範圍各一組 —— 因為「最後一期」
 *  在 7 天、30 天、90 天下是不同的一期。每一組的兩個加總都必須對得上那一期：
 *
 *    signups 合計   = 該期註冊數
 *    converted 合計 = 該期「建立第一個專案」人數
 *
 *  對不上的話，分群比例與群組轉換率就會跟漏斗各說各話 —— 切個範圍就露餡。 */
const SEGMENT_META = [
  { key: "selfServe", label: "自助註冊", stuck: "驗證信箱", target: 35 },
  { key: "sales", label: "銷售導入", stuck: "建立第一個專案", target: 70 },
  { key: "referral", label: "夥伴推薦", stuck: "邀請第一位夥伴", target: 65 },
  { key: "campaign", label: "活動名單", stuck: "完成初始設定", target: 35 },
] as const;

const SEGMENT_COUNTS: Record<Range, { signups: number; converted: number }[]> = {
  // 合計 3,680 / 1,546
  "7d": [
    { signups: 2_134, converted: 598 },
    { signups: 699, converted: 503 },
    { signups: 515, converted: 319 },
    { signups: 332, converted: 126 },
  ],
  // 合計 6,370 / 2,676
  "30d": [
    { signups: 3_695, converted: 1_035 },
    { signups: 1_210, converted: 871 },
    { signups: 892, converted: 553 },
    { signups: 573, converted: 217 },
  ],
  // 合計 24,800 / 10,420
  "90d": [
    { signups: 14_384, converted: 4_028 },
    { signups: 4_712, converted: 3_393 },
    { signups: 3_472, converted: 2_153 },
    { signups: 2_232, converted: 846 },
  ],
};

/** 漏斗的五階，名稱與它讀的欄位綁在一起 —— 改順序不會讓名稱與數字錯開。 */
const FUNNEL_STEPS = [
  { key: "signups", label: "完成註冊" },
  { key: "verified", label: "驗證信箱" },
  { key: "setup", label: "完成初始設定" },
  { key: "project", label: "建立第一個專案" },
  { key: "invited", label: "邀請第一位夥伴" },
] as const;

const pct = (part: number, whole: number) => (whole > 0 ? (part / whole) * 100 : 0);
const round1 = (n: number) => Math.round(n * 10) / 10;

const RATE_CONFIG = {
  activation: { label: "啟用率", color: "var(--chart-1)" },
  retention: { label: "留存率", color: "var(--chart-2)" },
  adoption: { label: "採用率", color: "var(--chart-3)" },
} satisfies ChartConfig;

const CONVERSION_CONFIG = {
  current: { label: "本期", color: "var(--chart-1)" },
  previous: { label: "前一期", color: "var(--chart-2)" },
} satisfies ChartConfig;

// 分群的標籤從 SEGMENTS 來，色票依序 1-4（globals.css：Series 1 是品牌的
// --primary，2-4 是固定的 #06B6D4 / #10B981 / #F59E0B）。
const SEGMENT_CONFIG = {
  share: { label: "佔比" },
  selfServe: { label: SEGMENT_META[0].label, color: "var(--chart-1)" },
  sales: { label: SEGMENT_META[1].label, color: "var(--chart-2)" },
  referral: { label: SEGMENT_META[2].label, color: "var(--chart-3)" },
  campaign: { label: SEGMENT_META[3].label, color: "var(--chart-4)" },
} satisfies ChartConfig;

const STAGE_CONFIG = {
  current: { label: "本期", color: "var(--chart-1)" },
  previous: { label: "前一期", color: "var(--chart-2)" },
} satisfies ChartConfig;

/** Signal Backlog。分數不是嚴重度的同義詞 —— 它是「影響人數 × 偏離幅度 ×
 *  持續時間」算出來的排序依據，所以列表按分數由高到低，而不是按時間。 */
const SIGNALS = [
  {
    id: "SIG-4182",
    title: "行動版驗證信箱步驟轉換率掉 11.4pt",
    metric: "Activation",
    score: 92,
    since: "3 天前",
    owner: { name: "林宛諭", initials: "宛" },
    state: "調查中",
  },
  {
    id: "SIG-4176",
    title: "自助註冊群組的 7 日留存連續 4 週下滑",
    metric: "Retention",
    score: 78,
    since: "4 週前",
    owner: { name: "陳柏叡", initials: "柏" },
    state: "調查中",
  },
  {
    id: "SIG-4169",
    title: "「批次匯入」採用率在企業方案停滯",
    metric: "Adoption",
    score: 64,
    since: "9 天前",
    owner: { name: "黃詩涵", initials: "詩" },
    state: "待分派",
  },
  {
    id: "SIG-4161",
    title: "Safari 17.4 的首次建立專案事件遺失",
    metric: "Activation",
    score: 57,
    since: "6 天前",
    owner: { name: "吳承翰", initials: "承" },
    state: "待分派",
  },
  {
    id: "SIG-4150",
    title: "推薦來源的啟用率高於平均 18pt",
    metric: "Activation",
    score: 31,
    since: "2 週前",
    owner: { name: "林宛諭", initials: "宛" },
    state: "已觀察",
  },
];

/** 分數只有三段：80 以上今天就要看，50 以上這週要看，其餘是背景。用三個語意色
 *  講這件事，比印一個 0–100 的數字讓人自己換算快。 */
function scoreTone(score: number) {
  if (score >= 80) return "error" as const;
  if (score >= 50) return "warning" as const;
  return "info" as const;
}

/** 低於這個比率，那一階的徽章轉紅。任意值 —— 見下面渲染處的說明。 */
const STEP_RATE_ALERT = 65;


/* --- 分頁三：事件總覽 ---------------------------------------------------- */

/** 目標負責人。批次轉移在真實系統裡會開一個選人的對話框；這份範本把對象固定
 *  下來，重點是「選起來 → 工具列換成批次動作 → 上面的品質卡片跟著動」這條路。 */
const TRANSFER_TO = { name: "黃詩涵", initials: "詩" };


type EventRow = {
  id: string;
  name: string;
  category: string;
  volume: string;
  quality: number;
  owner: { name: string; initials: string } | null;
};

const INITIAL_EVENTS: EventRow[] = [
  {
    id: "evt_signup_completed",
    name: "signup_completed",
    category: "Onboarding",
    volume: "24,800",
    quality: 98,
    owner: { name: "林宛諭", initials: "宛" },
  },
  {
    id: "evt_email_verified",
    name: "email_verified",
    category: "Onboarding",
    volume: "19,840",
    quality: 71,
    owner: { name: "林宛諭", initials: "宛" },
  },
  {
    id: "evt_project_created",
    name: "project_created",
    category: "Core",
    volume: "10,420",
    quality: 46,
    owner: null,
  },
  {
    id: "evt_member_invited",
    name: "member_invited",
    category: "Collaboration",
    volume: "6,180",
    quality: 92,
    owner: { name: "陳柏叡", initials: "柏" },
  },
  {
    id: "evt_bulk_import_started",
    name: "bulk_import_started",
    category: "Core",
    volume: "1,904",
    quality: 63,
    owner: { name: "黃詩涵", initials: "詩" },
  },
  {
    id: "evt_workspace_settings_saved",
    name: "workspace_settings_saved",
    category: "Settings",
    volume: "3,266",
    quality: 88,
    owner: { name: "吳承翰", initials: "承" },
  },
  {
    id: "evt_legacy_onboarding_step",
    name: "legacy_onboarding_step",
    category: "Deprecated",
    volume: "0",
    quality: 12,
    owner: null,
  },
  {
    id: "evt_report_exported",
    name: "report_exported",
    category: "Reporting",
    volume: "842",
    quality: 79,
    owner: { name: "陳柏叡", initials: "柏" },
  },
];

/** 打開側邊欄要看的就是這四項 —— 每一項都是通過或沒通過，不是分數。 */
const EVENT_CHECKS = [
  { check: "命名符合 object_action 規範", ok: true },
  { check: "必填屬性齊全", ok: false },
  { check: "近 7 天持續有資料", ok: true },
  { check: "已指派負責人", ok: false },
];

function qualityTone(quality: number) {
  if (quality >= 85) return "success" as const;
  if (quality >= 60) return "warning" as const;
  return "error" as const;
}

export default function AnalyticsTemplate() {
  const [range, setRange] = React.useState<Range>("30d");
  const [notice, setNotice] = React.useState(true);
  const [host, setHost] = React.useState<HTMLDivElement | null>(null);
  const [view, setView] = React.useState<ViewValue>("core");
  const [inspect, setInspect] = React.useState<EventRow | null>(null);
  const [events, setEvents] = React.useState(INITIAL_EVENTS);
  const [picked, setPicked] = React.useState<string[]>([]);
  // DataGrid 自己持有選取狀態，外面清不掉它 —— 批次動作做完換一次 key 讓它重
  // 新掛載，選取才會歸零。代價是頁碼與排序一起重置，對「做完一批就換一批」的
  // 流程來說是對的。
  const [gridKey, setGridKey] = React.useState(0);

  /* --- 全部從 PERIODS / SEGMENTS 算出來 --------------------------------
   * 下面沒有一個數字是填的。換時間範圍，整頁跟著換，因為它們讀的是同一組
   * 人頭數。 */
  const series = PERIODS[range];
  const now = series[series.length - 1];
  const before = series[series.length - 2] ?? now;

  /** 三條核心比率的序列 —— 折線圖與 KPI 的走勢圖讀的是同一份。 */
  const rateSeries = series.map((p) => ({
    x: p.x,
    activation: round1(pct(p.setup, p.signups)),
    retention: round1(pct(p.retained, p.signups)),
    adoption: round1(pct(p.adopted, p.signups)),
  }));

  const kpis = [
    {
      label: "啟用率",
      term: "Activation",
      value: round1(pct(now.setup, now.signups)).toFixed(1),
      suffix: "%",
      prev: pct(before.setup, before.signups),
      curr: pct(now.setup, now.signups),
      spark: rateSeries.map((r) => r.activation),
    },
    {
      label: "7 日留存",
      term: "Retention",
      value: round1(pct(now.retained, now.signups)).toFixed(1),
      suffix: "%",
      prev: pct(before.retained, before.signups),
      curr: pct(now.retained, now.signups),
      spark: rateSeries.map((r) => r.retention),
    },
    {
      label: "功能採用率",
      term: "Adoption",
      value: round1(pct(now.adopted, now.signups)).toFixed(1),
      suffix: "%",
      prev: pct(before.adopted, before.signups),
      curr: pct(now.adopted, now.signups),
      spark: rateSeries.map((r) => r.adoption),
    },
    {
      label: "週活躍用戶",
      term: "WAU",
      value: now.wau.toLocaleString("en-US"),
      suffix: undefined,
      prev: before.wau,
      curr: now.wau,
      spark: series.map((p) => p.wau),
    },
  ];

  /** 漏斗：每一階的人數直接取，step 是「相對前一階」、overall 是「相對註冊」。 */
  const funnel = FUNNEL_STEPS.map((step, i) => {
    const users = now[step.key];
    const prevUsers = i === 0 ? users : now[FUNNEL_STEPS[i - 1].key];
    return {
      step: step.label,
      users,
      stepRate: round1(pct(users, prevUsers)),
      overall: round1(pct(users, now.signups)),
    };
  });

  /** 各階段本期對前一期。兩邊都是算出來的，不是兩組各自填的數字。 */
  const stageCompare = FUNNEL_STEPS.slice(1).map((step, i) => {
    const prevKey = FUNNEL_STEPS[i].key;
    return {
      stage: step.label.replace("完成", "").replace("第一個", "").replace("第一位", ""),
      current: round1(pct(now[step.key], now[prevKey])),
      previous: round1(pct(before[step.key], before[prevKey])),
    };
  });

  /** 整體轉換率：走完五階的比例。前一期就是同一條序列往前錯一格 —— 不是另外
   *  編一組數字。 */
  const conversion = series.map((p, i) => {
    const back = series[i - 1] ?? p;
    return {
      x: p.x,
      current: round1(pct(p.invited, p.signups)),
      previous: round1(pct(back.invited, back.signups)),
    };
  });

  const signupTotal = now.signups;
  const segments = SEGMENT_META.map((m, i) => ({ ...m, ...SEGMENT_COUNTS[range][i] }));
  const segmentMix = segments.map((s) => ({ key: s.key, share: round1(pct(s.signups, signupTotal)) }));
  const cohorts = segments.map((s) => {
    // 分群的 converted 數的是「建立第一個專案」，所以要跟漏斗同一階的整體比 ——
    // 拿它去比啟用率（完成設定）是兩個不同的指標，四群會全部看起來不及格。
    const rate = round1(pct(s.converted, s.signups));
    const whole = round1(pct(now.project, now.signups));
    return {
      cohort: `本期・${s.label}`,
      signups: s.signups,
      activation: rate,
      stuck: s.stuck,
      // 風險不是填的標籤：低於整體才算，差距超過 10pt 就是高風險。
      risk:
        rate >= whole
          ? { label: "健康", tone: "success" as const }
          : whole - rate > 10
            ? { label: "高風險", tone: "error" as const }
            : { label: "觀察中", tone: "warning" as const },
    };
  });
  const segmentTargets = segments.slice(0, 3).map((s) => ({
    name: s.key,
    rate: round1(pct(s.converted, s.signups)),
    target: s.target,
  }));

  /** 環的顏色講的是離目標多遠：達標 success、差 5pt 以內 warning、再多就 error。 */
  const targetStatus = (rate: number, target: number) =>
    rate >= target ? ("success" as const) : rate >= target - 5 ? ("warning" as const) : ("error" as const);

  const current = VIEWS.find((v) => v.value === view) ?? VIEWS[0];

  /** 四張卡片全部從表格現在的資料算出來，沒有一個是寫死的數字 —— 批次轉移之
   *  後「已指派負責人」會當場往上走，那正是這個動作要給人的回饋。 */
  const quality = React.useMemo(() => {
    const total = events.length;
    const owned = events.filter((row) => row.owner !== null).length;
    const silent = events.filter((row) => row.volume === "0").length;
    const average = Math.round(events.reduce((sum, row) => sum + row.quality, 0) / total);
    return [
      { label: "事件總數", value: String(total), meta: `${events.filter((r) => r.category !== "Deprecated").length} 個仍在使用`, ratio: null },
      { label: "已指派負責人", value: String(Math.round((owned / total) * 100)), suffix: "%", meta: `${owned} / ${total}`, ratio: Math.round((owned / total) * 100) },
      { label: "平均品質分數", value: String(average), meta: `${events.filter((r) => r.quality < 60).length} 個低於 60`, ratio: average },
      { label: "近 30 天無資料", value: String(silent), meta: `佔全部的 ${((silent / total) * 100).toFixed(1)}%`, ratio: null },
    ];
  }, [events]);

  /** 單一列的指派 —— 跟批次轉移同一套規則，只是對象是一列。 */
  const assignOwner = React.useCallback((id: string) => {
    setEvents((rows) =>
      rows.map((row) =>
        row.id === id && row.owner === null
          ? { ...row, owner: TRANSFER_TO, quality: Math.min(100, row.quality + 20) }
          : row,
      ),
    );
  }, []);

  /** 把選取的事件轉給同一個人。沒有負責人是品質分數扣最多的一項，所以轉移
   *  之後那幾筆的分數也跟著補回來 —— 卡片上的平均分數因此會一起動。 */
  const transferOwner = React.useCallback(() => {
    const ids = new Set(picked);
    setEvents((rows) =>
      rows.map((row) =>
        ids.has(row.id) && row.owner === null
          ? { ...row, owner: TRANSFER_TO, quality: Math.min(100, row.quality + 20) }
          : ids.has(row.id)
            ? { ...row, owner: TRANSFER_TO }
            : row,
      ),
    );
    setPicked([]);
    setGridKey((key) => key + 1);
  }, [picked]);

  const columns: DataGridColumn<EventRow>[] = [
    // 每一欄都給寬度（跟這一頁另外兩張表同一套做法）。這裡還多一層：DataGrid
    // 的「操作」欄沒有 className 的接口，而沒給寬度的欄會把剩餘寬度整碗端走
    // （量到 263）。所以這五欄要加寬到接近填滿，留給它的剛好是一顆連結的寬度。
    // DataGridColumn 的 className 會同時套到表頭與儲存格。
    {
      id: "name",
      header: "事件名稱",
      sortable: true,
      sortValue: (row) => row.name,
      className: "w-77",
      accessor: (row) => <span className="font-mono text-sm">{row.name}</span>,
    },
    {
      id: "category",
      header: "分類",
      sortable: true,
      sortValue: (row) => row.category,
      className: "w-47",
      accessor: (row) => row.category,
    },
    {
      id: "volume",
      header: "30 天觸發",
      align: "right",
      sortable: true,
      sortValue: (row) => Number(row.volume.replace(/,/g, "")),
      className: "w-36",
      accessor: (row) => <span className="tabular-nums">{row.volume}</span>,
    },
    {
      id: "quality",
      header: "品質",
      align: "center",
      sortable: true,
      sortValue: (row) => row.quality,
      className: "w-36",
      accessor: (row) => (
        <Badge variant={qualityTone(row.quality)} tone="soft" size="md">
          {row.quality}
        </Badge>
      ),
    },
    {
      id: "owner",
      header: "負責人",
      className: "w-36",
      accessor: (row) =>
        row.owner ? (
          <span className="flex items-center gap-2">
            <Avatar size="xs" initials={row.owner.initials} alt={row.owner.name} />
            {row.owner.name}
          </span>
        ) : (
          <span className="text-(--text-secondary)">未指派</span>
        ),
    },
  ];

  return (
    // 跟其他兩份範本同一套節奏：整頁一個垂直間距 16，四周留 24。
    //
    // Tabs 的 root 就是這個外框，不是只包下半部 —— TabsList 在頁首、TabsContent
    // 在公告下面，兩邊要在同一個 root 底下才連得起來。時間範圍是三個檢視共用的：
    // 切分頁不是換報表，是換問題。
    <Tabs
      ref={setHost}
      value={view}
      onValueChange={(next) => setView(next as ViewValue)}
      className="flex flex-col gap-4 px-6 py-6 sm:px-10"
    >
      {/* 麵包屑、分頁、標題是一組：先說在哪裡，再選看哪一件事，最後才是那件事
          的名字。分頁因此排在標題上面，而不是被公告擠到下面去。 */}
      <header className="flex flex-col gap-4">
        {/* 分頁在最上面。拿掉了「Syncrobotic Cloud › …」那條麵包屑 —— 範本就是
            整頁本身，沒有可以往上走的層級，那條路徑是裝飾。 */}
        <TabsList variant="capsule" className="self-start">
          {VIEWS.map((v) => (
            <TabsTrigger key={v.value} value={v.value}>
              {v.tab}
            </TabsTrigger>
          ))}
        </TabsList>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="flex flex-col gap-1">
            <h1 className="font-sans text-2xl font-bold text-(--fc-page-title)">{current.title}</h1>
            <p className="font-sans text-sm text-(--fc-body)">
              {current.lead}・{RANGE_LABEL[range]}
            </p>
          </div>
        <div className="flex flex-wrap items-center gap-3">
          <Select value={range} onValueChange={(next) => setRange(next as Range)}>
            <SelectTrigger aria-label="時間範圍" className="w-[160px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {(Object.keys(RANGE_LABEL) as Range[]).map((key) => (
                <SelectItem key={key} value={key}>
                  {RANGE_LABEL[key]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button variant="secondary">
            <Download aria-hidden="true" />
            匯出報表
          </Button>
        </div>
        </div>
      </header>

      {/* 影響整頁的事擺在最上面：埋點壞了，下面三個分頁的數字都要打折看。 */}
      {notice ? (
        <Alert variant="warning">
          <AlertMain>
            <AlertIcon />
            <AlertBody>
              <AlertTitle>project_created 事件在 Safari 17.4 上遺失</AlertTitle>
              <AlertDescription>
                影響「建立第一個專案」那一階的轉換率，估計低估 3～5pt。修正前，漏斗第四階的數字請當成下限。
              </AlertDescription>
            </AlertBody>
          </AlertMain>
          <AlertClose onClick={() => setNotice(false)} />
        </Alert>
      ) : null}

        {/* ---- 核心數據 ------------------------------------------------ */}
        <TabsContent value="core" className="flex flex-col gap-4">
          <div className="grid grid-cols-[minmax(0,1fr)] gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {kpis.map((kpi) => (
              <Statistic key={kpi.label} variant="card" className="gap-3 p-5">
                <StatisticHeader>
                  {/* 固定兩行：中文一行、術語一行，中文整串不斷開。四張因此等高
                      而且數值落在同一條基線上。 */}
                  <StatisticLabel>
                    <span className="block whitespace-nowrap">{kpi.label}</span>
                    <span className="block whitespace-nowrap">{kpi.term}</span>
                  </StatisticLabel>
                  {/* 漲跌與幅度都是跟前一期相減算的，不是寫在資料裡的字串。 */}
                  <StatisticTrend
                    direction={kpi.curr >= kpi.prev ? "up" : "down"}
                    value={`${Math.abs(round1(kpi.curr - kpi.prev))}${kpi.suffix === "%" ? "pt" : ""}`}
                  />
                </StatisticHeader>
                <StatisticValue value={kpi.value} suffix={kpi.suffix} />
                <StatisticSparkline data={kpi.spark} />
              </Statistic>
            ))}
          </div>

          <Card variant="outlined" className="gap-4 p-6">
            <CardHeader className="p-0">
              <CardTitle className="text-base/[1.2]">核心比率走勢</CardTitle>
            </CardHeader>
            <CardContent className="h-[280px] p-0">
              <ChartContainer config={RATE_CONFIG} className="h-full">
                <LineChart data={rateSeries} margin={{ top: 8, right: 24, left: 8, bottom: 0 }}>
                  <CartesianGrid vertical={false} />
                  <XAxis dataKey="x" tickLine={false} axisLine={false} tickMargin={8} fontSize={10} interval={0} />
                  <YAxis tickLine={false} axisLine={false} tickMargin={8} fontSize={10} width={40} unit="%" />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Line type="monotone" dataKey="activation" stroke="var(--color-activation)" strokeWidth={2} dot={false} />
                  <Line type="monotone" dataKey="retention" stroke="var(--color-retention)" strokeWidth={2} dot={false} />
                  <Line type="monotone" dataKey="adoption" stroke="var(--color-adoption)" strokeWidth={2} dot={false} />
                  <Legend itemSorter={null} content={<ChartLegendContent />} />
                </LineChart>
              </ChartContainer>
            </CardContent>
          </Card>

          {/* Signal Backlog：這個分頁上唯一需要人動手的地方，所以排在最後、
              而且按分數排序，第一列就是今天要看的那一筆。 */}
          <Card variant="outlined" className="gap-4 p-6">
            <CardHeader className="flex flex-row items-center justify-between p-0">
              <CardTitle className="text-base/[1.2]">Signal Backlog</CardTitle>
              <Button variant="secondary" size="sm">
                全部訊號
                <ArrowUpRight aria-hidden="true" />
              </Button>
            </CardHeader>
            <CardContent className="p-0">
              <TooltipProvider delayDuration={200}>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead align="center" className="w-30">
                        分數
                      </TableHead>
                      <TableHead className="w-84">訊號</TableHead>
                      <TableHead className="w-39">影響指標</TableHead>
                      <TableHead className="w-33">發生</TableHead>
                      <TableHead className="w-40">負責人</TableHead>
                      <TableHead align="center" className="w-33">
                        狀態
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {SIGNALS.map((signal) => (
                      <TableRow key={signal.id}>
                        <TableCell align="center">
                          <Badge variant={scoreTone(signal.score)} tone="soft" size="md">
                            {signal.score}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Tooltip>
                            <TooltipTrigger asChild>
                              {/* 每一列都掛同一顆圖示等於沒有資訊，只是把標題往右
                                  推。真正分辨訊號的是左邊那一欄的分數。 */}
                              <span className="block truncate">{signal.title}</span>
                            </TooltipTrigger>
                            <TooltipContent>{signal.title}</TooltipContent>
                          </Tooltip>
                        </TableCell>
                        <TableCell>{signal.metric}</TableCell>
                        <TableCell>{signal.since}</TableCell>
                        <TableCell>
                          <span className="flex items-center gap-2">
                            <Avatar size="xs" initials={signal.owner.initials} alt={signal.owner.name} />
                            {signal.owner.name}
                          </span>
                        </TableCell>
                        <TableCell align="center">
                          {/* 中性標籤，不是第二個嚴重度 —— 一個顏色只講一種事，
                              而「有多急」左邊那一欄的分數已經講完了。 */}
                          <Chip variant="secondary" size="sm">
                            {signal.state}
                          </Chip>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TooltipProvider>
            </CardContent>
          </Card>
        </TabsContent>

        {/* ---- 轉換漏斗 ------------------------------------------------ */}
        <TabsContent value="funnel" className="flex flex-col gap-4">
          {/* 漏斗與分群並排：左邊回答「卡在哪一步」，右邊回答「卡住的是誰」。 */}
          <div className="grid grid-cols-[minmax(0,1fr)] items-stretch gap-4 xl:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
            <Card variant="outlined" className="gap-4 p-6">
              <CardHeader className="p-0">
                <CardTitle className="text-base/[1.2]">轉換漏斗</CardTitle>
              </CardHeader>
              <CardContent className="flex flex-col gap-4 p-0">
                {funnel.map((stage, index) => (
                  <div key={stage.step} className="flex flex-col gap-2">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <span className="font-sans text-sm text-(--fc-body)">{stage.step}</span>
                      <span className="flex items-baseline gap-3">
                        <span className="font-sans text-sm tabular-nums text-(--text-secondary)">
                          {stage.users.toLocaleString("en-US")}
                        </span>
                        {/* 第一階沒有「相對前一階」可言，印 100% 會讓人以為那是達成率。 */}
                        {/* 65 是任意值。資料裡沒有任何東西定義「多少算不好」，這條
                            線是挑出來的，剛好讓最後兩階變紅；64.0 變成 65.1 顏色就
                            會翻掉，而那不代表任何事。留著是明確的決定（沿用既有的
                            畫面），不是因為它有依據。
                            要接上真實依據的話，資料裡已經有前期（STAGE_COMPARE 的
                            previous），改成「本期低於前期才標」就是有根據的比較 ——
                            代價是四階有三階會紅，訊號反而變弱。 */}
                        {index === 0 ? null : (
                          <Badge variant={stage.stepRate < STEP_RATE_ALERT ? "error" : "info"} tone="soft" size="md">
                            {stage.stepRate.toFixed(1)}%
                          </Badge>
                        )}
                      </span>
                    </div>
                    {/* 五條同一個顏色。之前低於 45% 就轉成 warning 的黃，那個 45
                        是我挑的、資料裡沒有依據，而且跟同頁其他地方講風險的方式
                        對不上（群組表格有明確條件、圓環比的是離目標多遠）。條子
                        的長度本來就在說剩下多少人。 */}
                    <Progress value={stage.overall} />
                  </div>
                ))}
              </CardContent>
            </Card>

            <Card variant="outlined" className="gap-4 p-6">
              <CardHeader className="p-0">
                <CardTitle className="text-base/[1.2]">分群比例</CardTitle>
              </CardHeader>
              <CardContent className="relative h-[280px] p-0">
                <ChartContainer config={SEGMENT_CONFIG} className="h-full">
                  <PieChart>
                    {/* 不傳 nameKey：那個 prop 指的是「固定用 config 的這一鍵」，傳了就
                        查不到而回退成原始值（selfServe）。留空才會用 item.name
                        去查，拿到中文標籤。 */}
                    <ChartTooltip content={<ChartTooltipContent hideLabel />} />
                    <Pie data={segmentMix} dataKey="share" nameKey="key" innerRadius={58} outerRadius={86} strokeWidth={2}>
                      {segmentMix.map((entry) => (
                        <Cell key={entry.key} fill={`var(--color-${entry.key})`} />
                      ))}
                    </Pie>
                    <Legend itemSorter={null} content={<ChartLegendContent />} />
                  </PieChart>
                </ChartContainer>
                {/* 中心的總數用 absolute 疊上去，不用 recharts 的 Label：Label 是
                    畫在 SVG 裡的，字級與字重跟不上頁面的字體級距。 */}
                <div className="pointer-events-none absolute inset-x-0 top-0 flex h-[calc(100%-2rem)] flex-col items-center justify-center gap-0.5">
                  <span className="font-sans text-xl font-bold tabular-nums text-(--fc-page-title)">
                    {signupTotal.toLocaleString("en-US")}
                  </span>
                  <span className="font-sans text-xs text-(--text-secondary)">總註冊</span>
                </div>
              </CardContent>
            </Card>
          </div>

          <Card variant="outlined" className="gap-4 p-6">
            <CardHeader className="p-0">
              <CardTitle className="text-base/[1.2]">整體轉換率</CardTitle>
            </CardHeader>
            <CardContent className="h-[280px] p-0">
              <ChartContainer config={CONVERSION_CONFIG} className="h-full">
                <AreaChart data={conversion} margin={{ top: 8, right: 24, left: 8, bottom: 0 }}>
                  <CartesianGrid vertical={false} />
                  <XAxis dataKey="x" tickLine={false} axisLine={false} tickMargin={8} fontSize={10} interval={0} />
                  <YAxis tickLine={false} axisLine={false} tickMargin={8} fontSize={10} width={40} unit="%" />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  {/* 兩個系列都是填色的 Area。前期淡一階並畫在下面：同樣的濃度疊
                      起來是一整片暗塊，交叉點會被吃掉。 */}
                  <Area
                    type="monotone"
                    dataKey="previous"
                    stroke="var(--color-previous)"
                    fill="var(--color-previous)"
                    fillOpacity={0.1}
                    strokeWidth={2}
                  />
                  <Area
                    type="monotone"
                    dataKey="current"
                    stroke="var(--color-current)"
                    fill="var(--color-current)"
                    fillOpacity={0.22}
                    strokeWidth={2}
                  />
                  <Legend itemSorter={null} content={<ChartLegendContent />} />
                </AreaChart>
              </ChartContainer>
            </CardContent>
          </Card>

          {/* 兩張比較圖並排：左邊比「哪一階退步最多」，右邊比「哪一群離目標最遠」。 */}
          <div className="grid grid-cols-[minmax(0,1fr)] items-stretch gap-4 xl:grid-cols-2">
            <Card variant="outlined" className="gap-4 p-6">
              <CardHeader className="p-0">
                <CardTitle className="text-base/[1.2]">各階段轉換率・本期對前期</CardTitle>
              </CardHeader>
              <CardContent className="h-[280px] p-0">
                <ChartContainer config={STAGE_CONFIG} className="h-full">
                  {/* 成對的長條讀成一個讀數，所以組內只留 2，要拉開的是組與組之間。 */}
                  <BarChart data={stageCompare} margin={{ top: 8, right: 24, left: 8, bottom: 0 }} barGap={2} barCategoryGap="24%">
                    <CartesianGrid vertical={false} />
                    <XAxis dataKey="stage" tickLine={false} axisLine={false} tickMargin={8} fontSize={10} interval={0} />
                    <YAxis tickLine={false} axisLine={false} tickMargin={8} fontSize={10} width={40} unit="%" />
                    <ChartTooltip content={<ChartTooltipContent />} />
                    <Bar dataKey="previous" fill="var(--color-previous)" radius={[4, 4, 0, 0]} maxBarSize={20} />
                    <Bar dataKey="current" fill="var(--color-current)" radius={[4, 4, 0, 0]} maxBarSize={20} />
                    <Legend itemSorter={null} content={<ChartLegendContent />} />
                  </BarChart>
                </ChartContainer>
              </CardContent>
            </Card>

            <Card variant="outlined" className="gap-4 p-6">
              <CardHeader className="p-0">
                <CardTitle className="text-base/[1.2]">分群轉換率・對這一季的目標</CardTitle>
              </CardHeader>
              {/* 並排的兩張卡等高，而環的內容比左邊那張圖矮 96 —— 不撐滿的話空白
                  會整塊積在卡片下緣。撐滿之後上下各分一半，看起來是留白不是漏畫。 */}
              <CardContent className="flex flex-1 items-center p-0">
                {/* 窄螢幕一欄一個環：lg 的環是 128，三個並排要 384，390 的卡片
                    內容區只有 294。 */}
                <div className="grid w-full grid-cols-[minmax(0,1fr)] gap-6 sm:grid-cols-3">
                  {segmentTargets.map((entry) => {
                    const gap = +(entry.rate - entry.target).toFixed(1);
                    return (
                      <div key={entry.name} className="flex flex-col items-center gap-3">
                        <CircularProgress
                          value={entry.rate}
                          size="lg"
                          showLabel
                          status={targetStatus(entry.rate, entry.target)}
                          caption={SEGMENT_CONFIG[entry.name].label}
                        />
                        <div className="flex flex-col items-center gap-1">
                          <Badge variant={gap < 0 ? "error" : "success"} tone="soft" size="md">
                            {gap > 0 ? "+" : ""}
                            {gap}
                          </Badge>
                          <span className="font-sans text-xs text-(--text-secondary)">目標 {entry.target}%</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </div>

          <Card variant="outlined" className="gap-4 p-6">
            <CardHeader className="p-0">
              <CardTitle className="text-base/[1.2]">群組表現</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  {/* 這張表的內容只要 504，而表格是整欄寬的 1043 —— 多出來的 540
                      不管怎麼分，每一欄都會空 70～160。均分解決不了「內容撐不滿」，
                      所以把寬度拿來裝東西：轉換率配一條軌道，四個群的高低一眼就
                      比得出來，那正是這張表存在的理由。欄寬總和因此貼近容器，剩餘
                      不到 5%。外層有 overflow-x-auto，窄螢幕是捲動不是擠壓。 */}
                  <TableRow>
                    <TableHead className="w-52">群組</TableHead>
                    <TableHead align="right" className="w-39">
                      註冊數
                    </TableHead>
                    <TableHead className="w-80">轉換率</TableHead>
                    <TableHead className="w-53">流失最重的一步</TableHead>
                    <TableHead align="center" className="w-37">
                      風險
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {cohorts.map((cohort) => (
                    <TableRow key={cohort.cohort}>
                      <TableCell>{cohort.cohort}</TableCell>
                      <TableCell align="right" className="tabular-nums">
                        {cohort.signups.toLocaleString("en-US")}
                      </TableCell>
                      <TableCell>
                        {/* 軌道在前、數字在後：先比長短，要精確值再往右看。數字
                            固定寬度，四列的小數點才對得齊。 */}
                        <span className="flex items-center gap-3">
                          <Progress value={cohort.activation} size="sm" className="min-w-0 flex-1" />
                          <span className="w-12 shrink-0 text-right font-sans text-sm tabular-nums">
                            {cohort.activation.toFixed(1)}%
                          </span>
                        </span>
                      </TableCell>
                      <TableCell>{cohort.stuck}</TableCell>
                      <TableCell align="center">
                        <Badge variant={cohort.risk.tone} tone="soft" size="md">
                          {cohort.risk.label}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* ---- 事件總覽 ------------------------------------------------ */}
        <TabsContent value="events" className="flex flex-col gap-4">
          {/* 品質卡片。有比率的那兩張多一條 Progress —— 71% 這個數字自己不會說
              出「還有 100 個事件沒人管」，一條走到七成的軌道會。 */}
          <div className="grid grid-cols-[minmax(0,1fr)] gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {quality.map((item) => (
              <Card key={item.label} variant="outlined" className="gap-3 p-5">
                <CardHeader className="p-0">
                  <CardTitle className="text-sm/[1.2] font-normal text-(--text-secondary)">{item.label}</CardTitle>
                </CardHeader>
                <CardContent className="flex flex-col gap-3 p-0">
                  <p className="font-sans text-3xl font-bold tabular-nums text-(--fc-page-title)">
                    {item.value}
                    {item.suffix ? <span className="text-xl">{item.suffix}</span> : null}
                  </p>
                  {item.ratio === null ? null : <Progress value={item.ratio} size="sm" />}
                  <p className="font-sans text-xs text-(--text-secondary)">{item.meta}</p>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* 密集型表格：Event Catalog 是資產清單，所以一頁放得多、可排序、可
              複選。選起來之後工具列換成批次動作 —— 轉移負責人是這一頁最常做的事。 */}
          <Card variant="outlined" className="gap-4 p-6">
            <CardHeader className="flex flex-row items-center justify-between p-0">
              <CardTitle className="text-base/[1.2]">Event Catalog</CardTitle>
              <Button variant="secondary" size="sm">
                埋點規範
                <ArrowUpRight aria-hidden="true" />
              </Button>
            </CardHeader>
            <CardContent className="p-0">
              <DataGrid
                key={gridKey}
                data={events}
                columns={columns}
                getRowId={(row) => row.id}
                portalContainer={host}
                selectable
                onSelectedIdsChange={setPicked}
                searchPlaceholder="搜尋事件名稱或分類..."
                pageSize={8}
                pageSizeOptions={[8, 12, 24]}
                pageSizeSuffix="個事件"
                rowActionsLabel="操作"
                contextualActions={[
                  { label: `轉移給 ${TRANSFER_TO.name}`, icon: UserRoundCog, onClick: transferOwner },
                ]}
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
                    {/* container：選單會 portal 到 body，那裡讀不到這一頁的主題與
                        品牌範圍，所以掛回頁面自己的節點上。 */}
                    <DropdownMenuContent align="end" container={host}>
                      <DropdownMenuItem onSelect={() => setInspect(row)}>查看品質</DropdownMenuItem>
                      <DropdownMenuItem disabled={row.owner !== null} onSelect={() => assignOwner(row.id)}>
                        指派給 {TRANSFER_TO.name}
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem onSelect={() => navigator.clipboard?.writeText(row.name)}>
                        複製事件名稱
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                )}
              />
            </CardContent>
          </Card>
        </TabsContent>

      {/* 單一事件的品質：從表格點進來，側邊滑出，表格留在原地 —— 看完一個接著
          看下一個，不用每次回到列表重新找位置。 */}
      <Drawer open={inspect !== null} onOpenChange={(next) => (next ? null : setInspect(null))}>
        <DrawerContent side="right" size="lg">
          <DrawerHeader className="h-auto flex-col items-start justify-center gap-1 py-4">
            <DrawerTitle className="font-mono">{inspect?.name}</DrawerTitle>
            <DrawerDescription>
              {inspect?.category}・近 30 天觸發 {inspect?.volume} 次
            </DrawerDescription>
          </DrawerHeader>
          <DrawerBody className="flex flex-col gap-8">
            <div className="flex flex-col gap-3">
              <p className="font-sans text-sm font-bold text-(--fc-page-title)">品質分數</p>
              <div className="flex items-center gap-3">
                <Progress
                  value={inspect?.quality ?? 0}
                  status={inspect && qualityTone(inspect.quality) === "success" ? "default" : "warning"}
                />
                <span className="font-sans text-sm tabular-nums text-(--fc-body)">{inspect?.quality}</span>
              </div>
            </div>

            <div className="flex flex-col gap-3">
              <p className="font-sans text-sm font-bold text-(--fc-page-title)">品質檢查</p>
              <ul className="flex flex-col gap-2">
                {EVENT_CHECKS.map((item) => (
                  <li key={item.check} className="flex items-center justify-between gap-3">
                    <span className="font-sans text-sm text-(--fc-body)">{item.check}</span>
                    <Chip variant={item.ok ? "success" : "error"} size="sm">
                      {item.ok ? "通過" : "未通過"}
                    </Chip>
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex flex-col gap-3">
              <p className="font-sans text-sm font-bold text-(--fc-page-title)">負責人</p>
              {inspect?.owner ? (
                <span className="flex items-center gap-2 font-sans text-sm text-(--fc-body)">
                  <Avatar size="xs" initials={inspect.owner.initials} alt={inspect.owner.name} />
                  {inspect.owner.name}
                </span>
              ) : (
                <span className="font-sans text-sm text-(--text-secondary)">未指派 —— 這是品質分數被扣最多的一項。</span>
              )}
            </div>
          </DrawerBody>
          <DrawerFooter>
            <Button variant="secondary" onClick={() => setInspect(null)}>
              關閉
            </Button>
            <Button>
              <UserRoundCog aria-hidden="true" />
              指派負責人
            </Button>
          </DrawerFooter>
        </DrawerContent>
      </Drawer>
    </Tabs>
  );
}
