import type { ComponentType, CSSProperties } from "react";
import { Blend, Boxes, Building2, CheckCircle2, CircleX, Info, Layers3, TriangleAlert } from "lucide-react";
import { CopyValue } from "@/components/foundations/copy-value";
import { Reveal } from "@/components/motion/reveal";

type Glyph = ComponentType<{ className?: string; style?: CSSProperties; "aria-hidden"?: boolean }>;

type Feature = { icon: Glyph; title: string; desc: string };

/* 檔案裡這三段各是六十幾個字，擠在 187 寬的格子裡是七行 —— 是拿來讀完的文案，
   不是拿來掃過的。各留一句：一句說它做什麼，一句說為什麼有用。 */
const anchorFeatures: Feature[] = [
  {
    // 兩個圓疊在一起：這一格講的就是把幾組品牌色調和掉。
    icon: Blend,
    title: "視覺減壓",
    desc: "中和多組品牌色的衝擊，長時間操作下讓視覺回到穩定。",
  },
  {
    // 三個方塊：三個子產品共用同一個顏色，比一條鎖鏈更接近字面。
    icon: Boxes,
    title: "一致的語彙",
    desc: "三個子產品之間唯一不變的顏色，切換時仍然認得出來。",
  },
  {
    icon: Layers3,
    title: "深度的基準",
    desc: "介面深度的起點，為上層元件提供對比與空間秩序。",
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

/* 語意色有亮、暗兩套值，檔案（1275:14281）把它們上下兩列並排 —— 同一個
   token 在兩個模式下不是同一個顏色，這件事只有並排才看得出來。 */
type Semantic = { name: string; token: string; icon: Glyph; light: string; dark: string };

const semantics: Semantic[] = [
  { name: "Success", token: "--semantic-success", icon: CheckCircle2, light: "#4F805C", dark: "#4ADE80" },
  { name: "Warning", token: "--semantic-warning", icon: TriangleAlert, light: "#D4A520", dark: "#FBBF24" },
  { name: "Error", token: "--semantic-error", icon: CircleX, light: "#C0392B", dark: "#FF5252" },
  { name: "Info", token: "--semantic-info", icon: Info, light: "#5676AB", dark: "#60A5FA" },
];

/* 中性色階按角色命名，不按階數（1275:14422）。
 *
 * 原本是十個色票排成 5×2 的網格：同一個角色在兩個模式各佔一塊，名字重複出現兩次，
 * 哪一塊是亮、哪一塊是暗只能靠描述文字分辨。改成一列一個角色、兩欄兩個模式 ——
 * 讀者要知道的本來就是「同一個角色在兩個模式分別長什麼樣」，那就讓它們並排。 */
type NeutralRole = {
  token: string;
  /** 亮色模式的值。 */
  light: string;
  /** 深色模式的值。 */
  dark: string;
  desc: string;
};

/* spec-exempt（色碼）：這一頁在展示顏色本身，下面這些陣列裡的十六進位是「要
   被印出來的內容」，不是樣式 —— 指回 token 的話，色票會變成用自己證明自己，
   而且標籤會印出 var(--…) 這串字。 */
const neutralRoles: NeutralRole[] = [
  { token: "--bg-base", light: "#F5F4FA", dark: "#0B0B14", desc: "頁面最底層的內容背景" },
  // 檔案的暗色那一列把它寫成 bg-surface0，亮色那一列寫 bg-surface —— 同一個角色，
  // 兩個名字。程式裡只有 --bg-surface。
  { token: "--bg-surface", light: "#FFFFFF", dark: "#161626", desc: "選單與卡片的表面" },
  { token: "--text-primary", light: "#1A1A2E", dark: "#F0F0F5", desc: "主要文字、標題" },
  { token: "--text-secondary", light: "#565670", dark: "#B0B0C4", desc: "次要文字、描述、圖示" },
  { token: "--text-disabled", light: "#8F8FA8", dark: "#71718A", desc: "禁用狀態的文字" },
];
/* 元件真正吃的那條灰階。角色色（上面那兩排）講的是「這個顏色負責什麼」，
   這條講的是「中間的階要用哪一個」—— 兩者必須同一個色相，否則同一頁上會
   出現兩種灰。三個端點就是角色色本人：50 是亮色頁面底、800 是深色面板、
   900 是深色頁面底。 */
type RampStep = { step: string; hex: string; role?: string };

/* spec-exempt（色碼）：這一頁在展示顏色本身，下面這些陣列裡的十六進位是「要
   被印出來的內容」，不是樣式 —— 指回 token 的話，色票會變成用自己證明自己，
   而且標籤會印出 var(--…) 這串字。 */
const neutralRamp: RampStep[] = [
  { step: "50", hex: "#F5F4FA", role: "= bg-base（亮）" },
  { step: "100", hex: "#F3F3F7" },
  { step: "200", hex: "#E6E5ED" },
  { step: "300", hex: "#D2D0DC" },
  { step: "400", hex: "#9F9CB0" },
  { step: "500", hex: "#706D82" },
  { step: "600", hex: "#3D3B4D" },
  { step: "700", hex: "#272534" },
  { step: "800", hex: "#161626", role: "= bg-surface（暗）" },
  { step: "900", hex: "#0B0B14", role: "= bg-base（暗）" },
];

function RampSwatch({ item }: { item: RampStep }) {
  const light = Number(item.step) <= 300;
  return (
    <div className="flex flex-col gap-2">
      <div
        className="flex h-14 items-end rounded-sm p-2"
        style={{ background: item.hex, border: light ? "1px solid var(--fc-hairline)" : undefined }}
      >
        <span className="font-mono text-[10px]" style={{ color: light ? "#1a1a2e" : "#ffffff" }}>
          {item.hex}
        </span>
      </div>
      <div className="flex items-center gap-1.5">
        <span className="font-sans text-[10px] whitespace-nowrap text-(--fc-heading-strong)">--neutral-{item.step}</span>
        <CopyValue value={`var(--neutral-${item.step})`} className="size-3 text-(--text-disabled)" />
      </div>
      {item.role ? <span className="font-sans text-[10px] text-(--text-disabled)">{item.role}</span> : null}
    </div>
  );
}

function SectionRule({ title, color }: { title: string; color: string }) {
  return (
    <div className="flex w-full items-center border-b pb-2" style={{ borderColor: "var(--fc-section-rule)" }}>
      <h3 className="font-sans text-2xl font-bold tracking-[-0.02px]" style={{ color }}>
        {title}
      </h3>
    </div>
  );
}

function BrandCard({ item }: { item: (typeof coreBrand)[number] }) {
  return (
    <div className="flex flex-col overflow-hidden rounded-xl border border-(--fc-hairline) bg-(--fc-glass-bg) p-4 shadow-[0_4px_20px_0_rgba(0,0,0,0.03)] backdrop-blur-[10px]">
      <div
        className="flex h-48 flex-col justify-between rounded-md p-4"
        style={{ background: item.bg }}
      >
        <span className="inline-flex w-fit items-center rounded-full border border-white/20 bg-white/15 px-2.5 py-1 font-sans text-xs font-bold tracking-[1px] text-white backdrop-blur-[2px]">
          {item.badge}
        </span>
        <span className="font-sans text-xs tracking-[-0.5px] text-white/85">{item.subtitle}</span>
      </div>
      {/* 色碼跟著名字走，token 自己一行：--LOCALMIND-PRIMARY 這種長度跟色碼
          並排時只剩 4px，看起來像要撞上去（--SYNCROBOTIC-PRIMARY 根本是 0）。 */}
      <div className="flex flex-col gap-1 pt-6">
        {/* flex-wrap：768 上三張卡並排時，名字加色碼加複製鍵排不下（量到溢出
            5～15px），不換行的話會擠出卡片。 */}
        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
          <p className="text-base text-(--fc-heading-strong)">{item.name}</p>
          <div className="flex shrink-0 items-center gap-2">
            {/* 色碼原本印成品牌色本人，深色翻面後壓在深底上只有 2.5～3.8:1。
                顏色上面那塊 h-48 的色票已經講完了，色碼跟著內文走就好 ——
                跟下面「中性色階」那張卡的色碼同一種寫法。 */}
            <span className="text-lg font-bold text-(--fc-heading-strong)">{item.hex}</span>
            <CopyValue value={item.hex} className="size-4 text-(--text-disabled)" />
          </div>
        </div>
        <p className="font-mono text-xs tracking-[1px] text-(--text-disabled)">{item.token}</p>
      </div>
    </div>
  );
}

function GradientCard({ item }: { item: (typeof gradients)[number] }) {
  return (
    <div className="flex flex-col overflow-hidden rounded-xl border border-(--fc-hairline) bg-(--fc-glass-bg) p-4 shadow-[0_4px_20px_0_rgba(0,0,0,0.03)] backdrop-blur-[10px]">
      <div className="flex h-48 flex-col justify-between rounded-md p-4" style={{ background: item.bg }}>
        <span className="inline-flex w-fit items-center rounded-full border border-white/20 bg-white/15 px-2.5 py-1 font-sans text-xs font-bold tracking-[1px] text-white uppercase backdrop-blur-[2px]">
          Linear 135°
        </span>
        <div className="flex items-end justify-between">
          <span className="font-sans text-xs tracking-[0.5px] text-white/90 uppercase">Start: {item.start}</span>
          <span className="font-sans text-xs tracking-[0.5px] text-white/90 uppercase">End: {item.end}</span>
        </div>
      </div>
      <div className="flex items-end justify-between pt-6">
        <div className="flex flex-col gap-1">
          <p className="text-base text-(--fc-heading-strong)">{item.name}</p>
          <p className="font-mono text-xs tracking-[1px] text-(--text-disabled)">{item.token}</p>
        </div>
        {/* 其他卡複製色碼，這裡複製整段漸層 —— 一樣是「貼進 CSS 就能用」。 */}
        <CopyValue
          value={`linear-gradient(135deg, ${item.start} 0%, ${item.end} 100%)`}
          label={`Copy ${item.name}`}
          className="size-4 text-(--text-disabled)"
        />
      </div>
    </div>
  );
}

function SemanticCard({ item, mode }: { item: Semantic; mode: "light" | "dark" }) {
  const Icon = item.icon;
  const dark = mode === "dark";
  const color = dark ? item.dark : item.light;
  // 色塊是同一個顏色 10% 疊在那個模式的卡片底色上 —— 暗色模式疊在 #0b0b14
  // 上，不是疊在透明上，不然它會透出亮色的底。
  const surface = dark ? "#0B0B14" : "#FFFFFF";

  return (
    <div
      className="flex h-[265px] flex-col justify-between rounded-xl border p-5 shadow-[0_4px_20px_0_rgba(0,0,0,0.03)]"
      style={{
        background: surface,
        borderColor: dark ? "rgba(255,255,255,0.08)" : "rgba(226,232,240,0.5)",
      }}
    >
      <div
        className="flex h-32 items-center justify-center rounded-md"
        style={{ background: `color-mix(in srgb, ${color} 10%, ${surface})` }}
      >
        <Icon className="size-9" style={{ color }} aria-hidden={true} />
      </div>
      <div className="flex flex-col gap-3">
        {/* flex-wrap：1024 上八張卡並排時，名字加色碼加複製鍵排不下（量到溢出
            2～34px），不換行的話會擠出卡片。 */}
        <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
          {/* 卡片自己畫底（白／#0B0B14），所以字色也只能是字面值：--fc-heading-strong
              會跟著整頁翻面，亮卡上就會變成淺灰壓白。 */}
          <p className="text-lg" style={{ color: dark ? "#F0F0F5" : "#1a1a2e" }}>
            {item.name}
          </p>
          <div className="flex items-center gap-2">
            <span className="text-sm font-bold" style={{ color }}>
              {color}
            </span>
            {/* 複製鍵跟著卡片的模式走，不然暗卡上會有一顆看不見的按鈕。 */}
            <CopyValue value={color} label={`Copy ${item.name} ${mode}`} className="size-4 text-(--text-disabled)" />
          </div>
        </div>
        {/* 分隔線在名稱與 token 之間，不是在色塊底下。 */}
        <p
          className="border-t pt-3 font-mono text-xs tracking-[-0.25px]"
          style={{
            borderColor: dark ? "rgba(255,255,255,0.08)" : "var(--fc-hairline)",
            color: "var(--text-disabled)",
          }}
        >
          {item.token}
        </p>
      </div>
    </div>
  );
}

/* 角色只給一顆點加色碼，不給色票。
 *
 * 顏色長什麼樣子由下面那條階梯負責 —— 這張表要回答的是「這個角色在這個模式是哪一
 * 個值」，那是查表，不是看色。原本一格是 200×48 的色塊，十格就是半個畫面，而那半
 * 個畫面講的事階梯已經講過一次了。
 *
 * 點給 --fc-hairline 的細線：白那一端在亮色頁上、黑那一端在深色頁上，沒有線就是
 * 一個看不見的圓。 */
function RoleValue({ hex }: { hex: string }) {
  return (
    <div className="flex min-w-0 items-center gap-2">
      <span
        aria-hidden="true"
        className="size-4 shrink-0 rounded-full"
        style={{ background: hex, border: "1px solid var(--fc-hairline)" }}
      />
      <span className="font-mono text-xs text-(--fc-heading-strong)">{hex}</span>
      <CopyValue value={hex} label={`Copy ${hex}`} className="size-3.5 shrink-0 text-(--text-disabled)" />
    </div>
  );
}

function NeutralRoleRow({ item }: { item: NeutralRole }) {
  return (
    // 一列三格：角色在左，兩個模式緊接在後。三欄都給固定寬度而不是讓角色那欄吃掉
    // 剩下的空間 —— 拉開之後三欄各據一方，眼睛要橫越半個畫面才把它們連起來。
    // 窄螢幕疊成上下三段，配對關係還在。
    <div className="grid grid-cols-1 items-center gap-2 border-t border-(--fc-hairline) py-3 first:border-t-0 sm:grid-cols-[minmax(0,300px)_170px_170px] sm:gap-6">
      <div className="flex min-w-0 flex-col">
        <div className="flex items-center gap-1.5">
          <span className="font-mono text-xs text-(--fc-heading-strong)">{item.token}</span>
          <CopyValue
            value={`var(${item.token})`}
            label={`Copy var(${item.token})`}
            className="size-3.5 shrink-0 text-(--text-disabled)"
          />
        </div>
        <p className="text-xs leading-snug text-(--fc-body)">{item.desc}</p>
      </div>
      <RoleValue hex={item.light} />
      <RoleValue hex={item.dark} />
    </div>
  );
}

export default function FoundationsColorPage() {
  return (
    <div className="flex flex-col gap-16 pt-8">
      {/* Page header */}
      <Reveal>
        <header className="flex flex-col gap-5">
          <h1 className="font-brand text-[64px]/[1.1] font-black tracking-[2px] text-(--fc-page-title)">Color</h1>
          <p className="text-lg leading-[1.6] text-(--fc-body)">
            SyncAI 介面邏輯下的系統性核心色彩方案，採用生物發光 (Bioluminescent)作為設計語彙，將光影轉化為可精確計算的色彩標記（Tokens），這賦予數位元件深邃且具生命力的視覺層次，更透過極細的發光邊界與智慧對比調節，確保資訊在多樣化的物理情境與設備中，依然能達成最精準的傳達。
          </p>
        </header>
      </Reveal>

      {/* Foundation Anchor */}
      <Reveal>
      <section className="flex flex-col gap-8">
        <SectionRule title="Foundation Anchor 基礎錨點" color="var(--fc-anchor-grey)" />
        {/* 色票與右邊那一欄上下切齊：原本色票固定 256 高、垂直置中，夾在 340 高的
            欄位中間，上下各浮出 42 —— 整塊裡只有它沒有貼齊內距。 */}
        <div className="flex flex-col gap-8 rounded-xl border border-(--fc-hairline) bg-(--fc-glass-bg) p-8 shadow-[0_4px_20px_0_rgba(0,0,0,0.03)] backdrop-blur-[10px] lg:flex-row lg:items-stretch">
          <div
            className="relative flex h-64 w-full shrink-0 flex-col justify-between overflow-hidden rounded-lg p-6 shadow-[0_20px_25px_-5px_rgba(0,0,0,0.1),0_8px_10px_-6px_rgba(0,0,0,0.1)] lg:h-auto lg:w-[268px]"
            /* spec-exempt（色）：這張色票畫的就是 #515353 本人 —— 它印在卡片上、
               也是這一段在講的值。--fc-anchor-grey 是文件站的「標題灰」，深色下
               會翻成淺階；色票跟著翻就等於這張卡在說謊。 */
            style={{ background: "#515353" }}
          >
            {/* 檔案在卡片右上放了一個淡到幾乎看不見的量體圖形（1275:14114），
                不是一團光暈 —— 它給這塊深灰一點結構，而不是一塊髒污。 */}
            <Building2
              aria-hidden="true"
              className="pointer-events-none absolute -top-2 right-2 size-32 text-white/[0.07]"
              strokeWidth={1.5}
            />
            <div className="flex items-start justify-between">
              <span className="inline-flex items-center rounded-full border border-white/20 bg-white/15 px-3 py-1.5 font-sans text-xs font-bold tracking-[1px] text-white uppercase backdrop-blur-[2px]">
                System Anchor
              </span>
              <span className="inline-flex items-center rounded-full border border-white/20 bg-white/15 px-3 py-1.5 font-sans text-xs font-bold tracking-[1px] text-white uppercase backdrop-blur-[2px]">
                Core
              </span>
            </div>
            {/* 名字不折行，所以它自己佔一行；十六進位與 token 併到下面那一行，
                兩邊各據一端。 */}
            <div className="flex flex-col gap-2">
              <p className="font-sans text-[32px] leading-tight whitespace-nowrap text-white">Anchor Grey</p>
              {/* flex-wrap：390 上「--SYSTEM-ANCHOR」（nowrap）加色碼加複製鍵排不下，
                  不換行的話會溢出卡片 8px。 */}
              <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
                <p className="font-sans text-xs tracking-[0.5px] whitespace-nowrap text-white/70">--SYSTEM-ANCHOR</p>
                <div className="flex shrink-0 items-center gap-2">
                  <span className="text-lg font-bold text-white">#515353</span>
                  <CopyValue value="#515353" className="size-4 text-white/70" />
                </div>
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
              {/* 這三格原本穿的是 slate 那一階（#f8fafc / #94a3b8），跟整站的
                  淡紫灰不是同一種灰，而且 10px 的說明用 #94a3b8 壓在 #f8fafc
                  上只有 2.2:1，實際上讀不到。改穿系統自己的那組：底色是頁面
                  底色，字是 text-primary / text-secondary，圖形則用這一段在講
                  的定錨灰本人。 */}
              {anchorFeatures.map((f) => (
                <div
                  key={f.title}
                  // 用 --fc-*（文件站自己的、只有亮色一組）而不是 --bg-base：
                  // 那組會隨 .dark 翻面，這三格就會在一個沒翻面的頁面裡變黑。
                  className="flex flex-col gap-2 rounded-md border border-(--fc-hairline) bg-(--fc-page-bg) p-4"
                >
                  <f.icon className="size-4 text-(--text-disabled)" aria-hidden={true} />
                  <p className="pt-1 text-xs font-bold text-(--fc-heading-strong)">{f.title}</p>
                  <p className="text-xs leading-relaxed text-(--fc-body)">{f.desc}</p>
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
        <SectionRule title="Core Brand 品牌核心" color="var(--fc-anchor-grey)" />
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
        <div className="flex flex-col gap-6">
          {/* 420 寬時兩欄會把「Success #4F805C ⧉」那一列擠到需要 153、只有
              124 可用 —— 窄螢幕一欄就好。 */}
          {(["light", "dark"] as const).map((mode) => (
            <div key={mode} className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {semantics.map((item) => (
                <SemanticCard key={`${mode}-${item.name}`} item={item} mode={mode} />
              ))}
            </div>
          ))}
        </div>
      </section>
      </Reveal>

      {/* Neutral Palette */}
      <Reveal>
      <section className="flex flex-col gap-8">
        <SectionRule title="Neutral Palette 中性色階" color="var(--fc-anchor-grey)" />

        {/* 兩塊東西，各自有標題：上面是「角色」（誰負責什麼），下面是「階」（元件
            實際取用哪一格）。原本兩塊長得一模一樣、中間夾一段解說，讀者分不出它們
            的關係。 */}
        <div className="flex flex-col gap-4">
          {/* 不放說明段落：欄標（TOKEN / LIGHT / DARK）與 token 名自己的描述已經把
              這張表在講什麼說完了，再寫一段是同一件事說兩次。 */}
          <h4 className="font-sans text-base font-bold text-(--fc-heading-strong)">角色</h4>
          <div className="rounded-xl border border-(--fc-hairline) bg-(--fc-glass-bg) px-6 py-5 shadow-[0_4px_20px_0_rgba(0,0,0,0.03)] backdrop-blur-[10px] sm:px-8">
            {/* 欄標只在能並排的寬度出現；疊起來的時候每一格自己帶色碼，不需要它。 */}
            <div className="hidden grid-cols-[minmax(0,300px)_170px_170px] gap-6 pb-2 font-sans text-[10px] tracking-[1.5px] text-(--text-secondary) uppercase sm:grid">
              <span>Token</span>
              <span>Light</span>
              <span>Dark</span>
            </div>
            <div className="flex flex-col">
              {neutralRoles.map((item) => (
                <NeutralRoleRow key={item.token} item={item} />
              ))}
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-4">
          {/* 同上：三個端點跟角色的對應關係印在色票底下（「= bg-base（亮）」那幾
              行），不需要再用一段文字重講一次。 */}
          <h4 className="font-sans text-base font-bold text-(--fc-heading-strong)">階</h4>
          <div className="overflow-x-auto rounded-xl border border-(--fc-hairline) bg-(--fc-glass-bg) p-8 shadow-[0_4px_20px_0_rgba(0,0,0,0.03)] backdrop-blur-[10px]">
            <div className="grid min-w-[860px] grid-cols-10 gap-x-3">
              {neutralRamp.map((item) => (
                <RampSwatch key={item.step} item={item} />
              ))}
            </div>
          </div>
        </div>
      </section>
      </Reveal>
    </div>
  );
}
