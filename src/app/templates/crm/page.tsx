"use client";

import * as React from "react";
import { createPortal } from "react-dom";
import {
  Building2,
  FileText,
  GripVertical,
  Mail,
  MoreVertical,
  Phone,
  Settings2,
  Trophy,
  UserPlus,
  Users,
} from "lucide-react";
import { CartesianGrid, Legend, Line, LineChart, XAxis, YAxis } from "recharts";

import {
  Alert,
  AlertBody,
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
  DescriptionDetails,
  DescriptionItem,
  DescriptionList,
  DescriptionTerm,
} from "@/registry/syncai/ui/description-list";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/registry/syncai/ui/dropdown-menu";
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
  Timeline,
  TimelineContent,
  TimelineDescription,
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
 * Templates > 客戶與銷售.
 *
 * 一整頁，不是一段示範：一套 CRM 的四個面 —— 業務推案子、接手的人看客戶歷史、
 * 行銷把名單派給業務、主管看達成率。
 *
 * 四個分頁共用同一份交易資料：在看板上把一筆案子往後推，第四頁的加權預測與達
 * 成率會當場跟著變。那是這一頁最想示範的事 —— 數字之間互相對得上。
 *
 * 每一塊都是既有的元件：Card、Chart、DataGrid、Table、Timeline、Progress、
 * Statistic、DescriptionList、List、Segmented、Select、DropdownMenu、Alert、
 * Badge、Chip、Avatar、Toast、Tabs、Button。
 * ------------------------------------------------------------------------- */

const VIEWS = [
  { value: "pipeline", tab: "交易看板", title: "銷售管道與交易看板", lead: "把案子往後推，每一欄的預計總額跟著算" },
  { value: "account", tab: "客戶 360", title: "客戶全景與活動時間軸", lead: "接手的人一眼看完這個客戶發生過什麼" },
  { value: "leads", tab: "名單評分", title: "潛在客戶評分與分配", lead: "熱度分數、來源、以及怎麼派給業務" },
  { value: "forecast", tab: "業績預測", title: "銷售業績與預測戰情室", lead: "配額達成、加權預測、個人排行" },
] as const;

type ViewValue = (typeof VIEWS)[number]["value"];

const NT = (n: number) => `NT$ ${n.toLocaleString("en-US")}`;
const M = (n: number) => `${(n / 1_000_000).toFixed(1)}M`;

/* --- 共用：交易 --------------------------------------------------------- */

/** 階段連著成交機率一起定義。加權預測就是「金額 × 這一階的機率」加總 —— 機率
 *  跟階段分開寫的話，改了階段順序就會對不上。 */
const STAGES = [
  { id: "contact", name: "初步接觸", odds: 0.1 },
  { id: "qualify", name: "需求確認", odds: 0.25 },
  { id: "quote", name: "方案報價", odds: 0.5 },
  { id: "negotiate", name: "合約談判", odds: 0.75 },
  { id: "won", name: "贏單", odds: 1 },
  { id: "lost", name: "輸單", odds: 0 },
] as const;

type StageId = (typeof STAGES)[number]["id"];

type Rep = { id: string; name: string; initials: string; region: string };

const REPS: Rep[] = [
  { id: "r_lin", name: "林宛諭", initials: "宛", region: "北區" },
  { id: "r_chen", name: "陳柏叡", initials: "柏", region: "中區" },
  { id: "r_huang", name: "黃詩涵", initials: "詩", region: "南區" },
  { id: "r_wu", name: "吳承翰", initials: "承", region: "北區" },
];

const repOf = (id: string) => REPS.find((r) => r.id === id) ?? REPS[0];

type Deal = {
  id: string;
  account: string;
  amount: number;
  stage: StageId;
  close: string;
  /** 上次聯繫距今幾天 —— 超過 14 天的案子卡片上會標出來，那是業務最容易漏掉的。 */
  quiet: number;
  owner: string;
};

const INITIAL_DEALS: Deal[] = [
  { id: "D-1042", account: "Northwind Retail", amount: 2_400_000, stage: "negotiate", close: "10/28", quiet: 3, owner: "r_lin" },
  { id: "D-1038", account: "Orbie Labs", amount: 1_860_000, stage: "quote", close: "11/14", quiet: 9, owner: "r_chen" },
  { id: "D-1051", account: "Pinecrest Health", amount: 960_000, stage: "qualify", close: "12/02", quiet: 21, owner: "r_huang" },
  { id: "D-1055", account: "Harbor Logistics", amount: 480_000, stage: "contact", close: "12/19", quiet: 2, owner: "r_wu" },
  { id: "D-1029", account: "Kestrel Robotics", amount: 3_120_000, stage: "negotiate", close: "10/09", quiet: 1, owner: "r_lin" },
  { id: "D-1047", account: "Vellum Press", amount: 640_000, stage: "quote", close: "11/30", quiet: 16, owner: "r_chen" },
  { id: "D-1033", account: "Bluefin Studio", amount: 320_000, stage: "won", close: "09/22", quiet: 6, owner: "r_huang" },
  { id: "D-1044", account: "LocalMind", amount: 1_240_000, stage: "qualify", close: "11/07", quiet: 5, owner: "r_wu" },
  { id: "D-1018", account: "Sablefish Co", amount: 780_000, stage: "lost", close: "09/15", quiet: 31, owner: "r_chen" },
  { id: "D-1057", account: "Tidewater Group", amount: 1_500_000, stage: "contact", close: "01/16", quiet: 1, owner: "r_lin" },
];

const QUIET_ALERT = 14;

/* --- 分頁二：客戶 360 ---------------------------------------------------- */

type Account = {
  id: string;
  name: string;
  industry: string;
  size: string;
  since: string;
  owner: string;
  site: string;
  contacts: { name: string; initials: string; title: string; mail: string }[];
};

const ACCOUNTS: Account[] = [
  {
    id: "a_northwind",
    name: "Northwind Retail",
    industry: "零售連鎖",
    size: "1,200 人",
    since: "2024/03",
    owner: "r_lin",
    site: "northwind.example",
    contacts: [
      { name: "周雅琳", initials: "雅", title: "資訊長", mail: "ya.chou@northwind.example" },
      { name: "郭立群", initials: "立", title: "採購經理", mail: "li.kuo@northwind.example" },
    ],
  },
  {
    id: "a_orbie",
    name: "Orbie Labs",
    industry: "研究機構",
    size: "180 人",
    since: "2025/07",
    owner: "r_chen",
    site: "orbie.example",
    contacts: [{ name: "何思婷", initials: "思", title: "營運總監", mail: "ting.ho@orbie.example" }],
  },
  {
    id: "a_kestrel",
    name: "Kestrel Robotics",
    industry: "工業自動化",
    size: "640 人",
    since: "2023/11",
    owner: "r_lin",
    site: "kestrel.example",
    contacts: [
      { name: "蔡宗翰", initials: "宗", title: "技術副總", mail: "th.tsai@kestrel.example" },
      { name: "藍怡君", initials: "怡", title: "專案經理", mail: "yc.lan@kestrel.example" },
    ],
  },
];

type ActivityKind = "email" | "call" | "meeting" | "doc" | "system";

const ACTIVITY_KINDS: { value: ActivityKind | "all"; label: string }[] = [
  { value: "all", label: "全部" },
  { value: "email", label: "Email" },
  { value: "call", label: "通話" },
  { value: "meeting", label: "會議" },
  { value: "doc", label: "文件" },
  { value: "system", label: "系統" },
];

type Activity = {
  account: string;
  kind: ActivityKind;
  title: string;
  when: string;
  who: string;
  detail?: string;
  status: "done" | "current" | "error";
};

const ACTIVITIES: Activity[] = [
  { account: "a_northwind", kind: "meeting", title: "合約條款會議", when: "9/28 14:00", who: "林宛諭", detail: "對方法務要求加上資料落地條款，已轉給我們法務。", status: "current" },
  { account: "a_northwind", kind: "email", title: "寄出修訂版報價", when: "9/25 10:12", who: "林宛諭", detail: "三年期方案，總價 240 萬，含兩次到場教育訓練。", status: "done" },
  { account: "a_northwind", kind: "call", title: "與採購經理通話 18 分鐘", when: "9/22 16:30", who: "林宛諭", detail: "預算已核，但要等 Q4 董事會拍板。", status: "done" },
  { account: "a_northwind", kind: "doc", title: "上傳 POC 結案報告", when: "9/18 09:40", who: "吳承翰", status: "done" },
  { account: "a_northwind", kind: "system", title: "階段由「方案報價」改為「合約談判」", when: "9/18 09:41", who: "系統", status: "done" },
  { account: "a_northwind", kind: "email", title: "POC 環境開通通知", when: "9/02 11:05", who: "系統", status: "done" },
  { account: "a_orbie", kind: "email", title: "寄出方案簡報", when: "9/26 15:20", who: "陳柏叡", detail: "對方關注 API 用量計費的級距。", status: "current" },
  { account: "a_orbie", kind: "call", title: "需求訪談 40 分鐘", when: "9/17 13:00", who: "陳柏叡", status: "done" },
  { account: "a_orbie", kind: "system", title: "由行銷名單轉為交易", when: "9/10 08:30", who: "系統", status: "done" },
  { account: "a_kestrel", kind: "meeting", title: "年度續約檢討", when: "9/29 10:00", who: "林宛諭", detail: "擴編兩條產線，估計加購 120 席。", status: "current" },
  { account: "a_kestrel", kind: "doc", title: "上傳續約報價單", when: "9/27 17:45", who: "林宛諭", status: "done" },
  { account: "a_kestrel", kind: "call", title: "技術副總來電", when: "9/20 09:15", who: "吳承翰", detail: "詢問離線部署的支援範圍。", status: "done" },
  { account: "a_kestrel", kind: "system", title: "帳號方案升級為 Enterprise", when: "8/31 00:05", who: "系統", status: "done" },
];

const ACTIVITY_ICON: Record<ActivityKind, typeof Mail> = {
  email: Mail,
  call: Phone,
  meeting: Users,
  doc: FileText,
  system: Settings2,
};

/* --- 分頁三：名單評分與分配 ---------------------------------------------- */

type Lead = {
  id: string;
  company: string;
  person: string;
  source: string;
  region: string;
  /** 分數的三個因子，分數本身是算出來的，不是填的。 */
  size: number;
  budget: number;
  touches: number;
  owner: string | null;
};

const INITIAL_LEADS: Lead[] = [
  { id: "L-2041", company: "Aurora Foods", person: "梁又晴", source: "官網表單", region: "北區", size: 850, budget: 1_800_000, touches: 7, owner: null },
  { id: "L-2038", company: "Cobalt Works", person: "許明哲", source: "研討會", region: "中區", size: 240, budget: 600_000, touches: 3, owner: null },
  { id: "L-2044", company: "Delta Clinic", person: "紀佩蓉", source: "轉介", region: "南區", size: 60, budget: 240_000, touches: 5, owner: "r_huang" },
  { id: "L-2050", company: "Evergreen Logistics", person: "邱建豪", source: "廣告投放", region: "北區", size: 1_400, budget: 3_200_000, touches: 9, owner: null },
  { id: "L-2047", company: "Foxglove Media", person: "程若妤", source: "官網表單", region: "中區", size: 120, budget: 380_000, touches: 2, owner: null },
  { id: "L-2052", company: "Granite Build", person: "施志偉", source: "轉介", region: "南區", size: 520, budget: 1_100_000, touches: 6, owner: null },
  { id: "L-2035", company: "Halcyon Care", person: "詹雅雯", source: "研討會", region: "北區", size: 310, budget: 900_000, touches: 4, owner: "r_lin" },
  { id: "L-2055", company: "Ironbark Tools", person: "蘇柏勳", source: "廣告投放", region: "中區", size: 90, budget: 180_000, touches: 1, owner: null },
];

/** 分數 = 公司規模 40 分 + 預算 40 分 + 互動 20 分，各自封頂。寫成函式而不是
 *  一欄資料 —— 這樣畫面上的分數跟下面寫的算法永遠是同一件事。 */
function leadScore(lead: Lead) {
  const size = Math.min(40, Math.round((lead.size / 1_500) * 40));
  const budget = Math.min(40, Math.round((lead.budget / 3_000_000) * 40));
  const touch = Math.min(20, lead.touches * 2.5);
  return Math.round(size + budget + touch);
}

function scoreTone(score: number) {
  if (score >= 70) return "error" as const; // 熱：最該先打的
  if (score >= 40) return "warning" as const;
  return "info" as const;
}

const ROUTING = [
  { value: "round", label: "輪流分配" },
  { value: "region", label: "依區域" },
];

/* --- 分頁四：業績與預測 -------------------------------------------------- */

const QUOTA_PER_REP = 4_000_000;

const WINRATE_TREND = [
  { x: "4 月", win: 22, cycle: 78 },
  { x: "5 月", win: 26, cycle: 74 },
  { x: "6 月", win: 24, cycle: 71 },
  { x: "7 月", win: 31, cycle: 66 },
  { x: "8 月", win: 29, cycle: 61 },
  { x: "9 月", win: 35, cycle: 54 },
];

const WINRATE_CONFIG = {
  win: { label: "贏單率（%）", color: "var(--chart-1)" },
  cycle: { label: "銷售週期（天）", color: "var(--chart-2)" },
} satisfies ChartConfig;

const TEAM_STATS = [
  { label: "本季配額", term: "Quota", value: "16.0", suffix: "M", spark: [16, 16, 16, 16, 16, 16, 16, 16] },
  { label: "贏單率", term: "Win Rate", value: "35", suffix: "%", trend: { direction: "up" as const, value: "6pt" }, spark: [22, 26, 24, 31, 29, 33, 34, 35] },
  { label: "銷售週期", term: "Sales Cycle", value: "54", suffix: " 天", good: "−7 天", spark: [78, 74, 71, 66, 61, 58, 56, 54] },
];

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

export default function CrmTemplate() {
  const { notify, stack } = useNotes();
  const [host, setHost] = React.useState<HTMLDivElement | null>(null);
  const [view, setView] = React.useState<ViewValue>("pipeline");

  const [deals, setDeals] = React.useState(INITIAL_DEALS);
  /** 正在拖的是哪一張：用 ref 不用 state（DataGrid 的拖曳排序也是這樣）。
   *  dragstart 與 drop 之間不保證有一次 render，放 state 的話 drop 那一刻讀到的
   *  可能還是上一輪的值。只有「拖到哪一欄上方」需要重繪，那個才放 state。 */
  const dragId = React.useRef<string | null>(null);
  const [overStage, setOverStage] = React.useState<StageId | null>(null);

  const [accountId, setAccountId] = React.useState(ACCOUNTS[0].id);
  const [kind, setKind] = React.useState<ActivityKind | "all">("all");

  const [leads, setLeads] = React.useState(INITIAL_LEADS);
  const [routing, setRouting] = React.useState("round");
  const [picked, setPicked] = React.useState<string[]>([]);
  const [gridKey, setGridKey] = React.useState(0);

  const current = VIEWS.find((v) => v.value === view) ?? VIEWS[0];
  const account = ACCOUNTS.find((a) => a.id === accountId) ?? ACCOUNTS[0];
  const timeline = ACTIVITIES.filter((a) => a.account === accountId && (kind === "all" || a.kind === kind));
  const accountDeals = deals.filter((d) => d.account === account.name);

  /** 把一筆交易移到另一個階段。看板、加權預測、配額達成讀的都是這一份 deals，
   *  所以移動一筆，第四頁的數字會當場跟著動。 */
  const moveDeal = React.useCallback(
    (id: string, stage: StageId) => {
      setDeals((all) => all.map((d) => (d.id === id ? { ...d, stage } : d)));
      const deal = INITIAL_DEALS.find((d) => d.id === id);
      const to = STAGES.find((s) => s.id === stage);
      notify({
        variant: "simple",
        position: "bottom-center",
        body: `${deal?.account} 移到「${to?.name}」`,
      });
    },
    [notify],
  );

  /** 加權預測：進行中的案子逐筆 金額 × 該階段機率。贏單以實際金額計入，輸單是 0
   *  —— 兩者的機率就寫在 STAGES 裡，不是另外一套判斷。 */
  const weighted = deals.reduce((sum, d) => sum + d.amount * (STAGES.find((s) => s.id === d.stage)?.odds ?? 0), 0);
  const wonTotal = deals.filter((d) => d.stage === "won").reduce((s, d) => s + d.amount, 0);
  const teamQuota = QUOTA_PER_REP * REPS.length;

  const board = STAGES.map((stage) => {
    const items = deals.filter((d) => d.stage === stage.id);
    return { ...stage, items, total: items.reduce((s, d) => s + d.amount, 0) };
  });

  const leaderboard = REPS.map((rep) => {
    const mine = deals.filter((d) => d.owner === rep.id);
    const won = mine.filter((d) => d.stage === "won").reduce((s, d) => s + d.amount, 0);
    const pipeline = mine
      .filter((d) => d.stage !== "won" && d.stage !== "lost")
      .reduce((s, d) => s + d.amount * (STAGES.find((x) => x.id === d.stage)?.odds ?? 0), 0);
    return { rep, won, pipeline, pct: Math.round((won / QUOTA_PER_REP) * 100) };
  }).sort((a, b) => b.won - a.won);

  /** 按規則指派：輪流是依序發，依區域是配對負責該區的業務。兩種都真的改資料，
   *  不是只跳一則提示。 */
  const assign = React.useCallback(() => {
    const ids = new Set(picked);
    let turn = 0;
    setLeads((all) =>
      all.map((lead) => {
        if (!ids.has(lead.id)) return lead;
        if (routing === "region") {
          const match = REPS.filter((r) => r.region === lead.region);
          return { ...lead, owner: (match[turn++ % Math.max(1, match.length)] ?? REPS[0]).id };
        }
        return { ...lead, owner: REPS[turn++ % REPS.length].id };
      }),
    );
    notify({
      variant: "simple",
      position: "bottom-center",
      body: `${picked.length} 筆已依「${ROUTING.find((r) => r.value === routing)?.label}」指派`,
    });
    setPicked([]);
    setGridKey((k) => k + 1);
  }, [picked, routing, notify]);

  const leadColumns: DataGridColumn<Lead>[] = [
    { id: "company", header: "公司", sortable: true, sortValue: (r) => r.company, className: "w-52", accessor: (r) => r.company },
    { id: "person", header: "聯絡人", className: "w-32", accessor: (r) => r.person },
    {
      id: "score",
      header: "熱度",
      align: "center",
      sortable: true,
      sortValue: (r) => leadScore(r),
      className: "w-28",
      accessor: (r) => (
        <Badge variant={scoreTone(leadScore(r))} tone="soft" size="md">
          {leadScore(r)}
        </Badge>
      ),
    },
    { id: "source", header: "來源", sortable: true, sortValue: (r) => r.source, className: "w-36", accessor: (r) => r.source },
    { id: "region", header: "區域", className: "w-28", accessor: (r) => r.region },
    {
      id: "budget",
      header: "預算",
      align: "right",
      sortable: true,
      sortValue: (r) => r.budget,
      className: "w-36",
      accessor: (r) => <span className="tabular-nums">{NT(r.budget)}</span>,
    },
    {
      id: "owner",
      header: "負責業務",
      className: "w-36",
      accessor: (r) =>
        r.owner ? (
          <span className="flex items-center gap-2">
            <Avatar size="xs" initials={repOf(r.owner).initials} alt={repOf(r.owner).name} />
            {repOf(r.owner).name}
          </span>
        ) : (
          <span className="text-(--text-secondary)">未指派</span>
        ),
    },
  ];

  return (
    <Tabs
      ref={setHost}
      value={view}
      onValueChange={(next) => setView(next as ViewValue)}
      className="flex flex-col gap-4 px-6 py-6 sm:px-10"
    >
      <header className="flex flex-col gap-4">
        {/* 分頁在最上面。拿掉了「Syncrobotic Cloud › …」那條麵包屑 —— 範本就是
            整頁本身，沒有可以往上走的層級，那條路徑是裝飾。 */}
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

      {/* ---- 交易看板 ----------------------------------------------------- */}
      <TabsContent value="pipeline" className="flex flex-col gap-4">
        <Alert variant="info">
          <AlertMain>
            <AlertIcon />
            <AlertBody>
              <AlertTitle>拖曳，或用卡片上的選單</AlertTitle>
              <AlertDescription>
                卡片可以拖到別的欄位。只能拖的看板對鍵盤與讀屏使用者等於不能用，所以每張卡片的選單裡也列得出所有階段。
              </AlertDescription>
            </AlertBody>
          </AlertMain>
        </Alert>

        {/* 看板自己橫捲：六欄各 260 要 1600，而內容區只有 1043。關在自己的框裡捲，
            頁面本身不會被推寬。 */}
        <div className="-mx-6 overflow-x-auto px-6 pb-2 sm:mx-0 sm:px-0">
          <div className="flex w-fit items-start gap-4">
            {board.map((stage) => (
              <div
                key={stage.id}
                className={
                  overStage === stage.id
                    ? "flex w-[260px] shrink-0 flex-col gap-3 rounded-lg p-2 ring-2 ring-(--brand-active)"
                    : "flex w-[260px] shrink-0 flex-col gap-3 rounded-lg p-2"
                }
                onDragOver={(e) => {
                  e.preventDefault();
                  setOverStage(stage.id);
                }}
                onDragLeave={() => setOverStage((s) => (s === stage.id ? null : s))}
                onDrop={() => {
                  if (dragId.current) moveDeal(dragId.current, stage.id);
                  dragId.current = null;
                  setOverStage(null);
                }}
              >
                {/* 欄頂：件數與預計總額都是這一欄現有卡片算出來的。 */}
                <div className="flex flex-col gap-1 px-1">
                  <span className="flex items-center justify-between gap-2">
                    <span className="font-sans text-sm font-bold text-(--fc-page-title)">{stage.name}</span>
                    <Chip variant="secondary" size="sm">
                      {stage.items.length}
                    </Chip>
                  </span>
                  <span className="font-sans text-xs tabular-nums text-(--text-secondary)">
                    {stage.total === 0 ? "—" : NT(stage.total)}
                  </span>
                </div>

                {stage.items.length === 0 ? (
                  <p className="rounded-md border border-dashed border-(--fc-hairline) px-3 py-6 text-center font-sans text-xs text-(--text-secondary)">
                    把卡片拖到這裡
                  </p>
                ) : (
                  stage.items.map((deal) => (
                    <Card
                      key={deal.id}
                      variant="outlined"
                      className="gap-3 p-4"
                      draggable
                      onDragStart={() => (dragId.current = deal.id)}
                      onDragEnd={() => {
                        dragId.current = null;
                        setOverStage(null);
                      }}
                    >
                      <CardHeader className="flex flex-row items-start justify-between gap-2 p-0">
                        <span className="flex min-w-0 items-start gap-2">
                          <GripVertical
                            className="mt-0.5 size-4 shrink-0 cursor-grab text-(--fc-nav-muted)"
                            aria-hidden="true"
                          />
                          <span className="flex min-w-0 flex-col gap-1">
                            <CardTitle className="truncate text-sm/[1.2]">{deal.account}</CardTitle>
                            <span className="font-mono text-xs text-(--text-secondary)">{deal.id}</span>
                          </span>
                        </span>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button
                              variant="ghost"
                              size="icon"
                              aria-label={`${deal.account} 的操作`}
                              className="size-7 shrink-0 rounded text-muted-foreground hover:bg-muted hover:text-foreground"
                            >
                              <MoreVertical aria-hidden="true" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" container={host}>
                            {STAGES.filter((s) => s.id !== deal.stage).map((s) => (
                              <DropdownMenuItem key={s.id} onSelect={() => moveDeal(deal.id, s.id)}>
                                移到「{s.name}」
                              </DropdownMenuItem>
                            ))}
                            <DropdownMenuSeparator />
                            <DropdownMenuItem
                              onSelect={() => {
                                setAccountId(ACCOUNTS.find((a) => a.name === deal.account)?.id ?? ACCOUNTS[0].id);
                                setView("account");
                              }}
                            >
                              看這個客戶
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </CardHeader>
                      <CardContent className="flex flex-col gap-2 p-0">
                        <span className="font-sans text-base font-bold tabular-nums text-(--fc-page-title)">
                          {NT(deal.amount)}
                        </span>
                        <span className="flex flex-wrap items-center gap-3">
                          {/* 結案日是純文字，不是膠囊。膠囊是標記，而這個日期不帶
                              任何判斷 —— 給它一個膠囊會讓它跟右邊真的在示警的那顆
                              搶同一種份量。卡片上只有一個東西該亮起來。 */}
                          <span className="font-sans text-xs tabular-nums text-(--text-secondary)">
                            結案 {deal.close}
                          </span>
                          {/* 太久沒聯繫是業務最容易漏掉的，所以只有它帶顏色。 */}
                          <Badge variant={deal.quiet > QUIET_ALERT ? "warning" : "info"} tone="soft" size="md">
                            {deal.quiet} 天未聯繫
                          </Badge>
                        </span>
                        <span className="flex items-center gap-2 font-sans text-xs text-(--text-secondary)">
                          <Avatar size="xs" initials={repOf(deal.owner).initials} alt={repOf(deal.owner).name} />
                          {repOf(deal.owner).name}
                        </span>
                      </CardContent>
                    </Card>
                  ))
                )}
              </div>
            ))}
          </div>
        </div>
      </TabsContent>

      {/* ---- 客戶 360 ----------------------------------------------------- */}
      <TabsContent value="account" className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <Select value={accountId} onValueChange={setAccountId}>
            <SelectTrigger aria-label="選擇客戶" className="w-[220px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent container={host}>
              {ACCOUNTS.map((a) => (
                <SelectItem key={a.id} value={a.id}>
                  {a.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <span className="font-sans text-sm text-(--text-secondary)">
            {accountDeals.length} 筆相關交易・負責業務 {repOf(account.owner).name}
          </span>
        </div>

        <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-4 xl:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
          <div className="flex flex-col gap-4">
            <Card variant="outlined" className="gap-4 p-6">
              <CardHeader className="flex flex-row items-center gap-3 p-0">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-md bg-(--fc-chip-bg)">
                  <Building2 className="size-5 text-(--fc-nav-muted)" aria-hidden="true" />
                </span>
                <CardTitle className="text-base/[1.2]">{account.name}</CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <DescriptionList>
                  <DescriptionItem>
                    <DescriptionTerm>產業</DescriptionTerm>
                    <DescriptionDetails>{account.industry}</DescriptionDetails>
                  </DescriptionItem>
                  <DescriptionItem>
                    <DescriptionTerm>規模</DescriptionTerm>
                    <DescriptionDetails>{account.size}</DescriptionDetails>
                  </DescriptionItem>
                  <DescriptionItem>
                    <DescriptionTerm>合作起</DescriptionTerm>
                    <DescriptionDetails>{account.since}</DescriptionDetails>
                  </DescriptionItem>
                  <DescriptionItem>
                    <DescriptionTerm>網站</DescriptionTerm>
                    <DescriptionDetails>{account.site}</DescriptionDetails>
                  </DescriptionItem>
                </DescriptionList>
              </CardContent>
            </Card>

            <Card variant="outlined" className="gap-4 p-6">
              <CardHeader className="p-0">
                <CardTitle className="text-base/[1.2]">聯絡人</CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <List variant="divided">
                  {account.contacts.map((p) => (
                    <ListItem key={p.mail}>
                      <ListItemContent>
                        <ListItemTitle>
                          <span className="flex items-center gap-2">
                            <Avatar size="xs" initials={p.initials} alt={p.name} />
                            {p.name}
                          </span>
                        </ListItemTitle>
                        <ListItemDescription>
                          {p.title}・{p.mail}
                        </ListItemDescription>
                      </ListItemContent>
                    </ListItem>
                  ))}
                </List>
              </CardContent>
            </Card>

            <Card variant="outlined" className="gap-4 p-6">
              <CardHeader className="p-0">
                <CardTitle className="text-base/[1.2]">相關交易</CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                {accountDeals.length === 0 ? (
                  <p className="font-sans text-sm text-(--text-secondary)">這個客戶目前沒有進行中的交易。</p>
                ) : (
                  <List variant="divided">
                    {accountDeals.map((d) => (
                      <ListItem key={d.id}>
                        <ListItemContent>
                          <ListItemTitle>{NT(d.amount)}</ListItemTitle>
                          <ListItemDescription>
                            {d.id}・預計 {d.close} 結案
                          </ListItemDescription>
                        </ListItemContent>
                        <ListItemTrailing>
                          <Chip variant="secondary" size="sm">
                            {STAGES.find((s) => s.id === d.stage)?.name}
                          </Chip>
                        </ListItemTrailing>
                      </ListItem>
                    ))}
                  </List>
                )}
              </CardContent>
            </Card>
          </div>

          <Card variant="outlined" className="gap-4 p-6">
            <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-3 p-0">
              <CardTitle className="text-base/[1.2]">活動時間軸</CardTitle>
              {/* 篩選是一組分段控制，不是下拉 —— 五個選項全部看得見，切換只要一下。 */}
              <Segmented
                options={ACTIVITY_KINDS}
                value={kind}
                onValueChange={(next) => setKind(next as ActivityKind | "all")}
              />
            </CardHeader>
            <CardContent className="p-0">
              {timeline.length === 0 ? (
                <p className="py-6 text-center font-sans text-sm text-(--text-secondary)">
                  這個客戶沒有「{ACTIVITY_KINDS.find((k) => k.value === kind)?.label}」類型的紀錄。
                </p>
              ) : (
                <Timeline>
                  {timeline.map((a) => {
                    const Icon = ACTIVITY_ICON[a.kind];
                    return (
                      <TimelineItem key={`${a.title}-${a.when}`} status={a.status} size="compact">
                        <TimelineContent>
                          <TimelineHeader>
                            <TimelineTitle>
                              <span className="flex items-center gap-2">
                                <Icon className="size-4 shrink-0 text-(--fc-nav-muted)" aria-hidden="true" />
                                {a.title}
                              </span>
                            </TimelineTitle>
                            <TimelineTime>{a.when}</TimelineTime>
                          </TimelineHeader>
                          <TimelineDescription>
                            {a.who}
                            {a.detail ? `・${a.detail}` : ""}
                          </TimelineDescription>
                        </TimelineContent>
                      </TimelineItem>
                    );
                  })}
                </Timeline>
              )}
            </CardContent>
          </Card>
        </div>
      </TabsContent>

      {/* ---- 名單評分與分配 ----------------------------------------------- */}
      <TabsContent value="leads" className="flex flex-col gap-4">
        <Card variant="outlined" className="gap-4 p-6">
          <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-3 p-0">
            <CardTitle className="text-base/[1.2]">分配規則</CardTitle>
            <Segmented options={ROUTING} value={routing} onValueChange={setRouting} />
          </CardHeader>
          <CardContent className="flex flex-col gap-2 p-0">
            <p className="font-sans text-sm text-(--fc-body)">
              {routing === "round"
                ? "輪流分配：依序發給四位業務，不看名單內容。"
                : "依區域：配給負責該區的業務（北區林宛諭、吳承翰，中區陳柏叡，南區黃詩涵）。"}
            </p>
            {/* 分數的算法印在畫面上，因為「70 分」自己說不出它憑什麼是 70。 */}
            <p className="font-sans text-xs text-(--text-secondary)">
              熱度 = 公司規模（上限 40）＋ 預算（上限 40）＋ 互動次數 ×2.5（上限 20）。70 以上標紅、40 以上標黃。
            </p>
          </CardContent>
        </Card>

        <Card variant="outlined" className="gap-4 p-6">
          <CardHeader className="flex flex-row items-center justify-between p-0">
            <CardTitle className="text-base/[1.2]">待分配名單</CardTitle>
            <span className="font-sans text-sm text-(--text-secondary)">
              未指派 {leads.filter((l) => !l.owner).length} / {leads.length}
            </span>
          </CardHeader>
          <CardContent className="p-0">
            <DataGrid
              key={gridKey}
              data={leads}
              columns={leadColumns}
              getRowId={(r) => r.id}
              portalContainer={host}
              selectable
              onSelectedIdsChange={setPicked}
              searchPlaceholder="搜尋公司、聯絡人或來源..."
              pageSize={8}
              pageSizeOptions={[8, 12, 24]}
              pageSizeSuffix="筆名單"
              rowActionsLabel="操作"
              contextualActions={[{ label: "依規則指派", icon: UserPlus, onClick: assign }]}
              rowActions={(row) => (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label={`${row.company} 的操作`}
                      className="size-7 rounded text-muted-foreground hover:bg-muted hover:text-foreground"
                    >
                      <MoreVertical aria-hidden="true" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" container={host}>
                    {REPS.map((rep) => (
                      <DropdownMenuItem
                        key={rep.id}
                        disabled={row.owner === rep.id}
                        onSelect={() => {
                          setLeads((all) => all.map((l) => (l.id === row.id ? { ...l, owner: rep.id } : l)));
                          notify({ variant: "simple", position: "bottom-center", body: `${row.company} 指派給 ${rep.name}` });
                        }}
                      >
                        指派給 {rep.name}（{rep.region}）
                      </DropdownMenuItem>
                    ))}
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                      disabled={!row.owner}
                      onSelect={() => setLeads((all) => all.map((l) => (l.id === row.id ? { ...l, owner: null } : l)))}
                    >
                      取消指派
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              )}
            />
          </CardContent>
        </Card>
      </TabsContent>

      {/* ---- 業績與預測 --------------------------------------------------- */}
      <TabsContent value="forecast" className="flex flex-col gap-4">
        <div className="grid grid-cols-[minmax(0,1fr)] gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Statistic variant="card" className="gap-3 p-5">
            <StatisticHeader>
              <StatisticLabel>
                <span className="block whitespace-nowrap">加權預測</span>
                <span className="block whitespace-nowrap">Weighted Pipeline</span>
              </StatisticLabel>
            </StatisticHeader>
            <StatisticValue value={M(weighted)} />
            <StatisticSparkline data={[5.1, 5.4, 5.9, 6.2, 6.0, 6.4, 6.6, weighted / 1_000_000]} />
          </Statistic>
          {TEAM_STATS.map((stat) => (
            <Statistic key={stat.term} variant="card" className="gap-3 p-5">
              <StatisticHeader>
                <StatisticLabel>
                  <span className="block whitespace-nowrap">{stat.label}</span>
                  <span className="block whitespace-nowrap">{stat.term}</span>
                </StatisticLabel>
                {stat.trend ? (
                  <StatisticTrend direction={stat.trend.direction} value={stat.trend.value} />
                ) : stat.good ? (
                  // 銷售週期變短是好事，而 StatisticTrend 只看方向給顏色。
                  <Badge variant="success" tone="soft" size="md">
                    {stat.good}
                  </Badge>
                ) : null}
              </StatisticHeader>
              <StatisticValue value={stat.value} suffix={stat.suffix} />
              <StatisticSparkline data={stat.spark} />
            </Statistic>
          ))}
        </div>

        <Card variant="outlined" className="gap-4 p-6">
          <CardHeader className="p-0">
            <CardTitle className="text-base/[1.2]">本季配額達成</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-3 p-0">
            <div className="flex flex-wrap items-baseline justify-between gap-3">
              <span className="font-sans text-sm text-(--fc-body)">
                已贏單 {NT(wonTotal)}・加權預測再加 {NT(Math.round(weighted - wonTotal))}
              </span>
              <span className="font-sans text-sm tabular-nums text-(--text-secondary)">目標 {NT(teamQuota)}</span>
            </div>
            <Progress value={Math.min(100, (wonTotal / teamQuota) * 100)} />
            <p className="font-sans text-xs text-(--text-secondary)">
              實心的部分是已贏單（{((wonTotal / teamQuota) * 100).toFixed(1)}%）。加權預測全部落袋的話會到{" "}
              {((weighted / teamQuota) * 100).toFixed(1)}%。在看板上移動任何一筆交易，這兩個數字都會跟著變。
            </p>
          </CardContent>
        </Card>

        <div className="grid grid-cols-[minmax(0,1fr)] items-stretch gap-4 xl:grid-cols-2">
          <Card variant="outlined" className="gap-4 p-6">
            <CardHeader className="p-0">
              <CardTitle className="text-base/[1.2]">贏單率與銷售週期</CardTitle>
            </CardHeader>
            <CardContent className="h-[280px] p-0">
              <ChartContainer config={WINRATE_CONFIG} className="h-full">
                <LineChart data={WINRATE_TREND} margin={{ top: 8, right: 24, left: 8, bottom: 0 }}>
                  <CartesianGrid vertical={false} />
                  <XAxis dataKey="x" tickLine={false} axisLine={false} tickMargin={8} fontSize={10} interval={0} />
                  {/* 兩條軸：贏單率是百分點、週期是天數，擠同一條會把 35% 畫成 35 天。 */}
                  <YAxis yAxisId="win" tickLine={false} axisLine={false} tickMargin={8} fontSize={10} width={40} unit="%" />
                  <YAxis
                    yAxisId="cycle"
                    orientation="right"
                    tickLine={false}
                    axisLine={false}
                    tickMargin={8}
                    fontSize={10}
                    width={40}
                    unit=" 天"
                  />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Line yAxisId="win" type="monotone" dataKey="win" stroke="var(--color-win)" strokeWidth={2} dot={false} />
                  <Line yAxisId="cycle" type="monotone" dataKey="cycle" stroke="var(--color-cycle)" strokeWidth={2} dot={false} />
                  <Legend itemSorter={null} content={<ChartLegendContent />} />
                </LineChart>
              </ChartContainer>
            </CardContent>
          </Card>

          <Card variant="outlined" className="gap-4 p-6">
            <CardHeader className="flex flex-row items-center gap-2 p-0">
              <Trophy className="size-4 text-(--fc-nav-muted)" aria-hidden="true" />
              <CardTitle className="text-base/[1.2]">個人業績</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-44">業務</TableHead>
                    <TableHead align="right" className="w-36">
                      已贏單
                    </TableHead>
                    <TableHead align="right" className="w-36">
                      加權預測
                    </TableHead>
                    <TableHead className="w-52">配額達成</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {leaderboard.map((row) => (
                    <TableRow key={row.rep.id}>
                      <TableCell>
                        <span className="flex items-center gap-2">
                          <Avatar size="xs" initials={row.rep.initials} alt={row.rep.name} />
                          {row.rep.name}
                        </span>
                      </TableCell>
                      <TableCell align="right" className="tabular-nums">
                        {row.won === 0 ? "—" : NT(row.won)}
                      </TableCell>
                      <TableCell align="right" className="tabular-nums text-(--text-secondary)">
                        {NT(Math.round(row.pipeline))}
                      </TableCell>
                      <TableCell>
                        <span className="flex items-center gap-3">
                          <Progress value={Math.min(100, row.pct)} size="sm" className="min-w-0 flex-1" />
                          <span className="w-10 shrink-0 text-right font-sans text-sm tabular-nums">{row.pct}%</span>
                        </span>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>
      </TabsContent>

      {stack}
    </Tabs>
  );
}
