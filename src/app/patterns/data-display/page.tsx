"use client";

import * as React from "react";
import { Download, MoreVertical, Plus, Share2, UserRoundX } from "lucide-react";

import { Avatar } from "@/registry/syncai/ui/avatar";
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
import { Checkbox } from "@/registry/syncai/ui/checkbox";
import { DataGrid, type DataGridColumn } from "@/registry/syncai/ui/data-grid";
import {
  DescriptionDetails,
  DescriptionItem,
  DescriptionList,
  DescriptionTerm,
} from "@/registry/syncai/ui/description-list";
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
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/registry/syncai/ui/dropdown-menu";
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
  TimelineHeader,
  TimelineTime,
  TimelineTitle,
  TimelineItem,
} from "@/registry/syncai/ui/timeline";
import { BrandScope } from "@/components/components/brand-tabs";
import { PreviewPanel, ShowcaseSection } from "@/components/components/showcase-section";
import { patternPage } from "@/components/patterns/patterns";
import { Reveal } from "@/components/motion/reveal";

/* ---------------------------------------------------------------------------
 * Patterns > 資料呈現.
 *
 * 五個組合，不是五個元件示範。這一家回答的是「把已經存在的資料擺上畫面」要怎麼
 * 擺 —— 每一段都是在七個範本裡已經長出來過的那一塊，抽出來獨立成可以整塊搬走的
 * 單位，並且把它由哪些元件湊成標在標題底下。
 *
 * 每一塊都只組既有元件，不寫尺寸、圓角或色票字面值。
 * ------------------------------------------------------------------------- */

/* ----------------------------- 01. 頁面抬頭 --------------------------------- */

function PageHeaderDemo() {
  return (
    <div className="flex w-full flex-col gap-4">
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink href="#">專案</BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbLink href="#">2026 設計系統</BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>成員</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      {/* 標題與動作同一列、靠兩端。動作不另起一列 —— 另起一列的話，「這是什麼」
          跟「我能做什麼」之間就隔了一段空白，眼睛要走兩趟。 */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex min-w-0 flex-col gap-2">
          <div className="flex flex-wrap items-center gap-3">
            <h3 className="font-sans text-2xl font-bold text-(--fc-page-title)">團隊成員</h3>
            <Badge variant="info" tone="soft" size="md">
              14 人
            </Badge>
          </div>
          <p className="font-sans text-sm text-(--text-secondary)">分布在 5 個部門・2 人待接受邀請</p>
        </div>

        {/* 一顆主要動作，其餘收進選單。並排三顆以上的話，使用者得先讀完才知道
            哪顆是這一頁要他做的事。 */}
        <div className="flex shrink-0 items-center gap-2">
          <Button variant="secondary" size="sm">
            <Download className="size-3.5 shrink-0" aria-hidden="true" />
            匯出
          </Button>
          <Button size="sm">
            <Plus className="size-3.5 shrink-0" aria-hidden="true" />
            邀請成員
          </Button>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm" aria-label="更多操作">
                <MoreVertical className="size-4" aria-hidden="true" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem>批次匯入 CSV</DropdownMenuItem>
              <DropdownMenuItem>同步 LDAP 目錄</DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem>封存這個團隊</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </div>
  );
}

/* ----------------------------- 02. 指標列 ----------------------------------- */

/** 一張卡要嘛有方向（交給 StatisticTrend），要嘛是「方向說錯話」的那種（交給
 *  success Badge）—— 寫成辨識聯集，兩組欄位就不會同時出現，`metric.dir` 一判斷
 *  TypeScript 也跟著窄化。 */
type Metric = { label: string; value: string; suffix: string; spark: number[] } & (
  | { dir: "up" | "down"; delta: string; good?: never }
  | { dir?: never; delta?: never; good: string }
);

/** 最後一張沒有 `dir`。StatisticTrend 是看方向給顏色的 —— 上升綠、下降紅 —— 而
 *  流失率下降是好消息。一整排裡有一張紅的會先被看到，然後被讀成「這裡有問題」。
 *  方向跟好壞不是同一件事，所以那一張改用 success Badge。 */
const METRICS: Metric[] = [
  { label: "月重複性收入", value: "8.42", suffix: "M", dir: "up" as const, delta: "6.8%", spark: [6.1, 6.4, 6.9, 7.2, 7.6, 7.9, 8.1, 8.42] },
  { label: "活躍客戶", value: "1,284", suffix: " 家", dir: "up" as const, delta: "3.1%", spark: [1180, 1196, 1210, 1228, 1241, 1256, 1270, 1284] },
  { label: "客戶終身價值", value: "486", suffix: "K", dir: "up" as const, delta: "2.4%", spark: [441, 448, 452, 460, 466, 471, 478, 486] },
  { label: "月流失率", value: "3.1", suffix: "%", good: "−0.6pt", spark: [4.6, 4.4, 4.1, 3.9, 3.7, 3.5, 3.3, 3.1] },
];

function MetricRowDemo() {
  return (
    // 四張等寬等高。標籤一律不斷詞，數值才會落在同一條基線上 —— 一張斷成兩行，
    // 那一張的數字就比旁邊低一截。
    <div className="grid w-full grid-cols-[minmax(0,1fr)] gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {METRICS.map((metric) => (
        <Statistic key={metric.label} variant="card" className="gap-3 p-5">
          <StatisticHeader>
            <StatisticLabel className="whitespace-nowrap">{metric.label}</StatisticLabel>
            {metric.dir ? (
              <StatisticTrend direction={metric.dir} value={metric.delta} />
            ) : (
              <Badge variant="success" tone="soft" size="md">
                {metric.good}
              </Badge>
            )}
          </StatisticHeader>
          <StatisticValue value={metric.value} suffix={metric.suffix} />
          <StatisticSparkline data={metric.spark} />
        </Statistic>
      ))}
    </div>
  );
}

/* --------------------------- 03. 資料表工具列 -------------------------------- */

type Member = {
  id: string;
  name: string;
  initials: string;
  email: string;
  dept: string;
  role: string;
  status: "active" | "pending";
};

const MEMBERS: Member[] = [
  { id: "u-01", name: "柯宥廷", initials: "柯", email: "youting.ko@example.dev", dept: "工程", role: "擁有者", status: "active" },
  { id: "u-02", name: "阮亭安", initials: "阮", email: "tingan.juan@example.dev", dept: "產品", role: "管理員", status: "active" },
  { id: "u-03", name: "邵千茹", initials: "邵", email: "chienju.shao@example.dev", dept: "設計", role: "編輯者", status: "active" },
  { id: "u-04", name: "凌書硯", initials: "凌", email: "shuyen.ling@example.dev", dept: "工程", role: "編輯者", status: "active" },
  { id: "u-05", name: "聶佳穎", initials: "聶", email: "chiaying.nieh@example.dev", dept: "行銷", role: "分析師", status: "active" },
  { id: "u-06", name: "翁可柔", initials: "翁", email: "jouju.weng@example.dev", dept: "行銷", role: "檢視者", status: "pending" },
];

function TableToolbarDemo() {
  const [picked, setPicked] = React.useState<string[]>([]);

  // 每一欄都給寬度，而且加起來略大於容器。宣告總寬小於容器時，剩下的寬度不會平均
  // 分，瀏覽器會整包塞給裝著 Badge 的那幾欄。
  const columns: DataGridColumn<Member>[] = [
    {
      id: "member",
      header: "成員",
      sortable: true,
      sortValue: (row) => row.name,
      className: "w-62",
      accessor: (row) => (
        <span className="flex min-w-0 items-center gap-3">
          <Avatar size="sm" initials={row.initials} alt={row.name} />
          <span className="flex w-41 min-w-0 flex-col">
            <span className="truncate font-sans text-sm font-bold">{row.name}</span>
            <span className="truncate font-sans text-xs text-(--text-secondary)">{row.email}</span>
          </span>
        </span>
      ),
    },
    { id: "dept", header: "部門", sortable: true, sortValue: (row) => row.dept, className: "w-32", accessor: (row) => row.dept },
    {
      id: "role",
      header: "角色",
      sortable: true,
      sortValue: (row) => row.role,
      className: "w-32",
      accessor: (row) => (
        <Badge variant="info" tone="soft" size="md">
          {row.role}
        </Badge>
      ),
    },
    {
      id: "status",
      header: "狀態",
      align: "center",
      sortable: true,
      sortValue: (row) => row.status,
      className: "w-32",
      accessor: (row) => (
        <Badge variant={row.status === "active" ? "success" : "warning"} tone="soft" size="md">
          {row.status === "active" ? "啟用中" : "待接受邀請"}
        </Badge>
      ),
    },
  ];

  return (
    <DataGrid
      columns={columns}
      data={MEMBERS}
      getRowId={(row) => row.id}
      selectable
      onSelectedIdsChange={setPicked}
      pageSize={6}
      pageSizeSuffix="位"
      searchPlaceholder="搜尋姓名或信箱…"
      // 沒有勾任何一列的時候是搜尋加上這一排；勾起來之後整列換成批次動作，數量
      // 寫在最左邊。兩套動作不並存 —— 並存的話，使用者得自己判斷哪一顆會作用在
      // 勾起來的那幾列上。
      toolbarActions={[
        { label: "匯出 CSV", icon: Download },
        { label: "邀請成員", icon: Plus, variant: "default" },
      ]}
      contextualActions={[
        { label: `匯出這 ${picked.length} 位`, icon: Download },
        { label: "停權", icon: UserRoundX },
      ]}
      rowActionsLabel="操作"
      rowActions={(row) => (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="sm" aria-label={`${row.name} 的操作`}>
              <MoreVertical className="size-4" aria-hidden="true" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem>檢視個人檔案</DropdownMenuItem>
            <DropdownMenuItem>變更角色</DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem>停權</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      )}
    />
  );
}

/* ----------------------------- 04. 卡片清單 --------------------------------- */

const CARDS = [
  { id: "u-02", name: "阮亭安", initials: "阮", title: "產品經理", dept: "產品", team: "核心體驗", role: "管理員", status: "active" as const, seen: "2026-09-30 17:51" },
  { id: "u-03", name: "邵千茹", initials: "邵", title: "資深產品設計師", dept: "設計", team: "設計系統", role: "編輯者", status: "active" as const, seen: "2026-09-30 17:12" },
  { id: "u-06", name: "翁可柔", initials: "翁", title: "內容企劃", dept: "行銷", team: "內容", role: "檢視者", status: "pending" as const, seen: "尚未登入" },
];

function CardListDemo() {
  const [picked, setPicked] = React.useState<string[]>(["u-03"]);

  return (
    <div className="grid w-full grid-cols-[minmax(0,1fr)] gap-4 lg:grid-cols-3">
      {CARDS.map((person) => {
        const on = picked.includes(person.id);
        return (
          <Card key={person.id} variant="outlined" className="gap-4 p-5">
            {/* 勾選框跟頭像同一列的兩端：卡片也要能被批次選取，不然換成卡片檢視
                就等於失去表格的批次動作。 */}
            <CardHeader className="flex flex-row items-start justify-between gap-3 p-0">
              <span className="flex min-w-0 items-center gap-3">
                <Avatar size="lg" initials={person.initials} alt={person.name} />
                <span className="flex min-w-0 flex-col">
                  <CardTitle className="truncate text-base/[1.2]">{person.name}</CardTitle>
                  <span className="truncate font-sans text-xs text-(--text-secondary)">{person.title}</span>
                </span>
              </span>
              <Checkbox
                checked={on}
                onCheckedChange={() => setPicked((all) => (on ? all.filter((x) => x !== person.id) : [...all, person.id]))}
                aria-label={`選取 ${person.name}`}
              />
            </CardHeader>

            <CardContent className="flex flex-col gap-3 p-0">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant={person.status === "active" ? "success" : "warning"} tone="soft" size="md">
                  {person.status === "active" ? "啟用中" : "待接受邀請"}
                </Badge>
                <Badge variant="info" tone="soft" size="md">
                  {person.role}
                </Badge>
              </div>

              {/* 卡片上放得下的事實就兩三條。再多就該回去用表格 —— 卡片是拿來掃
                  的，不是拿來比對的。 */}
              <DescriptionList>
                <DescriptionItem>
                  <DescriptionTerm>部門</DescriptionTerm>
                  <DescriptionDetails>
                    {person.dept} · {person.team}
                  </DescriptionDetails>
                </DescriptionItem>
                <DescriptionItem>
                  <DescriptionTerm>最後登入</DescriptionTerm>
                  <DescriptionDetails>{person.seen}</DescriptionDetails>
                </DescriptionItem>
              </DescriptionList>

              <Button variant="secondary" size="sm">
                檢視個人檔案
              </Button>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}

/* ----------------------------- 05. 側邊詳情 --------------------------------- */

const TRAIL = [
  { what: "更新權限", who: "阮亭安", when: "2026-09-30 18:44" },
  { what: "指派角色：分析師 → 編輯者", who: "阮亭安", when: "2026-09-30 18:12" },
  { what: "啟用兩階段驗證", who: "邵千茹", when: "2026-09-29 19:02" },
  { what: "建立帳號", who: "柯宥廷", when: "2024-01-08 09:30" },
];

function DetailDrawerDemo() {
  const [open, setOpen] = React.useState(false);

  return (
    <div className="flex w-full flex-col items-center gap-3">
      <Button variant="secondary" onClick={() => setOpen(true)}>
        檢視邵千茹的細節
      </Button>
      <span className="font-sans text-xs text-(--text-secondary)">清單留在原地，細節從右邊滑出來</span>

      <Drawer open={open} onOpenChange={setOpen}>
        <DrawerContent side="right" size="lg">
          <DrawerHeader className="h-auto flex-col items-start justify-center gap-1 py-4">
            <DrawerTitle>邵千茹</DrawerTitle>
            <DrawerDescription>資深產品設計師・設計 設計系統</DrawerDescription>
          </DrawerHeader>

          {/* 兩種資料分開擺：不會變的事實用詞條列，會累積的經過用時間軸。混在
              一起的話，讀者得自己分辨哪幾行是現況、哪幾行是歷史。 */}
          <DrawerBody className="flex flex-col gap-8">
            <DescriptionList>
              <DescriptionItem>
                <DescriptionTerm>角色</DescriptionTerm>
                <DescriptionDetails>編輯者</DescriptionDetails>
              </DescriptionItem>
              <DescriptionItem>
                <DescriptionTerm>信箱</DescriptionTerm>
                <DescriptionDetails>chienju.shao@example.dev</DescriptionDetails>
              </DescriptionItem>
              <DescriptionItem>
                <DescriptionTerm>加入日期</DescriptionTerm>
                <DescriptionDetails>2024-01-08</DescriptionDetails>
              </DescriptionItem>
              <DescriptionItem>
                <DescriptionTerm>兩階段驗證</DescriptionTerm>
                <DescriptionDetails>
                  <Badge variant="success" tone="soft" size="md">
                    已啟用
                  </Badge>
                </DescriptionDetails>
              </DescriptionItem>
            </DescriptionList>

            <div className="flex flex-col gap-3">
              <span className="font-sans text-sm font-bold">經過</span>
              <Timeline>
                {TRAIL.map((entry, index) => (
                  <TimelineItem key={entry.when} status={index === 0 ? "current" : "done"}>
                    <TimelineContent>
                      <TimelineHeader>
                        <TimelineTitle>{entry.what}</TimelineTitle>
                        <TimelineTime>{entry.when}</TimelineTime>
                      </TimelineHeader>
                      <span className="font-sans text-xs text-(--text-secondary)">{entry.who}</span>
                    </TimelineContent>
                  </TimelineItem>
                ))}
              </Timeline>
            </div>
          </DrawerBody>

          <DrawerFooter>
            <Button variant="secondary" onClick={() => setOpen(false)}>
              關閉
            </Button>
            <Button>
              <Share2 className="size-4 shrink-0" aria-hidden="true" />
              分享個人檔案
            </Button>
          </DrawerFooter>
        </DrawerContent>
      </Drawer>
    </div>
  );
}

/* ---------------------------------- Code ------------------------------------ */

const pageHeaderCode = `<Breadcrumb>…</Breadcrumb>

<div className="flex flex-wrap items-start justify-between gap-4">
  <div>
    <h1>團隊成員</h1>
    <Badge variant="info" tone="soft">14 人</Badge>
    <p>分布在 5 個部門・2 人待接受邀請</p>
  </div>
  {/* 一顆主要動作，其餘收進選單 */}
  <div className="flex items-center gap-2">
    <Button variant="secondary" size="sm">匯出</Button>
    <Button size="sm">邀請成員</Button>
    <DropdownMenu>…</DropdownMenu>
  </div>
</div>`;

const metricRowCode = `<div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
  {metrics.map((metric) => (
    <Statistic key={metric.label} variant="card">
      <StatisticHeader>
        <StatisticLabel className="whitespace-nowrap">{metric.label}</StatisticLabel>
        {/* 方向≠好壞：流失率下降要用 success Badge，不是 down 的 Trend */}
        {metric.dir
          ? <StatisticTrend direction={metric.dir} value={metric.delta} />
          : <Badge variant="success" tone="soft">{metric.good}</Badge>}
      </StatisticHeader>
      <StatisticValue value={metric.value} suffix={metric.suffix} />
      <StatisticSparkline data={metric.spark} />
    </Statistic>
  ))}
</div>`;

const tableToolbarCode = `<DataGrid
  columns={columns}
  data={members}
  getRowId={(row) => row.id}
  selectable
  onSelectedIdsChange={setPicked}
  searchPlaceholder="搜尋姓名或信箱…"
  {/* 沒勾任何一列時顯示這一排 */}
  toolbarActions={[
    { label: "匯出 CSV", icon: Download },
    { label: "邀請成員", icon: Plus, variant: "default" },
  ]}
  {/* 一旦勾起來，整列換成這一排 */}
  contextualActions={[
    { label: \`匯出這 \${picked.length} 位\`, icon: Download },
    { label: "停權", icon: UserRoundX },
  ]}
  rowActions={(row) => <DropdownMenu>…</DropdownMenu>}
/>`;

const cardListCode = `<Card variant="outlined">
  <CardHeader className="flex flex-row items-start justify-between">
    <span className="flex items-center gap-3">
      <Avatar size="lg" initials={person.initials} alt={person.name} />
      <span className="flex flex-col">
        <CardTitle>{person.name}</CardTitle>
        <span>{person.title}</span>
      </span>
    </span>
    {/* 卡片也要能批次選取 */}
    <Checkbox checked={on} onCheckedChange={toggle} aria-label={\`選取 \${person.name}\`} />
  </CardHeader>
  <CardContent>
    <Badge variant="success" tone="soft">啟用中</Badge>
    <Badge variant="info" tone="soft">{person.role}</Badge>
    <DescriptionList>…兩三條事實…</DescriptionList>
    <Button variant="secondary" size="sm">檢視個人檔案</Button>
  </CardContent>
</Card>`;

const detailDrawerCode = `<Drawer open={open} onOpenChange={setOpen}>
  <DrawerContent side="right" size="lg">
    <DrawerHeader>
      <DrawerTitle>邵千茹</DrawerTitle>
      <DrawerDescription>資深產品設計師・設計 設計系統</DrawerDescription>
    </DrawerHeader>
    <DrawerBody className="flex flex-col gap-8">
      {/* 不會變的事實 */}
      <DescriptionList>…</DescriptionList>
      {/* 會累積的經過 */}
      <Timeline>
        {trail.map((entry, i) => (
          <TimelineItem key={entry.when} status={i === 0 ? "current" : "done"}>…</TimelineItem>
        ))}
      </Timeline>
    </DrawerBody>
    <DrawerFooter>…</DrawerFooter>
  </DrawerContent>
</Drawer>`;

/* ---------------------------------- Page ------------------------------------ */

export default function DataDisplayPatternPage() {
  const { label, blurb } = patternPage("data-display");

  return (
    <div className="flex flex-col gap-16 pt-8">
      <Reveal>
        <header className="flex flex-col gap-5">
          <h1 className="font-brand text-[64px]/[1.1] font-black tracking-[2px] text-(--fc-page-title)">{label}</h1>
          <p className="max-w-[72ch] text-base leading-[1.6] text-(--fc-body)">{blurb}</p>
        </header>
      </Reveal>

      <BrandScope>
        <div className="flex flex-col gap-32">
          <Reveal>
            <div id="page-header" className="scroll-mt-24">
              <ShowcaseSection
                title="01. Page Header"
                uses={["Breadcrumbs", "Badge", "Button", "Dropdown"]}
                code={pageHeaderCode}
                codeFooter="麵包屑說你在哪裡、標題說這是什麼、右邊那排說你在這裡能做什麼。主要動作只留一顆，其餘收進選單 —— 並排三顆以上，使用者得先讀完才知道哪顆是這一頁要他做的事。"
                previewClassName="sm:grid-cols-1"
              >
                <PreviewPanel className="min-h-0 items-start py-8">
                  <PageHeaderDemo />
                </PreviewPanel>
              </ShowcaseSection>
            </div>
          </Reveal>

          <Reveal>
            <div id="metric-row" className="scroll-mt-24">
              <ShowcaseSection
                title="02. Metric Row"
                uses={["Statistic", "Chart"]}
                code={metricRowCode}
                codeFooter="四張等寬等高，標籤一律不斷詞，數值才落在同一條基線上。走勢線是配角，只說方向不拿來讀值。最後一張刻意不用 StatisticTrend：它看方向給顏色，而流失率下降是好消息 —— 一整排裡有一張紅的會先被看到，然後被讀成這裡有問題。"
                previewClassName="sm:grid-cols-1"
              >
                <PreviewPanel className="items-start">
                  <MetricRowDemo />
                </PreviewPanel>
              </ShowcaseSection>
            </div>
          </Reveal>

          <Reveal>
            <div id="table-toolbar" className="scroll-mt-24">
              <ShowcaseSection
                title="03. Table Toolbar"
                uses={["Data Grid", "Avatar", "Badge", "Dropdown", "Button", "Pagination"]}
                code={tableToolbarCode}
                codeFooter="勾一列試試：搜尋那一排會整列換成批次動作，數量寫在最左邊。兩套動作不並存 —— 並存的話，使用者得自己判斷哪一顆會作用在勾起來的那幾列上。"
                previewClassName="sm:grid-cols-1"
              >
                <PreviewPanel className="items-start p-6">
                  <TableToolbarDemo />
                </PreviewPanel>
              </ShowcaseSection>
            </div>
          </Reveal>

          <Reveal>
            <div id="card-list" className="scroll-mt-24">
              <ShowcaseSection
                title="04. Card List"
                uses={["Card", "Avatar", "Badge", "Checkbox", "Description List", "Button"]}
                code={cardListCode}
                codeFooter="同一批資料換個樣子，但不換能力：卡片上也有勾選框，不然切到卡片檢視就等於失去批次動作。一張卡片放兩三條事實就夠 —— 要比對欄位的時候，回去用表格。"
                previewClassName="sm:grid-cols-1"
              >
                <PreviewPanel className="items-start p-6">
                  <CardListDemo />
                </PreviewPanel>
              </ShowcaseSection>
            </div>
          </Reveal>

          <Reveal>
            <div id="detail-drawer" className="scroll-mt-24">
              <ShowcaseSection
                title="05. Detail Drawer"
                uses={["Drawer", "Description List", "Timeline", "Badge", "Button"]}
                code={detailDrawerCode}
                codeFooter="清單留在原地，細節從右邊滑出來。裡面的兩種資料分開擺：不會變的事實用詞條列，會累積的經過用時間軸 —— 混在一起，讀者得自己分辨哪幾行是現況、哪幾行是歷史。"
                previewClassName="sm:grid-cols-1"
              >
                <PreviewPanel>
                  <DetailDrawerDemo />
                </PreviewPanel>
              </ShowcaseSection>
            </div>
          </Reveal>
        </div>
      </BrandScope>
    </div>
  );
}
