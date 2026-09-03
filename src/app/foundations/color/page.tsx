import type { ComponentType } from "react";
import { CheckCircle2, CircleX, Eye, Info, Link2, Layers3, TriangleAlert } from "lucide-react";
import { CopyValue } from "@/components/foundations/copy-value";
import { Reveal } from "@/components/motion/reveal";

type Feature = { icon: ComponentType<{ className?: string; "aria-hidden"?: boolean }>; title: string; desc: string };

const anchorFeatures: Feature[] = [
  {
    icon: Eye,
    title: "視覺減壓",
    desc: "定錨灰具備極佳中性特質，能有效中和多組品牌色衝擊。在長時間操作下引導視覺回歸穩定，降低大腦認知負荷，確保使用者維持高效冷靜。",
  },
  {
    icon: Link2,
    title: "跨產品的一致性語彙",
    desc: "在不同子產品間，定錨灰是唯一的共同語言，確保使用者即便切換不同子產品，成為辨識核心架構的導航路標，建立集體行為記憶與品牌信任感。",
  },
  {
    icon: Layers3,
    title: "層次深度的基準儀",
    desc: "作為物理感最強的顏色，它定義了介面深度的起點。在複雜的玻璃擬態布局中扮演底座角色，為上方組件提供明確對比，建構出精密的空間秩序。",
  },
];

const coreBrand = [
  {
    name: "Syncrobotic",
    badge: "Corporate",
    subtitle: "Syncrobotic Indigo",
    token: "--SYNCROBOTIC-PRIMARY",
    hex: "#5347A8",
    bg: "var(--brand-syncrobotic)",
  },
  {
    name: "Orbie",
    badge: "Sub-Brand",
    subtitle: "Orbie Blue",
    token: "--ORBIE-PRIMARY",
    hex: "#0047C7",
    bg: "var(--brand-orbie)",
  },
  {
    name: "LocalMind",
    badge: "Sub-Brand",
    subtitle: "LocalMind Blue",
    token: "--LOCALMIND-PRIMARY",
    hex: "#5662D0",
    bg: "var(--brand-localmind)",
  },
];

const gradients = [
  {
    name: "Syncrobotic Gradient",
    token: "--GRADIENT-SYNCROBOTIC",
    start: "#5347A8",
    end: "#2D2463",
    bg: "var(--fc-gradient-syncrobotic)",
  },
  {
    name: "Orbie Gradient",
    token: "--GRADIENT-ORBIE",
    start: "#0047C7",
    end: "#00A3FF",
    bg: "var(--fc-gradient-orbie)",
  },
  {
    name: "LocalMind Gradient",
    token: "--GRADIENT-LOCALMIND",
    start: "#5662D0",
    end: "#A29BFE",
    bg: "var(--fc-gradient-localmind)",
  },
];

const semantics = [
  {
    name: "Success",
    hex: "#4F805C",
    token: "--semantic-success",
    color: "var(--semantic-success)",
    tint: "color-mix(in srgb, var(--semantic-success) 10%, transparent)",
    icon: CheckCircle2,
  },
  {
    name: "Warning",
    hex: "#D4A520",
    token: "--semantic-warning",
    color: "var(--semantic-warning)",
    tint: "color-mix(in srgb, var(--semantic-warning) 10%, transparent)",
    icon: TriangleAlert,
  },
  {
    name: "Error",
    hex: "#AF5A5A",
    token: "--semantic-error",
    color: "var(--semantic-error)",
    tint: "color-mix(in srgb, var(--semantic-error) 10%, transparent)",
    icon: CircleX,
  },
  {
    name: "Info",
    hex: "#5676AB",
    token: "--semantic-info",
    color: "var(--semantic-info)",
    tint: "color-mix(in srgb, var(--semantic-info) 10%, transparent)",
    icon: Info,
  },
];

const neutrals = [
  { step: "900", hex: "#0B1120", desc: "主背景色 (Main BG)：頁面最底層", light: true },
  { step: "800", hex: "#151D2E", desc: "層級背景 (Surface)：卡片", light: true },
  { step: "700", hex: "#1E293B", desc: "突顯背景 (Elevated)：選單、Hover 狀態", light: true },
  { step: "600", hex: "#334155", desc: "分界線 (Border)：預設邊框、分隔線", light: true },
  { step: "500", hex: "#64748B", desc: "禁用/佔位符：Disabled、Placeholder", light: true },
  { step: "400", hex: "#94A3B8", desc: "次要文字：輔助說明、Helper Text", light: true },
  { step: "300", hex: "#CBD5E1", desc: "正文內容：主要閱讀文字", light: false },
  { step: "200", hex: "#E2E8F0", desc: "強調文字：標題、重要標籤", light: false, border: true },
  { step: "100", hex: "#F1F5F9", desc: "極亮文字：滑鼠經過時的高亮文字", light: false, border: true },
  { step: "50", hex: "#F8FAFC", desc: "純白反饋：極端強調或點亮態", light: false, border: true },
];

function SectionRule({ title, color }: { title: string; color: string }) {
  return (
    <div className="flex w-full items-center border-b pb-[9px]" style={{ borderColor: "var(--fc-section-rule)" }}>
      <h3 className="font-sans text-2xl font-bold tracking-[-0.02px]" style={{ color }}>
        {title}
      </h3>
    </div>
  );
}

function BrandCard({ item }: { item: (typeof coreBrand)[number] }) {
  return (
    <div className="flex flex-col overflow-hidden rounded-lg border border-(--fc-glass-border) bg-(--fc-glass-bg) p-[17px] shadow-[0_4px_20px_0_rgba(0,0,0,0.03)] backdrop-blur-[10px]">
      <div
        className="flex h-48 flex-col justify-between rounded-md p-4"
        style={{ background: item.bg }}
      >
        <span className="inline-flex w-fit items-center rounded-full border border-white/20 bg-white/15 px-2.5 py-1 font-sans text-[10px] font-bold uppercase tracking-[1px] text-white backdrop-blur-[2px]">
          {item.badge}
        </span>
        <span className="font-sans text-[10px] tracking-[-0.5px] text-white/80">{item.subtitle}</span>
      </div>
      <div className="flex items-end justify-between pt-6">
        <div className="flex flex-col gap-1">
          <p className="text-base text-(--fc-heading-strong)">{item.name}</p>
          <p className="font-mono text-[10px] uppercase tracking-[1px] text-(--neutral-400)">{item.token}</p>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-lg font-bold" style={{ color: item.bg }}>
            {item.hex}
          </span>
          <CopyValue value={item.hex} className="size-5 text-(--neutral-400)" />
        </div>
      </div>
    </div>
  );
}

function GradientCard({ item }: { item: (typeof gradients)[number] }) {
  return (
    <div className="flex flex-col overflow-hidden rounded-lg border border-(--fc-glass-border) bg-(--fc-glass-bg) p-[17px] shadow-[0_4px_20px_0_rgba(0,0,0,0.03)] backdrop-blur-[10px]">
      <div className="flex h-48 flex-col justify-between rounded-md p-4" style={{ background: item.bg }}>
        <span className="inline-flex w-fit items-center rounded-full border border-white/20 bg-white/15 px-2.5 py-1 font-sans text-[10px] font-bold uppercase tracking-[1px] text-white backdrop-blur-[2px]">
          Linear 135°
        </span>
        <div className="flex items-end justify-between">
          <span className="font-sans text-[10px] uppercase tracking-[0.5px] text-white/90">Start: {item.start}</span>
          <span className="font-sans text-[10px] uppercase tracking-[0.5px] text-white/90">End: {item.end}</span>
        </div>
      </div>
      <div className="flex items-end justify-between pt-6">
        <div className="flex flex-col gap-1">
          <p className="text-base text-(--fc-heading-strong)">{item.name}</p>
          <p className="font-mono text-[10px] uppercase tracking-[1px] text-(--neutral-400)">{item.token}</p>
        </div>
        <CopyValue value={`${item.start} → ${item.end}`} className="size-5 text-(--neutral-400)" />
      </div>
    </div>
  );
}

function SemanticCard({ item }: { item: (typeof semantics)[number] }) {
  const Icon = item.icon;
  return (
    <div className="flex h-[265px] flex-col justify-between rounded-lg border border-[rgba(226,232,240,0.5)] bg-(--fc-glass-bg) p-5 shadow-[0_4px_20px_0_rgba(0,0,0,0.03)] backdrop-blur-[10px]">
      <div className="flex h-32 items-center justify-center rounded-md" style={{ background: item.tint }}>
        <Icon className="size-9" style={{ color: item.color }} aria-hidden={true} />
      </div>
      <div className="flex flex-col gap-3 border-t border-(--neutral-100) pt-3">
        <div className="flex items-center justify-between">
          <p className="text-lg text-(--fc-heading-strong)">{item.name}</p>
          <div className="flex items-center gap-2">
            <span className="text-sm font-bold" style={{ color: item.color }}>
              {item.hex}
            </span>
            <CopyValue value={item.hex} className="size-5 text-(--neutral-400)" />
          </div>
        </div>
        <p className="font-mono text-[10px] tracking-[-0.25px] text-(--neutral-400)">{item.token}</p>
      </div>
    </div>
  );
}

function NeutralSwatch({ item }: { item: (typeof neutrals)[number] }) {
  return (
    <div className="flex flex-col gap-3">
      <div
        className={`flex h-[100px] flex-col justify-between rounded-md p-3 shadow-[inset_0_2px_4px_0_rgba(0,0,0,0.05)] ${
          item.border ? "border border-(--neutral-200)" : ""
        }`}
        style={{ background: `var(--neutral-${item.step})` }}
      >
        <span />
        <div className="flex items-center gap-1">
          <span
            className={`font-mono text-[9px] uppercase tracking-[0.9px] ${
              item.light ? "text-white/40" : "text-[#475569]/60"
            }`}
          >
            Neutral-{item.step}
          </span>
          <CopyValue
            value={`var(--neutral-${item.step})`}
            className={`size-2.5 ${item.light ? "text-white/60" : "text-[#475569]/60"}`}
          />
        </div>
      </div>
      <div className="flex flex-col gap-1">
        <p className="text-xs font-bold text-(--fc-heading-strong)">{item.hex}</p>
        <p className="text-[10px] leading-tight text-(--neutral-500)">{item.desc}</p>
      </div>
    </div>
  );
}

export default function FoundationsColorPage() {
  return (
    <div className="flex flex-col gap-16 pt-8">
      {/* Page header */}
      <Reveal>
        <header className="flex flex-col gap-5">
          <p className="font-sans text-xs font-bold uppercase tracking-[2.4px] text-(--fc-eyebrow)">
            FOUNDATIONS &gt; <span>Color</span>
          </p>
          <h1 className="font-brand text-6xl font-black tracking-[2px] text-(--fc-anchor-grey)">Color</h1>
          <p className="max-w-prose text-lg leading-[1.6] text-(--fc-body)">
            SyncAI 介面邏輯下的系統性核心色彩方案，採用生物發光 (Bioluminescent)作為設計語彙，將光影轉化為可精確計算的色彩標記（Tokens），這賦予數位元件深邃且具生命力的視覺層次，更透過極細的發光邊界與智慧對比調節，確保資訊在多樣化的物理情境與設備中，依然能達成最精準的傳達。
          </p>
        </header>
      </Reveal>

      {/* Foundation Anchor */}
      <Reveal>
      <section className="flex flex-col gap-8">
        <SectionRule title="Foundation Anchor 基礎錨點" color="var(--neutral-700)" />
        <div className="flex flex-col gap-8 rounded-lg border border-(--fc-glass-border) bg-(--fc-glass-bg) p-8 shadow-[0_4px_20px_0_rgba(0,0,0,0.03)] backdrop-blur-[10px] lg:flex-row lg:items-center">
          <div
            className="relative flex h-64 w-full shrink-0 flex-col justify-between overflow-hidden rounded-[16px] p-6 shadow-[0_20px_25px_-5px_rgba(0,0,0,0.1),0_8px_10px_-6px_rgba(0,0,0,0.1)] lg:w-[268px]"
            style={{ background: "var(--fc-anchor-grey)" }}
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute right-0 top-0 size-40 rounded-full opacity-20 blur-2xl"
              style={{ background: "radial-gradient(circle, white 0%, transparent 70%)" }}
            />
            <div className="flex items-start justify-between">
              <span className="inline-flex items-center rounded-full border border-white/20 bg-white/15 px-3 py-1.5 font-sans text-[10px] font-bold uppercase tracking-[1px] text-white backdrop-blur-[2px]">
                System Anchor
              </span>
              <span className="inline-flex items-center rounded-full border border-white/20 bg-white/15 px-3 py-1.5 font-sans text-[10px] font-bold uppercase tracking-[1px] text-white backdrop-blur-[2px]">
                Core
              </span>
            </div>
            <div className="flex items-end justify-between">
              <div className="flex flex-col gap-1">
                <p className="font-sans text-3xl leading-tight text-white">
                  Anchor
                  <br />
                  Grey
                </p>
                <p className="font-sans text-[10px] uppercase tracking-[1px] text-white/60">
                  --SYSTEM-
                  <br />
                  ANCHOR
                </p>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xl font-bold text-white">#515353</span>
                <CopyValue value="#515353" className="size-5 text-white/70" />
              </div>
            </div>
          </div>

          <div className="flex flex-1 flex-col gap-6">
            <div className="flex flex-col gap-2">
              <h4 className="text-xl text-(--fc-heading-strong)">Anchor Grey</h4>
              <p className="max-w-prose text-base leading-[1.6] text-(--fc-body)">
                定錨灰 (Anchor Grey) 是 SyncAI 系統的引力中心，作為系統定錨點，它以獨有的視覺安定感（#515353），將
                Syncrobotic、Orbie 與 LocalMind 串聯成一個高度協作的生態系。
              </p>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              {anchorFeatures.map((f) => (
                <div key={f.title} className="flex flex-col gap-2 rounded-md border border-(--neutral-100) bg-(--neutral-50) p-4">
                  <f.icon className="size-4 text-(--neutral-400)" aria-hidden={true} />
                  <p className="pt-1 text-xs font-bold text-(--neutral-700)">{f.title}</p>
                  <p className="text-[10px] leading-relaxed text-(--neutral-400)">{f.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
      </Reveal>

      {/* Core Brand */}
      <Reveal>
      <section className="flex flex-col gap-8">
        <SectionRule title="Core Brand 品牌核心" color="var(--neutral-700)" />
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-3">
          {coreBrand.map((item) => (
            <BrandCard key={item.name} item={item} />
          ))}
        </div>
      </section>
      </Reveal>

      {/* Gradient Application */}
      <Reveal>
      <section className="flex flex-col gap-8">
        <SectionRule title="Gradient Application 漸層應用" color="var(--fc-anchor-grey)" />
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-3">
          {gradients.map((item) => (
            <GradientCard key={item.name} item={item} />
          ))}
        </div>
      </section>
      </Reveal>

      {/* Semantic Indicators */}
      <Reveal>
      <section className="flex flex-col gap-8">
        <SectionRule title="Semantic Indicators 語意狀態色" color="var(--fc-anchor-grey)" />
        <div className="grid grid-cols-2 gap-6 sm:grid-cols-4">
          {semantics.map((item) => (
            <SemanticCard key={item.name} item={item} />
          ))}
        </div>
      </section>
      </Reveal>

      {/* Neutral Palette */}
      <Reveal>
      <section className="flex flex-col gap-8">
        <SectionRule title="Neutral Palette 中性色階" color="var(--fc-anchor-grey)" />
        <div className="overflow-x-auto rounded-lg border border-(--fc-glass-border) bg-(--fc-glass-bg) p-8 shadow-[0_4px_20px_0_rgba(0,0,0,0.03)] backdrop-blur-[10px]">
          <div className="grid min-w-[600px] grid-cols-5 gap-x-6 gap-y-10">
            {neutrals.map((item) => (
              <NeutralSwatch key={item.step} item={item} />
            ))}
          </div>
        </div>
      </section>
      </Reveal>
    </div>
  );
}
