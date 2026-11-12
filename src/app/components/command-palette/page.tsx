"use client";

import * as React from "react";
import {
  Bell,
  Download,
  FilePlus2,
  MessageSquareText,
  Monitor,
  Settings,
  ShieldAlert,
  SunMoon,
} from "lucide-react";
import {
  CommandPaletteSurface,
  type CommandPaletteGroupData,
} from "@/registry/syncai/ui/command-palette";
import { BrandScope } from "@/components/components/brand-tabs";
import { PreviewPanel, ShowcaseSection } from "@/components/components/showcase-section";
import { PropsTable } from "@/components/components/props-table";
import { Reveal } from "@/components/motion/reveal";

/* ------------------------------------------------------------------------
 * The file's own commands, verbatim (870:12350 / 870:12568).
 * ---------------------------------------------------------------------- */

const RECENT: CommandPaletteGroupData = {
  heading: "最近使用",
  items: [
    { value: "alerts", label: "警報中心", description: "查看與管理系統警報", icon: ShieldAlert, shortcut: "⌘A" },
    { value: "ai-chat", label: "AI Chat", description: "開啟 AI 對話助手", icon: MessageSquareText, shortcut: "⌘I" },
    { value: "devices", label: "設備管理", description: "管理已連線裝置", icon: Monitor, shortcut: "⌘⇧D" },
    { value: "notifications", label: "通知管理", description: "設定通知偏好與規則", icon: Bell, shortcut: "⌘⇧N" },
  ],
};

const SHORTCUTS: CommandPaletteGroupData = {
  heading: "智慧捷徑",
  items: [
    { value: "new-file", label: "New File", description: "Create a new document", icon: FilePlus2, shortcut: "⌘N" },
    { value: "export", label: "Export", description: "Download current workspace", icon: Download, shortcut: "⌘E" },
    { value: "settings", label: "Open Settings", description: "General application settings", icon: Settings, shortcut: "⌘," },
  ],
};

/* 02 runs the second group under 操作 and adds a row past the cut, which is
   what gives the list something to scroll (870:12612 › 870:12641). */
const OPERATIONS: CommandPaletteGroupData = {
  ...SHORTCUTS,
  heading: "操作",
  items: [
    ...SHORTCUTS.items,
    { value: "theme", label: "切換佈景主題", description: "選擇深色或淺色模式", icon: SunMoon },
  ],
};

const STANDARD_GROUPS = [RECENT, SHORTCUTS];
const SCROLLABLE_GROUPS = [RECENT, OPERATIONS];

/* --------------------------------------- Page ---------------------------------------- */

const standardCode = `const groups = [
  {
    heading: "最近使用",
    items: [
      { value: "alerts", label: "警報中心", description: "查看與管理系統警報", icon: ShieldAlert, shortcut: "⌘A" },
      { value: "ai-chat", label: "AI Chat", description: "開啟 AI 對話助手", icon: MessageSquareText, shortcut: "⌘I" },
      // ...
    ],
  },
  { heading: "智慧捷徑", items: [/* New File, Export, Open Settings */] },
];

{/* 頁面上直接攤開的樣子 */}
<CommandPaletteSurface groups={groups} defaultActiveValue="ai-chat" />

{/* 實際使用：⌘K 開啟的對話框 */}
<CommandPalette open={open} onOpenChange={setOpen}>
  <CommandPaletteTrigger asChild>
    <Button>開啟 Command Palette</Button>
  </CommandPaletteTrigger>
  <CommandPaletteContent groups={groups} />
</CommandPalette>`;

const searchCode = `{/* 2469:418 — 打過字之後：標題裡命中的那幾個字用品牌色標起來，
    頁尾的「N 個指令」換成「N 個結果」 */}
<CommandPaletteSurface groups={groups} defaultQuery="警報" />`;

const scrollableCode = `{/* 2469:568 — 清單固定 320 高，其餘捲動；底緣 8px 漸層代表下面還有 */}
<CommandPaletteSurface
  groups={groups}
  listMaxHeight={320}
  defaultActiveValue="alerts"
/>`;

export default function CommandPalettePage() {
  return (
    <div className="flex flex-col gap-16 pt-8">
      {/* Page header */}
      <Reveal>
        <header className="flex flex-col gap-5">
          <h1 className="font-brand text-[64px]/[1.1] font-black tracking-[2px] text-(--fc-page-title)">Command Palette</h1>
          <p className="text-base leading-[1.6] text-(--fc-body)">
            Command Palette
            是一個全域性的彈窗式指令樞紐，提供極高響應度的模糊搜尋功能，讓專業使用者能快速在頁面間跳轉、執行系統動作、查詢資料或變更全域設定，大幅減少滑鼠移動與層級點擊的認知損耗。
          </p>
        </header>
      </Reveal>

      {/* Brand switcher + the previews it re-themes */}
      <BrandScope>
        <div className="flex flex-col gap-32">
        <Reveal>
          <ShowcaseSection
            title="01. Standard"
            code={standardCode}
            previewClassName="sm:grid-cols-1"
            codeFooter="兩個面板都是活的：打字會篩選、↑↓ 移動選取、Enter 執行，找不到就會換成空狀態。"
          >
            <PreviewPanel className="min-h-0 items-start justify-center py-10">
              <CommandPaletteSurface groups={STANDARD_GROUPS} defaultActiveValue="ai-chat" />
            </PreviewPanel>
            <PreviewPanel dark className="min-h-0 items-start justify-center py-10">
              <CommandPaletteSurface groups={STANDARD_GROUPS} defaultActiveValue="ai-chat" />
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>

        <Reveal>
          <ShowcaseSection
            title="02. Search"
            code={searchCode}
            previewClassName="sm:grid-cols-1"
            codeFooter="標記的範圍跟篩選用的是同一套比對，所以「被標起來的字」永遠就是「讓這一列留下來的字」。被選到的那一列不標記 —— 它整行已經是品牌色了。"
          >
            <PreviewPanel className="min-h-0 items-start justify-center py-10">
              <CommandPaletteSurface groups={STANDARD_GROUPS} defaultQuery="警報" />
            </PreviewPanel>
            <PreviewPanel dark className="min-h-0 items-start justify-center py-10">
              <CommandPaletteSurface groups={STANDARD_GROUPS} defaultQuery="警報" />
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>

        <Reveal>
          <ShowcaseSection
            title="03. Scrollable"
            code={scrollableCode}
            previewClassName="sm:grid-cols-1"
            codeFooter="指令多到一個畫面放不下時，清單固定在 320 高並自行捲動，底緣的漸層表示下面還有。"
          >
            <PreviewPanel className="min-h-0 items-start justify-center py-10">
              <CommandPaletteSurface groups={SCROLLABLE_GROUPS} listMaxHeight={320} defaultActiveValue="alerts" />
            </PreviewPanel>
            <PreviewPanel dark className="min-h-0 items-start justify-center py-10">
              <CommandPaletteSurface groups={SCROLLABLE_GROUPS} listMaxHeight={320} defaultActiveValue="alerts" />
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>
        </div>
      </BrandScope>

      <Reveal>
        <PropsTable of={["CommandPalette", "CommandPaletteSurface", "CommandPaletteContent"]} />
      </Reveal>
    </div>
  );
}
