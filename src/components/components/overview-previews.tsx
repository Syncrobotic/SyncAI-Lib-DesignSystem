"use client";

/* Alert、Accordion、Statistic 這些在模組層呼叫 React.createContext，而
 * createContext 在 server component 裡會直接丟錯。預覽本身沒有互動，
 * 這條界線純粹是為了讓這些元件可以被匯入。
 *
 * 界線也決定了這個檔案怎麼對外：底下那張表沒有匯出。server component 跨界
 * 拿到的只是 client reference，讀 PREVIEWS[label] 會是 undefined，而且不會
 * 報錯 —— 44 張卡會安安靜靜地全部掉到預設的替代圖上。只有元件過得了界，所以
 * 對外的是 <ComponentPreview>。 */

import * as React from "react";
import { Activity, Boxes, Home, Plus, Search, Settings, Share2, Trash2, ZoomIn, ZoomOut } from "lucide-react";

import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/registry/syncai/ui/accordion";
import { Alert, AlertBody, AlertDescription, AlertIcon, AlertMain, AlertTitle } from "@/registry/syncai/ui/alert";
import { AnchorNav, AnchorNavItem } from "@/registry/syncai/ui/anchor-nav";
import { Avatar, AvatarGroup } from "@/registry/syncai/ui/avatar";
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
import { Calendar } from "@/registry/syncai/ui/calendar";
import { Card, CardDescription, CardHeader, CardTitle } from "@/registry/syncai/ui/card";
import { Checkbox } from "@/registry/syncai/ui/checkbox";
import { Combobox } from "@/registry/syncai/ui/combobox";
import { CommandPaletteSurface } from "@/registry/syncai/ui/command-palette";
import { DatePicker } from "@/registry/syncai/ui/date-picker";
import { Chip, chipVariants } from "@/registry/syncai/ui/chip";
import { SearchInput } from "@/registry/syncai/ui/search-input";
import { DescriptionItem, DescriptionDetails, DescriptionList, DescriptionTerm } from "@/registry/syncai/ui/description-list";
import { DialogFooter, DialogSurface, DialogHeader, DialogTitle } from "@/registry/syncai/ui/dialog";
import { Banner } from "@/registry/syncai/ui/banner";
import { Meter } from "@/registry/syncai/ui/meter";
import { ShareBar } from "@/registry/syncai/ui/share-bar";
import { BarList } from "@/registry/syncai/ui/bar-list";
import { Marker, MarkerRow } from "@/registry/syncai/ui/marker";
import { LoadMore } from "@/registry/syncai/ui/load-more";
import { MetaPill, PageHeader } from "@/registry/syncai/ui/page-header";
import { SectionHeader } from "@/registry/syncai/ui/section-header";
import { ThemeToggle } from "@/registry/syncai/ui/theme-toggle";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/registry/syncai/ui/collapsible";
import {
  NavigationMenu,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from "@/registry/syncai/ui/navigation-menu";
import { Reveal } from "@/registry/syncai/ui/reveal";
import { Divider } from "@/registry/syncai/ui/divider";
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from "@/registry/syncai/ui/resizable";
import { ScrollArea } from "@/registry/syncai/ui/scroll-area";
import { Code } from "@/registry/syncai/ui/code";
import { Alarm } from "@/registry/syncai/ui/alarm";
import { GroupedList, GroupedListRow, GroupedListSection, GroupedListStatus } from "@/registry/syncai/ui/grouped-list";
import { Item, ItemContent, ItemDescription, ItemMedia, ItemTitle } from "@/registry/syncai/ui/item";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/registry/syncai/ui/input-otp";
import { PhoneInput } from "@/registry/syncai/ui/phone-input";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/registry/syncai/ui/input-group";
import { IconTile } from "@/registry/syncai/ui/icon-tile";
import { Kbd, KbdGroup } from "@/registry/syncai/ui/kbd";
import { StatusGlyph } from "@/registry/syncai/ui/status-glyph";
import { InlineStatus } from "@/registry/syncai/ui/inline-status";
import { ResponsiveTable } from "@/registry/syncai/ui/responsive-table";
import { Sortable, SortableHandle, SortableItem, SortablePosition } from "@/registry/syncai/ui/sortable";
import { TierBadge } from "@/registry/syncai/ui/tier-badge";
import { CopyButton } from "@/registry/syncai/ui/copy-button";
import { ButtonGroup, ButtonGroupText } from "@/registry/syncai/ui/button-group";
import { Toggle, ToggleGroup, ToggleGroupItem } from "@/registry/syncai/ui/toggle";
import { EmptyState } from "@/registry/syncai/ui/empty-state";
import { Field } from "@/registry/syncai/ui/field";
import { FileUploadButton } from "@/registry/syncai/ui/file-upload";
import { Input } from "@/registry/syncai/ui/input";
import { List, ListItem, ListItemContent, ListItemTitle, ListItemDescription } from "@/registry/syncai/ui/list";
import { OrbitalSpinner } from "@/registry/syncai/ui/loading-overlay";
import { Pagination, PaginationContent, PaginationItem, PaginationLink } from "@/registry/syncai/ui/pagination";
import { menuItemClass, menuSeparatorClass, menuSurfaceClass } from "@/registry/syncai/ui/menu";
import { Progress } from "@/registry/syncai/ui/progress";
import { Spinner } from "@/registry/syncai/ui/spinner";
import {
  NotificationCard,
  NotificationCardDescription,
  NotificationCardHeader,
  NotificationCardTitle,
  NotificationNew,
} from "@/registry/syncai/ui/notification-center";
import { RadioGroup, RadioGroupItem } from "@/registry/syncai/ui/radio-group";
import { Select, SelectTrigger, SelectValue } from "@/registry/syncai/ui/select";
import { Skeleton } from "@/registry/syncai/ui/skeleton";
import { Slider } from "@/registry/syncai/ui/slider";
import { Statistic, StatisticLabel, StatisticValue } from "@/registry/syncai/ui/statistic";
import { Stepper, StepperContent, StepperItem, StepperTitle } from "@/registry/syncai/ui/stepper";
import { Switch } from "@/registry/syncai/ui/switch";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/registry/syncai/ui/table";
import { Tabs, TabsList, TabsTrigger } from "@/registry/syncai/ui/tabs";
import { Timeline, TimelineContent, TimelineItem, TimelineTitle } from "@/registry/syncai/ui/timeline";
import { TreeView } from "@/registry/syncai/ui/tree-view";
import { AllOrSomeField } from "@/registry/syncai/ui/all-or-some-field";
import { ChoiceField } from "@/registry/syncai/ui/choice-field";
import { ChipGroup } from "@/registry/syncai/ui/chip-group";
import { QuotaField } from "@/registry/syncai/ui/quota-field";
import { useCardActive } from "@/components/components/card-active";
import { cn } from "@/lib/utils";

/* ---------------------------------------------------------------------------
 * 總覽頁每張卡片中央那一個元件。
 *
 * 規則只有一條：預設型態，一個就好。不放變體、不放狀態矩陣 —— 那些是元件頁
 * 自己的事，總覽頁要回答的是「這個系統裡有什麼」，而不是「它能長成幾種樣子」。
 *
 * 預覽一律不可互動（卡片本身是連結，點哪裡都該進元件頁），所以這裡只管長相。
 *
 * 有幾個元件在一張 224 寬的卡裡放不進原尺寸，或者根本不在版面裡 —— 浮層會
 * portal 到 body、Sidebar 和 Top Bar 是整頁寬。那些用的是元件自己提供的靜態
 * 零件（DialogSurface standalone、menuSurfaceClass、OrbitalSpinner），或是把
 * 真的元件縮進框裡；沒有任何一張是重畫的仿品。唯一的例外標在各自的註解上。
 * ------------------------------------------------------------------------- */

/** 比卡片寬的元件縮進來看。寬度照原尺寸給，再整個縮小 —— 直接把元件壓窄會
 *  觸發它自己的 RWD，看到的就不是預設型態了。 */
function Shrink({ className, children }: { className: string; children: React.ReactNode }) {
  return <div className={cn("max-w-full origin-center", className)}>{children}</div>;
}

const treeData = [
  {
    id: "src",
    label: "src",
    type: "folder" as const,
    children: [
      { id: "a", label: "index.tsx", type: "file" as const },
      { id: "b", label: "utils.ts", type: "file" as const },
    ],
  },
];

/* 有些元件靜止的時候看不出它是做什麼的 —— 一個關著的開關跟一張貼紙沒兩樣。
 * 這些寫成函式，吃卡片的 active（指標或鍵盤焦點在卡上）。切換的是元件自己的
 * prop，動畫是元件本來就有的那一條，這裡沒有另外畫。 */
type Preview = React.ReactNode | ((active: boolean) => React.ReactNode);

const PREVIEWS: Record<string, Preview> = {
  /* ------------------------------- 基礎元素 ------------------------------- */
  Button: <Button>Button</Button>,
  Badge: <Badge>Badge</Badge>,
  Chip: <Chip>Chip</Chip>,
  Divider: (
    <div className="w-32">
      <Divider />
    </div>
  ),
  "Scroll Area": (
    <ScrollArea tabIndex={-1} className="h-20 w-40 rounded-sm border border-(--divider-color)" viewportClassName="px-2">
      {["Waypoint reached", "Battery 64 %", "Door 3 opened", "Obstacle cleared", "Lift called"].map((line) => (
        <p key={line} className="py-1 font-sans text-xs text-(--text-secondary)">
          {line}
        </p>
      ))}
    </ScrollArea>
  ),
  Resizable: (
    <div className="h-20 w-44 overflow-hidden rounded-sm border border-(--divider-color)">
      <ResizablePanelGroup>
        <ResizablePanel defaultSize={40}>
          <span className="flex size-full items-center justify-center font-sans text-xs text-(--text-secondary)">清單</span>
        </ResizablePanel>
        <ResizableHandle withHandle disabled />
        <ResizablePanel>
          <span className="flex size-full items-center justify-center font-sans text-xs text-(--text-secondary)">地圖</span>
        </ResizablePanel>
      </ResizablePanelGroup>
    </div>
  ),
  Skeleton: (
    <div className="flex w-32 flex-col gap-2">
      <Skeleton className="h-3 w-full" />
      <Skeleton className="h-3 w-2/3" />
    </div>
  ),
  Avatar: (
    <AvatarGroup>
      <Avatar initials="AC" />
      <Avatar initials="BL" />
      <Avatar initials="CW" />
    </AvatarGroup>
  ),
  Spinner: <Spinner size="xl" />,

  /* ------------------------------- 表單輸入 ------------------------------- */
  Input: <Input placeholder="Placeholder" className="w-40" />,
  "Input OTP": (
    <InputOTP maxLength={4} value="48" disabled aria-label="驗證碼" tabIndex={-1}>
      <InputOTPGroup>
        {[0, 1, 2, 3].map((i) => (
          <InputOTPSlot key={i} index={i} className="size-9 text-[16px]" />
        ))}
      </InputOTPGroup>
    </InputOTP>
  ),
  "Phone Input": <PhoneInput readOnly value="+886912345678" className="w-48" aria-label="電話" />,
  "Inline Edit": (
    <span className="pointer-events-none rounded-sm bg-(--fill-muted) px-1 py-1 font-sans text-[16px]/6 font-bold text-(--text-primary)" aria-hidden="true">
      Patrol route A
    </span>
  ),
  "Input Group": (
    <InputGroup className="w-40">
      <InputGroupInput aria-label="距離" defaultValue="120" tabIndex={-1} />
      <InputGroupAddon>m</InputGroupAddon>
    </InputGroup>
  ),
  /* 280×296 的月曆縮到 0.45。scale 不改版面佔位，所以外框先量好縮後的
     尺寸，月曆從左上角縮進去，卡片才不會被原尺寸撐破。 */
  Calendar: (
    <div className="pointer-events-none relative h-[133px] w-[126px]" aria-hidden="true">
      <div className="absolute top-0 left-0 origin-top-left scale-[0.45]">
        <Calendar mode="single" defaultMonth={new Date(2026, 11, 1)} selected={new Date(2026, 11, 15)} />
      </div>
    </div>
  ),
  Field: (
    <Field id="overview-field" label="Robot name" required hint="Shown on the fleet map." className="w-40">
      <Input id="overview-field" placeholder="Atlas-07" aria-describedby="overview-field-help" />
    </Field>
  ),
  Select: (
    // 選單會 portal，關著的 trigger 才是這個元件的預設型態。
    <Select>
      <SelectTrigger className="w-40">
        <SelectValue placeholder="Select" />
      </SelectTrigger>
    </Select>
  ),
  Combobox: (
    <Combobox
      className="w-40"
      placeholder="Combobox"
      options={[
        { value: "a", label: "Alpha" },
        { value: "b", label: "Beta" },
      ]}
    />
  ),
  Checkbox: (active: boolean) => (
    <div className="flex items-center gap-2">
      <Checkbox checked={active} />
      <span className="font-sans text-sm text-(--fc-body)">Checkbox</span>
    </div>
  ),
  Radio: (active: boolean) => (
    <RadioGroup value={active ? "b" : "a"} className="flex flex-col gap-2">
      <label className="flex items-center gap-2 font-sans text-sm text-(--fc-body)">
        <RadioGroupItem value="a" />
        每月
      </label>
      <label className="flex items-center gap-2 font-sans text-sm text-(--fc-body)">
        <RadioGroupItem value="b" />
        每年
      </label>
    </RadioGroup>
  ),
  Switch: (active: boolean) => <Switch checked={active} />,
  Toggle: (active: boolean) => (
    <Toggle pressed={active}>
      <Boxes />
      Boxes
    </Toggle>
  ),
  Kbd: (
    <KbdGroup>
      <Kbd>⌘</Kbd>
      <Kbd>K</Kbd>
    </KbdGroup>
  ),
  Code: <Code>robot-7F3A</Code>,
  "Status Glyph": (
    <div className="flex items-center gap-3">
      <StatusGlyph status="active" />
      <StatusGlyph status="warning" />
      <StatusGlyph status="danger" />
      <StatusGlyph status="offline" />
    </div>
  ),
  "Inline Status": (
    <div className="flex flex-col gap-2">
      <InlineStatus status="active">Active</InlineStatus>
      <InlineStatus status="warning">Warning</InlineStatus>
      <InlineStatus status="danger">Critical</InlineStatus>
    </div>
  ),
  "Tier Badge": (
    <div className="flex flex-col items-start gap-2">
      <TierBadge tier="T0" />
      <TierBadge tier="T1" />
      <TierBadge tier="T3" />
    </div>
  ),
  "Copy Button": <CopyButton value="RBT-7F3A-2026" tabIndex={-1} />,
  "Button Group": (
    <ButtonGroup aria-label="Zoom">
      <Button variant="secondary" size="icon" className="size-8" tabIndex={-1} aria-label="Zoom out">
        <ZoomOut />
      </Button>
      <ButtonGroupText>100%</ButtonGroupText>
      <Button variant="secondary" size="icon" className="size-8" tabIndex={-1} aria-label="Zoom in">
        <ZoomIn />
      </Button>
    </ButtonGroup>
  ),
  "Code Block": (
    <div className="w-48 overflow-hidden rounded-md border border-(--code-block-border) bg-(--code-block-bg) font-mono text-[11px]/[18px] text-[#c7bfff] shadow-e2">
      <div className="flex gap-1.5 border-b border-white/10 bg-white/5 px-3 py-2">
        <span className="size-2 rounded-full bg-[#ff5f56]" />
        <span className="size-2 rounded-full bg-[#ffbd2e]" />
        <span className="size-2 rounded-full bg-[#27c93f]" />
      </div>
      <pre className="px-3 py-2">{"robot:\n  id: 7F3A\n  zone: A-12"}</pre>
    </div>
  ),
  "Icon Tile": (
    <IconTile dot>
      <Activity />
    </IconTile>
  ),
  Slider: (active: boolean) => (
    <div className="w-36">
      <Slider value={[active ? 88 : 42]} />
    </div>
  ),
  DatePicker: (
    <div className="w-40">
      <DatePicker />
    </div>
  ),
  "File Upload": <FileUploadButton variant="secondary">Choose file</FileUploadButton>,

  /* ------------------------------- 資料展示 ------------------------------- */
  Table: (
    <Shrink className="w-[240px] scale-90">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Name</TableHead>
            <TableHead>Role</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow>
            <TableCell>Ava</TableCell>
            <TableCell>Owner</TableCell>
          </TableRow>
        </TableBody>
      </Table>
    </Shrink>
  ),
  "Data Grid": (
    <Shrink className="w-[240px] scale-90">
      <Table bordered>
        <TableHeader>
          <TableRow>
            <TableHead>ID</TableHead>
            <TableHead>Status</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow>
            <TableCell>#1041</TableCell>
            <TableCell>
              <Badge variant="success" tone="soft" size="sm">
                Paid
              </Badge>
            </TableCell>
          </TableRow>
        </TableBody>
      </Table>
    </Shrink>
  ),
  List: (
    <div className="w-44">
      <List>
        <ListItem>
          <ListItemContent>
            <ListItemTitle>Ava Chen</ListItemTitle>
            <ListItemDescription>Owner</ListItemDescription>
          </ListItemContent>
        </ListItem>
      </List>
    </div>
  ),
  Card: (
    <Shrink className="w-[220px] scale-90">
      <Card>
        <CardHeader>
          <CardTitle>Card</CardTitle>
          <CardDescription>一張內容卡片</CardDescription>
        </CardHeader>
      </Card>
    </Shrink>
  ),
  "Description List": (
    <div className="w-40">
      <DescriptionList>
        <DescriptionItem>
          <DescriptionTerm>方案</DescriptionTerm>
          <DescriptionDetails>Pro</DescriptionDetails>
        </DescriptionItem>
        <DescriptionItem>
          <DescriptionTerm>席次</DescriptionTerm>
          <DescriptionDetails>24</DescriptionDetails>
        </DescriptionItem>
      </DescriptionList>
    </div>
  ),
  Accordion: (active: boolean) => (
    <div className="w-44">
      {/* 靜止時收著、指標過來才展開 —— 收合本來就是這個元件在做的事。 */}
      <Accordion type="single" collapsible value={active ? "a" : ""}>
        <AccordionItem value="a">
          <AccordionTrigger>Accordion</AccordionTrigger>
          <AccordionContent>收納起來的內容。</AccordionContent>
        </AccordionItem>
      </Accordion>
    </div>
  ),
  Collapsible: (active: boolean) => (
    <Collapsible open={active} className="w-44">
      <CollapsibleTrigger tabIndex={-1}>Collapsible</CollapsibleTrigger>
      <CollapsibleContent>收起來的細節。</CollapsibleContent>
    </Collapsible>
  ),
  Reveal: (active: boolean) => (
    <div className="flex w-44 flex-col font-sans text-xs">
      <span className="text-(--text-primary)">儲存失敗</span>
      <Reveal open={active}>
        <span className="block pt-1 text-(--text-secondary)">展開時底下的字一起往下移。</span>
      </Reveal>
      <span className="pt-1 text-(--text-secondary)">下一行</span>
    </div>
  ),
  Meter: <Meter label="Battery" value={24} className="w-44" />,
  "Share Bar": (
    <ShareBar
      className="w-48"
      label="Missions"
      total="750"
      parts={[
        { label: "Patrol", value: 55 },
        { label: "Inspect", value: 25 },
        { label: "Escort", value: 20 },
      ]}
    />
  ),
  "Bar List": (
    <BarList
      className="w-44"
      size="compact"
      items={[
        { label: "Person", value: 48 },
        { label: "Vehicle", value: 29 },
        { label: "Robot", value: 17 },
      ]}
    />
  ),
  Marker: (
    <div className="flex w-52 flex-col">
      <Marker status="unread">New</Marker>
      <MarkerRow status="warning" title="Obstacle" detail="Rerouting" time="22:11" />
    </div>
  ),
  "Choice Field": (
    <div inert className="flex w-52 flex-col">
      <ChoiceField label="Patrolling" trailing={5} control={<Checkbox checked />} />
      <ChoiceField label="Docked" trailing={2} control={<Checkbox />} />
      <ChoiceField label="Offline" trailing={1} control={<Checkbox />} />
    </div>
  ),
  "All or Some Field": (
    <div inert className="w-52">
      <AllOrSomeField
        legend="Modules"
        options={[]}
        value={null}
        onValueChange={() => {}}
        labels={{ all: "All", allDescription: "", some: "Only these", someDescription: "" }}
      />
    </div>
  ),
  "Quota Field": (
    <div inert className="w-52">
      <QuotaField legend="Seats" value={5} onValueChange={() => {}} labels={{ unlimitedDescription: "" }} />
    </div>
  ),
  Questionnaire: (
    <div inert className="flex w-52 flex-col gap-3">
      <div className="flex justify-between font-sans text-[11px] text-(--text-secondary)">
        <span>Question 1 of 4</span>
        <span>25 %</span>
      </div>
      <Progress value={25} size="sm" aria-label="Progress" />
      <span className="font-sans text-[14px] font-bold text-(--text-primary)">Which area are you patrolling?</span>
      <ToggleGroup type="single" variant="spaced" value="4" aria-label="Route" className="gap-1.5">
        {[1, 2, 3, 4, 5].map((n) => (
          <ToggleGroupItem key={n} value={String(n)} className="size-8 text-[12px]">
            {n}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
    </div>
  ),
  "Item Strip": (
    <div inert className="flex w-52 flex-col gap-2">
      <span className="text-center font-sans text-[13px] font-bold text-(--text-primary)">Question 4 / 12</span>
      <div className="flex items-center gap-0.5">
        {Array.from({ length: 12 }, (_, i) => (
          <span
            key={i}
            className={cn(
              "flex-1 rounded-full",
              i === 3
                ? "h-3 bg-(--text-primary)"
                : cn("h-2", i < 5 ? (i === 2 ? "bg-(--semantic-warning)" : "bg-(--semantic-success)") : "bg-(--progress-track)"),
            )}
          />
        ))}
      </div>
    </div>
  ),
  "Chip Group": (
    <div inert className="w-52">
      <ChipGroup
        aria-label="Event type"
        options={[
          { value: "all", label: "All", count: 67 },
          { value: "detection", label: "Detection", count: 42 },
          { value: "tracking", label: "Tracking", count: 18 },
        ]}
        value="detection"
      />
    </div>
  ),
  Facets: (
    <div inert className="flex w-52 flex-col">
      <span className="px-3 pb-1 font-sans text-[12px]/[18px] font-bold tracking-[1.1px] text-(--text-secondary) uppercase">
        Site
      </span>
      <ChoiceField label="North campus" trailing={12} control={<Checkbox checked />} />
      <ChoiceField label="South campus" trailing={8} control={<Checkbox />} />
    </div>
  ),
  Filters: (
    <div inert className="flex w-56 flex-wrap items-center gap-2">
      <span className={cn(chipVariants({ variant: "secondary", size: "sm" }))}>Battery is below 20%</span>
      <Button variant="secondary" size="sm">
        <Plus aria-hidden="true" />
        Filter
      </Button>
    </div>
  ),
  "Filter Form": (
    <div inert className="flex w-52 flex-col gap-2">
      <SearchInput aria-label="Search robots" value="north gate" onValueChange={() => {}} />
      <Code className="self-start text-[12px]">/robots?q=north+gate</Code>
    </div>
  ),
  Form: (
    <div inert className="flex w-44 flex-col gap-3">
      <Field id="overview-form" label="Mission name" required error="Use at least 3 characters.">
        <Input id="overview-form" inputSize="sm" value="N" readOnly aria-invalid aria-describedby="overview-form-help" />
      </Field>
    </div>
  ),
  "Page Header": (
    <Shrink className="w-[280px] scale-[0.8]">
      <PageHeader
        as="h2"
        title="Robot 7F3A"
        description="Assigned to Zone B."
        meta={<MetaPill>1,284 missions</MetaPill>}
      />
    </Shrink>
  ),
  "Section Header": <SectionHeader className="w-52" level="surface" title="Robots" count={1284} line />,
  "Theme Toggle": <ThemeToggle value="system" onValueChange={() => {}} />,
  "Load More": <LoadMore shown={12} total={53} step={12} onLoadMore={() => {}} tabIndex={-1} />,
  Chart: (
    // 真的 recharts 畫在這裡要帶 ResponsiveContainer 與量測，一張 224 的卡上
    // 量出來是 0 高。這一張是唯一的仿品：用 Statistic 的走勢語彙畫一條靜態
    // 折線，實際的 ChartContainer 請看元件頁。
    <svg viewBox="0 0 120 48" className="w-36 text-(--brand-active)" aria-hidden="true">
      <polyline
        points="2,38 22,28 42,32 62,16 82,22 102,6 118,11"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  ),
  Statistic: (
    <div className="w-40">
      <Statistic>
        <StatisticLabel>Conversion</StatisticLabel>
        <StatisticValue value="18.2" suffix="%" />
      </Statistic>
    </div>
  ),
  Timeline: (
    <div className="w-40">
      {/* 一個節點就夠：兩個的高度是卡片的一倍半，而總覽要看的是「它長這樣」。 */}
      <Timeline>
        <TimelineItem size="compact">
          <TimelineContent>
            <TimelineTitle>已出貨</TimelineTitle>
          </TimelineContent>
        </TimelineItem>
      </Timeline>
    </div>
  ),
  "Tree View": (
    <div className="w-40">
      <TreeView data={treeData} defaultExpandedIds={["src"]} />
    </div>
  ),
  "Empty State": (
    <Shrink className="w-[220px] scale-90">
      <EmptyState size="sm" icon={<Search />} title="沒有結果" />
    </Shrink>
  ),
  Progress: (active: boolean) => (
    <div className="w-36">
      <Progress value={active ? 92 : 38} />
    </div>
  ),

  /* --------------------------------- 導航 --------------------------------- */
  Tabs: (active: boolean) => (
    <Tabs value={active ? "b" : "a"}>
      <TabsList>
        <TabsTrigger value="a">Overview</TabsTrigger>
        <TabsTrigger value="b">Usage</TabsTrigger>
      </TabsList>
    </Tabs>
  ),
  Breadcrumbs: (
    <Breadcrumb>
      <BreadcrumbList>
        <BreadcrumbItem>
          <BreadcrumbLink href="#">Home</BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem>
          <BreadcrumbPage>Docs</BreadcrumbPage>
        </BreadcrumbItem>
      </BreadcrumbList>
    </Breadcrumb>
  ),
  Pagination: (
    <Pagination>
      <PaginationContent>
        <PaginationItem>
          <PaginationLink isActive>
            1
          </PaginationLink>
        </PaginationItem>
        <PaginationItem>
          <PaginationLink>2</PaginationLink>
        </PaginationItem>
        <PaginationItem>
          <PaginationLink>3</PaginationLink>
        </PaginationItem>
      </PaginationContent>
    </Pagination>
  ),
  Stepper: (
    // 直向、status 掛在 item 上。橫排在 222 寬裡會把標題疊在一起，而另外放一個
    // StepperIndicator 會多出一個空格子 —— item 自己就會畫指示器。
    <div className="w-40">
      <Stepper orientation="vertical">
        <StepperItem step={1} status="completed" orientation="vertical">
          <StepperContent>
            <StepperTitle>選方案</StepperTitle>
          </StepperContent>
        </StepperItem>
        <StepperItem step={2} status="current" orientation="vertical">
          <StepperContent>
            <StepperTitle>付款</StepperTitle>
          </StepperContent>
        </StepperItem>
      </Stepper>
    </div>
  ),
  Sidebar: (
    // 整頁高的導覽軌，縮成一張縮圖看它的形狀。
    <div className="flex w-40 flex-col gap-2 rounded-lg border border-(--fc-hairline) bg-(--bg-surface) p-3">
      <div className="flex items-center gap-2 font-sans text-xs font-bold text-(--fc-brand-ink)">
        <Home className="size-3.5" aria-hidden="true" />
        總覽
      </div>
      <div className="flex items-center gap-2 font-sans text-xs text-(--text-secondary)">
        <Settings className="size-3.5" aria-hidden="true" />
        設定
      </div>
      <div className="flex items-center gap-2 font-sans text-xs text-(--text-secondary)">
        <Share2 className="size-3.5" aria-hidden="true" />
        分享
      </div>
    </div>
  ),
  Dropdown: (
    <div className={cn(menuSurfaceClass, "w-36 p-1")}>
      <div className={menuItemClass}>重新命名</div>
      <div className={menuSeparatorClass} />
      <div className={menuItemClass}>複製連結</div>
    </div>
  ),
  "Context Menu": (
    <div className={cn(menuSurfaceClass, "w-36 p-1")}>
      <div className={menuItemClass}>
        Edit
        <Kbd className="ml-auto">E</Kbd>
      </div>
      <div className={menuItemClass}>
        Copy ID
        <Kbd className="ml-auto">C</Kbd>
      </div>
    </div>
  ),
  Menu: (
    <div className={cn(menuSurfaceClass, "w-36 p-1")}>
      <div className={menuItemClass}>
        <Share2 className="size-4" aria-hidden="true" />
        分享
      </div>
      <div className={menuItemClass}>
        <Trash2 className="size-4" aria-hidden="true" />
        刪除
      </div>
    </div>
  ),
  "Anchor Nav": (
    <div className="w-36">
      <AnchorNav>
        <AnchorNavItem href="#a" active>
          安裝
        </AnchorNavItem>
        <AnchorNavItem href="#b">用法</AnchorNavItem>
      </AnchorNav>
    </div>
  ),
  "Top Bar": (
    <div className="flex w-44 items-center justify-between rounded-lg border border-(--fc-hairline) bg-(--bg-surface) px-3 py-2">
      <span className="font-brand text-xs font-black tracking-[1px] text-(--fc-brand-ink)">SYNCAI</span>
      <div className="flex items-center gap-2 text-(--text-secondary)">
        <Search className="size-3.5" aria-hidden="true" />
        <Avatar initials="AC" size="sm" />
      </div>
    </div>
  ),

  "Navigation Menu": (
    <NavigationMenu viewport={false}>
      <NavigationMenuList>
        <NavigationMenuItem>
          <NavigationMenuTrigger tabIndex={-1} active>
            Robots
          </NavigationMenuTrigger>
        </NavigationMenuItem>
        <NavigationMenuItem>
          <NavigationMenuLink tabIndex={-1}>
            Docs
          </NavigationMenuLink>
        </NavigationMenuItem>
      </NavigationMenuList>
    </NavigationMenu>
  ),

  /* --------------------------------- 反饋 --------------------------------- */
  Dialog: (
    // standalone 就是給這種「不在真的對話框裡」的地方用的。
    <Shrink className="w-[260px] scale-[0.78]">
      <DialogSurface standalone size="sm">
        <DialogHeader>
          <DialogTitle>確認刪除？</DialogTitle>
        </DialogHeader>
      </DialogSurface>
    </Shrink>
  ),
  Popover: (
    <div className={cn(menuSurfaceClass, "w-40 p-3 font-sans text-xs text-(--fc-body)")}>
      貼著某個元素浮出來的一小塊內容。
    </div>
  ),
  Banner: (
    <Shrink className="w-[300px] scale-[0.8]">
      <Banner tone="warning" title="Low battery" description="3 robots returning." />
    </Shrink>
  ),
  "Alert Dialog": (
    <Shrink className="w-[260px] scale-[0.78]">
      <DialogSurface standalone size="sm">
        <DialogHeader className="pr-0">
          <DialogTitle>Delete route?</DialogTitle>
        </DialogHeader>
        <DialogFooter>
          <Button variant="ghost" tabIndex={-1}>
            Keep
          </Button>
          <Button variant="destructive" tabIndex={-1}>
            Delete
          </Button>
        </DialogFooter>
      </DialogSurface>
    </Shrink>
  ),
  "Hover Card": (
    <div className={cn(menuSurfaceClass, "w-40 gap-1 rounded-lg p-3 font-sans")}>
      <p className="text-[13px] font-bold text-(--text-primary)">RBT-07</p>
      <p className="flex items-center gap-1.5 text-[11px] text-(--text-secondary)">
        <StatusGlyph status="active" />
        Active · Mapping
      </p>
    </div>
  ),
  "Route Progress": (
    <div className="relative h-16 w-48 overflow-hidden rounded-sm border border-(--border-divider)">
      <div className="h-[3px] w-3/5 rounded-full bg-linear-to-r from-transparent via-(--progress-fill-from) via-30% to-(--progress-bright) shadow-[0_0_6px_var(--progress-glow-strong)]" />
    </div>
  ),
  Tooltip: (
    <div className="rounded-md bg-(--neutral-900) px-2.5 py-1.5 font-sans text-xs text-white">提示文字</div>
  ),
  Toast: (
    <Shrink className="w-[260px] scale-[0.82]">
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
  Drawer: (
    <div className="flex h-24 w-40 overflow-hidden rounded-lg border border-(--fc-hairline)">
      <div className="flex-1 bg-(--fc-stage)" />
      <div className="w-20 border-l border-(--fc-hairline) bg-(--bg-surface) p-2">
        <div className="mb-2 h-2 w-10 rounded-full bg-(--fc-hairline)" />
        <div className="h-1.5 w-full rounded-full bg-(--fc-hairline)" />
      </div>
    </div>
  ),
  Item: (
    <Shrink className="w-[250px] scale-[0.82]">
      <Item>
        <ItemMedia>
          <Activity />
        </ItemMedia>
        <ItemContent>
          <ItemTitle>Night patrol</ItemTitle>
          <ItemDescription>Every night at 22:00</ItemDescription>
        </ItemContent>
      </Item>
    </Shrink>
  ),
  "Responsive Table": (
    <Shrink className="w-[250px] scale-[0.82]">
      <ResponsiveTable
        label="Robots"
        layout="list"
        rows={[
          { id: "7f3a", name: "Patrol Dog 7F3A", site: "North gate" },
          { id: "2b19", name: "Courier 2B19", site: "Hall B" },
        ]}
        rowKey={(r) => r.id}
        columns={[
          { key: "name", header: "Robot", cell: (r) => r.name },
          { key: "site", header: "Site", cell: (r) => r.site, phone: "meta" },
        ]}
      />
    </Shrink>
  ),
  Sortable: (
    <div inert className="w-52">
      <Sortable value={["Dock A", "North gate", "Hall B"]} onValueChange={() => {}} getId={(w) => w}>
        {["Dock A", "North gate", "Hall B"].map((w) => (
          <SortableItem key={w} id={w}>
            <SortableHandle label={`Move ${w}`} />
            <SortablePosition />
            <span className="truncate text-[13px] font-medium text-(--text-primary)">{w}</span>
          </SortableItem>
        ))}
      </Sortable>
    </div>
  ),
  "Grouped List": (
    <Shrink className="w-[250px] scale-[0.82]">
      <GroupedList>
        <GroupedListSection label="Robots">
          <GroupedListRow title="Patrol Dog 7F3A" trailing={<GroupedListStatus status="active">Online</GroupedListStatus>} />
          <GroupedListRow title="Patrol Dog 9D04" trailing={<GroupedListStatus status="offline">Offline</GroupedListStatus>} />
        </GroupedListSection>
      </GroupedList>
    </Shrink>
  ),
  Alarm: (
    <Shrink className="w-[250px] scale-[0.82]">
      <Alarm severity="critical" time="14:32" title="E-stop on 7F3A" meta="Zone A · Dock 2" />
    </Shrink>
  ),
  "Inline Alert": (
    <Shrink className="w-[250px] scale-[0.82]">
      <Alert variant="info">
        <AlertMain>
          <AlertIcon />
          <AlertBody>
            <AlertTitle>有新版本</AlertTitle>
            <AlertDescription>重新整理即可更新。</AlertDescription>
          </AlertBody>
        </AlertMain>
      </Alert>
    </Shrink>
  ),
  "Command Palette": (
    // 群組標題固定佔 31px（pt-3 pb-1 加一行 10px 字），在這張卡裡放不下，收起來
    // 之後整個清單就裝得進去 —— 不必再關掉它的捲動、也就不會有半列被切掉。
    // 標題收起來之後，最後一列會貼著面板下緣，方角頂著圓角收不乾淨 ——
    // 補回一點下留白，那原本是標題在撐的。
    <Shrink className="w-[200px] [&_[data-slot=command-palette-group]>p]:hidden [&_[data-slot=command-palette-list]]:pb-2">
      <CommandPaletteSurface
        showFooter={false}
        listMaxHeight={64}
        placeholder="輸入指令…"
        groups={[
          { heading: "前往", items: [{ value: "settings", label: "設定", icon: Settings }] },
        ]}
      />
    </Shrink>
  ),
  "Loading Overlay": <OrbitalSpinner />,
  // 面板整個放進 224 的卡太高，所以放的是它的主角：一張未讀的卡。
  "Notification Center": (
    <Shrink className="w-[260px] scale-[0.8]">
      <NotificationCard status="unread">
        <NotificationCardHeader>
          <NotificationCardTitle>Export Successful</NotificationCardTitle>
          <NotificationNew />
        </NotificationCardHeader>
        <NotificationCardDescription>文件已經可以下載了。</NotificationCardDescription>
      </NotificationCard>
    </Shrink>
  ),
};

/**
 * 卡片中央的那一個元件。查不到就畫元件名，並在開發模式喊一聲 —— 空白的卡片
 * 跟「這個元件還沒有預覽」長得一樣，而那是兩件事。
 */
export function ComponentPreview({ label }: { label: string }) {
  const active = useCardActive();
  const entry = PREVIEWS[label];
  const preview = typeof entry === "function" ? entry(active) : entry;

  if (process.env.NODE_ENV === "development" && !entry) {
    console.warn(`[components/overview] 「${label}」沒有預覽，請在 overview-previews.tsx 補一個預設型態。`);
  }

  return preview ?? <span className="font-mono text-xs text-(--text-secondary)">{label}</span>;
}
