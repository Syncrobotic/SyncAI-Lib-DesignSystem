"use client";

import * as React from "react";
import { ArrowUpRight, Download, FileText, HardDrive, Link2, Upload } from "lucide-react";
import { Area, AreaChart, CartesianGrid, Legend, XAxis, YAxis } from "recharts";
import { Alert, AlertBody, AlertClose, AlertDescription, AlertIcon, AlertMain, AlertTitle } from "@/registry/syncai/ui/alert";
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
import {
  DescriptionDetails,
  DescriptionItem,
  DescriptionList,
  DescriptionTerm,
  DescriptionDot,
} from "@/registry/syncai/ui/description-list";
import {
  List,
  ListItem,
  ListItemContent,
  ListItemDescription,
  ListItemLeading,
  ListItemTitle,
  ListItemTrailing,
} from "@/registry/syncai/ui/list";
import { Progress } from "@/registry/syncai/ui/progress";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/registry/syncai/ui/select";
import {
  Statistic,
  StatisticHeader,
  StatisticLabel,
  StatisticMeta,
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
    meta: "總容量 500 GB",
    spark: [212, 228, 241, 260, 272, 291, 305, 318, 331, 348],
  },
  {
    label: "檔案總數",
    value: "12,480",
    trend: { direction: "up" as const, value: "+862" },
    meta: "本月新增 862 個",
    spark: [10.2, 10.6, 10.9, 11.2, 11.4, 11.7, 11.9, 12.1, 12.3, 12.48],
  },
  {
    label: "本月上傳",
    value: "1,087",
    trend: { direction: "up" as const, value: "+7.3%" },
    meta: "較上月多 74 個",
    spark: [812, 869, 902, 948, 1013, 1087],
  },
  {
    label: "分享連結",
    value: "36",
    trend: { direction: "down" as const, value: "-4" },
    meta: "其中 5 個本週到期",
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
];

const STORAGE = [
  { label: "影音", size: "184.6 GB", value: 53, tone: "bg-(--chart-1)" },
  { label: "圖片", size: "92.4 GB", value: 27, tone: "bg-(--chart-2)" },
  { label: "文件", size: "48.1 GB", value: 14, tone: "bg-(--chart-3)" },
  { label: "其他", size: "23.1 GB", value: 6, tone: "bg-(--chart-4)" },
];

const PENDING = [
  { title: "5 個分享連結本週到期", meta: "最早在 9/24", tone: "warning" as const, badge: "待處理" },
  { title: "「合約」同步失敗", meta: "8:40 起重試 2 次", tone: "error" as const, badge: "需要你" },
  { title: "3 位成員尚未接受邀請", meta: "已寄出 5 天", tone: "info" as const, badge: "等待中" },
];

export default function DashboardTemplate() {
  const [range, setRange] = React.useState<Range>("30d");
  const [notice, setNotice] = React.useState(true);

  return (
    <div className="flex flex-col gap-8 px-10 py-10">
      {/* 頁首：標題說明這是哪一頁，右邊是這一頁的動作。 */}
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="font-sans text-2xl font-bold text-(--fc-anchor-grey)">概覽</h1>
          <p className="font-sans text-sm text-(--fc-body)">Syncrobotic Drive・{RANGE_LABEL[range]}</p>
        </div>
        <div className="flex items-center gap-3">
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
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {STATS.map((stat) => (
          <Statistic key={stat.label} variant="card">
            <StatisticHeader>
              <StatisticLabel>{stat.label}</StatisticLabel>
              <StatisticTrend direction={stat.trend.direction} value={stat.trend.value} />
            </StatisticHeader>
            <StatisticValue value={stat.value} suffix={stat.suffix} />
            <StatisticSparkline data={stat.spark} />
            <StatisticMeta>{stat.meta}</StatisticMeta>
          </Statistic>
        ))}
      </div>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
        <div className="flex flex-col gap-6">
          {/* 走勢：兩條線同一個範圍，範圍換了軸也跟著換。 */}
          <Card variant="outlined" className="p-6">
            <CardHeader className="p-0 pb-4">
              <CardTitle className="text-base">流量</CardTitle>
            </CardHeader>
            <CardContent className="h-[280px] p-0">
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
            </CardContent>
          </Card>

          {/* 最近活動：誰、做了什麼、什麼時候 —— 失敗的那一筆自己一種顏色。 */}
          <Card variant="outlined" className="p-6">
            <CardHeader className="flex flex-row items-center justify-between p-0 pb-4">
              <CardTitle className="text-base">最近活動</CardTitle>
              <Button variant="link" size="sm">
                全部紀錄
                <ArrowUpRight aria-hidden="true" />
              </Button>
            </CardHeader>
            <CardContent className="p-0">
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

        <div className="flex flex-col gap-6">
          {/* 空間用在哪裡：一條總量，底下拆成四類。 */}
          <Card variant="outlined" className="p-6">
            <CardHeader className="p-0 pb-4">
              <CardTitle className="text-base">儲存空間</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-4 p-0">
              <div className="flex flex-col gap-2">
                <div className="flex items-baseline justify-between">
                  <span className="font-sans text-2xl font-bold text-(--fc-anchor-grey)">348.2 GB</span>
                  <span className="font-sans text-xs text-(--fc-body)">共 500 GB</span>
                </div>
                <Progress value={70} aria-label="已使用的儲存空間" />
              </div>
              {/* 一組 key/value —— DescriptionList 就是這個形狀，點的顏色是
                  每一類自己的。 */}
              <DescriptionList>
                {STORAGE.map((item) => (
                  <DescriptionItem key={item.label}>
                    <DescriptionTerm>
                      <DescriptionDot className={item.tone} />
                      {item.label}
                    </DescriptionTerm>
                    <DescriptionDetails className="text-sm">
                      {item.size}・{item.value}%
                    </DescriptionDetails>
                  </DescriptionItem>
                ))}
              </DescriptionList>
              <Button variant="secondary" className="w-full">
                <HardDrive aria-hidden="true" />
                管理儲存空間
              </Button>
            </CardContent>
          </Card>

          {/* 待處理：這一頁上唯一需要人動手的地方。 */}
          <Card variant="outlined" className="p-6">
            <CardHeader className="p-0 pb-4">
              <CardTitle className="text-base">待處理</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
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

          {/* 最近開過的檔案：回到工作的那條捷徑。 */}
          <Card variant="outlined" className="p-6">
            <CardHeader className="p-0 pb-4">
              <CardTitle className="text-base">最近開啟</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <List variant="divided">
                {[
                  { name: "2026 年度預算.xlsx", who: "王小明", when: "10 分鐘前" },
                  { name: "提案簡報.pptx", who: "李佳蓉", when: "今天 09:30" },
                  { name: "保密協議.pdf", who: "你", when: "昨天" },
                ].map((file) => (
                  <ListItem key={file.name} interactive>
                    <ListItemLeading>
                      <FileText className="size-4 text-(--fc-nav-muted)" aria-hidden="true" />
                    </ListItemLeading>
                    <ListItemContent>
                      <ListItemTitle>{file.name}</ListItemTitle>
                      <ListItemDescription>
                        {file.who}・{file.when}
                      </ListItemDescription>
                    </ListItemContent>
                    <ListItemTrailing>
                      {/* 名字的第一個字當頭像 —— 這裡沒有真的大頭貼可放。 */}
                      <Avatar size="sm" initials={file.who.slice(0, 1)} alt={file.who} />
                    </ListItemTrailing>
                  </ListItem>
                ))}
              </List>
              <Button variant="link" size="sm" className="mt-3">
                <Link2 aria-hidden="true" />
                管理分享連結
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
