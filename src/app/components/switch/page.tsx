"use client";

import { Switch } from "@/registry/syncai/ui/switch";
import { PreviewPanel, ShowcaseSection } from "@/components/components/showcase-section";
import { Reveal } from "@/components/motion/reveal";
import { cn } from "@/lib/utils";

const brandTabs = [
  { label: "SYNCROBOTIC", active: true },
  { label: "ORBIE", active: false },
  { label: "LOCALMIND", active: false },
];

/* ------------------------------- 01. Default States ------------------------------- */

function StateRow({
  label,
  invalid,
  ...switchProps
}: { label: string; invalid?: boolean } & React.ComponentProps<typeof Switch>) {
  return (
    <div className="flex w-full items-center justify-between rounded p-4">
      <p
        className={cn(
          "font-sans text-xs font-semibold tracking-[0.6px] uppercase",
          invalid ? "text-destructive" : "text-muted-foreground",
        )}
      >
        {label}
      </p>
      <Switch aria-invalid={invalid || undefined} {...switchProps} />
    </div>
  );
}

function DefaultStatesDemo() {
  return (
    <div className="flex w-full flex-col gap-6">
      <StateRow label="Default On" defaultChecked />
      <StateRow label="Disabled On" defaultChecked disabled />
      <StateRow label="Error On" defaultChecked invalid />
    </div>
  );
}

/* --------------------------------- 02. Label Only --------------------------------- */

function LabelRow({ dark, checked }: { dark?: boolean; checked?: boolean }) {
  return (
    <div
      className={cn(
        "flex w-full items-center justify-between rounded-lg border px-[17px] py-[13px]",
        dark ? "border-white/10 bg-white/5" : "border-border/50 bg-card",
      )}
    >
      <p className="font-sans text-sm text-foreground">顯示所有通知</p>
      <Switch defaultChecked={checked} />
    </div>
  );
}

function LabelOnlyDemo({ dark }: { dark?: boolean }) {
  const states = dark ? [true, false, false] : [true, false, true];
  return (
    <div className="flex w-full flex-col gap-4">
      {states.map((checked, index) => (
        <LabelRow key={index} dark={dark} checked={checked} />
      ))}
    </div>
  );
}

/* ------------------------------ 03. With Description ------------------------------ */

function WithDescriptionDemo({ dark }: { dark?: boolean }) {
  return (
    <div
      className={cn(
        "flex w-full items-center justify-between rounded-lg border p-[21px]",
        dark ? "border-white/5 bg-white/[0.02]" : "border-border/50 bg-card",
      )}
    >
      <div className="flex flex-col gap-1">
        <p className="font-sans text-sm text-foreground">省電模式</p>
        <p className="font-sans text-xs text-muted-foreground">降低背景活動與動態效果以延長續航力</p>
      </div>
      <Switch />
    </div>
  );
}

/* --------------------------- 04. Multi-line Description --------------------------- */

function MultiLineDescriptionDemo({ dark }: { dark?: boolean }) {
  return (
    <div
      className={cn(
        "flex w-full items-start justify-between gap-8 rounded-lg border p-[25px]",
        dark ? "border-white/5 bg-white/[0.02]" : "border-border/50 bg-card",
      )}
    >
      <div className="flex flex-col gap-3">
        <p className="font-sans text-sm text-foreground">{dark ? "進階數據收集與分析 (Dark)" : "進階數據收集與分析"}</p>
        <p className="font-sans text-xs leading-relaxed text-muted-foreground">
          啟動此功能後，系統將自動收集匿名化的操作指標與性能軌跡。這些數據將用於優化演算法與預測系統維修需求。我們承諾絕不收集任何個人可識別資訊，並確保所有傳輸數據皆經過軍事級加密處理。
        </p>
      </div>
      <Switch defaultChecked className="mt-0.5 shrink-0" />
    </div>
  );
}

/* --------------------------------------- Page ---------------------------------------- */

export default function SwitchPage() {
  return (
    <div className="flex flex-col gap-16 pt-8">
      {/* Page header */}
      <Reveal>
        <header className="flex flex-col gap-5">
          <p className="font-sans text-xs font-bold uppercase tracking-[2.4px] text-(--fc-eyebrow)">
            Components &gt; <span>Switch</span>
          </p>
          <h1 className="font-brand text-6xl font-black tracking-[2px] text-(--fc-anchor-grey)">Switch</h1>
          <p className="text-base leading-[1.6] text-(--fc-body)">
            Switch用於即時改變單一設定狀態的高頻互動元件，主要處理二元對立的決策（如：開啟/關閉、啟用/停用），核心特性在於即時生效性，用戶切換後，系統應立即執行變更，無需點擊額外的儲存或確定按鈕。
          </p>
        </header>
      </Reveal>

      {/* Brand switcher */}
      <div className="inline-flex w-fit items-start rounded-[8px] border border-(--neutral-200) bg-(--neutral-100) p-[5px]">
        {brandTabs.map((tab) => (
          <span
            key={tab.label}
            className={`rounded-[4px] px-6 py-2 font-sans text-xs font-bold tracking-[1.2px] uppercase ${
              tab.active
                ? "border-b-2 border-(--fc-eyebrow) bg-primary/10 text-(--fc-eyebrow)"
                : "text-(--neutral-400)"
            }`}
          >
            {tab.label}
          </span>
        ))}
      </div>

      {/* Showcase sections */}
      <div className="flex flex-col gap-32">
        <Reveal>
          <ShowcaseSection
            title="01. Default States"
            code={`<Switch defaultChecked />\n<Switch defaultChecked disabled />\n<Switch defaultChecked aria-invalid />`}
          >
            <PreviewPanel className="flex-col items-stretch gap-6">
              <DefaultStatesDemo />
            </PreviewPanel>
            <PreviewPanel dark className="flex-col items-stretch gap-6">
              <DefaultStatesDemo />
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>

        <Reveal>
          <ShowcaseSection
            title="02. Label Only"
            code={`<div className="flex items-center justify-between rounded-lg border px-[17px] py-[13px]">\n  <span>顯示所有通知</span>\n  <Switch defaultChecked />\n</div>`}
          >
            <PreviewPanel className="flex-col items-stretch gap-4">
              <LabelOnlyDemo />
            </PreviewPanel>
            <PreviewPanel dark className="flex-col items-stretch gap-4">
              <LabelOnlyDemo dark />
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>

        <Reveal>
          <ShowcaseSection
            title="03. With Description"
            code={`<div className="flex items-center justify-between rounded-lg border p-[21px]">\n  <span>\n    <span className="font-bold">省電模式</span>\n    <span className="text-muted-foreground">降低背景活動與動態效果以延長續航力</span>\n  </span>\n  <Switch />\n</div>`}
          >
            <PreviewPanel className="flex-col items-stretch">
              <WithDescriptionDemo />
            </PreviewPanel>
            <PreviewPanel dark className="flex-col items-stretch">
              <WithDescriptionDemo dark />
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>

        <Reveal>
          <ShowcaseSection
            title="04. Multi-line Description"
            code={`<div className="flex items-start justify-between gap-8 rounded-lg border p-[25px]">\n  <span>\n    <span className="font-bold">進階數據收集與分析</span>\n    <span className="text-muted-foreground">啟動此功能後，系統將自動收集匿名化的操作指標與性能軌跡...</span>\n  </span>\n  <Switch defaultChecked />\n</div>`}
          >
            <PreviewPanel className="flex-col items-stretch">
              <MultiLineDescriptionDemo />
            </PreviewPanel>
            <PreviewPanel dark className="flex-col items-stretch">
              <MultiLineDescriptionDemo dark />
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>
      </div>
    </div>
  );
}
