"use client";

import * as React from "react";
import {
  Bell,
  Boxes,
  ChartNoAxesCombined,
  Download,
  FolderOpen,
  MoreVertical,
  Plus,
  ReceiptText,
  Search,
  Settings,
  UserPlus,
  UsersRound,
} from "lucide-react";

import { AnchorNav, AnchorNavItem } from "@/registry/syncai/ui/anchor-nav";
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
  CommandPalette,
  CommandPaletteContent,
  CommandPaletteKbd,
  CommandPaletteTrigger,
  type CommandPaletteGroupData,
} from "@/registry/syncai/ui/command-palette";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/registry/syncai/ui/dropdown-menu";
import {
  Sidebar,
  SidebarBrand,
  SidebarGroup,
  SidebarHeader,
  SidebarNav,
  SidebarSection,
  SidebarToggle,
  SidebarUser,
} from "@/registry/syncai/ui/sidebar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/registry/syncai/ui/tabs";
import { TopBar, TopBarGroup, TopBarIconButton, TopBarTitle } from "@/registry/syncai/ui/top-bar";
import { BrandScope } from "@/components/components/brand-tabs";
import { PreviewPanel, ShowcaseSection } from "@/components/components/showcase-section";
import { patternPage } from "@/components/patterns/patterns";
import { Reveal } from "@/components/motion/reveal";

/* ---------------------------------------------------------------------------
 * Patterns > 導覽與骨架.
 *
 * 一個產品的第一個組合就是「人在哪裡、怎麼去別的地方」，而這件事沒有單一元件可
 * 以回答 —— Sidebar 自己是一根柱子，Top Bar 自己是一條橫桿，要先把它們架起來才
 * 有「頁面」這個東西。這一家就是那座骨架，加上在骨架裡移動的幾種方式。
 *
 * 這五段都只組既有元件，不寫尺寸、圓角或色票字面值。
 * ------------------------------------------------------------------------- */

/* ----------------------------- 01. 應用程式外框 ------------------------------ */

const NAV = [
  { label: "數據分析", icon: ChartNoAxesCombined },
  { label: "用量與帳務", icon: ReceiptText },
  { label: "檔案管理", icon: FolderOpen },
  { label: "庫存管理", icon: Boxes },
  { label: "成員與權限", icon: UsersRound },
];

function AppShellDemo() {
  const [collapsed, setCollapsed] = React.useState(false);
  const [active, setActive] = React.useState("成員與權限");

  return (
    // 三個區域：左邊固定寬的柱子、上面滿寬的橫桿、剩下的全給內容。柱子收起來的
    // 時候內容區自己變寬 —— 不是蓋在上面，所以沒有任何東西被遮住。
    <div className="flex w-full overflow-hidden rounded-lg border border-(--fc-hairline)">
      <Sidebar collapsed={collapsed} className="h-96 shrink-0 rounded-none border-0 border-r border-(--fc-hairline)">
        <SidebarHeader>
          <SidebarBrand title="Syncrobotic" />
          <SidebarToggle onClick={() => setCollapsed((c) => !c)} />
        </SidebarHeader>
        <SidebarNav>
          <SidebarSection label="營運">
            {NAV.map((item) => (
              <SidebarGroup
                key={item.label}
                icon={item.icon}
                label={item.label}
                active={active === item.label}
                onClick={(event) => {
                  event.preventDefault();
                  setActive(item.label);
                }}
              />
            ))}
          </SidebarSection>
        </SidebarNav>
        <SidebarUser name="阮亭安" role="管理員" />
      </Sidebar>

      <div className="flex min-w-0 flex-1 flex-col">
        <TopBar className="justify-between rounded-none border-0 border-b border-(--fc-hairline)">
          <TopBarGroup>
            <TopBarTitle>{active}</TopBarTitle>
          </TopBarGroup>
          {/* 橫桿只放跨頁面的東西：搜尋、通知、帳號。某一頁才有的動作不屬於這裡，
              它們在那一頁的抬頭上。 */}
          <TopBarGroup>
            <TopBarIconButton aria-label="搜尋">
              <Search aria-hidden="true" />
            </TopBarIconButton>
            <TopBarIconButton aria-label="通知">
              <Bell aria-hidden="true" />
            </TopBarIconButton>
            <TopBarIconButton aria-label="設定">
              <Settings aria-hidden="true" />
            </TopBarIconButton>
          </TopBarGroup>
        </TopBar>

        <div className="flex min-h-0 flex-1 flex-col gap-3 p-6">
          <Breadcrumb>
            <BreadcrumbList>
              <BreadcrumbItem>
                <BreadcrumbLink href="#">營運</BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                <BreadcrumbPage>{active}</BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
          <span className="font-sans text-sm text-(--text-secondary)">
            柱子說有哪些地方、橫桿說這個帳號能做什麼、麵包屑說你走到了第幾層。三個都在說位置，但問的不是同一個問題。
          </span>
        </div>
      </div>
    </div>
  );
}

/* ----------------------------- 02. 頁面抬頭 --------------------------------- */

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

/* ----------------------------- 03. 分頁式頁面 -------------------------------- */

const VIEWS = [
  { value: "members", tab: "成員名冊", title: "團隊成員名冊與目錄", body: "14 位成員、5 個部門，可以搜尋、篩選與批次匯出。" },
  { value: "roles", tab: "角色與權限", title: "角色與權限設定", body: "6 個角色對 6 個模組的讀寫刪匯，以及權限之間的相依關係。" },
  { value: "audit", tab: "稽核日誌", title: "操作歷史與資安審計", body: "時間、操作者、來源 IP、裝置，以及每一筆變更的前後對照。" },
];

function TabbedPageDemo() {
  const [view, setView] = React.useState("members");
  const current = VIEWS.find((v) => v.value === view) ?? VIEWS[0];

  return (
    // 分頁在標題「之上」，不是之下。標題跟著分頁換 —— 它說的是「你現在看的是
    // 哪一份」，所以要站在切換器下面，不是上面。
    <Tabs value={view} onValueChange={setView} className="flex w-full flex-col gap-4">
      {/* 窄螢幕上讓這一排自己橫捲，而不是換行或把頁面推寬。 */}
      <div className="-mx-2 overflow-x-auto px-2 sm:mx-0 sm:px-0">
        <TabsList variant="capsule" className="w-fit">
          {VIEWS.map((v) => (
            <TabsTrigger key={v.value} value={v.value}>
              {v.tab}
            </TabsTrigger>
          ))}
        </TabsList>
      </div>

      <h3 className="font-sans text-2xl font-bold text-(--fc-page-title)">{current.title}</h3>

      {VIEWS.map((v) => (
        <TabsContent key={v.value} value={v.value}>
          <Card variant="outlined" className="gap-2 p-5">
            <CardHeader className="p-0">
              <CardTitle className="text-base/[1.2]">{v.tab}</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <span className="font-sans text-sm text-(--text-secondary)">{v.body}</span>
            </CardContent>
          </Card>
        </TabsContent>
      ))}
    </Tabs>
  );
}

/* ----------------------------- 04. 頁內導覽 --------------------------------- */

/** 段落要夠長，這一段才示範得出東西。捲動偵測的前提是「真的捲得動」—— 四段各兩
 *  行的話整個框只捲得了 50px，中間那兩段永遠擠不進觀測帶，點了也不會亮。
 *
 *  最後一段刻意比前面長：捲到底時元件會把最後一段鎖成選中（文件的尾巴常常短到
 *  永遠爬不到觀測帶，那是對的），而倒數第二段的視窗就是「它的頂端」到「捲動極
 *  限」之間那一段。尾巴太短的話這個視窗會窄到幾乎按不到。 */
const DOC_SECTIONS = [
  {
    id: "overview",
    label: "總覽",
    body: [
      "這份文件說明資料保留政策的適用範圍、保留期限與刪除方式，適用於所有在 Syncrobotic Cloud 上建立的工作區。",
      "政策以工作區為單位生效。同一個帳號底下的不同工作區可以各自設定，彼此不互相影響。",
      "變更政策只會影響之後產生的資料；已經進入保留期的資料仍然照原本的期限走完。",
    ],
  },
  {
    id: "retention",
    label: "保留期限",
    body: [
      "交易紀錄保留七年，這是會計法規要求的下限，不開放調短。",
      "操作日誌保留十八個月。十八個月以上的稽核需求請在到期前匯出，到期之後無法回溯。",
      "暫存檔案保留三十天，包含上傳失敗的分段與預覽產生的縮圖。",
      "保留期從資料建立的那一刻起算，不是從最後一次存取起算。",
    ],
  },
  {
    id: "deletion",
    label: "刪除方式",
    body: [
      "到期的資料先標記為待刪，七天之後才真正移除。這七天內可以由工作區擁有者還原。",
      "真正移除是不可逆的：主資料庫、備份與搜尋索引會在同一個批次裡一起清掉。",
      "刪除排程每天凌晨三點執行一次，所以實際移除時間會落在到期後第七到第八天之間。",
    ],
  },
  {
    id: "export",
    label: "匯出與攜出",
    body: [
      "帳號擁有者可以在資料被刪除之前，把整份工作區匯出成 CSV 或 JSON。",
      "匯出是非同步的：送出之後會收到一封信，連結有效期七天。",
      "單次匯出上限是 2 GB。超過的話系統會自動拆成多個檔案，編號照時間順序。",
      "匯出不會延長保留期限 —— 匯出完成與否，刪除排程照常執行。",
      "匯出檔案本身也受保留政策管轄：產生之後存在暫存區，三十天後與其他暫存檔一起清掉。",
      "需要長期保存的話請自行下載保管，系統不提供第二次重新產生同一份匯出。",
    ],
  },
];


function OnPageNavDemo() {
  const [root, setRoot] = React.useState<HTMLDivElement | null>(null);

  return (
    <div className="flex w-full flex-col gap-3">
      {/* 兩個參數都要給對，少一個高亮就不會動。
          scrollRoot：整頁捲的時候不用傳，這裡是框裡的一小塊，不傳的話觀測的是
          整頁的捲動，而這個框捲到哪它都不知道。
          spyOffset：預設 96，那是為整頁留頂欄的高度。觀測帶是「容器高 − offset
          − 底下 70%」，框只有 256 高的話 256−96−179 是負的，等於沒有帶，spy 永遠
          不會觸發 —— 看起來就是分頁點了沒反應。框內捲動給 0。 */}
      <AnchorNav
        variant="horizontal"
        spyHrefs={DOC_SECTIONS.map((s) => `#${s.id}`)}
        spyOffset={0}
        scrollRoot={root}
      >
        {DOC_SECTIONS.map((section) => (
          <AnchorNavItem key={section.id} href={`#${section.id}`}>
            {section.label}
          </AnchorNavItem>
        ))}
      </AnchorNav>

      <div
        ref={setRoot}
        className="flex h-64 flex-col gap-6 overflow-y-auto rounded-md border border-(--fc-hairline) p-5"
      >
        {DOC_SECTIONS.map((section) => (
          <section key={section.id} id={section.id} className="flex flex-col gap-2">
            <h4 className="font-sans text-sm font-bold text-(--fc-page-title)">{section.label}</h4>
            {section.body.map((line) => (
              <p key={line} className="font-sans text-sm text-(--text-secondary)">
                {line}
              </p>
            ))}
          </section>
        ))}
      </div>
    </div>
  );
}

/* --------------------------- 05. 全域指令 ----------------------------------- */

const PALETTE: CommandPaletteGroupData[] = [
  {
    heading: "前往",
    items: [
      { value: "members", label: "成員與權限", description: "名冊、角色矩陣、稽核日誌", icon: UsersRound },
      { value: "billing", label: "用量與帳務", description: "方案、發票與付款方式", icon: ReceiptText },
      { value: "files", label: "檔案管理", description: "雲端硬碟與分享連結", icon: FolderOpen },
    ],
  },
  {
    heading: "動作",
    items: [
      { value: "invite", label: "邀請成員", icon: UserPlus, shortcut: "⌘⇧I" },
      { value: "export", label: "匯出目前的清單", icon: Download, shortcut: "⌘⇧E" },
      { value: "settings", label: "開啟設定", icon: Settings, shortcut: "⌘," },
    ],
  },
];

function CommandPaletteDemo() {
  const [open, setOpen] = React.useState(false);

  return (
    <div className="flex w-full flex-col items-center gap-3">
      <CommandPalette open={open} onOpenChange={setOpen}>
        <CommandPaletteTrigger asChild>
          <Button variant="secondary">
            <Search className="size-4 shrink-0" aria-hidden="true" />
            搜尋或執行指令
            <CommandPaletteKbd>⌘K</CommandPaletteKbd>
          </Button>
        </CommandPaletteTrigger>
        <CommandPaletteContent groups={PALETTE} placeholder="輸入頁面名稱或指令…" />
      </CommandPalette>

      {/* 「前往」跟「動作」分成兩組不是為了整齊：同一個輸入框要同時能帶你去別的
          地方、又能當場做一件事，分組是唯一能讓人分辨這兩者的方式。 */}
      <span className="font-sans text-xs text-(--text-secondary)">
        一個輸入框同時負責「去哪裡」與「做什麼」，靠分組把兩者分開
      </span>
    </div>
  );
}

/* ---------------------------------- Code ------------------------------------ */

const appShellCode = `<div className="flex">
  {/* 柱子：有哪些地方可以去 */}
  <Sidebar collapsed={collapsed}>
    <SidebarHeader>
      <SidebarBrand title="Syncrobotic" />
      <SidebarToggle onClick={() => setCollapsed((c) => !c)} />
    </SidebarHeader>
    <SidebarNav>
      <SidebarSection label="營運">
        {nav.map((item) => <SidebarGroup key={item.label} {...item} active={…} />)}
      </SidebarSection>
    </SidebarNav>
    <SidebarUser name="阮亭安" role="管理員" />
  </Sidebar>

  <div className="flex min-w-0 flex-1 flex-col">
    {/* 橫桿：只放跨頁面的東西 */}
    <TopBar className="justify-between">
      <TopBarGroup><TopBarTitle>{active}</TopBarTitle></TopBarGroup>
      <TopBarGroup>
        <TopBarIconButton aria-label="搜尋"><Search /></TopBarIconButton>
        <TopBarIconButton aria-label="通知"><Bell /></TopBarIconButton>
      </TopBarGroup>
    </TopBar>

    {/* 內容：麵包屑說走到第幾層 */}
    <div className="p-6">
      <Breadcrumb>…</Breadcrumb>
    </div>
  </div>
</div>`;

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

const tabbedPageCode = `<Tabs value={view} onValueChange={setView} className="flex flex-col gap-4">
  {/* 窄螢幕讓這一排自己橫捲，不換行也不把頁面推寬 */}
  <div className="-mx-6 overflow-x-auto px-6 sm:mx-0 sm:px-0">
    <TabsList variant="capsule" className="w-fit">
      {views.map((v) => <TabsTrigger key={v.value} value={v.value}>{v.tab}</TabsTrigger>)}
    </TabsList>
  </div>

  {/* 標題在切換器「之下」：它說的是你現在看的是哪一份 */}
  <h1>{current.title}</h1>

  {views.map((v) => (
    <TabsContent key={v.value} value={v.value}>…</TabsContent>
  ))}
</Tabs>`;

const onPageNavCode = `{/* 整頁捲動時不用傳 scrollRoot；這裡是框裡的一塊，所以要指定 */}
<AnchorNav
  variant="horizontal"
  spyHrefs={sections.map((s) => \`#\${s.id}\`)}
  {/* 預設 96 是給整頁留頂欄的；框內捲動要給 0，否則觀測帶會是負的 */}
  spyOffset={0}
  scrollRoot={root}
>
  {sections.map((s) => (
    <AnchorNavItem key={s.id} href={\`#\${s.id}\`}>{s.label}</AnchorNavItem>
  ))}
</AnchorNav>

<div ref={setRoot} className="overflow-y-auto">
  {sections.map((s) => <section key={s.id} id={s.id}>…</section>)}
</div>`;

const commandPaletteCode = `const groups = [
  // 分組是唯一能讓人分辨「去哪裡」與「做什麼」的方式
  { heading: "前往", items: [{ value: "members", label: "成員與權限", icon: UsersRound }, …] },
  { heading: "動作", items: [{ value: "invite", label: "邀請成員", shortcut: "⌘⇧I" }, …] },
];

<CommandPalette open={open} onOpenChange={setOpen}>
  <CommandPaletteTrigger asChild>
    <Button variant="secondary">
      搜尋或執行指令
      <CommandPaletteKbd>⌘K</CommandPaletteKbd>
    </Button>
  </CommandPaletteTrigger>
  <CommandPaletteContent groups={groups} placeholder="輸入頁面名稱或指令…" />
</CommandPalette>`;

/* ---------------------------------- Page ------------------------------------ */

export default function NavigationPatternPage() {
  const { label, blurb } = patternPage("navigation");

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
            <div id="app-shell" className="scroll-mt-24">
              <ShowcaseSection
                title="01. App Shell"
                uses={["Sidebar", "Top Bar", "Breadcrumbs"]}
                code={appShellCode}
                codeFooter="三個都在說位置，但問的不是同一個問題：柱子說有哪些地方可以去，橫桿說這個帳號能做什麼，麵包屑說你走到了第幾層。柱子收起來時內容區自己變寬，不是蓋上去 —— 蓋上去就會擋住它旁邊的東西。"
                previewClassName="sm:grid-cols-1"
              >
                <PreviewPanel className="items-start p-6">
                  <AppShellDemo />
                </PreviewPanel>
              </ShowcaseSection>
            </div>
          </Reveal>

          <Reveal>
            <div id="page-header" className="scroll-mt-24">
              <ShowcaseSection
                title="02. Page Header"
                uses={["Breadcrumbs", "Badge", "Button", "Dropdown"]}
                code={pageHeaderCode}
                codeFooter="骨架說你在哪一層，抬頭說這一頁是什麼、以及你在這裡能做什麼。主要動作只留一顆，其餘收進選單 —— 並排三顆以上，使用者得先讀完才知道哪顆是這一頁要他做的事。"
                previewClassName="sm:grid-cols-1"
              >
                <PreviewPanel className="min-h-0 items-start py-8">
                  <PageHeaderDemo />
                </PreviewPanel>
              </ShowcaseSection>
            </div>
          </Reveal>

          <Reveal>
            <div id="tabbed-page" className="scroll-mt-24">
              <ShowcaseSection
                title="03. Tabbed Page"
                uses={["Tabs", "Card", "Badge"]}
                code={tabbedPageCode}
                codeFooter="切換器在標題之上，標題跟著分頁換 —— 標題說的是「你現在看的是哪一份」，所以得站在切換器下面。七個範本的骨架都是這一塊：同一個對象的不同面，不是不同的頁面。"
                previewClassName="sm:grid-cols-1"
              >
                <PreviewPanel className="min-h-0 items-start py-8">
                  <TabbedPageDemo />
                </PreviewPanel>
              </ShowcaseSection>
            </div>
          </Reveal>

          <Reveal>
            <div id="on-page-nav" className="scroll-mt-24">
              <ShowcaseSection
                title="04. On-page Navigation"
                uses={["Anchor Nav"]}
                code={onPageNavCode}
                codeFooter="一頁長到要捲好幾個畫面時，上面那排就是這一頁的目錄：點了會跳過去，捲動時反過來高亮你現在停在哪一段。捲動偵測要知道誰在捲 —— 整頁捲的話不用傳 scrollRoot，框裡的一塊則一定要。"
                previewClassName="sm:grid-cols-1"
              >
                <PreviewPanel className="min-h-0 items-start py-8">
                  <OnPageNavDemo />
                </PreviewPanel>
              </ShowcaseSection>
            </div>
          </Reveal>

          <Reveal>
            <div id="command-palette" className="scroll-mt-24">
              <ShowcaseSection
                title="05. Command Palette"
                uses={["Command Palette", "Button"]}
                code={commandPaletteCode}
                codeFooter="⌘K 是給已經知道自己要去哪裡的人用的捷徑，不是取代側邊欄。一個輸入框同時負責「去哪裡」與「做什麼」，分組是唯一能讓人分辨這兩者的方式，而快捷鍵寫在項目右邊，用過幾次就不必再開這個框了。"
                previewClassName="sm:grid-cols-1"
              >
                <PreviewPanel>
                  <CommandPaletteDemo />
                </PreviewPanel>
              </ShowcaseSection>
            </div>
          </Reveal>
        </div>
      </BrandScope>
    </div>
  );
}
