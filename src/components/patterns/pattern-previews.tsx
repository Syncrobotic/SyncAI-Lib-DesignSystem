"use client";

import * as React from "react";
import { Filter, Inbox, Search, Settings, SlidersHorizontal } from "lucide-react";

import { Alert, AlertBody, AlertDescription, AlertIcon, AlertMain, AlertTitle } from "@/registry/syncai/ui/alert";
import { AnchorNav, AnchorNavItem } from "@/registry/syncai/ui/anchor-nav";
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
import { Chip } from "@/registry/syncai/ui/chip";
import { CommandPaletteSurface } from "@/registry/syncai/ui/command-palette";
import { DialogHeader, DialogSurface, DialogTitle } from "@/registry/syncai/ui/dialog";
import { EmptyState } from "@/registry/syncai/ui/empty-state";
import { Input } from "@/registry/syncai/ui/input";
import { menuItemClass, menuSurfaceClass } from "@/registry/syncai/ui/menu";
import { Progress } from "@/registry/syncai/ui/progress";
import { SearchInput } from "@/registry/syncai/ui/search-input";
import { Spinner } from "@/registry/syncai/ui/spinner";
import { Statistic, StatisticLabel, StatisticValue } from "@/registry/syncai/ui/statistic";
import { Stepper, StepperContent, StepperItem, StepperTitle } from "@/registry/syncai/ui/stepper";
import { Switch } from "@/registry/syncai/ui/switch";
import { Table, TableHead, TableHeader, TableRow } from "@/registry/syncai/ui/table";
import { Tabs, TabsList, TabsTrigger } from "@/registry/syncai/ui/tabs";
import { useCardActive } from "@/components/components/card-active";
import { cn } from "@/lib/utils";

/* ---------------------------------------------------------------------------
 * Patterns 總覽每張卡片中央那一小塊。
 *
 * 和元件總覽的差別在於要畫的東西不一樣：元件卡片放「一個元件的預設型態」，而
 * 一個 pattern 根本不是一個元件 —— 它是「哪幾個元件一起解決哪一件事」。所以這
 * 裡畫的是那個組合縮到最小的樣子，通常兩三個元件，剛好認得出形狀。
 *
 * 一樣的兩條規矩：用真的 registry 元件，不重畫樣式；放不進卡片、或本來就不在
 * 版面裡的（整頁寬的骨架、會 portal 的浮層），才用元件自己的靜態零件或一張標
 * 明是示意的縮圖。
 * ------------------------------------------------------------------------- */

function Shrink({ className, children }: { className: string; children: React.ReactNode }) {
  return <div className={cn("max-w-full origin-center", className)}>{children}</div>;
}

/** 整頁寬的骨架在 222 的卡片裡只能是縮圖。用的是系統的面與線，不是隨手的灰。 */
function Schematic({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex h-[108px] w-[180px] overflow-hidden rounded-lg border border-(--fc-hairline) bg-(--bg-surface)">
      {children}
    </div>
  );
}

const bar = "rounded-full bg-(--fc-hairline)";

type Preview = React.ReactNode | ((active: boolean) => React.ReactNode);

/* 鍵是「家族/區段」—— 區段的 slug 在不同家族裡可以重複，單用 slug 會對撞。 */
const PREVIEWS: Record<string, Preview> = {
  /* ------------------------- Navigation & Shell ------------------------- */
  "navigation/app-shell": (
    <Schematic>
      <div className="flex w-10 flex-col gap-1.5 border-r border-(--fc-hairline) p-2">
        <div className={cn(bar, "h-1.5 w-full bg-(--brand-active)/50")} />
        <div className={cn(bar, "h-1.5 w-full")} />
        <div className={cn(bar, "h-1.5 w-2/3")} />
      </div>
      <div className="flex flex-1 flex-col">
        <div className="flex items-center gap-1 border-b border-(--fc-hairline) px-2 py-1.5">
          <div className={cn(bar, "h-1.5 w-8")} />
          <div className={cn(bar, "ml-auto size-3")} />
        </div>
        <div className="flex flex-1 flex-col gap-1.5 p-2">
          <div className={cn(bar, "h-1.5 w-1/2")} />
          <div className={cn(bar, "h-1.5 w-full")} />
          <div className={cn(bar, "h-1.5 w-5/6")} />
        </div>
      </div>
    </Schematic>
  ),
  "navigation/page-header": (
    <div className="flex w-48 flex-col gap-2">
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink href="#">專案</BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>Atlas</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
      <div className="flex items-center justify-between gap-2">
        <span className="font-sans text-base font-bold text-(--fc-page-title)">Atlas</span>
        <Button size="sm">編輯</Button>
      </div>
    </div>
  ),
  "navigation/tabbed-page": (active: boolean) => (
    <Tabs value={active ? "b" : "a"}>
      <TabsList>
        <TabsTrigger value="a">總覽</TabsTrigger>
        <TabsTrigger value="b">成員</TabsTrigger>
      </TabsList>
    </Tabs>
  ),
  "navigation/on-page-nav": (active: boolean) => (
    <div className="w-36">
      {/* 兩條就夠認出形狀；三條會比卡片高 30px。 */}
      <AnchorNav>
        <AnchorNavItem href="#a" active={!active}>
          安裝
        </AnchorNavItem>
        <AnchorNavItem href="#b" active={active}>
          用法
        </AnchorNavItem>
      </AnchorNav>
    </div>
  ),
  "navigation/command-palette": (
    // 群組標題固定佔 31px（pt-3 pb-1 加一行 10px 字），在這張卡裡放不下，收起來
    // 之後整個清單就裝得進去 —— 不必再關掉它的捲動、也就不會有半列被切掉。
    // 標題收起來之後，最後一列會貼著面板下緣，方角頂著圓角收不乾淨 ——
    // 補回一點下留白，那原本是標題在撐的。
    <Shrink className="w-[200px] [&_[data-slot=command-palette-group]>p]:hidden [&_[data-slot=command-palette-list]]:pb-2">
      <CommandPaletteSurface
        showFooter={false}
        listMaxHeight={64}
        placeholder="輸入指令…"
        groups={[{ heading: "前往", items: [{ value: "settings", label: "設定", icon: Settings }] }]}
      />
    </Shrink>
  ),

  /* ----------------------------- Data Display ---------------------------- */
  "data-display/metric-row": (
    // 這裡要的是「一排並列的數字」這個形狀，而兩個原尺寸的 Statistic 放不進
    // 222 寬的卡（值是寫死的 32px，單一欄只剩 42 可用，$48.2 要 83）。所以把
    // 內距與字級收小 —— 兩個都是元件自己開放的 className，不是改它的樣式。
    // 元件原本的尺寸在 Components 的 Statistic 卡上看得到。
    <div className="grid w-full grid-cols-2 gap-2">
      <Statistic className="gap-2 p-3">
        <StatisticLabel>營收</StatisticLabel>
        <StatisticValue value="48.2" prefix="$" className="text-[20px]/[1.2]" />
      </Statistic>
      <Statistic className="gap-2 p-3">
        <StatisticLabel>訂單</StatisticLabel>
        <StatisticValue value="1,204" className="text-[20px]/[1.2]" />
      </Statistic>
    </div>
  ),
  "data-display/table-toolbar": (
    <div className="flex w-48 flex-col gap-2">
      <div className="flex items-center gap-2">
        <SearchInput value="" onValueChange={() => {}} placeholder="搜尋" className="flex-1" />
        <Button size="sm" variant="secondary">
          匯出
        </Button>
      </div>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>名稱</TableHead>
            <TableHead>狀態</TableHead>
          </TableRow>
        </TableHeader>
      </Table>
    </div>
  ),
  "data-display/card-list": (
    <div className="flex w-44 items-center gap-3 rounded-xl border border-(--fc-hairline) bg-(--bg-surface) p-3">
      <Avatar initials="AC" />
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <span className="truncate font-sans text-sm font-bold text-(--fc-body)">Ava Chen</span>
        <Badge variant="success" tone="soft" size="sm">
          啟用中
        </Badge>
      </div>
    </div>
  ),
  "data-display/quota": (active: boolean) => (
    <div className="flex w-40 flex-col gap-2">
      <div className="flex items-baseline justify-between font-sans text-xs text-(--text-secondary)">
        <span>儲存空間</span>
        <span className="font-mono">{active ? "9.4" : "6.1"} / 10 GB</span>
      </div>
      <Progress value={active ? 94 : 61} />
    </div>
  ),
  "data-display/detail-drawer": (
    <Schematic>
      <div className="flex flex-1 flex-col gap-1.5 p-2">
        <div className={cn(bar, "h-1.5 w-full")} />
        <div className={cn(bar, "h-1.5 w-5/6")} />
        <div className={cn(bar, "h-1.5 w-full bg-(--brand-active)/40")} />
        <div className={cn(bar, "h-1.5 w-4/6")} />
      </div>
      <div className="flex w-[68px] flex-col gap-1.5 border-l border-(--fc-hairline) bg-(--fc-chip-bg) p-2">
        <div className={cn(bar, "h-2 w-10 bg-(--brand-active)/50")} />
        <div className={cn(bar, "h-1.5 w-full")} />
        <div className={cn(bar, "h-1.5 w-3/4")} />
      </div>
    </Schematic>
  ),

  /* ------------------------------ Data Entry ----------------------------- */
  "forms/create-rename": (
    <div className="flex w-44 flex-col gap-2">
      <Input defaultValue="Atlas" className="w-full" />
      <div className="flex justify-end gap-2">
        <Button size="sm" variant="ghost">
          取消
        </Button>
        <Button size="sm">建立</Button>
      </div>
    </div>
  ),
  "forms/settings": (active: boolean) => (
    <div className="flex w-44 flex-col gap-3">
      <div className="flex items-center justify-between gap-3">
        <span className="font-sans text-sm text-(--fc-body)">電子郵件通知</span>
        <Switch checked />
      </div>
      <div className="flex items-center justify-between gap-3">
        <span className="font-sans text-sm text-(--fc-body)">每週摘要</span>
        <Switch checked={active} />
      </div>
    </div>
  ),

  /* -------------------------- Search & Discovery ------------------------- */
  "search/advanced-filter": (
    <div className="flex w-44 flex-col gap-2">
      <div className="flex items-center gap-2">
        <SearchInput value="" onValueChange={() => {}} placeholder="搜尋" className="flex-1" />
        <span className="flex size-8 shrink-0 items-center justify-center rounded-md border border-(--fc-hairline) text-(--text-secondary)">
          <SlidersHorizontal className="size-4" aria-hidden="true" />
        </span>
      </div>
      <div className="flex flex-wrap gap-1.5">
        <Chip size="sm">狀態：啟用</Chip>
        <Chip size="sm">近 30 天</Chip>
      </div>
    </div>
  ),
  "search/autocomplete": (active: boolean) => (
    <div className="flex w-44 flex-col gap-1.5">
      <SearchInput value="ana" onValueChange={() => {}} placeholder="搜尋" />
      {/* 靜止時只有輸入框；指標過來才落下建議 —— 這個組合的重點就是那一落。 */}
      <div
        className={cn(
          menuSurfaceClass,
          "overflow-hidden p-1 transition-[opacity,translate] duration-200 ease-standard",
          active ? "translate-y-0 opacity-100" : "-translate-y-1 opacity-0",
        )}
      >
        <div className={menuItemClass}>Analytics</div>
        <div className={menuItemClass}>Anatomy</div>
      </div>
    </div>
  ),
  "search/no-results": (
    <Shrink className="w-[200px]">
      <EmptyState size="sm" icon={<Search />} title="找不到符合的結果" />
    </Shrink>
  ),

  /* ----------------------------- System Status --------------------------- */
  "feedback/empty-states": (
    <Shrink className="w-[200px]">
      <EmptyState size="sm" icon={<Inbox />} title="這裡還沒有東西" />
    </Shrink>
  ),
  "feedback/notifications": (
    <Shrink className="w-[250px] scale-[0.82]">
      <Alert variant="success">
        <AlertMain>
          <AlertIcon />
          <AlertBody>
            <AlertTitle>已儲存</AlertTitle>
            <AlertDescription>變更已套用。</AlertDescription>
          </AlertBody>
        </AlertMain>
      </Alert>
    </Shrink>
  ),
  "feedback/loading": (active: boolean) => (
    <div className="flex w-40 flex-col items-center gap-3">
      <Spinner />
      <Progress value={active ? 78 : 34} />
    </div>
  ),
  "feedback/confirmation": (
    <Shrink className="w-[260px] scale-[0.78]">
      <DialogSurface standalone size="sm">
        <DialogHeader>
          <DialogTitle>確認刪除？</DialogTitle>
        </DialogHeader>
        <div className="flex justify-end gap-2 pt-1">
          <Button size="sm" variant="ghost">
            取消
          </Button>
          <Button size="sm" variant="destructive">
            刪除
          </Button>
        </div>
      </DialogSurface>
    </Shrink>
  ),

  /* ----------------------------- User Guidance --------------------------- */
  "guidance/onboarding": (active: boolean) => (
    // 直向：橫排的三步在 198 寬裡會把三段標題疊在一起。status 掛在 StepperItem
    // 上，指示器是它自己畫的 —— 另外再放一個 StepperIndicator 會多出一個空格子。
    <div className="w-40">
      <Stepper orientation="vertical">
        <StepperItem step={1} status="completed" orientation="vertical">
          <StepperContent>
            <StepperTitle>建立帳號</StepperTitle>
          </StepperContent>
        </StepperItem>
        <StepperItem step={2} status={active ? "completed" : "current"} orientation="vertical">
          <StepperContent>
            <StepperTitle>邀請夥伴</StepperTitle>
          </StepperContent>
        </StepperItem>
      </Stepper>
    </div>
  ),
  "guidance/feature-tours": (
    <div className="flex w-44 flex-col items-center gap-2">
      {/* 氣泡會 portal，所以這一張是示意的：真的 Popover 請看元件頁。 */}
      <div className={cn(menuSurfaceClass, "relative w-full p-2.5 font-sans text-xs text-(--fc-body)")}>
        這裡可以篩選你的檢視。
        <span className="absolute -bottom-1 left-6 size-2 rotate-45 border-r border-b border-(--fc-hairline) bg-(--bg-surface)" />
      </div>
      <Button size="sm" variant="secondary">
        <Filter aria-hidden="true" />
        篩選
      </Button>
    </div>
  ),
};

/**
 * 一個組合的縮影。查不到就畫名字，並在開發模式喊一聲 —— 空白的卡片跟「這個組合
 * 還沒有預覽」長得一樣，而那是兩件事。
 */
export function PatternPreview({ id, label }: { id: string; label: string }) {
  const active = useCardActive();
  const entry = PREVIEWS[id];

  if (process.env.NODE_ENV === "development" && !entry) {
    console.warn(`[patterns/overview] 「${id}」沒有預覽，請在 pattern-previews.tsx 補一個。`);
  }

  const preview = typeof entry === "function" ? entry(active) : entry;
  return preview ?? <span className="font-mono text-xs text-(--text-secondary)">{label}</span>;
}
