"use client";

import * as React from "react";
import { CheckCircle2, CircleX } from "lucide-react";
import { Segmented } from "@/registry/syncai/ui/segmented";
import { CopyValue } from "@/components/foundations/copy-value";
import { tableCardClass, tableCardStyle, tableHeadCell, tableHeadClass, tableHeadStyle, tableRowClass } from "@/components/foundations/table-chrome";
import { Reveal } from "@/components/motion/reveal";

type ScaleMode = "desktop" | "mobile";

type SpacingRow = {
  scale: number;
  rem: string;
  token: string;
  cssVar: string;
  usage: string;
  /* 手機版的同一個 token 指向比較小的值（檔案 1275:16681）：名字不變，尺寸
     整組往下收 —— XS、S 不動，M 以上一路壓到一半。 */
  mobile: { scale: number; rem: string };
};

const spacingScale: SpacingRow[] = [
  {
    scale: 4,
    rem: "0.25rem",
    mobile: { scale: 4, rem: "0.25rem" },
    token: "--space-XS",
    cssVar: "var(--space-xs)",
    usage: "用於圖示與文字間的極小間距、極高密度組件的微調。",
  },
  {
    scale: 8,
    rem: "0.5rem",
    mobile: { scale: 8, rem: "0.5rem" },
    token: "--space-S",
    cssVar: "var(--space-s)",
    usage: "輸入框內距、小標籤內距、組件內部小型間距。",
  },
  {
    scale: 16,
    rem: "1.0rem",
    mobile: { scale: 12, rem: "0.75rem" },
    token: "--space-M",
    cssVar: "var(--space-m)",
    usage: "通用組件間距、按鈕間距、卡片與卡片之間的水平/垂直距離、主選單圖示與文字間距。",
  },
  {
    scale: 24,
    rem: "1.5rem",
    mobile: { scale: 16, rem: "1.0rem" },
    token: "--space-L",
    cssVar: "var(--space-l)",
    usage: "中型模組內部的資訊分組、卡片內部邊距 (Padding)、主選單大分類間距。",
  },
  {
    scale: 32,
    rem: "2.0rem",
    mobile: { scale: 20, rem: "1.25rem" },
    token: "--space-XL",
    cssVar: "var(--space-xl)",
    usage: "大型區塊或獨立模組間的分隔、頁面兩側的基礎邊距 (Margins)。",
  },
  {
    scale: 64,
    rem: "4.0rem",
    mobile: { scale: 32, rem: "2.0rem" },
    token: "--space-2XL",
    cssVar: "var(--space-2xl)",
    usage: "大型功能區塊的垂直分隔、寬螢幕佈局下的外圍邊距。",
  },
  {
    scale: 128,
    rem: "8.0rem",
    mobile: { scale: 64, rem: "4.0rem" },
    token: "--space-3XL",
    cssVar: "var(--space-3xl)",
    usage: "特殊頁面（如首頁或 Landing Page）之大型段落間的留白。",
  },
];

const tableGridCols = "grid-cols-[48px_72px_112px_1fr_160px]";

function SectionHeading({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <div className="flex w-full items-center justify-between gap-4 border-b pb-2" style={{ borderColor: "var(--fc-section-rule)" }}>
      <h3 className="font-sans text-2xl font-bold tracking-[-0.02px]" style={{ color: "var(--fc-anchor-grey)" }}>
        {title}
      </h3>
      {children}
    </div>
  );
}

function SpacingRowView({ row, mode }: { row: SpacingRow; mode: ScaleMode }) {
  const scale = mode === "mobile" ? row.mobile.scale : row.scale;
  const rem = mode === "mobile" ? row.mobile.rem : row.rem;

  return (
    <div className={`grid ${tableGridCols} gap-x-4 ${tableRowClass} py-4`}>
      <span className="text-sm font-medium text-(--fc-heading-strong)">{scale}</span>
      <span className="font-sans text-sm text-(--fc-body)">{rem}</span>
      {/* token 就是一段文字加一顆複製鍵，沒有膠囊也沒有底色 —— 跟 Color 頁
          列 token 的方式一致。 */}
      <div className="flex w-fit items-center gap-1.5">
        <span className="font-sans text-xs text-(--fc-heading-strong)">{row.token}</span>
        <CopyValue value={row.cssVar} className="size-3 text-(--text-disabled)" />
      </div>
      <span className="pr-4 text-sm leading-[1.4] text-(--fc-body)">{row.usage}</span>
      <div className="flex items-center justify-end">
        {/* 條子的寬度就是那一欄的數字本人，所以切到手機版它也跟著縮。 */}
        <div
          className="h-4 rounded-xs transition-[width] duration-500 ease-out motion-reduce:transition-none"
          style={{ width: scale, background: "linear-gradient(135deg, var(--fc-eyebrow) 0%, var(--brand-syncrobotic) 100%)" }}
          aria-hidden="true"
        />
      </div>
    </div>
  );
}

export default function FoundationsSpacingPage() {
  // 跟 Typography 同一個作法：切換器是真的，表格整組換成手機版的值。
  const [mode, setMode] = React.useState<ScaleMode>("desktop");

  return (
    <div className="flex flex-col gap-16 pt-8">
      {/* Page header */}
      <Reveal>
        <header className="flex flex-col gap-5">
          <h1 className="font-brand text-[64px]/[1.1] font-black tracking-[2px] text-(--fc-anchor-grey)">Spacing</h1>
          <p className="text-lg leading-[1.6] text-(--fc-body)">
            SyncAI 的間距邏輯建立於嚴謹的 8px 基礎網格之上，確保生態系中的每個元素皆具備數學般的精確度，為了因應高密度的工業介面需求，系統同時納入
            4px 作為最小增量單位（微網格），用以處理極細微的組件對齊，透過 4px 與 8px
            的倍數組合，在技術性的資訊密度與視覺上的閱讀清晰之間取得了高度平衡，建構出和諧且一致的視覺節奏。
          </p>
        </header>
      </Reveal>

      {/* Linear Spacing Scale */}
      <Reveal>
      <section className="flex flex-col gap-8">
        <SectionHeading title="Linear Spacing Scale 線性間距規範表">
          <Segmented
            aria-label="間距模式"
            className="hidden shrink-0 sm:flex"
            options={[
              { value: "desktop", label: "Desktop" },
              { value: "mobile", label: "Mobile" },
            ]}
            value={mode}
            onValueChange={(next) => setMode(next as ScaleMode)}
          />
        </SectionHeading>
        <div className={tableCardClass} style={tableCardStyle}>
          <div className="min-w-[720px]">
            <div className={`grid ${tableGridCols} gap-x-4 ${tableHeadClass}`} style={tableHeadStyle}>
              <span className={tableHeadCell}>Scale</span>
              <span className={tableHeadCell}>Value</span>
              <span className={tableHeadCell}>Token</span>
              <span className={tableHeadCell}>Recommended Usage</span>
              <span className="text-right font-sans text-xs font-bold tracking-[1px] uppercase text-(--fc-body)">
                Representation
              </span>
            </div>
            <div>
              {spacingScale.map((row) => (
                <SpacingRowView key={row.token} row={row} mode={mode} />
              ))}
            </div>
          </div>
        </div>
      </section>
      </Reveal>

      {/* Application Principles */}
      <Reveal>
      <section className="flex flex-col gap-8">
        <SectionHeading title="Application Principles 應用原則" />
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
          {/* Do */}
          <div className="flex flex-col gap-4">
            <div className="flex items-center gap-3">
              <CheckCircle2 className="size-5" style={{ color: "var(--semantic-success)" }} aria-hidden="true" />
              <span className="font-sans text-sm font-bold tracking-[1.4px]" style={{ color: "var(--semantic-success)" }}>
                建議做法
              </span>
            </div>
            <div className="flex flex-col gap-2 rounded-xl bg-white p-8">
              <h4 className="text-base font-bold text-(--fc-heading-strong)">使用 4 與 8 的倍數</h4>
              <p className="pb-4 text-sm leading-[1.4] text-(--fc-body)">
                在定義大型功能區塊時，請保留充足的邊距，讓各個主要章節擁有明確的分界，確保視覺動線清晰不擁擠，所有的間距都必須統一符合網格邏輯，確保畫面上所有的空間跳轉都有跡可循。
              </p>
              <div className="flex flex-col gap-4">
                <div
                  className="flex h-12 items-center justify-center rounded-xs border-2 border-dashed p-0.5"
                  style={{
                    background: "color-mix(in srgb, var(--brand-syncrobotic) 10%, transparent)",
                    borderColor: "color-mix(in srgb, var(--brand-syncrobotic) 20%, transparent)",
                  }}
                >
                  <span className="font-sans text-xs" style={{ color: "var(--brand-syncrobotic)" }}>
                    64px padding
                  </span>
                </div>
                <div className="h-24 rounded-xs bg-(--fc-page-bg)" />
                <div
                  className="flex h-12 items-center justify-center rounded-xs border-2 border-dashed p-0.5"
                  style={{
                    background: "color-mix(in srgb, var(--brand-syncrobotic) 10%, transparent)",
                    borderColor: "color-mix(in srgb, var(--brand-syncrobotic) 20%, transparent)",
                  }}
                >
                  <span className="font-sans text-xs" style={{ color: "var(--brand-syncrobotic)" }}>
                    32px margin-top
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Don't */}
          <div className="flex flex-col gap-4">
            <div className="flex items-center gap-3">
              <CircleX className="size-5" style={{ color: "var(--semantic-error)" }} aria-hidden="true" />
              <span className="font-sans text-sm font-bold tracking-[1.4px]" style={{ color: "var(--semantic-error)" }}>
                避諱做法
              </span>
            </div>
            <div className="flex flex-col gap-2 rounded-xl bg-white p-8">
              <h4 className="text-base font-bold text-(--fc-heading-strong)">避免使用任意值</h4>
              <p className="pb-4 text-sm leading-[1.4] text-(--fc-body)">
                禁止隨意輸入數值（例如 7, 13, 22）。所有的間距必須從定義好的間距階層表（Spacing Scale）中挑選，不可自創數值，維持整齊的比例是展現專業的關鍵。
              </p>
              <div className="flex flex-col gap-4">
                <div
                  className="flex h-12 items-center justify-center rounded-xs border-2 border-dashed p-0.5"
                  style={{
                    background: "color-mix(in srgb, var(--semantic-error) 8%, transparent)",
                    borderColor: "color-mix(in srgb, var(--semantic-error) 25%, transparent)",
                  }}
                >
                  <span className="font-sans text-xs" style={{ color: "var(--semantic-error)" }}>
                    13px margin
                  </span>
                </div>
                <div className="h-24 rounded-xs bg-(--fc-page-bg)" />
                <div
                  className="flex h-12 items-center justify-center rounded-xs border-2 border-dashed p-0.5"
                  style={{
                    background: "color-mix(in srgb, var(--semantic-error) 8%, transparent)",
                    borderColor: "color-mix(in srgb, var(--semantic-error) 25%, transparent)",
                  }}
                >
                  <span className="font-sans text-xs" style={{ color: "var(--semantic-error)" }}>
                    21px padding
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
      </Reveal>
    </div>
  );
}
