import { ArrowRight } from "lucide-react";
import { Reveal } from "@/components/motion/reveal";

type FontShowcase = {
  name: string;
  badge: string;
  badgeColor: string;
  familyClass: string;
  weightClass: string;
  sampleWeightClass: string;
  purpose: string;
};

const fontShowcases: FontShowcase[] = [
  {
    name: "Smooch Sans",
    badge: "BRAND EXPRESSIVE",
    badgeColor: "var(--fc-eyebrow)",
    familyClass: "font-brand",
    weightClass: "font-normal",
    sampleWeightClass: "font-normal",
    purpose: "應用於主標題與 H1-H2，透過極限的垂直張力與緊湊字距，形塑出現代科技感與獨特的品牌識別。",
  },
  {
    name: "Roboto",
    badge: "SYSTEM FUNCTIONAL",
    badgeColor: "#5e5a81",
    familyClass: "font-sans",
    weightClass: "font-bold",
    sampleWeightClass: "font-light",
    purpose: "應用於內文、UI 標籤與 H3-H6 副標題。針對高密度的行政管理後台進行優化，確保在複雜資訊環境下仍具備最佳辨識度。",
  },
];

type ScaleRow = {
  tag: string;
  tagFont: "brand" | "sans";
  name: string;
  family: "Smooch Sans" | "Roboto";
  size: number;
  weight: "Black" | "Bold" | "Medium" | "Regular";
  lineHeight: string;
  letterSpacingLabel: string;
  specimenTracking?: string;
};

const weightClassMap: Record<ScaleRow["weight"], string> = {
  Black: "font-black",
  Bold: "font-bold",
  Medium: "font-medium",
  Regular: "font-normal",
};

const typeScale: ScaleRow[] = [
  {
    tag: "H1",
    tagFont: "brand",
    name: "Display Large",
    family: "Smooch Sans",
    size: 64,
    weight: "Black",
    lineHeight: "1.1",
    letterSpacingLabel: "0.02em",
    specimenTracking: "-2px",
  },
  {
    tag: "H2",
    tagFont: "brand",
    name: "Headline Medium",
    family: "Smooch Sans",
    size: 48,
    weight: "Bold",
    lineHeight: "1.2",
    letterSpacingLabel: "0.02em",
    specimenTracking: "-2px",
  },
  {
    tag: "H3",
    tagFont: "brand",
    name: "Headline Small",
    family: "Roboto",
    size: 32,
    weight: "Regular",
    lineHeight: "1.2",
    letterSpacingLabel: "0",
  },
  {
    tag: "H4",
    tagFont: "sans",
    name: "Title Large",
    family: "Roboto",
    size: 20,
    weight: "Bold",
    lineHeight: "1.2",
    letterSpacingLabel: "0",
  },
  {
    tag: "H5",
    tagFont: "sans",
    name: "Title Medium",
    family: "Roboto",
    size: 18,
    weight: "Medium",
    lineHeight: "1.2",
    letterSpacingLabel: "0",
  },
  {
    tag: "H6",
    tagFont: "sans",
    name: "Title Medium",
    family: "Roboto",
    size: 14,
    weight: "Bold",
    lineHeight: "1.2",
    letterSpacingLabel: "0",
  },
  {
    tag: "-",
    tagFont: "brand",
    name: "Body Large",
    family: "Roboto",
    size: 18,
    weight: "Regular",
    lineHeight: "1.5",
    letterSpacingLabel: "0",
  },
  {
    tag: "-",
    tagFont: "brand",
    name: "Body Medium",
    family: "Roboto",
    size: 16,
    weight: "Regular",
    lineHeight: "1.5",
    letterSpacingLabel: "0",
  },
  {
    tag: "-",
    tagFont: "brand",
    name: "Body Small",
    family: "Roboto",
    size: 14,
    weight: "Regular",
    lineHeight: "1.5",
    letterSpacingLabel: "0",
  },
  {
    tag: "-",
    tagFont: "brand",
    name: "Label / Caption",
    family: "Roboto",
    size: 10,
    weight: "Bold",
    lineHeight: "1.2",
    letterSpacingLabel: "0.01em",
    specimenTracking: "1px",
  },
];

const tableGridCols = "grid-cols-[64px_minmax(160px,1fr)_110px_70px_90px_100px_130px]";

function DividerLabel({ label }: { label: string }) {
  return (
    <div className="flex w-full items-center gap-4">
      <div className="h-px flex-1" style={{ background: "var(--fc-section-rule)" }} />
      <span className="font-sans shrink-0 text-sm font-black uppercase tracking-[4.2px]" style={{ color: "#787583" }}>
        {label}
      </span>
      <div className="h-px flex-1" style={{ background: "var(--fc-section-rule)" }} />
    </div>
  );
}

function FontCard({ item }: { item: FontShowcase }) {
  return (
    <div className="flex flex-col gap-10 rounded-3xl border border-[rgba(201,196,212,0.15)] bg-white p-8 shadow-[0px_1px_2px_0px_rgba(0,0,0,0.05)] sm:p-10">
      <div className="flex items-start justify-between gap-4">
        <div className="flex flex-col gap-1">
          <p className={`${item.familyClass} ${item.weightClass} text-3xl text-[#1a1c1c]`}>{item.name}</p>
          <p className="font-sans text-xs font-bold uppercase tracking-[1.2px]" style={{ color: item.badgeColor }}>
            {item.badge}
          </p>
        </div>
      </div>

      <div className="flex flex-col gap-4">
        <p
          className={`${item.familyClass} ${item.sampleWeightClass} text-[140px] leading-[0.8] text-[#1a1c1c]`}
          style={{ letterSpacing: item.name === "Smooch Sans" ? "-7px" : "-3.5px" }}
        >
          Aa
        </p>
        <div className="flex flex-col gap-1">
          <p className={`${item.familyClass} ${item.sampleWeightClass} text-2xl leading-[1.2] text-[#1a1c1c]`}>
            The quick brown fox jumps over the lazy dog.
          </p>
          <p className={`${item.familyClass} ${item.sampleWeightClass} text-2xl leading-[1.2]`} style={{ color: "#787583" }}>
            0123456789 &amp;?!@#
          </p>
        </div>
      </div>

      <div className="flex flex-col gap-3 border-t border-[rgba(201,196,212,0.2)] pt-8">
        <p className="font-sans text-[10px] font-bold uppercase tracking-[1px]" style={{ color: "#474552" }}>
          CORE PURPOSE
        </p>
        <p className="text-sm leading-[1.6]" style={{ color: "#474552" }}>
          {item.purpose}
        </p>
      </div>
    </div>
  );
}

function ScaleRowView({ row }: { row: ScaleRow }) {
  const familyClass = row.family === "Smooch Sans" ? "font-brand" : "font-sans";
  const tagClass = row.tagFont === "brand" ? "font-brand" : "font-sans";

  return (
    <div
      className={`grid ${tableGridCols} items-center gap-x-2 border-b border-[rgba(220,226,235,0.7)] px-6 py-6 last:border-b-0`}
    >
      <span className={`${tagClass} font-normal text-[#1a1c1c]`} style={{ fontSize: row.size }}>
        {row.tag}
      </span>
      <span
        className={`${familyClass} ${weightClassMap[row.weight]} text-[#1a1c1c]`}
        style={{
          fontSize: row.size,
          lineHeight: row.lineHeight,
          letterSpacing: row.specimenTracking,
        }}
      >
        {row.name}
      </span>
      <span className="font-sans text-sm" style={{ color: "#474552" }}>
        {row.family}
      </span>
      <span className="font-mono text-sm font-bold" style={{ color: "var(--fc-eyebrow)" }}>
        {row.size}px
      </span>
      <span className="font-sans text-sm" style={{ color: "#474552" }}>
        {row.weight}
      </span>
      <span className="font-sans text-sm" style={{ color: "#474552" }}>
        {row.lineHeight}
      </span>
      <span className="font-sans text-sm" style={{ color: "#474552" }}>
        {row.letterSpacingLabel}
      </span>
    </div>
  );
}

export default function FoundationsTypographyPage() {
  return (
    <div className="flex flex-col gap-16 pt-8">
      {/* Page header */}
      <Reveal>
        <header className="flex flex-col gap-5">
          <p className="font-sans text-xs font-bold uppercase tracking-[2.4px] text-(--fc-eyebrow)">
            FOUNDATIONS &gt; <span>Typography</span>
          </p>
          <h1 className="font-brand text-6xl font-black tracking-[2px] text-(--fc-anchor-grey)">Typography</h1>
          <p className="max-w-prose text-lg leading-[1.6] text-(--fc-body)">
            SyncAI 的字體系統由品牌張力與功能精準雙軸構成，透過雙字體架構建立視覺對比，標題使用具張力的設計字體強化品牌個性，內文則回歸系統級的功能性字體，確保系統在處理系統監控與行政管理介面等複雜資訊時，仍能保有極高的辨識效率。
          </p>
        </header>
      </Reveal>

      {/* Dual Font Strategy */}
      <Reveal>
      <section className="flex flex-col gap-8">
        <DividerLabel label="DUAL FONT STRATEGY" />
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
          {fontShowcases.map((item) => (
            <FontCard key={item.name} item={item} />
          ))}
        </div>
      </section>
      </Reveal>

      {/* Type Scale Table */}
      <Reveal>
      <section className="flex flex-col gap-8">
        <div className="flex items-center justify-between gap-4 border-b pb-2" style={{ borderColor: "var(--fc-section-rule)" }}>
          <h3 className="font-sans text-2xl font-bold tracking-[-0.02px]" style={{ color: "var(--fc-anchor-grey)" }}>
            Type Scale Table 字體比例規範表
          </h3>
          <div
            className="hidden shrink-0 items-center gap-1 rounded-lg border p-1.25 shadow-[0px_1px_2px_0px_rgba(0,0,0,0.1)] backdrop-blur-[6px] sm:flex"
            style={{ background: "rgba(83,71,168,0.06)", borderColor: "rgba(255,255,255,0.6)" }}
          >
            <span
              className="rounded-md px-4 py-1.5 font-sans text-xs font-bold text-white shadow-[0px_10px_15px_-3px_rgba(59,46,143,0.2)]"
              style={{ background: "linear-gradient(164.189deg, rgb(59, 46, 143) 0%, rgb(83, 71, 168) 100%)" }}
            >
              Desktop
            </span>
            <span className="rounded-md px-4 py-1.5 font-sans text-xs font-bold" style={{ color: "#605d7a" }}>
              Mobile
            </span>
          </div>
        </div>

        <div
          className="overflow-x-auto rounded-3xl border shadow-[0px_4px_20px_0px_rgba(0,0,0,0.03)] backdrop-blur-[10px]"
          style={{ background: "rgba(255,255,255,0.7)", borderColor: "var(--fc-glass-border)" }}
        >
          <div className="min-w-180">
            <div className={`grid ${tableGridCols} gap-x-2 px-6 py-4`} style={{ background: "#f3f4f3" }}>
              <span className="font-sans text-[10px] font-bold uppercase tracking-[1px]" style={{ color: "#474552" }}>
                Tag
              </span>
              <span className="font-sans text-[10px] font-bold uppercase tracking-[1px]" style={{ color: "#474552" }}>
                Style Name
              </span>
              <span className="font-sans text-[10px] font-bold uppercase tracking-[1px]" style={{ color: "#474552" }}>
                Family
              </span>
              <span className="font-sans text-[10px] font-bold uppercase tracking-[1px]" style={{ color: "#474552" }}>
                Size
              </span>
              <span className="font-sans text-[10px] font-bold uppercase tracking-[1px]" style={{ color: "#474552" }}>
                Weight
              </span>
              <span className="font-sans text-[10px] font-bold uppercase tracking-[1px]" style={{ color: "#474552" }}>
                Line Height
              </span>
              <span className="font-sans text-[10px] font-bold uppercase tracking-[1px]" style={{ color: "#474552" }}>
                Letter Spacing
              </span>
            </div>
            <div>
              {typeScale.map((row, i) => (
                <ScaleRowView key={`${row.name}-${i}`} row={row} />
              ))}
            </div>
          </div>
        </div>
      </section>
      </Reveal>

      {/* Responsive Scale */}
      <Reveal>
      <section className="grid grid-cols-1 gap-12 md:grid-cols-3 md:items-center">
        <div className="flex flex-col gap-4 md:col-span-1">
          <h3
            className="border-b pb-2 font-sans text-2xl font-bold tracking-[-0.02px]"
            style={{ borderColor: "var(--fc-section-rule)", color: "var(--fc-anchor-grey)" }}
          >
            Responsive Scale
          </h3>
          <p className="text-base leading-[1.6]" style={{ color: "#474552" }}>
            採用流體縮放邏輯以適應多端環境，當視窗維度縮小時，系統會動態壓縮「顯示標題」與「內文」之間的對比比例，確保大型樣式在小螢幕上不至於反客為主，同時維持資訊整體的清晰度與介面平衡感。
          </p>
        </div>

        <div
          className="flex h-64 items-center justify-center gap-8 rounded-3xl border p-8 md:col-span-2"
          style={{ background: "#f3f4f3", borderColor: "rgba(201,196,212,0.1)" }}
        >
          <div className="flex flex-col items-center gap-4">
            <div className="relative h-48 w-40 overflow-hidden rounded border border-[rgba(201,196,212,0.2)] bg-white shadow-[0px_20px_25px_-5px_rgba(0,0,0,0.1),0px_8px_10px_-6px_rgba(0,0,0,0.1)]">
              <div className="absolute left-4 right-4 top-4 h-4 rounded-sm" style={{ background: "rgba(59,46,143,0.2)" }} />
              <div className="absolute left-4 right-4 top-12 h-8 rounded-sm" style={{ background: "#3b2e8f" }} />
              <div className="absolute left-4 right-14.5 top-22 h-8 rounded-sm" style={{ background: "#3b2e8f" }} />
              <div className="absolute left-4 right-4 top-36 flex flex-col gap-2">
                <div className="h-2 w-full rounded-sm" style={{ background: "rgba(71,69,82,0.1)" }} />
                <div className="h-2 w-full rounded-sm" style={{ background: "rgba(71,69,82,0.1)" }} />
                <div className="h-2 w-24 rounded-sm" style={{ background: "rgba(71,69,82,0.1)" }} />
              </div>
            </div>
            <p className="font-sans text-[10px] font-bold uppercase tracking-[1px]" style={{ color: "var(--fc-eyebrow)" }}>
              Desktop View
            </p>
          </div>

          <ArrowRight className="size-4 shrink-0" style={{ color: "#94a3b8" }} aria-hidden="true" />

          <div className="flex flex-col items-center gap-4">
            <div className="relative h-48 w-24 overflow-hidden rounded border border-[rgba(201,196,212,0.2)] bg-white shadow-[0px_20px_25px_-5px_rgba(0,0,0,0.1),0px_8px_10px_-6px_rgba(0,0,0,0.1)]">
              <div className="absolute left-3 right-3 top-3 h-3 rounded-sm" style={{ background: "rgba(59,46,143,0.2)" }} />
              <div className="absolute left-3 right-3 top-9 h-5 rounded-sm" style={{ background: "#3b2e8f" }} />
              <div className="absolute left-3 right-3 top-15 h-5 rounded-sm" style={{ background: "#3b2e8f" }} />
              <div className="absolute left-3 right-3 top-24 flex flex-col gap-2">
                <div className="h-1.5 w-full rounded-sm" style={{ background: "rgba(71,69,82,0.1)" }} />
                <div className="h-1.5 w-full rounded-sm" style={{ background: "rgba(71,69,82,0.1)" }} />
                <div className="h-1.5 w-full rounded-sm" style={{ background: "rgba(71,69,82,0.1)" }} />
                <div className="h-1.5 w-full rounded-sm" style={{ background: "rgba(71,69,82,0.1)" }} />
              </div>
            </div>
            <p className="font-sans text-[10px] font-bold uppercase tracking-[1px]" style={{ color: "#787583" }}>
              Mobile View
            </p>
          </div>
        </div>
      </section>
      </Reveal>
    </div>
  );
}
