"use client";

import { useState } from "react";
import { Switch } from "@/registry/syncai/ui/switch";
import { BrandScope } from "@/components/components/brand-tabs";
import { PreviewPanel, ShowcaseSection } from "@/components/components/showcase-section";
import { Reveal } from "@/components/motion/reveal";
import { cn } from "@/lib/utils";

/* ------------------------------- 01. Default States ------------------------------- */

// Figma — website page 124:3649. 01's rows are a bare card, 4px radius and 16
// of padding, white on light and nothing at all on dark; 02 to 04 sit on the
// bordered 8px card instead.

function StateRow({
  label,
  tone = "default",
  defaultChecked,
  ...switchProps
}: {
  label: string;
  tone?: "default" | "muted" | "error";
} & React.ComponentProps<typeof Switch>) {
  const [checked, setChecked] = useState(Boolean(defaultChecked));
  // Error is a state of the thing being on, so switching off leaves nothing to
  // be wrong about: the label drops back to the default colour and the control
  // stops reporting itself invalid. Disabled stays muted either way.
  const active = tone === "error" ? checked : true;

  return (
    <div className="flex w-full items-center justify-between rounded-[4px] bg-[color:var(--sw-row-bg)] p-4">
      <p
        className={cn(
          "font-sans text-[12px]/[16px] font-normal tracking-[0.6px] uppercase transition-colors duration-200",
          tone === "error" && active
            ? "text-[color:var(--sw-label-error-fg)]"
            : tone === "muted"
              ? "text-[color:var(--sw-label-muted-fg)]"
              : "text-[color:var(--sw-label-fg)]",
        )}
      >
        {label}
      </p>
      <Switch
        aria-label={label}
        aria-invalid={(tone === "error" && active) || undefined}
        checked={checked}
        onCheckedChange={setChecked}
        {...switchProps}
      />
    </div>
  );
}

function DefaultStatesDemo() {
  return (
    <div className="flex w-full flex-col gap-6">
      <StateRow label="Default On" defaultChecked />
      <StateRow label="Disabled On" tone="muted" defaultChecked disabled />
      <StateRow label="Error On" tone="error" defaultChecked />
    </div>
  );
}

/* ------------------------------------ The card ------------------------------------ */

/** 124:3794 — white on light, a slate wash on dark, both under a hairline. */
function Card({ className, children }: { className?: string; children: React.ReactNode }) {
  return (
    <div
      className={cn(
        "flex w-full items-center justify-between rounded-[8px] border",
        "border-[color:var(--sw-card-border)] bg-[color:var(--sw-card-bg)]",
        className,
      )}
    >
      {children}
    </div>
  );
}

/* --------------------------------- 02. Label Only --------------------------------- */

function LabelOnlyDemo({ dark }: { dark?: boolean }) {
  const states = dark ? [true, false, false] : [true, false, true];
  return (
    <div className="flex w-full flex-col gap-4">
      {states.map((checked, index) => (
        <Card key={index} className="px-[17px] py-[13px]">
          <p className="font-sans text-[14px]/[20px] text-[color:var(--sw-label-fg)]">顯示所有通知</p>
          <Switch aria-label="顯示所有通知" defaultChecked={checked} />
        </Card>
      ))}
    </div>
  );
}

/* ------------------------------ 03. With Description ------------------------------ */

function WithDescriptionDemo() {
  return (
    <Card className="p-[21px]">
      <div className="flex flex-col gap-1">
        <p className="font-sans text-[14px]/[20px] text-[color:var(--sw-label-fg)]">省電模式</p>
        <p className="font-sans text-[12px]/[16px] text-[color:var(--sw-desc-fg)]">
          降低背景活動與動態效果以延長續航力
        </p>
      </div>
      <Switch aria-label="省電模式" />
    </Card>
  );
}

/* --------------------------- 04. Multi-line Description --------------------------- */

// The file labels the dark card "進階數據收集與分析 (Dark)"; the suffix was
// there to tell the two columns apart on the canvas, not to be read.
function MultiLineDescriptionDemo() {
  const title = "進階數據收集與分析";
  return (
    <Card className="items-start gap-8 p-[25px]">
      <div className="flex flex-col gap-3">
        <p className="font-sans text-[14px]/[20px] text-[color:var(--sw-label-fg)]">{title}</p>
        <p className="font-sans text-[12px]/[16px] text-[color:var(--sw-desc-fg)]">
          啟動此功能後，系統將自動收集匿名化的操作指標與性能軌跡。這些數據將用於優化演算法與預測系統維修需求。我們承諾絕不收集任何個人可識別資訊，並確保所有傳輸數據皆經過軍事級加密處理。
        </p>
      </div>
      <Switch aria-label={title} defaultChecked className="mt-0.5" />
    </Card>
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

      {/* Brand switcher + the previews it re-themes */}
      <BrandScope>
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
                <WithDescriptionDemo />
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
                <MultiLineDescriptionDemo />
              </PreviewPanel>
            </ShowcaseSection>
          </Reveal>
        </div>
      </BrandScope>
    </div>
  );
}
