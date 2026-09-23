import type { ComponentType } from "react";
import { Focus, Hand, ListOrdered, SkipForward, Check } from "lucide-react";
import { Reveal } from "@/components/motion/reveal";
import { Stagger, StaggerItem } from "@/components/motion/stagger";

type ContrastSwatch = {
  bg: string;
  label: string;
  hex: string;
  ratio: string;
  description: string;
};

const contrastSwatches: ContrastSwatch[] = [
  {
    bg: "var(--brand-syncrobotic)",
    label: "Primary Color",
    hex: "#5347A8",
    ratio: "7.41:1",
    description: "確保品牌主色在白色背景上具備足夠的辨識度，適用於標題與強調元素。",
  },
  {
    // spec-exempt（色）：色票畫的是 #515353 本人（右邊那行 hex 就是它），
    // 而 7.74:1 是它對白底量出來的數字。跟著主題翻面會讓這個數字失真。
    bg: "#515353",
    label: "Anchor Grey",
    hex: "#515353",
    ratio: "7.74 : 1",
    description: "灰階色調經過精確校準，確保內文段落即便在長篇閱讀下也能保持高度舒適感。",
  },
];

type TextRule = {
  eyebrow: string;
  value: string;
  large?: boolean;
  bordered?: boolean;
};

const textRules: TextRule[] = [
  {
    eyebrow: "一般內文 (Normal Text)",
    value: "14px 以上文字必須達到至少 4.5:1 的對比比率。",
    bordered: true,
  },
  {
    eyebrow: "大型文字 (Large Text)",
    value: "24px 或 18.5px 加粗文字需達到 3:1 比率。",
    large: true,
    bordered: true,
  },
  {
    eyebrow: "互動元素 (Active Components)",
    value: "狀態提示與圖示應具備獨立可辨識性。",
  },
];

type KeyboardItem = {
  icon: ComponentType<{ className?: string; "aria-hidden"?: boolean }>;
  title: string;
  description: string;
};

const keyboardItems: KeyboardItem[] = [
  {
    icon: ListOrdered,
    title: "邏輯導覽順序",
    description: "Tab 鍵導覽必須遵循視覺佈局（左至右、上至下），任何模態視窗開啟時，導覽焦點必須鎖定在該組件內。",
  },
  {
    icon: Focus,
    title: "顯著聚焦狀態",
    description: "所有互動元素在獲得焦點時必須具備高對比度的外框，建議使用 2px 以上寬度並保持與背景的間距。",
  },
  {
    icon: SkipForward,
    title: "快速跳過連結",
    description: "頁面起始處應包含隱藏的跳至主內容連結，讓鍵盤使用者能避開重複的導航選單。",
  },
];

/* spec-exempt（色碼）：下面這些是給人看的程式碼範例，字串裡的色碼是內容本身。 */
const focusVisibleCode = `:focus-visible {
  outline: 3px solid #5C50B2;
  outline-offset: 4px;
  border-radius: 4px;
}`;

type ScreenReaderCard = {
  tag: string;
  title: string;
  description: string;
};

const screenReaderCards: ScreenReaderCard[] = [
  {
    tag: "ARIA",
    title: "語意化標籤",
    description: "對於純圖示或複雜互動組件，必須使用 aria-label 提供精確的內容描述，確保輔助技術能正確解讀。",
  },
  {
    tag: "Live",
    title: "動態內容通知",
    description: "動態更新的訊息（如表單驗證錯誤）需設置為 polite 或 assertive 級別通知使用者。",
  },
];

type ChecklistItem = {
  title: string;
  description: string;
  bold?: boolean;
};

const checklistItems: ChecklistItem[] = [
  {
    title: "使用語義化 HTML5",
    description: "優先使用 <main>, <nav>, <section> 等標籤。",
    bold: true,
  },
  {
    title: "表單標籤明確綁定",
    description: "確保每個輸入項都有對應的 label 或 aria-labelledby。",
  },
  {
    title: "避免純色彩傳達資訊",
    description: "錯誤狀態不可僅依賴紅色，需搭配圖示或文字說明。",
  },
  {
    title: "替代文字檢核",
    description: "所有非裝飾性圖片皆須具備描述性的 alt 屬性。",
  },
];

function CardHeading({ title }: { title: string }) {
  return (
    <h3 className="font-sans text-2xl font-bold tracking-[-0.02px] text-(--fc-anchor-grey)">{title}</h3>
  );
}

function ContrastSwatchView({ swatch }: { swatch: ContrastSwatch }) {
  return (
    <div className="flex min-h-[200px] flex-col gap-4 rounded-lg p-6" style={{ background: swatch.bg }}>
      <div className="flex flex-col gap-1">
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium text-white/80">{swatch.label}</span>
          <span className="rounded-xs bg-white/20 px-2 py-0.5 font-mono text-[10px] font-bold text-white">{swatch.hex}</span>
        </div>
        <p className="pt-1 font-sans text-5xl font-black text-white">{swatch.ratio}</p>
        <p className="pt-1 text-xs font-bold tracking-[1.2px] text-white/80">Pass AAA</p>
      </div>
      <p className="text-xs leading-[1.625] text-white/70">{swatch.description}</p>
    </div>
  );
}

function TextRuleView({ rule }: { rule: TextRule }) {
  return (
    <div className={`flex flex-col gap-1.5 ${rule.bordered ? "border-b pb-4" : ""}`} style={{ borderColor: "rgba(201,196,212,0.1)" }}>
      <span className="font-sans text-xs font-bold text-(--fc-brand-ink)">{rule.eyebrow}</span>
      <p className={rule.large ? "text-lg leading-[1.25] font-bold text-(--fc-body)" : "text-sm leading-[1.625] text-(--fc-body)"}>
        {rule.value}
      </p>
    </div>
  );
}

function KeyboardItemView({ item }: { item: KeyboardItem }) {
  const Icon = item.icon;
  return (
    <div className="flex items-start gap-4">
      <div className="flex size-10 shrink-0 items-center justify-center rounded-md" style={{ background: "rgba(59,46,143,0.1)" }}>
        <Icon className="size-5 text-(--fc-brand-ink)" aria-hidden />
      </div>
      <div className="flex flex-col gap-1">
        <h4 className="font-sans text-lg font-bold text-(--fc-brand-ink)">{item.title}</h4>
        <p className="max-w-[320px] text-sm leading-[1.625] text-(--fc-body)">{item.description}</p>
      </div>
    </div>
  );
}

function PathBox({ label, variant }: { label: string; variant: "active" | "default" | "muted" }) {
  const styles: Record<string, string> = {
    active: "border-2 border-dashed font-bold",
    default: "border-2",
    muted: "opacity-40 font-normal",
  };
  return (
    <div
      className={`flex h-[52px] items-center justify-center rounded-xs px-1 text-center text-[10px] ${styles[variant]}`}
      style={{
        borderColor: variant === "active" ? "var(--fc-eyebrow)" : variant === "default" ? "var(--neutral-300)" : undefined,
        background: variant === "muted" ? "var(--fc-stage)" : undefined,
        color: variant === "active" ? "var(--fc-eyebrow)" : "var(--fc-body)",
      }}
    >
      {label}
    </div>
  );
}

function ScreenReaderCardView({ card }: { card: ScreenReaderCard }) {
  return (
    <div className="flex flex-col gap-2 rounded-xl border bg-(--bg-surface) p-6" style={{ borderColor: "rgba(201,196,212,0.05)" }}>
      <div className="flex items-center gap-3">
        {/* 底色在兩個模式都是淡紫（--brand-active-tint 不翻面），所以字色也固定壓墨：
              跟著 --fc-body 走的話，深色下會變成淺灰壓淡紫，1.5:1。 */}
        <span className="rounded-xs bg-(--brand-active-tint) px-2 py-0.5 text-[10px] font-bold text-(--neutral-800)">{card.tag}</span>
        <span className="font-sans text-sm font-bold text-(--fc-brand-ink)">{card.title}</span>
      </div>
      <p className="text-sm leading-[1.625] text-(--fc-body)">{card.description}</p>
    </div>
  );
}

function ChecklistItemView({ item }: { item: ChecklistItem }) {
  return (
    <div className="flex gap-6 border-b pb-6" style={{ borderColor: "rgba(255,255,255,0.1)" }}>
      <div className="flex size-8 shrink-0 items-center justify-center rounded-xs" style={{ background: "var(--fc-eyebrow)" }}>
        <Check className="size-3.5 text-white" aria-hidden />
      </div>
      <div className="flex flex-col gap-1">
        <h4 className={`text-lg text-[var(--neutral-100)] ${item.bold ? "font-bold" : "font-normal"}`}>{item.title}</h4>
        <p className="text-sm text-white/60">{item.description}</p>
      </div>
    </div>
  );
}

function TouchTargetSample({
  size,
  label,
  sub,
  variant,
}: {
  size: number;
  label: string;
  sub: string;
  variant: "primary" | "secondary";
}) {
  const isPrimary = variant === "primary";
  return (
    <div className="flex flex-col items-center gap-4">
      <div
        className={`relative flex items-center justify-center rounded ${isPrimary ? "" : "border bg-(--bg-surface)"}`}
        style={{
          width: size,
          height: size,
          background: isPrimary ? "var(--brand-syncrobotic)" : undefined,
          borderColor: isPrimary ? undefined : "rgba(201,196,212,0.3)",
          boxShadow: isPrimary
            ? "0px 10px 15px -3px rgba(59,46,143,0.2), 0px 4px 6px -4px rgba(59,46,143,0.2)"
            : "0px 1px 1px 0px rgba(0,0,0,0.05)",
        }}
      >
        <Hand className={isPrimary ? "size-4 text-white" : "size-4.5 text-(--fc-brand-ink)"} aria-hidden />
        <span
          className={`absolute top-1 left-1 font-mono text-[10px] font-black ${isPrimary ? "text-white" : "text-(--fc-brand-ink)"}`}
        >
          {size}
        </span>
        <span
          className={`absolute right-1 bottom-1 font-mono text-[10px] font-black ${isPrimary ? "text-white" : "text-(--fc-brand-ink)"}`}
        >
          {size}
        </span>
      </div>
      <div className="flex flex-col items-center gap-0.5">
        <span className="text-center text-[10px] tracking-[-0.5px] text-[var(--fc-heading-strong)]">{label}</span>
        <span className="text-center text-[10px] text-(--fc-body)">{sub}</span>
      </div>
    </div>
  );
}

function TargetSpacingSample() {
  return (
    <div className="flex flex-col items-center gap-8">
      <div className="grid grid-cols-2 gap-2">
        <span className="size-4 rounded-xs" style={{ background: "rgba(201,196,212,0.2)" }} />
        <span className="size-4 rounded-xs" style={{ background: "rgba(201,196,212,0.2)" }} />
        <span className="size-4 rounded-xs" style={{ background: "rgba(59,46,143,0.2)" }} />
        <span className="size-4 rounded-xs" style={{ background: "rgba(201,196,212,0.2)" }} />
      </div>
      <div className="flex flex-col items-center gap-0.5">
        <span className="text-center text-[10px] tracking-[-0.5px] text-[var(--fc-heading-strong)]">目標間距</span>
        <span className="text-center text-[10px] text-(--fc-body)">8px Minimum Gap</span>
      </div>
    </div>
  );
}

export default function FoundationsAccessibilityPage() {
  return (
    <div className="flex flex-col gap-16 pt-8">
      {/* Page header */}
      <Reveal>
        <header className="flex flex-col gap-5">
          <h1 className="font-brand text-[64px]/[1.1] font-black tracking-[2px] text-(--fc-page-title)">Accessibility</h1>
          <p className="text-lg leading-[1.6] text-(--fc-body)">
            SyncAI 的設計核心在於確保每一位使用者，無論其身體能力或環境限制，都能流暢地與我們的數位介面互動，我們遵循 WCAG 2.1 標準，將無障礙視為設計卓越的必要條件。
          </p>
        </header>
      </Reveal>

      {/* Bento grid */}
      <Stagger whileInView className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* 1. Color Contrast */}
        <StaggerItem
          className="flex flex-col gap-8 rounded-xl border p-10 lg:col-span-8"
          style={{ background: "var(--fc-stage)", borderColor: "rgba(201,196,212,0.1)" }}
        >
          <div className="flex items-center justify-between gap-4">
            <CardHeading title="色彩對比度" />
            <span
              className="rounded-md px-3 py-1 text-center font-sans text-[10px] leading-[1.5] font-black tracking-[1px] text-(--fc-brand-ink)"
              style={{ background: "rgba(59,46,143,0.1)" }}
            >
              WCAG 2.1
              <br />
              AA/AAA
            </span>
          </div>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            {contrastSwatches.map((swatch) => (
              <ContrastSwatchView key={swatch.label} swatch={swatch} />
            ))}
          </div>
        </StaggerItem>

        {/* 2. Text Readability */}
        <StaggerItem
          className="flex flex-col gap-6 rounded-xl border bg-(--bg-surface) p-10 drop-shadow-[0px_1px_1px_rgba(0,0,0,0.05)] lg:col-span-4"
          style={{ borderColor: "rgba(201,196,212,0.1)" }}
        >
          <CardHeading title="文字可讀性" />
          <div className="flex flex-col gap-4">
            {textRules.map((rule) => (
              <TextRuleView key={rule.eyebrow} rule={rule} />
            ))}
          </div>
        </StaggerItem>

        {/* 3. Keyboard Navigation */}
        <StaggerItem className="flex flex-col gap-8 rounded-xl border bg-(--bg-surface) p-8 sm:p-12 lg:col-span-12" style={{ borderColor: "rgba(201,196,212,0.1)" }}>
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-2 lg:gap-16">
            <div className="flex flex-col gap-8">
              <CardHeading title="鍵盤導覽規則與路徑" />
              <div className="flex flex-col gap-8">
                {keyboardItems.map((item) => (
                  <KeyboardItemView key={item.title} item={item} />
                ))}
              </div>
            </div>
            <div
              className="flex flex-col justify-center gap-4 rounded-lg border p-8"
              style={{ background: "var(--fc-stage)", borderColor: "rgba(201,196,212,0.2)" }}
            >
              <span className="font-sans text-[12px] tracking-[1.1px] text-(--fc-eyebrow)">系統導覽路徑圖解</span>
              <div
                className="rounded-xl border bg-(--bg-surface) p-6"
                style={{ borderColor: "rgba(201,196,212,0.1)", boxShadow: "inset 0px 2px 4px 0px rgba(0,0,0,0.05)" }}
              >
                <div className="grid grid-cols-3 gap-4">
                  <PathBox label="1. Header" variant="active" />
                  <PathBox label="2. Sidebar" variant="default" />
                  <PathBox label="Ads/Side" variant="muted" />
                  <div className="col-span-2">
                    <PathBox label="3. Main Content" variant="default" />
                  </div>
                  <PathBox label="4. Footer" variant="default" />
                </div>
              </div>
              {/* 程式碼視窗的底是固定的深色，兩個模式都一樣 —— 跟 Motion / Breakpoints 那兩個
                  視窗同一個值。原本寫的是 --fc-heading-strong，那是「最強的字色」：亮色下它
                  剛好是 #1a1a2e，看起來像深色視窗，但深色模式一翻面就變成 #f0f0f5，
                  整塊翻成白的，上面那行淺紫的程式碼跟著讀不到。字色不能拿來當底。 */}
              <div className="rounded-xl p-4" style={{ background: "rgba(42,39,63,0.95)" }}>
                <pre className="overflow-x-auto font-mono text-[12px] leading-[1.45] whitespace-pre text-(--brand-active-tint)">{focusVisibleCode}</pre>
              </div>
            </div>
          </div>
        </StaggerItem>

        {/* 4. Touch Target Specs */}
        <StaggerItem className="relative flex flex-col gap-4 overflow-hidden rounded-xl p-8 sm:p-10 lg:col-span-6" style={{ background: "var(--fc-stage)" }}>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-4 bottom-0 size-48 opacity-40"
            style={{
              backgroundImage: "radial-gradient(circle, rgba(0,0,0,0.15) 1px, transparent 1px)",
              backgroundSize: "12px 12px",
            }}
          />
          <div className="relative flex flex-col gap-4">
            <CardHeading title="觸控目標規範" />
            <p className="max-w-sm text-base leading-[1.5] text-(--fc-body)">
              為確保行動裝置與觸控螢幕的精確互動，減少誤觸，系統內所有可點擊元件（按鈕、選單、切換開關）必須符合下列最小尺寸規範。
            </p>
            <div className="flex flex-wrap items-start gap-10 pt-6">
              <TouchTargetSample size={44} label="最小觸控區" sub="Min 44 x 44 px" variant="primary" />
              <TouchTargetSample size={56} label="理想觸控區" sub="Optimal 56 x 56 px" variant="secondary" />
              <TargetSpacingSample />
            </div>
          </div>
        </StaggerItem>

        {/* 5. Screen Reader Support */}
        <StaggerItem className="flex flex-col gap-6 rounded-xl border p-8 sm:p-10 lg:col-span-6" style={{ background: "var(--fc-stage)", borderColor: "rgba(201,196,212,0.1)" }}>
          <CardHeading title="螢幕閱讀器支持" />
          <div className="flex flex-col gap-4">
            {screenReaderCards.map((card) => (
              <ScreenReaderCardView key={card.tag} card={card} />
            ))}
          </div>
        </StaggerItem>

        {/* 6. Developer Checklist */}
        <StaggerItem className="flex flex-col gap-10 rounded-xl p-8 sm:p-12 lg:col-span-12" style={{ background: "var(--neutral-700)" }}>
          <h2 className="font-brand text-[32px] font-bold text-[var(--neutral-100)] sm:text-[32px]">開發者實作</h2>
          <div className="grid grid-cols-1 gap-x-12 gap-y-8 sm:grid-cols-2">
            {checklistItems.map((item) => (
              <ChecklistItemView key={item.title} item={item} />
            ))}
          </div>
        </StaggerItem>
      </Stagger>
    </div>
  );
}
