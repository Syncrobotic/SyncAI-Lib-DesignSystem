"use client";

import * as React from "react";
import { createPortal } from "react-dom";
import { ArrowLeft, ArrowRight, CalendarPlus, Check, Clock, MapPin, Plus, Trash2, Video } from "lucide-react";
import { Bar, BarChart, CartesianGrid, Cell, XAxis, YAxis } from "recharts";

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
import { Calendar } from "@/registry/syncai/ui/calendar";
import { Card, CardContent, CardHeader, CardTitle } from "@/registry/syncai/ui/card";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/registry/syncai/ui/chart";
import { Chip } from "@/registry/syncai/ui/chip";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/registry/syncai/ui/dialog";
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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/registry/syncai/ui/select";
import {
  Stepper,
  StepperContent,
  StepperItem,
  StepperTitle,
  type StepperStatus,
} from "@/registry/syncai/ui/stepper";
import { Switch } from "@/registry/syncai/ui/switch";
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
 * Templates > 預約與排程.
 *
 * 一整頁，不是一段示範：一套服務預約系統的四個面 —— 顧客訂、服務人員設定自己
 * 的時間、顧客自己改期、管理員調度共用資源。四個分頁共用頁首。
 *
 * 這一頁的重點是「走得完」：預約流程五步都有驗證、選了才能下一步，改期與取消
 * 會真的改到那筆預約，衝突檢查是算出來的。按鈕不做事的話，範本就只是截圖。
 *
 * 每一塊都是既有的元件：Stepper、Calendar、Card、Field、Input、Select、Switch、
 * Dialog、List、Table、Chart、Alert、Badge、Chip、Avatar、Toast、Tabs、Button。
 * ------------------------------------------------------------------------- */

const VIEWS = [
  { value: "book", tab: "預約流程", title: "多步驟服務預約" },
  { value: "availability", tab: "可預約時段", title: "服務人員的時段設定" },
  { value: "manage", tab: "我的預約", title: "預約管理與改期取消" },
  { value: "resources", tab: "資源調度", title: "資源與空間調度" },
] as const;

type ViewValue = (typeof VIEWS)[number]["value"];

const NT = (n: number) => `NT$ ${n.toLocaleString("en-US")}`;

/* --- 分頁一：預約流程 ---------------------------------------------------- */

type Service = { id: string; name: string; minutes: number; price: number; blurb: string };

const SERVICES: Service[] = [
  { id: "consult", name: "醫美諮詢", minutes: 60, price: 1800, blurb: "一對一評估與療程建議，含膚況檢測" },
  { id: "advisory", name: "專家顧問", minutes: 45, price: 3200, blurb: "指定領域的深度諮詢，會後附書面重點" },
  { id: "salon", name: "沙龍造型", minutes: 90, price: 2400, blurb: "剪髮、護理與造型，含頭皮養護" },
  { id: "rental", name: "設備租借", minutes: 120, price: 1200, blurb: "專業器材借用，含基本操作說明" },
];

type Provider = { id: string; name: string; initials: string; title: string; services: string[]; note: string };

const PROVIDERS: Provider[] = [
  { id: "p_lin", name: "林宛諭", initials: "宛", title: "資深諮詢師", services: ["consult", "advisory"], note: "最近可預約：明天 10:00" },
  { id: "p_chen", name: "陳柏叡", initials: "柏", title: "技術總監", services: ["advisory", "rental"], note: "最近可預約：後天 14:00" },
  { id: "p_huang", name: "黃詩涵", initials: "詩", title: "造型總監", services: ["salon"], note: "最近可預約：明天 13:30" },
  { id: "p_wu", name: "吳承翰", initials: "承", title: "設備管理", services: ["rental", "consult"], note: "最近可預約：今天 16:00" },
];

/** 一天的時段。已被預約的直接標出來並停用 —— 讓人點到才說「這個不行」是最差的
 *  做法，能不能點在點之前就要看得出來。 */
const SLOTS = ["09:00", "09:30", "10:00", "10:30", "11:00", "13:00", "13:30", "14:00", "14:30", "15:00", "15:30", "16:00"];

/** 哪些時段被佔了，依「星期幾」決定 —— 固定一組假資料，但至少每天不一樣。 */
function takenSlots(date: Date | undefined) {
  if (!date) return new Set<string>();
  const day = date.getDay();
  const patterns: Record<number, string[]> = {
    0: SLOTS,
    1: ["09:00", "10:30", "14:00"],
    2: ["11:00", "13:00", "13:30", "16:00"],
    3: ["09:30", "15:00"],
    4: ["10:00", "10:30", "11:00", "14:30"],
    5: ["13:00", "15:30", "16:00"],
    6: ["09:00", "09:30", "10:00", "10:30", "11:00"],
  };
  return new Set(patterns[day] ?? []);
}

const STEPS = ["選擇服務", "選擇服務人員", "選擇日期與時間", "填寫資料", "確認與付款"] as const;

/* --- 分頁二：可預約時段 -------------------------------------------------- */

type DayRule = { day: string; open: boolean; from: string; to: string };

const INITIAL_RULES: DayRule[] = [
  { day: "週一", open: true, from: "09:00", to: "17:00" },
  { day: "週二", open: true, from: "09:00", to: "17:00" },
  { day: "週三", open: true, from: "09:00", to: "17:00" },
  { day: "週四", open: true, from: "09:00", to: "17:00" },
  { day: "週五", open: true, from: "09:00", to: "15:00" },
  { day: "週六", open: false, from: "10:00", to: "14:00" },
  { day: "週日", open: false, from: "10:00", to: "14:00" },
];

const HOURS = ["08:00", "09:00", "10:00", "11:00", "12:00", "13:00", "14:00", "15:00", "16:00", "17:00", "18:00", "19:00"];

const TIMEZONES = [
  { value: "Asia/Taipei", label: "台北（GMT+8）" },
  { value: "Asia/Tokyo", label: "東京（GMT+9）" },
  { value: "America/Los_Angeles", label: "洛杉磯（GMT−7）" },
];

const BUFFERS = ["0", "5", "10", "15", "30"];

type BlockOut = { id: string; date: string; reason: string };

const INITIAL_BLOCKS: BlockOut[] = [
  { id: "b1", date: "2026/10/09", reason: "國慶連假" },
  { id: "b2", date: "2026/10/17", reason: "研討會" },
  { id: "b3", date: "2026/11/03", reason: "設備保養" },
];

/* --- 分頁三：我的預約 ---------------------------------------------------- */

type Booking = {
  id: string;
  service: string;
  provider: string;
  initials: string;
  date: string;
  time: string;
  /** 距離現在還有幾小時 —— 取消規則要用它算，不是寫死「可以免費取消」。 */
  hoursAway: number;
  place: string;
  online: boolean;
  price: number;
};

const INITIAL_BOOKINGS: Booking[] = [
  {
    id: "BK-20261002-014",
    service: "醫美諮詢",
    provider: "林宛諭",
    initials: "宛",
    date: "2026/10/02（週五）",
    time: "14:00 – 15:00",
    hoursAway: 52,
    place: "台北・南港辦公室 3F",
    online: false,
    price: 1800,
  },
  {
    id: "BK-20260930-007",
    service: "專家顧問",
    provider: "陳柏叡",
    initials: "柏",
    date: "2026/09/30（週三）",
    time: "10:30 – 11:15",
    hoursAway: 16,
    place: "線上會議",
    online: true,
    price: 3200,
  },
];

const PAST_BOOKINGS = [
  { id: "BK-20260908-221", service: "沙龍造型", when: "2026/09/08 13:30", state: "已完成" },
  { id: "BK-20260821-183", service: "設備租借", when: "2026/08/21 09:00", state: "已完成" },
  { id: "BK-20260805-142", service: "醫美諮詢", when: "2026/08/05 16:00", state: "已取消" },
];

/** 取消規則寫成函式，而不是一行說明文字 —— 頁面上顯示的免費與否，跟按下去之後
 *  發生的事，讀的是同一個判斷。 */
const FREE_CANCEL_HOURS = 24;
function cancelFee(booking: Booking) {
  return booking.hoursAway >= FREE_CANCEL_HOURS ? 0 : Math.round(booking.price * 0.5);
}

/* --- 分頁四：資源調度 ---------------------------------------------------- */

const DAY_START = 9;
const DAY_END = 19;

type Reservation = { label: string; from: number; to: number };
type Resource = { id: string; name: string; kind: string; capacity: number; reservations: Reservation[] };

const RESOURCES: Resource[] = [
  {
    id: "r_room_a",
    name: "會議室 A",
    kind: "空間",
    capacity: 1,
    reservations: [
      { label: "產品週會", from: 9.5, to: 11 },
      { label: "客戶簡報", from: 13, to: 14.5 },
    ],
  },
  {
    id: "r_studio",
    name: "攝影棚",
    kind: "空間",
    capacity: 1,
    // 這兩筆重疊，而容量只有 1 —— 下面的衝突檢查就是抓這個。
    reservations: [
      { label: "形象拍攝", from: 10, to: 13 },
      { label: "產品拍攝", from: 12, to: 15.5 },
    ],
  },
  {
    id: "r_camera",
    name: "攝影機組",
    kind: "器材",
    capacity: 3,
    reservations: [
      { label: "外拍 A 組", from: 9, to: 12 },
      { label: "外拍 B 組", from: 10.5, to: 14 },
      { label: "棚內備機", from: 11, to: 16 },
    ],
  },
  {
    id: "r_van",
    name: "工程車",
    kind: "車輛",
    capacity: 2,
    reservations: [
      { label: "桃園場勘", from: 9, to: 13.5 },
      { label: "新竹交機", from: 14, to: 18 },
    ],
  },
];

/** 同一個資源在同一時刻被用了幾次，超過容量就是衝突。逐段比對，不是「有重疊就
 *  算衝突」—— 容量 3 的器材同時借 2 組是正常的。 */
function conflictsOf(resource: Resource) {
  const edges = [...new Set(resource.reservations.flatMap((r) => [r.from, r.to]))].sort((a, b) => a - b);
  const bad: { from: number; to: number; count: number }[] = [];
  for (let i = 0; i < edges.length - 1; i += 1) {
    const from = edges[i];
    const to = edges[i + 1];
    const mid = (from + to) / 2;
    const count = resource.reservations.filter((r) => r.from <= mid && r.to > mid).length;
    if (count > resource.capacity) bad.push({ from, to, count });
  }
  return bad;
}

const clock = (h: number) => `${String(Math.floor(h)).padStart(2, "0")}:${h % 1 ? "30" : "00"}`;

/** 甘特圖：**一列一筆預約**，不是一列一個資源。堆疊的長條是首尾相接的，畫不出
 *  重疊 —— 一列一個資源的話，攝影棚那兩筆 10:00–13:00 與 12:00–15:30 會被畫成
 *  連續的兩段，而它們重疊的那一小時正是這一頁要講的衝突。拆成一列一筆之後，
 *  重疊就會在同一個時間位置上、出現在相鄰的兩列。
 *
 *  每一列只有兩段：一條透明的位移、一條實際的時長。位置由圖表算，這一頁不必寫
 *  任何絕對定位。 */
const GANTT = RESOURCES.flatMap((r) =>
  r.reservations.map((res) => ({
    name: `${r.name}・${res.label}`,
    resource: r.id,
    o: res.from - DAY_START,
    d: res.to - res.from,
  })),
);

const GANTT_CONFIG = {
  d: { label: "使用中" },
  r_room_a: { label: "會議室 A", color: "var(--chart-1)" },
  r_studio: { label: "攝影棚", color: "var(--chart-2)" },
  r_camera: { label: "攝影機組", color: "var(--chart-3)" },
  r_van: { label: "工程車", color: "var(--chart-4)" },
} satisfies ChartConfig;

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

export default function BookingsTemplate() {
  const { notify, stack } = useNotes();
  const [host, setHost] = React.useState<HTMLDivElement | null>(null);
  const [view, setView] = React.useState<ViewValue>("book");

  // 預約流程
  const [step, setStep] = React.useState(0);
  const [service, setService] = React.useState<string | null>(null);
  const [provider, setProvider] = React.useState<string | null>(null);
  const [date, setDate] = React.useState<Date | undefined>(undefined);
  const [slot, setSlot] = React.useState<string | null>(null);
  const [name, setName] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [phone, setPhone] = React.useState("");
  const [needs, setNeeds] = React.useState("");
  const [done, setDone] = React.useState(false);

  // 時段設定
  const [rules, setRules] = React.useState(INITIAL_RULES);
  const [timezone, setTimezone] = React.useState("Asia/Taipei");
  const [buffer, setBuffer] = React.useState("15");
  const [blocks, setBlocks] = React.useState(INITIAL_BLOCKS);
  const [blockDate, setBlockDate] = React.useState("");
  const [blockReason, setBlockReason] = React.useState("");

  // 我的預約
  const [bookings, setBookings] = React.useState(INITIAL_BOOKINGS);
  /** 正在改期的那一筆。改期不是重新預約 —— 服務與服務人員都不變，要換的只有
   *  時間，所以帶著原本的選擇直接跳到第三步。 */
  const [rescheduling, setRescheduling] = React.useState<Booking | null>(null);

  const chosenService = SERVICES.find((s) => s.id === service);
  const chosenProvider = PROVIDERS.find((p) => p.id === provider);
  const availableProviders = PROVIDERS.filter((p) => (service ? p.services.includes(service) : true));
  const taken = takenSlots(date);

  const emailBad = email.length > 0 && !email.includes("@");
  /** 每一步「填完了沒」的定義放在一起，下一步的可按與否讀的就是它 —— 兩邊各寫
   *  一次的話，按得下去卻過不了的情況遲早出現。 */
  const stepDone = [
    Boolean(service),
    Boolean(provider),
    Boolean(date && slot),
    name.trim().length > 0 && email.includes("@"),
    true,
  ];

  const reset = () => {
    setStep(0);
    setService(null);
    setProvider(null);
    setDate(undefined);
    setSlot(null);
    setName("");
    setEmail("");
    setPhone("");
    setNeeds("");
    setDone(false);
  };

  /** 已完成的步驟要隨時回得去 —— 包含「往回走之後，前面已經填好的那幾步」。
   *  所以狀態不是拿「比目前小」來判斷（那樣退回第 2 步，已填好的第 3、4 步會
   *  變回 upcoming、點不了），而是看資料填到哪裡：第一個還沒填完的步驟之前，
   *  全部都是完成的。
   *
   *  這也順便處理了反悔：回第 1 步換一個服務會清掉服務人員，firstIncomplete
   *  跟著退回去，後面那幾步立刻變回 upcoming —— 不會讓人跳到一個前提已經不成
   *  立的步驟。 */
  const firstIncomplete = stepDone.findIndex((filled) => !filled);
  const furthest = firstIncomplete === -1 ? STEPS.length - 1 : firstIncomplete;

  const stepStatus = (index: number): StepperStatus => {
    if (index === step) return "current";
    return index < furthest ? "completed" : "upcoming";
  };

  const stepper = (orientation: "horizontal" | "vertical", labelPlacement: "beside" | "below") => (
    <Stepper orientation={orientation} labelPlacement={labelPlacement} className="w-full">
      {STEPS.map((label, index) => (
        <StepperItem
          key={label}
          step={index + 1}
          status={stepStatus(index)}
          selected={index === step}
          // 走過的步驟可以點回去改，還沒走到的不行 —— 一條可以回頭的路，比一條
          // 只能往前的路好用得多。改期時服務與人員是固定的，那兩步不該點得回去。
          onClick={stepStatus(index) === "completed" && !rescheduling ? () => setStep(index) : undefined}
        >
          <StepperContent>
            <StepperTitle>{label}</StepperTitle>
          </StepperContent>
        </StepperItem>
      ))}
    </Stepper>
  );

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
        {/* 四顆膠囊在窄螢幕排不下，整條自己橫捲而不是把頁面推寬。 */}
        <div className="-mx-6 overflow-x-auto px-6 sm:mx-0 sm:px-0">
          <TabsList variant="capsule" className="w-fit">
            {VIEWS.map((v) => (
              <TabsTrigger key={v.value} value={v.value}>
                {v.tab}
              </TabsTrigger>
            ))}
          </TabsList>
        </div>
        <h1 className="font-sans text-2xl font-bold text-(--fc-page-title)">
          {(VIEWS.find((v) => v.value === view) ?? VIEWS[0]).title}
        </h1>
      </header>

      {/* ---- 預約流程 ----------------------------------------------------- */}
      <TabsContent value="book" className="flex flex-col gap-4">
        {done ? (
          <Card variant="outlined" className="items-center gap-4 p-10 text-center">
            <span className="flex size-12 items-center justify-center rounded-full bg-(--fc-chip-bg)">
              <Check className="size-6 text-(--semantic-success)" aria-hidden="true" />
            </span>
            <CardTitle className="text-base/[1.2]">預約完成</CardTitle>
            <p className="font-sans text-sm text-(--fc-body)">
              {chosenService?.name}・{chosenProvider?.name}・
              {date?.toLocaleDateString("zh-TW", { month: "long", day: "numeric" })} {slot}
            </p>
            <p className="font-sans text-sm text-(--text-secondary)">確認信已寄到 {email}</p>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <Button variant="secondary" onClick={() => setView("manage")}>
                查看我的預約
              </Button>
              <Button onClick={reset}>再預約一次</Button>
            </div>
          </Card>
        ) : (
          <>
            {rescheduling ? (
              <Alert variant="info">
                <AlertMain>
                  <AlertIcon />
                  <AlertBody>
                    <AlertTitle>改期：{rescheduling.id}</AlertTitle>
                    <AlertDescription>
                      {rescheduling.service}・{rescheduling.provider} 不變，原本是 {rescheduling.date} {rescheduling.time}
                      。選一個新的時間就好。
                    </AlertDescription>
                  </AlertBody>
                </AlertMain>
              </Alert>
            ) : null}

            <Card variant="outlined" className="gap-4 p-6">
              <CardContent className="p-0">
                {/* 三種排法都畫出來，用 CSS 切。判準是連接線還剩多少 —— 那條線
                    就是 Stepper 在講的事情（走到哪了），擠成 0 就等於沒有進度。
                    量出來的三段：
                      xl 以上  標籤並排。五個「節點 + 標籤」要 564 寬，xl 以下
                               連接線開始被吃掉，1180 就剩 0。
                      sm ～ xl 標籤放節點下方（元件文件叫 Vertical）。列寬改由最
                               寬的標籤決定，連接線回到 10〜67。
                      sm 以下  真的直排，一步一列。below 撐到 600 還有 8px，540
                               就標籤斷行、連接線歸零。
                    labelPlacement 是 prop 不是 class，用 JS 量視窗會在 SSR 與第
                    一次繪製之間閃一下，所以交給斷點。 */}
                <div className="sm:hidden">{stepper("vertical", "beside")}</div>
                <div className="hidden sm:block xl:hidden">{stepper("horizontal", "below")}</div>
                <div className="hidden xl:block">{stepper("horizontal", "beside")}</div>
              </CardContent>
            </Card>

            <Card variant="outlined" className="gap-6 p-6">
              <CardHeader className="p-0">
                <CardTitle className="text-base/[1.2]">
                  {step + 1}. {STEPS[step]}
                </CardTitle>
              </CardHeader>
              <CardContent className="flex flex-col gap-4 p-0">
                {step === 0 ? (
                  <div className="grid grid-cols-[minmax(0,1fr)] gap-4 sm:grid-cols-2">
                    {SERVICES.map((s) => {
                      const on = s.id === service;
                      return (
                        <Card
                          key={s.id}
                          variant="outlined"
                          hoverable
                          className={on ? "relative gap-3 p-5 ring-2 ring-(--brand-active)" : "relative gap-3 p-5"}
                        >
                          <span className="flex items-start justify-between gap-3">
                            <CardTitle className="text-base/[1.2]">
                              {/* 按鈕只包標題，用 after:inset-0 把熱區撐成整張卡 ——
                                  Card 是一個 div，直接掛 onClick 就少了鍵盤操作。 */}
                              <button
                                type="button"
                                aria-pressed={on}
                                className="text-left after:absolute after:inset-0 after:content-[''] focus-visible:underline focus-visible:outline-none"
                                onClick={() => {
                                  setService(s.id);
                                  // 換服務可能讓原本選的人不再提供這項服務，一起清
                                  // 掉比留著一個矛盾的選擇好。
                                  setProvider(null);
                                }}
                              >
                                {s.name}
                              </button>
                            </CardTitle>
                            {on ? (
                              <Badge variant="primary" tone="soft" size="md">
                                已選
                              </Badge>
                            ) : null}
                          </span>
                          <p className="font-sans text-sm text-(--fc-body)">{s.blurb}</p>
                          <span className="flex flex-wrap items-center gap-2 pt-1">
                            <Chip variant="secondary" size="sm">
                              {s.minutes} 分鐘
                            </Chip>
                            <Chip variant="secondary" size="sm">
                              {NT(s.price)}
                            </Chip>
                          </span>
                        </Card>
                      );
                    })}
                  </div>
                ) : null}

                {step === 1 ? (
                  <div className="grid grid-cols-[minmax(0,1fr)] gap-4 sm:grid-cols-2">
                    {availableProviders.map((p) => {
                      const on = p.id === provider;
                      return (
                        <Card
                          key={p.id}
                          variant="outlined"
                          hoverable
                          className={on ? "relative gap-3 p-5 ring-2 ring-(--brand-active)" : "relative gap-3 p-5"}
                        >
                          <span className="flex items-center gap-3">
                            <Avatar size="md" initials={p.initials} alt={p.name} />
                            <span className="flex min-w-0 flex-col gap-1">
                              <CardTitle className="text-base/[1.2]">
                                <button
                                  type="button"
                                  aria-pressed={on}
                                  className="text-left after:absolute after:inset-0 after:content-[''] focus-visible:underline focus-visible:outline-none"
                                  onClick={() => setProvider(p.id)}
                                >
                                  {p.name}
                                </button>
                              </CardTitle>
                              <span className="font-sans text-xs text-(--text-secondary)">{p.title}</span>
                            </span>
                            {on ? (
                              <Badge variant="primary" tone="soft" size="md" className="ml-auto shrink-0">
                                已選
                              </Badge>
                            ) : null}
                          </span>
                          <p className="font-sans text-sm text-(--fc-body)">{p.note}</p>
                        </Card>
                      );
                    })}
                  </div>
                ) : null}

                {step === 2 ? (
                  <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-6 lg:grid-cols-[auto_minmax(0,1fr)]">
                    <div className="flex justify-center">
                      {/* 過去的日子直接停用：能不能選在點之前就看得出來。 */}
                      <Calendar
                        mode="single"
                        cellSize="sm"
                        selected={date}
                        onSelect={(next) => {
                          setDate(next);
                          setSlot(null);
                        }}
                        disabled={{ before: new Date() }}
                      />
                    </div>
                    <div className="flex flex-col gap-3">
                      <p className="font-sans text-sm font-bold text-(--fc-page-title)">
                        {date
                          ? date.toLocaleDateString("zh-TW", { month: "long", day: "numeric", weekday: "long" })
                          : "先選一個日期"}
                      </p>
                      {date ? (
                        <>
                          <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
                            {SLOTS.map((time) => {
                              const gone = taken.has(time);
                              const on = time === slot;
                              return (
                                <Button
                                  key={time}
                                  variant={on ? "default" : "secondary"}
                                  size="sm"
                                  disabled={gone}
                                  aria-pressed={on}
                                  onClick={() => setSlot(time)}
                                >
                                  {time}
                                </Button>
                              );
                            })}
                          </div>
                          <p className="font-sans text-xs text-(--text-secondary)">
                            灰色的是已經被預約的時段。每場 {chosenService?.minutes} 分鐘，場次之間留 {buffer} 分鐘。
                          </p>
                        </>
                      ) : (
                        <p className="font-sans text-sm text-(--text-secondary)">選好日期之後，這裡會列出當天還空著的時段。</p>
                      )}
                    </div>
                  </div>
                ) : null}

                {step === 3 ? (
                  <div className="grid grid-cols-[minmax(0,1fr)] gap-4 sm:grid-cols-2">
                    <Field id="bk-name" label="姓名" hint="會顯示在給服務人員的通知上。">
                      <Input
                        {...fieldControlProps("bk-name")}
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="王小美"
                      />
                    </Field>
                    <Field
                      id="bk-email"
                      label="Email"
                      hint="確認信與提醒都寄到這裡。"
                      error={emailBad ? "這不是一個 email 位址。" : undefined}
                    >
                      <Input
                        {...fieldControlProps("bk-email", { error: emailBad ? "x" : undefined })}
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@example.com"
                      />
                    </Field>
                    <Field id="bk-phone" label="電話" hint="選填。當天有狀況時聯絡用。">
                      <Input
                        {...fieldControlProps("bk-phone")}
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="0912 345 678"
                      />
                    </Field>
                    <Field id="bk-needs" label="想討論的事" hint="選填。先寫下來，當天可以直接進入重點。">
                      <Input
                        {...fieldControlProps("bk-needs")}
                        value={needs}
                        onChange={(e) => setNeeds(e.target.value)}
                        placeholder="例如：想了解療程後的保養"
                      />
                    </Field>
                  </div>
                ) : null}

                {step === 4 ? (
                  <div className="flex flex-col gap-4">
                    {/* 付款前把所有選擇再列一次，而且每一列都點得回去改。 */}
                    <List variant="divided">
                      {[
                        { label: "服務", value: `${chosenService?.name}・${chosenService?.minutes} 分鐘`, to: 0 },
                        { label: "服務人員", value: `${chosenProvider?.name}・${chosenProvider?.title}`, to: 1 },
                        {
                          label: "時間",
                          value: `${date?.toLocaleDateString("zh-TW", { month: "long", day: "numeric", weekday: "long" })} ${slot}`,
                          to: 2,
                        },
                        { label: "聯絡方式", value: `${name}・${email}`, to: 3 },
                      ].map((row) => (
                        <ListItem key={row.label} interactive onClick={() => setStep(row.to)}>
                          <ListItemContent>
                            <ListItemTitle>{row.label}</ListItemTitle>
                            <ListItemDescription>{row.value}</ListItemDescription>
                          </ListItemContent>
                          <ListItemTrailing>
                            <span className="font-sans text-sm text-(--brand-active)">修改</span>
                          </ListItemTrailing>
                        </ListItem>
                      ))}
                    </List>
                    <div className="flex flex-wrap items-baseline justify-between gap-3 border-t border-(--fc-hairline) pt-4">
                      <span className="font-sans text-sm text-(--fc-body)">應付金額</span>
                      <span className="font-sans text-2xl font-bold tabular-nums text-(--fc-page-title)">
                        {NT(chosenService?.price ?? 0)}
                      </span>
                    </div>
                    <p className="font-sans text-xs text-(--text-secondary)">
                      預約成立後 {FREE_CANCEL_HOURS} 小時前可免費取消，之後取消收取一半費用。
                    </p>
                  </div>
                ) : null}
              </CardContent>

              {/* 兩顆按鈕固定在同一個位置，不隨步驟跳動。沒填完，下一步就按不下去
                  —— 按得下去卻跳出錯誤是更差的體驗。 */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-(--fc-hairline) pt-4">
                {rescheduling ? (
                  <Button
                    variant="secondary"
                    onClick={() => {
                      setRescheduling(null);
                      reset();
                      setView("manage");
                    }}
                  >
                    <ArrowLeft aria-hidden="true" />
                    放棄改期
                  </Button>
                ) : (
                  <Button variant="secondary" disabled={step === 0} onClick={() => setStep((s) => Math.max(0, s - 1))}>
                    <ArrowLeft aria-hidden="true" />
                    上一步
                  </Button>
                )}
                {rescheduling ? (
                  <Button
                    disabled={!stepDone[2]}
                    onClick={() => {
                      const when = `${date?.toLocaleDateString("zh-TW", { year: "numeric", month: "2-digit", day: "2-digit" })}`;
                      setBookings((all) =>
                        all.map((x) => (x.id === rescheduling.id ? { ...x, date: when, time: `${slot} 起`, hoursAway: 72 } : x)),
                      );
                      notify({ variant: "simple", position: "bottom-center", body: `${rescheduling.id} 已改到 ${when} ${slot}` });
                      setRescheduling(null);
                      reset();
                      setView("manage");
                    }}
                  >
                    確認改期
                    <Check aria-hidden="true" />
                  </Button>
                ) : step === STEPS.length - 1 ? (
                  <Button
                    onClick={() => {
                      setDone(true);
                      notify({ variant: "simple", position: "bottom-center", body: `已預約 ${chosenService?.name}` });
                    }}
                  >
                    確認並付款
                    <Check aria-hidden="true" />
                  </Button>
                ) : (
                  <Button disabled={!stepDone[step]} onClick={() => setStep((s) => s + 1)}>
                    下一步
                    <ArrowRight aria-hidden="true" />
                  </Button>
                )}
              </div>
            </Card>
          </>
        )}
      </TabsContent>

      {/* ---- 可預約時段 --------------------------------------------------- */}
      <TabsContent value="availability" className="flex flex-col gap-4">
        <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-4 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
          <Card variant="outlined" className="gap-4 p-6">
            <CardHeader className="p-0">
              <CardTitle className="text-base/[1.2]">每週固定時段</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-3 p-0">
              {rules.map((rule, index) => (
                <div
                  key={rule.day}
                  className="flex flex-wrap items-center gap-3 border-b border-(--fc-hairline) pb-3 last:border-0 last:pb-0"
                >
                  <Switch
                    checked={rule.open}
                    aria-label={`${rule.day}開放預約`}
                    onCheckedChange={(next) =>
                      setRules((all) => all.map((r, i) => (i === index ? { ...r, open: next } : r)))
                    }
                  />
                  <span className="w-12 shrink-0 font-sans text-sm text-(--fc-body)">{rule.day}</span>
                  {rule.open ? (
                    <span className="flex flex-wrap items-center gap-2">
                      <Select
                        value={rule.from}
                        onValueChange={(next) =>
                          setRules((all) => all.map((r, i) => (i === index ? { ...r, from: next } : r)))
                        }
                      >
                        {/* 120 不是 108：Select 的左右內距在亮色是 17、深色是
                            21（--sel-px 兩個主題的規格值不同），而 108 是照亮色
                            量的 —— 深色就差 2px，09:00 的最後一個 0 被切掉。寬度
                            要照比較寬的那一邊給。 */}
                        <SelectTrigger aria-label={`${rule.day}開始時間`} className="w-[120px]">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent container={host}>
                          {HOURS.map((h) => (
                            <SelectItem key={h} value={h}>
                              {h}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <span className="font-sans text-sm text-(--text-secondary)">至</span>
                      <Select
                        value={rule.to}
                        onValueChange={(next) =>
                          setRules((all) => all.map((r, i) => (i === index ? { ...r, to: next } : r)))
                        }
                      >
                        <SelectTrigger aria-label={`${rule.day}結束時間`} className="w-[120px]">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent container={host}>
                          {HOURS.map((h) => (
                            <SelectItem key={h} value={h}>
                              {h}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </span>
                  ) : (
                    <span className="font-sans text-sm text-(--text-secondary)">不開放</span>
                  )}
                </div>
              ))}
            </CardContent>
          </Card>

          <div className="flex flex-col gap-4">
            <Card variant="outlined" className="gap-4 p-6">
              <CardHeader className="p-0">
                <CardTitle className="text-base/[1.2]">通用設定</CardTitle>
              </CardHeader>
              <CardContent className="flex flex-col gap-4 p-0">
                <Field id="av-tz" label="時區" hint="顧客看到的時間會換算成他自己的時區。">
                  <Select value={timezone} onValueChange={setTimezone}>
                    <SelectTrigger {...fieldControlProps("av-tz")} className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent container={host}>
                      {TIMEZONES.map((tz) => (
                        <SelectItem key={tz.value} value={tz.value}>
                          {tz.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </Field>
                <Field id="av-buffer" label="場次間的緩衝" hint="兩場之間留的休息時間，不會被排進去。">
                  <Select value={buffer} onValueChange={setBuffer}>
                    <SelectTrigger {...fieldControlProps("av-buffer")} className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent container={host}>
                      {BUFFERS.map((b) => (
                        <SelectItem key={b} value={b}>
                          {b === "0" ? "不留緩衝" : `${b} 分鐘`}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </Field>
                <p className="font-sans text-xs text-(--text-secondary)">
                  本週開放 {rules.filter((r) => r.open).length} 天。
                </p>
              </CardContent>
            </Card>

            <Card variant="outlined" className="gap-4 p-6">
              <CardHeader className="flex flex-row items-center justify-between p-0">
                <CardTitle className="text-base/[1.2]">臨時不開放</CardTitle>
                <Dialog
                  onOpenChange={(next) => {
                    if (next) {
                      setBlockDate("");
                      setBlockReason("");
                    }
                  }}
                >
                  <DialogTrigger asChild>
                    <Button variant="secondary" size="sm">
                      <Plus aria-hidden="true" />
                      新增
                    </Button>
                  </DialogTrigger>
                  <DialogContent size="sm" container={host}>
                    <form
                      noValidate
                      onSubmit={(event) => {
                        event.preventDefault();
                        if (!blockDate.trim()) return;
                        setBlocks((all) => [
                          ...all,
                          { id: `b${Date.now()}`, date: blockDate.trim(), reason: blockReason.trim() || "未說明" },
                        ]);
                        notify({ variant: "simple", position: "bottom-center", body: `${blockDate} 已設為不開放` });
                      }}
                    >
                      <DialogHeader>
                        <DialogTitle>新增不開放的日子</DialogTitle>
                        <DialogDescription>這一天不會出現在顧客的可預約日期裡。</DialogDescription>
                      </DialogHeader>
                      <div className="flex flex-col gap-4 py-4">
                        <Field id="block-date" label="日期">
                          <Input
                            {...fieldControlProps("block-date")}
                            value={blockDate}
                            onChange={(e) => setBlockDate(e.target.value)}
                            placeholder="2026/12/24"
                          />
                        </Field>
                        <Field id="block-reason" label="原因" hint="選填。只有自己看得到。">
                          <Input
                            {...fieldControlProps("block-reason")}
                            value={blockReason}
                            onChange={(e) => setBlockReason(e.target.value)}
                            placeholder="例如：年度健檢"
                          />
                        </Field>
                      </div>
                      <DialogFooter>
                        <Button type="submit" disabled={!blockDate.trim()}>
                          新增
                        </Button>
                      </DialogFooter>
                    </form>
                  </DialogContent>
                </Dialog>
              </CardHeader>
              <CardContent className="p-0">
                <List variant="divided">
                  {blocks.map((b) => (
                    <ListItem key={b.id}>
                      <ListItemContent>
                        <ListItemTitle>{b.date}</ListItemTitle>
                        <ListItemDescription>{b.reason}</ListItemDescription>
                      </ListItemContent>
                      <ListItemTrailing>
                        <Button
                          variant="ghost"
                          size="icon"
                          aria-label={`移除 ${b.date}`}
                          className="size-7 rounded text-muted-foreground hover:bg-muted hover:text-foreground"
                          onClick={() => setBlocks((all) => all.filter((x) => x.id !== b.id))}
                        >
                          <Trash2 aria-hidden="true" />
                        </Button>
                      </ListItemTrailing>
                    </ListItem>
                  ))}
                </List>
              </CardContent>
            </Card>
          </div>
        </div>
      </TabsContent>

      {/* ---- 我的預約 ----------------------------------------------------- */}
      <TabsContent value="manage" className="flex flex-col gap-4">
        {bookings.length === 0 ? (
          <Card variant="outlined" className="items-center gap-3 p-10 text-center">
            <CardTitle className="text-base/[1.2]">沒有即將到來的預約</CardTitle>
            <p className="font-sans text-sm text-(--fc-body)">取消之後這裡就空了。</p>
            <Button className="mt-2" onClick={() => setView("book")}>
              去預約
            </Button>
          </Card>
        ) : (
          bookings.map((b) => {
            const fee = cancelFee(b);
            return (
              <Card key={b.id} variant="outlined" className="gap-4 p-6">
                <CardHeader className="flex flex-row flex-wrap items-start justify-between gap-3 p-0">
                  <span className="flex flex-col gap-1">
                    <CardTitle className="text-base/[1.2]">{b.service}</CardTitle>
                    <span className="font-mono text-xs text-(--text-secondary)">{b.id}</span>
                  </span>
                  <Badge variant={b.hoursAway < FREE_CANCEL_HOURS ? "warning" : "success"} tone="soft" size="md">
                    {b.hoursAway < FREE_CANCEL_HOURS ? `${b.hoursAway} 小時後` : "已確認"}
                  </Badge>
                </CardHeader>
                <CardContent className="flex flex-col gap-4 p-0">
                  <div className="grid grid-cols-[minmax(0,1fr)] gap-3 sm:grid-cols-2">
                    <span className="flex items-center gap-2 font-sans text-sm text-(--fc-body)">
                      <Clock className="size-4 shrink-0 text-(--fc-nav-muted)" aria-hidden="true" />
                      {b.date}・{b.time}
                    </span>
                    <span className="flex items-center gap-2 font-sans text-sm text-(--fc-body)">
                      {b.online ? (
                        <Video className="size-4 shrink-0 text-(--fc-nav-muted)" aria-hidden="true" />
                      ) : (
                        <MapPin className="size-4 shrink-0 text-(--fc-nav-muted)" aria-hidden="true" />
                      )}
                      {b.place}
                    </span>
                    <span className="flex items-center gap-2 font-sans text-sm text-(--fc-body)">
                      <Avatar size="xs" initials={b.initials} alt={b.provider} />
                      {b.provider}
                    </span>
                    <span className="font-sans text-sm tabular-nums text-(--fc-body)">{NT(b.price)}</span>
                  </div>

                  {/* 規則寫在動作旁邊，不是藏在條款裡 —— 這一筆現在取消要不要錢，
                      是算出來的，跟按下去之後發生的事讀同一個判斷。 */}
                  <p className="font-sans text-xs text-(--text-secondary)">
                    {fee === 0
                      ? `距離開始還有 ${b.hoursAway} 小時，現在取消免費。`
                      : `距離開始只剩 ${b.hoursAway} 小時，已不在免費取消範圍（${FREE_CANCEL_HOURS} 小時前），取消將收取 ${NT(fee)}。`}
                  </p>

                  <div className="flex flex-wrap items-center gap-3 border-t border-(--fc-hairline) pt-4">
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => notify({ variant: "simple", position: "bottom-center", body: "已加入 Google 日曆" })}
                    >
                      <CalendarPlus aria-hidden="true" />
                      Google 日曆
                    </Button>
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => notify({ variant: "simple", position: "bottom-center", body: "已加入 Outlook 日曆" })}
                    >
                      <CalendarPlus aria-hidden="true" />
                      Outlook
                    </Button>
                    <span className="ml-auto flex flex-wrap items-center gap-3">
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => {
                          setRescheduling(b);
                          setService(SERVICES.find((x) => x.name === b.service)?.id ?? null);
                          setProvider(PROVIDERS.find((x) => x.name === b.provider)?.id ?? null);
                          setDate(undefined);
                          setSlot(null);
                          setDone(false);
                          setStep(2);
                          setView("book");
                        }}
                      >
                        改期
                      </Button>
                      <Dialog>
                        <DialogTrigger asChild>
                          <Button variant="secondary" size="sm">
                            取消預約
                          </Button>
                        </DialogTrigger>
                        <DialogContent size="sm" container={host}>
                          <DialogHeader>
                            <DialogTitle>取消這筆預約？</DialogTitle>
                            <DialogDescription>
                              {b.service}・{b.date} {b.time}
                            </DialogDescription>
                          </DialogHeader>
                          <div className="py-4">
                            <Alert variant={fee === 0 ? "info" : "warning"}>
                              <AlertMain>
                                <AlertIcon />
                                <AlertBody>
                                  <AlertTitle>{fee === 0 ? "免費取消" : `將收取 ${NT(fee)}`}</AlertTitle>
                                  <AlertDescription>
                                    {fee === 0
                                      ? `${FREE_CANCEL_HOURS} 小時前取消不收費用，款項會原路退回。`
                                      : `距離開始只剩 ${b.hoursAway} 小時，依規定收取一半費用，其餘原路退回。`}
                                  </AlertDescription>
                                </AlertBody>
                              </AlertMain>
                            </Alert>
                          </div>
                          <DialogFooter>
                            <Button
                              variant="destructive"
                              onClick={() => {
                                setBookings((all) => all.filter((x) => x.id !== b.id));
                                notify({
                                  variant: "simple",
                                  position: "bottom-center",
                                  body: fee === 0 ? `${b.id} 已取消，全額退回` : `${b.id} 已取消，收取 ${NT(fee)}`,
                                });
                              }}
                            >
                              確認取消
                            </Button>
                          </DialogFooter>
                        </DialogContent>
                      </Dialog>
                    </span>
                  </div>
                </CardContent>
              </Card>
            );
          })
        )}

        <Card variant="outlined" className="gap-4 p-6">
          <CardHeader className="p-0">
            <CardTitle className="text-base/[1.2]">過去的預約</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <List variant="divided">
              {PAST_BOOKINGS.map((b) => (
                <ListItem key={b.id}>
                  <ListItemContent>
                    <ListItemTitle>{b.service}</ListItemTitle>
                    <ListItemDescription>
                      {b.when}・{b.id}
                    </ListItemDescription>
                  </ListItemContent>
                  <ListItemTrailing>
                    <Chip variant={b.state === "已完成" ? "success" : "secondary"} size="sm">
                      {b.state}
                    </Chip>
                  </ListItemTrailing>
                </ListItem>
              ))}
            </List>
          </CardContent>
        </Card>
      </TabsContent>

      {/* ---- 資源調度 ----------------------------------------------------- */}
      <TabsContent value="resources" className="flex flex-col gap-4">
        {(() => {
          const clashing = RESOURCES.filter((r) => conflictsOf(r).length > 0);
          return clashing.length > 0 ? (
            <Alert variant="error">
              <AlertMain>
                <AlertIcon />
                <AlertBody>
                  <AlertTitle>{clashing.length} 項資源被重複預約</AlertTitle>
                  <AlertDescription>
                    {clashing
                      .map((r) => {
                        const c = conflictsOf(r)[0];
                        return `${r.name} ${clock(c.from)}–${clock(c.to)} 需要 ${c.count} 個，只有 ${r.capacity} 個`;
                      })
                      .join("；")}
                    。
                  </AlertDescription>
                </AlertBody>
              </AlertMain>
            </Alert>
          ) : null;
        })()}

        <Card variant="outlined" className="gap-4 p-6">
          <CardHeader className="p-0">
            <CardTitle className="text-base/[1.2]">今日排程</CardTitle>
          </CardHeader>
          <CardContent className="h-[360px] p-0">
            <ChartContainer config={GANTT_CONFIG} className="h-full">
              <BarChart data={GANTT} layout="vertical" margin={{ top: 8, right: 24, left: 8, bottom: 0 }} barCategoryGap="30%">
                <CartesianGrid horizontal={false} />
                <XAxis
                  type="number"
                  domain={[0, DAY_END - DAY_START]}
                  ticks={Array.from({ length: DAY_END - DAY_START + 1 }, (_, i) => i)}
                  tickFormatter={(v: number) => clock(DAY_START + v)}
                  tickLine={false}
                  axisLine={false}
                  tickMargin={8}
                  fontSize={10}
                />
                <YAxis type="category" dataKey="name" tickLine={false} axisLine={false} tickMargin={8} fontSize={10} width={168} />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Bar dataKey="o" stackId="a" fill="transparent" tooltipType="none" />
                <Bar dataKey="d" stackId="a" radius={4} maxBarSize={18}>
                  {/* 同一個資源的幾筆用同一個顏色，相鄰的列才看得出是同一項資源。 */}
                  {GANTT.map((row) => (
                    <Cell key={row.name} fill={`var(--color-${row.resource})`} />
                  ))}
                </Bar>
              </BarChart>
            </ChartContainer>
          </CardContent>
        </Card>

        <Card variant="outlined" className="gap-4 p-6">
          <CardHeader className="p-0">
            <CardTitle className="text-base/[1.2]">資源清單</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-48">資源</TableHead>
                  <TableHead className="w-32">類型</TableHead>
                  <TableHead align="right" className="w-32">
                    數量上限
                  </TableHead>
                  <TableHead align="right" className="w-32">
                    今日已排
                  </TableHead>
                  <TableHead className="w-80">時段</TableHead>
                  <TableHead align="center" className="w-32">
                    衝突
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {RESOURCES.map((r) => {
                  const bad = conflictsOf(r);
                  return (
                    <TableRow key={r.id}>
                      <TableCell>{r.name}</TableCell>
                      <TableCell>
                        <Chip variant="secondary" size="sm">
                          {r.kind}
                        </Chip>
                      </TableCell>
                      <TableCell align="right" className="tabular-nums">
                        {r.capacity}
                      </TableCell>
                      <TableCell align="right" className="tabular-nums">
                        {r.reservations.length}
                      </TableCell>
                      <TableCell className="text-(--text-secondary)">
                        {r.reservations.map((res) => `${clock(res.from)}–${clock(res.to)}`).join("、")}
                      </TableCell>
                      <TableCell align="center">
                        {bad.length > 0 ? (
                          <Badge variant="error" tone="soft" size="md">
                            超出 {bad[0].count - r.capacity}
                          </Badge>
                        ) : (
                          <Badge variant="success" tone="soft" size="md">
                            正常
                          </Badge>
                        )}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </TabsContent>

      {stack}
    </Tabs>
  );
}
