import { ArrowDown, ArrowUp, Maximize2, Minimize2, X } from "lucide-react";
import { CopyValue } from "@/components/foundations/copy-value";
import { Reveal } from "@/components/motion/reveal";

type DurationRow = {
  token: string;
  cssVar: string;
  value: string;
  usage: string;
};

const durationScale: DurationRow[] = [
  {
    token: "ms-100",
    cssVar: "var(--duration-100)",
    value: "100ms",
    usage: "極微小的回饋：如按鈕點擊後的微幅顏色變化。",
  },
  {
    token: "ms-200",
    cssVar: "var(--duration-200)",
    value: "200ms",
    usage: "標準互動：如 Tooltip 出現、開關 (Switch) 切換。",
  },
  {
    token: "ms-300",
    cssVar: "var(--duration-300)",
    value: "300ms",
    usage: "系統標配：選單展開、小型組件的位移或縮放。",
  },
  {
    token: "ms-500",
    cssVar: "var(--duration-500)",
    value: "500ms",
    usage: "大型動作：如 Modal 對話框彈出、側邊抽屜展開。",
  },
];

type EasingCard = {
  name: string;
  token: string;
  code: string;
  path: string;
  description: string;
};

const easingCards: EasingCard[] = [
  {
    name: "Standard",
    token: "Easing-Standard",
    code: "cubic-bezier(0.4, 0, 0.2, 1)",
    path: "M0,120 C80,120 40,0 200,0",
    description: "系統預設：最自然的加速與減速，模擬物理慣性。",
  },
  {
    name: "Decelerate",
    token: "Easing-Decelerate",
    code: "cubic-bezier(0, 0, 0.2, 1)",
    path: "M0,120 C0,120 40,0 200,0",
    description: "進場專用：快速進入並緩慢停下，給人一種精準著陸感。",
  },
  {
    name: "Accelerate",
    token: "Easing-Accelerate",
    code: "cubic-bezier(0.4, 0, 1, 1)",
    path: "M0,120 C80,120 200,0 200,0",
    description: "退場專用：緩慢啟動並快速離開，減少使用者等待感。",
  },
];

const tableGridCols = "grid-cols-[100px_90px_1fr]";

function SectionHeading({ title }: { title: string }) {
  return (
    <div className="flex w-full items-center justify-between gap-4 border-b pb-2" style={{ borderColor: "var(--fc-section-rule)" }}>
      <h3 className="font-sans text-2xl font-bold tracking-[-0.02px]" style={{ color: "var(--fc-anchor-grey)" }}>
        {title}
      </h3>
    </div>
  );
}

function DurationRowView({ row }: { row: DurationRow }) {
  return (
    <div className={`grid ${tableGridCols} items-center gap-x-4 border-t border-[#f3f4f3] px-5 py-5 first:border-t-0`}>
      <div className="flex w-fit items-center gap-1.5 rounded-xs bg-[#f4f4f5] px-2 py-1">
        <span className="font-mono text-xs font-bold text-(--brand-syncrobotic)">{row.token}</span>
        <CopyValue value={row.cssVar} className="size-3 text-(--neutral-400)" />
      </div>
      <span className="text-sm text-[#1a1c1c]">{row.value}</span>
      <span className="pr-4 text-sm leading-[1.4] text-[#474552]">{row.usage}</span>
    </div>
  );
}

function EasingCurve({ path }: { path: string }) {
  return (
    <svg viewBox="0 0 200 120" className="h-[145px] w-full" aria-hidden="true">
      <path d={path} fill="none" stroke="var(--brand-syncrobotic)" strokeWidth="3" strokeLinecap="round" />
      <circle cx="0" cy="120" r="3.5" fill="var(--brand-syncrobotic)" opacity="0.4" />
      <circle cx="200" cy="0" r="3.5" fill="var(--brand-syncrobotic)" />
    </svg>
  );
}

function EasingCardView({ card }: { card: EasingCard }) {
  return (
    <div className="flex flex-col gap-6 rounded-2xl border border-[rgba(201,196,212,0.15)] bg-white p-8">
      <div className="flex flex-col gap-1">
        <h4 className="text-lg font-bold text-[#1a1c1c]">{card.name}</h4>
        <p className="font-mono text-xs font-bold text-(--brand-syncrobotic)">{card.token}</p>
        <p className="font-mono text-xs text-[#474552]">{card.code}</p>
      </div>
      <EasingCurve path={card.path} />
      <p className="text-sm leading-[1.625] text-[#474552]">{card.description}</p>
    </div>
  );
}

const implementationCode = `/* 進場範例 */
.modal-enter {
  transition-duration: var(--duration-slow);
  transition-timing-function: var(--easing-decelerate);
  transform: translateY(0) scale(1);
  opacity: 1;
}

/* 退場範例 */
.modal-exit {
  transition-duration: var(--duration-fast);
  transition-timing-function: var(--easing-accelerate);
  transform: scale(0.95);
  opacity: 0;
}`;

function ImplementationGuide() {
  return (
    <div
      className="w-full overflow-hidden rounded-2xl border backdrop-blur-[6px]"
      style={{
        background: "rgba(42,39,63,0.95)",
        borderColor: "rgba(59,46,143,0.2)",
        boxShadow: "0px 20px 25px -5px rgba(0,0,0,0.1), 0px 8px 10px -6px rgba(0,0,0,0.1)",
      }}
    >
      <div className="flex items-center justify-between border-b border-white/10 bg-white/5 px-6 py-4">
        <div className="flex items-center gap-4">
          <div className="flex items-start gap-1.5">
            <span className="size-3 rounded-full" style={{ background: "#ff5f56" }} />
            <span className="size-3 rounded-full" style={{ background: "#ffbd2e" }} />
            <span className="size-3 rounded-full" style={{ background: "#27c93f" }} />
          </div>
          <span className="font-sans text-[11px] font-bold tracking-[1.1px] text-[#94a3b8] uppercase">Implementation Guide</span>
        </div>
        <div className="flex items-start gap-4">
          <span className="font-sans text-[11px] font-bold tracking-[1.1px] text-[#c7bfff] uppercase">CSS Variables</span>
          <span className="font-sans text-[11px] font-bold tracking-[1.1px] text-[#64748b] uppercase">Tailwind Config</span>
        </div>
      </div>
      <div className="overflow-x-auto p-8">
        <pre className="font-mono text-sm leading-[1.625] whitespace-pre text-[#c7bfff]">{implementationCode}</pre>
      </div>
      <div className="flex items-center justify-between border-t border-white/10 bg-white/5 px-6 py-3">
        <span className="font-sans text-[10px] font-medium text-[#64748b]">v2.4.0 • Easing Tokens</span>
        <div className="flex items-center gap-2">
          <CopyValue value={implementationCode} className="size-3 text-[#94a3b8]" label="Copy implementation guide code" />
          <span className="font-sans text-[11px] font-bold text-[#94a3b8]">Copy Code</span>
        </div>
      </div>
    </div>
  );
}

function EnterIconRow({
  icon: Icon,
  title,
  children,
}: {
  icon: React.ComponentType<{ className?: string; "aria-hidden"?: boolean }>;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex items-start gap-6">
      <div className="flex size-12 shrink-0 items-center justify-center rounded bg-[#ebeaf2]">
        <Icon className="size-4.5 text-(--brand-syncrobotic)" aria-hidden />
      </div>
      <div className="flex flex-col gap-1.5">
        <h4 className="text-lg font-bold text-[#3b2e8f]">{title}</h4>
        <p className="max-w-[357px] text-sm leading-[1.625] text-[#475569]">{children}</p>
      </div>
    </div>
  );
}

export default function FoundationsMotionPage() {
  return (
    <div className="flex flex-col gap-16 pt-8">
      {/* Page header */}
      <Reveal>
        <header className="flex flex-col gap-5">
          <p className="font-sans text-xs font-bold uppercase tracking-[2.4px] text-(--fc-eyebrow)">
            FOUNDATIONS &gt; <span>Motion</span>
          </p>
          <h1 className="font-brand text-6xl font-black tracking-[2px] text-(--fc-anchor-grey)">Motion</h1>
          <p className="max-w-prose text-lg leading-[1.6] text-(--fc-body)">
            動效是 SyncAI 系統的空間語言，透過物理感的位移與流暢的移動，定義了組件間的因果關係與層次流動，藉由一致的轉場節奏，在確保操作俐落感的同時，也賦予介面如同精密機械般連貫且穩定的運作質感。
          </p>
        </header>
      </Reveal>

      {/* DURATION */}
      <Reveal>
      <section className="flex flex-col gap-12">
        <SectionHeading title="DURATION 持續時間" />
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
          <div className="flex flex-col gap-4 lg:col-span-1">
            <h3 className="font-sans text-xl font-medium tracking-[-0.75px] text-(--brand-syncrobotic)">Timing Tokens</h3>
            <p className="text-base leading-[1.625] text-(--fc-body)">
              為了確保操作體驗的一致性，系統內所有互動轉場必須嚴格對應至這四組基礎持續時間，以此構建出層次分明且具備邏輯律動感的介面語言。
            </p>
          </div>
          <div className="overflow-hidden rounded-lg border bg-white lg:col-span-2" style={{ borderColor: "rgba(201,196,212,0.15)" }}>
            <div className={`grid ${tableGridCols} gap-x-4 px-5 py-5`} style={{ background: "#f3f4f3" }}>
              <span className="font-sans text-[11px] font-bold tracking-[1.1px] text-[#474552] uppercase">Token</span>
              <span className="font-sans text-[11px] font-bold tracking-[1.1px] text-[#474552] uppercase">Value</span>
              <span className="font-sans text-[11px] font-bold tracking-[1.1px] text-[#474552] uppercase">Recommended Usage</span>
            </div>
            <div>
              {durationScale.map((row) => (
                <DurationRowView key={row.token} row={row} />
              ))}
            </div>
          </div>
        </div>
      </section>
      </Reveal>

      {/* EASING */}
      <Reveal>
      <section className="flex flex-col gap-12">
        <SectionHeading title="EASING 緩動曲線" />
        <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
          {easingCards.map((card) => (
            <EasingCardView key={card.name} card={card} />
          ))}
        </div>
        <ImplementationGuide />
      </section>
      </Reveal>

      {/* ENTER */}
      <Reveal>
      <section className="flex flex-col gap-12">
        <SectionHeading title="ENTER 進場" />
        <div className="grid grid-cols-1 gap-12 md:grid-cols-2">
          <div className="flex flex-col gap-8">
            <h3 className="font-sans text-xl font-medium tracking-[-0.75px] text-(--brand-syncrobotic)">進場邏輯</h3>
            <div className="flex flex-col gap-8">
              <EnterIconRow icon={ArrowUp} title="Slide Up + Fade In">
                頁面內容的標準進場方式，元件向上移動 24px，同時透明度由 0% 轉變為 100%，搭配<b className="font-bold">Easing-Standard</b>
                ，營造出具備引導性的落位安定感。
              </EnterIconRow>
              <EnterIconRow icon={Maximize2} title="Scale + Fade In">
                用於對話框與彈出視窗，縮放比例從 95% 起始，平滑沉降至 100%，透過比例變化創造深度感與視覺焦點，模擬物件從空間背景中浮現的效果。
              </EnterIconRow>
            </div>
          </div>
          <div
            className="flex flex-col items-center justify-center gap-4 overflow-hidden rounded-3xl border p-12"
            style={{ background: "#ebeaf2", borderColor: "rgba(201,196,212,0.15)" }}
          >
            <div
              className="motion-safe:animate-cascade-rise h-12 w-full rounded border border-[#e2e2e2] bg-white shadow-[0px_1px_2px_0px_rgba(0,0,0,0.05)]"
              style={{ animationDelay: "0s" }}
            />
            <div
              className="motion-safe:animate-cascade-rise h-12 w-full rounded border border-[#e2e2e2] bg-white shadow-[0px_1px_2px_0px_rgba(0,0,0,0.05)]"
              style={{ animationDelay: "0.3s" }}
            />
            <div
              className="motion-safe:animate-cascade-rise h-12 w-[75%] rounded border border-[#e2e2e2] bg-white shadow-[0px_1px_2px_0px_rgba(0,0,0,0.05)]"
              style={{ animationDelay: "0.6s" }}
            />
            <span className="pt-2 font-sans text-[10px] font-bold tracking-[0.96px] text-[#94a3b8] uppercase">
              Cascade Entry Preview
            </span>
          </div>
        </div>
      </section>
      </Reveal>

      {/* EXIT */}
      <Reveal>
      <section className="flex flex-col gap-12">
        <SectionHeading title="Exit 退場" />
        <div className="grid grid-cols-1 gap-12 md:grid-cols-2">
          <div
            className="flex aspect-square items-center justify-center self-start rounded-3xl border-2 border-dashed bg-white p-0.5"
            style={{ borderColor: "rgba(201,196,212,0.15)" }}
          >
            <div className="flex size-32 items-center justify-center rounded-xl bg-[#f3f4f3]">
              <X className="motion-safe:animate-exit-pulse size-5 text-[#94a3b8]" aria-hidden />
            </div>
          </div>
          <div className="flex flex-col gap-8 md:pl-12">
            <h3 className="font-sans text-xl font-medium tracking-[-0.75px] text-(--brand-syncrobotic)">退場邏輯</h3>
            <div className="flex flex-col gap-8">
              <EnterIconRow icon={Minimize2} title="Scale Down + Fade Out">
                預設的退場模式，元件縮小至 90%，同時伴隨透明度淡出，透過視覺縮小模擬物件向背景層深處退去的物理現象，強化 Z 軸的空間連貫性，暗示該資訊已被收納或暫時隱藏。
              </EnterIconRow>
              <EnterIconRow icon={ArrowDown} title="Slide Down + Fade Out">
                用於臨時通知或底部面板，元件沿 Y 軸向下移動並淡出，向下的軌跡傳達出任務的完成或捨棄信號，代表資訊已被放下，讓使用者能無負擔地回到主線操作。
              </EnterIconRow>
            </div>
          </div>
        </div>
      </section>
      </Reveal>
    </div>
  );
}
