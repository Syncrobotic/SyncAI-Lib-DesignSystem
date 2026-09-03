"use client";

import { useEffect, useState } from "react";
import { AlertTriangle, Bell, Download, FilePlus2, MessageSquare, Monitor, Search, Settings } from "lucide-react";
import { Button } from "@/registry/syncai/ui/button";
import {
  CommandPalette,
  CommandPaletteContent,
  CommandPaletteTrigger,
  type CommandPaletteGroupData,
} from "@/registry/syncai/ui/command-palette";
import { PreviewPanel, ShowcaseSection } from "@/components/components/showcase-section";
import { Reveal } from "@/components/motion/reveal";
import { cn } from "@/lib/utils";

/* ------------------------------------------------------------------------
 * Shared command data
 *
 * Reproduces the Figma "Command Palette" spec's two groups verbatim —
 * "最近使用" (Recently Used) and "智慧捷徑" (Quick Actions) — so the static
 * mock below and the real, interactive Live Example demonstrate the exact
 * same content.
 * ---------------------------------------------------------------------- */

const commandGroups: CommandPaletteGroupData[] = [
  {
    heading: "最近使用",
    items: [
      { value: "alerts", label: "警報中心", description: "查看與管理系統警報", icon: AlertTriangle, shortcut: "⌘A" },
      { value: "ai-chat", label: "AI Chat", description: "開啟 AI 對話助手", icon: MessageSquare, shortcut: "⌘I" },
      { value: "devices", label: "設備管理", description: "管理已連線裝置", icon: Monitor, shortcut: "⌘⇧D" },
      { value: "notifications", label: "通知管理", description: "設定通知偏好與規則", icon: Bell, shortcut: "⌘⇧N" },
    ],
  },
  {
    heading: "智慧捷徑",
    items: [
      { value: "new-file", label: "New File", description: "Create a new document", icon: FilePlus2, shortcut: "⌘N" },
      { value: "export", label: "Export", description: "Download current workspace", icon: Download, shortcut: "⌘E" },
      { value: "settings", label: "Open Settings", description: "General application settings", icon: Settings, shortcut: "⌘," },
    ],
  },
];

/* ------------------------------------------------------------------------
 * Static surface mocks
 *
 * Radix Dialog always portals `DialogContent` to `document.body`, which
 * would escape the `.light` / `.dark` `PreviewPanel` scope — an "opened"
 * command palette rendered that way would follow the page's global theme
 * instead of the panel it's supposed to be shown in. To faithfully show the
 * Figma spec's permanently-open light + dark surfaces side by side, these
 * mocks reproduce the exact `CommandPaletteContent` visual (same tokens,
 * radius, shadow, groups, active-row treatment) as plain, non-portaled
 * markup that lives inside the panel's DOM subtree. A genuinely interactive
 * palette is demonstrated separately in "02. Live Example" below.
 * ---------------------------------------------------------------------- */

function MockKbd({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded border border-black/5 bg-muted px-1.5 py-0.5 font-sans text-[11px] font-medium text-muted-foreground",
        className,
      )}
      {...props}
    />
  );
}

function MockKeyBadge({ children }: { children: React.ReactNode }) {
  return (
    <span className="flex size-6 shrink-0 items-center justify-center rounded border border-input bg-background font-sans text-[11px] font-semibold text-muted-foreground shadow-[0_1px_1px_0_rgba(0,0,0,0.1)]">
      {children}
    </span>
  );
}

function MockFooter() {
  return (
    <div className="flex h-10 shrink-0 items-center justify-center gap-4 border-t border-border bg-muted/40 font-sans text-[11px] text-muted-foreground">
      <span className="flex items-center gap-1.5">
        <MockKeyBadge>↑</MockKeyBadge>
        <MockKeyBadge>↓</MockKeyBadge>
        導覽
      </span>
      <span className="flex items-center gap-1.5">
        <MockKeyBadge>↵</MockKeyBadge>
        選取
      </span>
      <span className="flex items-center gap-1.5">
        <MockKeyBadge>Esc</MockKeyBadge>
        關閉
      </span>
    </div>
  );
}

function PaletteMock({ activeValue = "ai-chat" }: { activeValue?: string }) {
  return (
    <div className="grid w-full max-w-[600px] overflow-hidden rounded-xl border border-input bg-popover text-popover-foreground shadow-e2">
      <div className="flex h-14 shrink-0 items-center gap-3 px-4">
        <Search className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
        <p className="flex-1 truncate text-left text-[15px] text-muted-foreground">輸入指令或搜尋…</p>
        <MockKbd>⌘K</MockKbd>
      </div>
      <div className="border-t border-border" />
      <div className="py-1">
        {commandGroups.map((group) => (
          <div key={group.heading}>
            <p className="px-4 pt-3 pb-1 text-left font-sans text-[10px] font-bold tracking-[0.5px] text-muted-foreground/70 uppercase">
              {group.heading}
            </p>
            {group.items.map((item) => {
              const active = item.value === activeValue;
              const Icon = item.icon!;
              return (
                <div
                  key={item.value}
                  className={cn("relative flex h-12 w-full items-center gap-3 px-4", active && "bg-primary/[0.15]")}
                >
                  {active ? <span className="absolute inset-y-0 left-0 w-[3px] bg-primary" aria-hidden="true" /> : null}
                  <span
                    className={cn(
                      "flex size-8 shrink-0 items-center justify-center rounded-md",
                      active ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground",
                    )}
                  >
                    <Icon className="size-4" aria-hidden="true" />
                  </span>
                  <span className="flex min-w-0 flex-1 flex-col gap-1 text-left">
                    <span className={cn("truncate text-sm", active ? "font-bold text-primary" : "font-medium text-foreground")}>
                      {item.label}
                    </span>
                    <span className="truncate text-[10px] text-muted-foreground">{item.description}</span>
                  </span>
                  <MockKbd className={active ? "border-transparent bg-transparent" : undefined}>{item.shortcut}</MockKbd>
                </div>
              );
            })}
          </div>
        ))}
      </div>
      <MockFooter />
    </div>
  );
}

function EmptyStateMock() {
  return (
    <div className="grid w-full max-w-[600px] overflow-hidden rounded-xl border border-input bg-popover text-popover-foreground shadow-e2">
      <div className="flex h-14 shrink-0 items-center gap-3 px-4">
        <Search className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
        <p className="flex-1 truncate text-left text-[15px] text-foreground">量子加密模組</p>
        <MockKbd>⌘K</MockKbd>
      </div>
      <div className="border-t border-border" />
      <p className="px-4 py-10 text-center text-sm text-muted-foreground">沒有找到符合的指令</p>
      <MockFooter />
    </div>
  );
}

/* ----------------------------- 02. Live Example ----------------------------- */

function LiveCommandPaletteDemo({ dark, enableHotkey = false }: { dark?: boolean; enableHotkey?: boolean }) {
  const [open, setOpen] = useState(false);
  const [lastRun, setLastRun] = useState<string | null>(null);

  // A real app mounts exactly one Command Palette, so its global `⌘K` /
  // `Ctrl K` listener is only ever wired once. This page shows the same live
  // demo twice (light + dark panels side by side), so only one instance
  // owns the shortcut — otherwise both would pop open together.
  useEffect(() => {
    if (!enableHotkey) return;
    function handleKeyDown(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setOpen((prev) => !prev);
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [enableHotkey]);

  // Wire each item's `onSelect` to close the palette and surface which
  // command actually ran — demonstrating real end-to-end selection rather
  // than just visual highlighting.
  const liveGroups: CommandPaletteGroupData[] = commandGroups.map((group) => ({
    ...group,
    items: group.items.map((item) => ({
      ...item,
      onSelect: () => {
        setLastRun(item.label);
        setOpen(false);
      },
    })),
  }));

  return (
    <div className="flex flex-col items-center gap-3">
      <CommandPalette open={open} onOpenChange={setOpen}>
        <CommandPaletteTrigger asChild>
          <Button variant="secondary">
            <Search aria-hidden="true" />
            開啟 Command Palette
          </Button>
        </CommandPaletteTrigger>
        <CommandPaletteContent groups={liveGroups} className={cn(dark && "dark")} />
      </CommandPalette>
      <p className="font-sans text-xs text-muted-foreground">
        {enableHotkey ? (
          <>
            點擊按鈕，或按下 <span className="font-bold">⌘K</span> / <span className="font-bold">Ctrl K</span> 開啟
          </>
        ) : (
          "點擊按鈕開啟"
        )}
        {lastRun ? (
          <>
            {" "}
            · 已執行：<span className="font-bold text-foreground">{lastRun}</span>
          </>
        ) : null}
      </p>
    </div>
  );
}

/* --------------------------------------- Page ---------------------------------------- */

export default function CommandPalettePage() {
  return (
    <div className="flex flex-col gap-16 pt-8">
      {/* Page header */}
      <Reveal>
        <header className="flex flex-col gap-5">
          <p className="font-sans text-xs font-bold uppercase tracking-[2.4px] text-(--fc-eyebrow)">
            Components &gt; <span>Command Palette</span>
          </p>
          <h1 className="font-brand text-6xl font-black tracking-[2px] text-(--fc-anchor-grey)">Command Palette</h1>
          <p className="text-base leading-[1.6] text-(--fc-body)">
            Command Palette
            是一個全域的彈窗介面，提供模糊搜尋功能，讓使用者能快速在頁面跳轉、執行動作、查詢資料或變更設定，大幅減少滑鼠移動與層級點擊的時間。
          </p>
        </header>
      </Reveal>

      {/* Showcase sections */}
      <div className="flex flex-col gap-32">
        <Reveal>
          <ShowcaseSection
            title="01. Standard"
            code={`const commandGroups = [\n  {\n    heading: "最近使用",\n    items: [\n      { value: "alerts", label: "警報中心", description: "查看與管理系統警報", icon: AlertTriangle, shortcut: "⌘A" },\n      { value: "ai-chat", label: "AI Chat", description: "開啟 AI 對話助手", icon: MessageSquare, shortcut: "⌘I" },\n      // ...\n    ],\n  },\n  { heading: "智慧捷徑", items: [/* New File, Export, Open Settings */] },\n];\n\n<CommandPalette>\n  <CommandPaletteTrigger asChild>\n    <Button>開啟 Command Palette</Button>\n  </CommandPaletteTrigger>\n  <CommandPaletteContent groups={commandGroups} />\n</CommandPalette>`}
          >
            <PreviewPanel className="min-h-[560px] items-center justify-center">
              <PaletteMock />
            </PreviewPanel>
            <PreviewPanel dark className="min-h-[560px] items-center justify-center">
              <PaletteMock />
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>

        <Reveal>
          <ShowcaseSection
            title="02. Live Example"
            code={`function CommandPaletteDemo() {\n  const [open, setOpen] = useState(false);\n\n  useEffect(() => {\n    function onKeyDown(e: KeyboardEvent) {\n      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {\n        e.preventDefault();\n        setOpen((prev) => !prev);\n      }\n    }\n    window.addEventListener("keydown", onKeyDown);\n    return () => window.removeEventListener("keydown", onKeyDown);\n  }, []);\n\n  return (\n    <CommandPalette open={open} onOpenChange={setOpen}>\n      <CommandPaletteTrigger asChild>\n        <Button>開啟 Command Palette</Button>\n      </CommandPaletteTrigger>\n      <CommandPaletteContent groups={commandGroups} />\n    </CommandPalette>\n  );\n}`}
          >
            <PreviewPanel className="min-h-[240px] items-center justify-center">
              <LiveCommandPaletteDemo enableHotkey />
            </PreviewPanel>
            <PreviewPanel dark className="min-h-[240px] items-center justify-center">
              <LiveCommandPaletteDemo dark />
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>

        <Reveal>
          <ShowcaseSection
            title="03. Empty State"
            code={`// When no item's label or description matches the query, its group is\n// dropped entirely; once every group is empty, CommandPaletteContent\n// renders its emptyMessage instead of the list.\n<CommandPaletteContent\n  groups={commandGroups}\n  emptyMessage="沒有找到符合的指令"\n/>`}
          >
            <PreviewPanel className="min-h-[240px] items-center justify-center">
              <EmptyStateMock />
            </PreviewPanel>
            <PreviewPanel dark className="min-h-[240px] items-center justify-center">
              <EmptyStateMock />
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>
      </div>
    </div>
  );
}
