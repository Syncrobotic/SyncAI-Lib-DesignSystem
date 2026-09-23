"use client";

import * as React from "react";
import {ArrowUpRight, Download, FileText, Upload} from "lucide-react";
import {Area, AreaChart, Bar, BarChart, CartesianGrid, Legend, XAxis, YAxis} from "recharts";
import {
  Alert,
  AlertBody,
  AlertClose,
  AlertDescription,
  AlertIcon,
  AlertMain,
  AlertTitle,
} from "@/registry/syncai/ui/alert";

import {Avatar} from "@/registry/syncai/ui/avatar";
import {Badge} from "@/registry/syncai/ui/badge";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/registry/syncai/ui/breadcrumb";
import {Button} from "@/registry/syncai/ui/button";
import {Card, CardContent, CardHeader, CardTitle} from "@/registry/syncai/ui/card";
import {
  ChartContainer,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/registry/syncai/ui/chart";

import {
  List,
  ListItem,
  ListItemContent,
  ListItemDescription,
  ListItemTitle,
  ListItemTrailing,
} from "@/registry/syncai/ui/list";

import {Chip} from "@/registry/syncai/ui/chip";
import {Select, SelectContent, SelectItem, SelectTrigger, SelectValue} from "@/registry/syncai/ui/select";
import {Table, TableBody, TableCell, TableHead, TableHeader, TableRow} from "@/registry/syncai/ui/table";
import {Tabs, TabsContent, TabsList, TabsTrigger} from "@/registry/syncai/ui/tabs";
import {Tooltip, TooltipContent, TooltipProvider, TooltipTrigger} from "@/registry/syncai/ui/tooltip";
import {
  Statistic,
  StatisticHeader,
  StatisticLabel,
  StatisticSparkline,
  StatisticTrend,
  StatisticValue,
} from "@/registry/syncai/ui/statistic";
import {
  Timeline,
  TimelineContent,
  TimelineDescription,
  TimelineHeader,
  TimelineItem,
  TimelineTime,
  TimelineTitle,
} from "@/registry/syncai/ui/timeline";

/* ---------------------------------------------------------------------------
 * Templates > 概覽.
 *
 * 一整頁，不是一段示範：這就是那座雲端硬碟登入後看到的第一個畫面 —— 四個關鍵
 * 數字、一張走勢、右邊一欄近況與空間。沒有說明文字，也沒有程式碼面板，頁面
 * 本身就是說明。
 *
 * 每一塊都是既有的元件：Statistic、Chart、Card、List、Timeline、Progress、
 * Alert、Badge、Avatar、Select、Button。
 * ------------------------------------------------------------------------- */

type Range = "30d" | "90d" | "12m";

const RANGE_LABEL: Record<Range, string> = {
  "30d": "過去 30 天",
  "90d": "過去 90 天",
  "12m": "過去 12 個月",
};

/** 上傳與下載各一條線，三個時間範圍各有自己的軸 —— 換範圍不是只換標題。 */
const TRAFFIC: Record<Range, { x: string; upload: number; download: number }[]> = {
  "30d": [
    ["9/01", 32, 58],
    ["9/04", 41, 62],
    ["9/07", 28, 49],
    ["9/10", 55, 71],
    ["9/13", 47, 66],
    ["9/16", 62, 84],
    ["9/19", 58, 77],
    ["9/22", 74, 92],
    ["9/25", 69, 88],
    ["9/28", 81, 104],
  ].map(([x, upload, download]) => ({ x: x as string, upload: upload as number, download: download as number })),
  "90d": [
    ["7月初", 148, 212],
    ["7月中", 176, 238],
    ["7月底", 162, 225],
    ["8月初", 204, 266],
    ["8月中", 231, 284],
    ["8月底", 219, 271],
    ["9月初", 258, 312],
    ["9月中", 287, 349],
    ["9月底", 302, 366],
  ].map(([x, upload, download]) => ({ x: x as string, upload: upload as number, download: download as number })),
  "12m": [
    ["10月", 620, 810],
    ["11月", 684, 866],
    ["12月", 712, 902],
    ["1月", 655, 848],
    ["2月", 701, 889],
    ["3月", 788, 968],
    ["4月", 812, 994],
    ["5月", 869, 1042],
    ["6月", 902, 1105],
    ["7月", 948, 1163],
    ["8月", 1013, 1226],
    ["9月", 1087, 1308],
  ].map(([x, upload, download]) => ({ x: x as string, upload: upload as number, download: download as number })),
};

/* 檔案類型：流量那一格的第二個分頁，同一塊畫布換一個問題 ——
   「流量」講進出，「檔案類型」講這 500 GB 被什麼佔著。 */
const FILE_TYPES = [
  { type: "影音", gb: 184.6 },
  { type: "圖片", gb: 92.4 },
  { type: "文件", gb: 48.1 },
  { type: "其他", gb: 23.1 },
];

const FILE_TYPE_CONFIG = {
  gb: { label: "已使用", color: "var(--chart-1)" },
} satisfies ChartConfig;

/* 最近上傳：一頁 Drive 的概覽少不了「剛剛進來的東西」。狀態用 Chip，
   擁有者用 Avatar，檔名太長時用 Tooltip 補全名。 */
const UPLOADS = [
  { name: "2026 年度預算規劃與部門分攤表.xlsx", who: "王小明", initials: "王", size: "4.2 MB", when: "10 分鐘前", state: "已同步", tone: "success" as const },
  { name: "產品發表會簡報 v12.pptx", who: "李佳蓉", initials: "李", size: "38.5 MB", when: "今天 09:30", state: "同步中", tone: "info" as const },
  { name: "供應商保密協議.pdf", who: "你", initials: "你", size: "820 KB", when: "昨天", state: "已同步", tone: "success" as const },
  { name: "現場勘查影片 0918.mov", who: "陳冠宇", initials: "陳", size: "1.2 GB", when: "9/18", state: "空間不足", tone: "error" as const },
];

const TRAFFIC_CONFIG = {
  upload: { label: "上傳", color: "var(--chart-1)" },
  download: { label: "下載", color: "var(--chart-2)" },
} satisfies ChartConfig;

const STATS = [
  {
    label: "儲存用量",
    value: "348.2",
    suffix: " GB",
    trend: { direction: "up" as const, value: "+12.4%" },
    spark: [212, 228, 241, 260, 272, 291, 305, 318, 331, 348],
  },
  {
    label: "檔案總數",
    value: "12,480",
    trend: { direction: "up" as const, value: "+862" },
    spark: [10.2, 10.6, 10.9, 11.2, 11.4, 11.7, 11.9, 12.1, 12.3, 12.48],
  },
  {
    label: "本月上傳",
    value: "1,087",
    trend: { direction: "up" as const, value: "+7.3%" },
    spark: [812, 869, 902, 948, 1013, 1087],
  },
  {
    label: "分享連結",
    value: "36",
    trend: { direction: "down" as const, value: "-4" },
    spark: [48, 46, 44, 43, 40, 38, 36],
  },
];

const ACTIVITY = [
  {
    who: "李佳蓉",
    what: "上傳了 12 個檔案到「設計稿」",
    when: "8 分鐘前",
    status: "done" as const,
  },
  { who: "王小明", what: "把「2026 年度預算.xlsx」分享給 3 個人", when: "42 分鐘前", status: "done" as const },
  { who: "陳彥廷", what: "還原了垃圾桶裡的 4 個檔案", when: "今天 09:12", status: "done" as const },
  { who: "系統", what: "「合約」資料夾同步失敗，已重試 2 次", when: "今天 08:40", status: "error" as const },
  { who: "林宜庭", what: "把「客戶提案」設成唯讀", when: "今天 08:05", status: "done" as const },
  { who: "王小明", what: "建立了「2026 Q1」資料夾", when: "昨天 17:22", status: "done" as const },
  { who: "系統", what: "完成每週備份，共 348.2 GB", when: "昨天 03:00", status: "done" as const },
];

const PENDING = [
  { title: "5 個分享連結本週到期", meta: "最早在 9/24", tone: "warning" as const, badge: "待處理" },
  { title: "「合約」同步失敗", meta: "8:40 起重試 2 次", tone: "error" as const, badge: "需確認" },
  { title: "3 位成員尚未接受邀請", meta: "已寄出 5 天", tone: "info" as const, badge: "等待中" },
  { title: "「設計稿」已經超過 200 GB", meta: "佔總容量的 40%，可以封存舊版本", tone: "warning" as const, badge: "待處理" },
  { title: "2 個檔案掃到可疑內容", meta: "已隔離，等你確認", tone: "error" as const, badge: "需確認" },
  { title: "垃圾桶裡有 148 個檔案", meta: "30 天後自動清除，共 12.4 GB", tone: "info" as const, badge: "等待中" },
];

export default function DashboardTemplate() {
  const [range, setRange] = React.useState<Range>("30d");
  const [notice, setNotice] = React.useState(true);

  return (
    // 整頁只有一個垂直間距：16。段與段、卡與卡都一樣，版面才讀得出是同一套
    // 節奏；頁面四周留 24。
    <div className="flex flex-col gap-4 px-6 py-6 sm:px-10">
      {/* 頁首：標題說明這是哪一頁，右邊是這一頁的動作。 */}
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-1">
          {/* 這一頁在哪裡：Drive 的路徑，不是文件站的。 */}
          <Breadcrumb className="pb-1">
            <BreadcrumbList>
              <BreadcrumbItem>
                <BreadcrumbLink href="#">我的雲端硬碟</BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                <BreadcrumbPage>概覽</BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
          <h1 className="font-sans text-2xl font-bold text-(--fc-page-title)">概覽</h1>
          <p className="font-sans text-sm text-(--fc-body)">Syncrobotic Drive・{RANGE_LABEL[range]}</p>
        </div>
        {/* 窄螢幕上這三個控制項排不下（Select 160 + 兩顆按鈕約 420，390 的畫面
            扣掉留白只剩 342）—— 讓它們自己換行，而不是把整頁推出去。 */}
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
          <Button>
            <Upload aria-hidden="true" />
            上傳檔案
          </Button>
        </div>
      </header>

      {/* 影響整頁的事擺在最上面，而且使用者關得掉。 */}
      {notice ? (
        <Alert variant="warning">
          <AlertMain>
            <AlertIcon />
            <AlertBody>
              <AlertTitle>儲存空間剩下 30%</AlertTitle>
              <AlertDescription>依目前的成長速度，約 6 週後會用完。可以清理垃圾桶或升級方案。</AlertDescription>
            </AlertBody>
          </AlertMain>
          <AlertClose onClick={() => setNotice(false)} />
        </Alert>
      ) : null}

      {/* 四個關鍵數字：一行讀完這個月發生了什麼。 */}
      <div className="grid grid-cols-[minmax(0,1fr)] gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {/* 這一排是「掃一眼就好」的數字，不是要讀的圖表：內距與行距都比元件
            預設緊一階（24→20、16→12），四張並排時整排矮 30px。 */}
        {STATS.map((stat) => (
          <Statistic key={stat.label} variant="card" className="gap-3 p-5">
            <StatisticHeader>
              <StatisticLabel>{stat.label}</StatisticLabel>
              <StatisticTrend direction={stat.trend.direction} value={stat.trend.value} />
            </StatisticHeader>
            <StatisticValue value={stat.value} suffix={stat.suffix} />
            <StatisticSparkline data={stat.spark} />
          </Statistic>
        ))}
      </div>

      {/* 用量：整頁最寬的一塊，圖表需要橫向的空間才讀得出走勢。 */}
        {/* 走勢：兩條線同一個範圍，範圍換了軸也跟著換。 */}
        <Card variant="outlined" className="gap-4 p-6">
          {/* 同一塊畫布兩個問題：流量講進出，檔案類型講空間被什麼佔著。 */}
          <Tabs defaultValue="traffic" className="gap-4">
            <CardHeader className="flex flex-row items-center justify-between p-0">
              <CardTitle className="text-base/[1.2]">用量</CardTitle>
              <TabsList variant="capsule">
                <TabsTrigger value="traffic">流量</TabsTrigger>
                <TabsTrigger value="types">檔案類型</TabsTrigger>
              </TabsList>
            </CardHeader>
            <TabsContent value="types" className="h-[280px]">
              <ChartContainer config={FILE_TYPE_CONFIG} className="h-full">
                <BarChart data={FILE_TYPES} margin={{ top: 8, right: 24, left: 8, bottom: 0 }}>
                  <CartesianGrid vertical={false} />
                  <XAxis dataKey="type" tickLine={false} axisLine={false} tickMargin={8} fontSize={10} />
                  <YAxis tickLine={false} axisLine={false} tickMargin={8} fontSize={10} width={40} unit=" GB" />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Bar dataKey="gb" fill="var(--color-gb)" radius={[8, 8, 0, 0]} maxBarSize={56} />
                </BarChart>
              </ChartContainer>
            </TabsContent>
            <TabsContent value="traffic" className="h-[280px]">
            <ChartContainer config={TRAFFIC_CONFIG} className="h-full">
              <AreaChart data={TRAFFIC[range]} margin={{ top: 8, right: 24, left: 8, bottom: 0 }}>
                <CartesianGrid vertical={false} />
                <XAxis dataKey="x" tickLine={false} axisLine={false} tickMargin={8} fontSize={10} interval={0} />
                <YAxis tickLine={false} axisLine={false} tickMargin={8} fontSize={10} width={40} unit=" GB" />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Area
                  type="monotone"
                  dataKey="upload"
                  stroke="var(--color-upload)"
                  fill="var(--color-upload)"
                  fillOpacity={0.18}
                  strokeWidth={2}
                />
                <Area
                  type="monotone"
                  dataKey="download"
                  stroke="var(--color-download)"
                  fill="var(--color-download)"
                  fillOpacity={0.18}
                  strokeWidth={2}
                />
                {/* 圖例是 Chart 自己的零件，不是這一頁再畫一次的小圓點。 */}
                <Legend itemSorter={null} content={<ChartLegendContent />} />
              </AreaChart>
            </ChartContainer>
            </TabsContent>
          </Tabs>
        </Card>

      {/* 兩張清單並排，等高：左邊是需要人動手的，右邊是已經發生的。 */}
      {/* grid-cols-[minmax(0,1fr)]：軌道的自動最小寬是 min-content，卡片裡有一行
          擠不下的標題或標籤就會把整欄推寬。手機那一欄也要明寫，不然整頁橫向溢出。 */}
      <div className="grid grid-cols-[minmax(0,1fr)] items-stretch gap-4 xl:h-[360px] xl:grid-cols-2">
          {/* 待處理：這一頁上唯一需要人動手的地方。 */}
        <Card variant="outlined" className="h-full min-h-0 gap-4 p-6">
            <CardHeader className="p-0">
              <CardTitle className="text-base/[1.2]">待處理</CardTitle>
            </CardHeader>
            <CardContent className="min-h-0 flex-1 overflow-y-auto p-0">
              <List variant="divided">
                {PENDING.map((item) => (
                  <ListItem key={item.title} interactive>
                    <ListItemContent>
                      <ListItemTitle>{item.title}</ListItemTitle>
                      <ListItemDescription>{item.meta}</ListItemDescription>
                    </ListItemContent>
                    <ListItemTrailing>
                      <Badge variant={item.tone} tone="soft" size="md">
                        {item.badge}
                      </Badge>
                    </ListItemTrailing>
                  </ListItem>
                ))}
              </List>
            </CardContent>
          </Card>

          {/* 最近活動：誰、做了什麼、什麼時候 —— 失敗的那一筆自己一種顏色。 */}
          <Card variant="outlined" className="h-full min-h-0 gap-4 p-6">
            <CardHeader className="flex flex-row items-center justify-between p-0">
              <CardTitle className="text-base/[1.2]">最近活動</CardTitle>
              <Button variant="link" size="sm">
                全部紀錄
                <ArrowUpRight aria-hidden="true" />
              </Button>
            </CardHeader>
            <CardContent className="min-h-0 flex-1 overflow-y-auto p-0">
              <Timeline>
                {ACTIVITY.map((item) => (
                  <TimelineItem key={item.what} status={item.status} size="compact">
                    <TimelineContent>
                      <TimelineHeader>
                        <TimelineTitle>
                          {item.who}・{item.what}
                        </TimelineTitle>
                        <TimelineTime>{item.when}</TimelineTime>
                      </TimelineHeader>
                      {item.status === "error" ? (
                        <TimelineDescription>下一次重試在 10 分鐘後，也可以手動再試一次。</TimelineDescription>
                      ) : null}
                    </TimelineContent>
                  </TimelineItem>
                ))}
              </Timeline>
            </CardContent>
          </Card>
      </div>

      {/* 剛進來的東西：一頁 Drive 的概覽少不了這一塊。狀態是 Chip、擁有者是
          Avatar，檔名在窄欄裡會截斷，所以用 Tooltip 補上全名。 */}
      <Card variant="outlined" className="gap-4 p-6">
        <CardHeader className="flex flex-row items-center justify-between p-0">
          <CardTitle className="text-base/[1.2]">最近上傳</CardTitle>
          <Button variant="link" className="h-auto p-0 text-sm">
            開啟檔案總管
            <ArrowUpRight aria-hidden="true" />
          </Button>
        </CardHeader>
        <CardContent className="p-0">
          <TooltipProvider delayDuration={200}>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>檔案</TableHead>
                  <TableHead>擁有者</TableHead>
                  <TableHead align="right">大小</TableHead>
                  <TableHead>更新</TableHead>
                  <TableHead align="right">狀態</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {UPLOADS.map((file) => (
                  <TableRow key={file.name}>
                    <TableCell>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <span className="flex max-w-[280px] items-center gap-2">
                            <FileText className="size-4 shrink-0 text-(--fc-nav-muted)" aria-hidden="true" />
                            <span className="truncate">{file.name}</span>
                          </span>
                        </TooltipTrigger>
                        <TooltipContent>{file.name}</TooltipContent>
                      </Tooltip>
                    </TableCell>
                    <TableCell>
                      <span className="flex items-center gap-2">
                        <Avatar size="xs" initials={file.initials} alt={file.who} />
                        {file.who}
                      </span>
                    </TableCell>
                    <TableCell align="right" className="tabular-nums">
                      {file.size}
                    </TableCell>
                    <TableCell>{file.when}</TableCell>
                    <TableCell align="right">
                      <Chip variant={file.tone} size="sm">
                        {file.state}
                      </Chip>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TooltipProvider>
        </CardContent>
      </Card>
    </div>
  );
}
