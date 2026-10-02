"use client";

import { Children, createContext, isValidElement, useContext, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { useTheme } from "next-themes";
import { ArrowUpRight, Copy, Check } from "lucide-react";
import { cn } from "@/lib/utils";
import { COMPONENT_BY_LABEL, type ComponentLabel } from "@/components/components/component-pages";
import { Segmented } from "@/registry/syncai/ui/segmented";

/**
 * 一個示範面板。頁面照舊同時寫亮色與深色兩塊，由這裡決定顯示哪一塊：
 * 跟當下主題不符的那一塊不渲染。
 *
 * 理由是切到深色之後，並排的那半邊白色不再是說明而是噪音 —— 讀者是來看元件
 * 的，不是來看主題比較的，而比較本來就有右上角那顆月亮可以按。
 *
 * `both` 是逃生口，給「主題本身就是內容」的地方用：Color 頁的中性色階、
 * Elevation 的陰影對照，那些段落的兩排就是要同時看得到。
 */
/** 伺服器繪製時是 false，掛載之後是 true —— 用來擋住主題造成的 hydration 不一致，
 *  而且不必在 effect 裡 setState。 */
function useIsClient() {
  return useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
}

/**
 * 這一塊在當下主題要不要露出來。PreviewPanel 自己用，也給那幾頁自己捲的示範框
 * 用（Card 頁的 PanelScope、Chart 頁的 ChartCard）—— 判斷只有一份。
 *
 * 回傳「要不要露出來」而不是「要不要 return null」，藏法也不是 display:none —— 
 * 兩者都會讓切主題變成一次重建。量過三種：
 *   卸掉重掛        主執行緒停 210ms
 *   display:none    停 265ms（尺寸歸零，recharts 露出來時要重量一次）
 *   visibility      最差的一幀 17ms
 * 差別在版面有沒有動。ShowcaseSection 把同一段的兩塊疊在同一個格子裡，藏起來的
 * 那塊照樣佔位、尺寸不變，所以按下月亮時沒有任何東西需要重新量、重新掛，只是
 * 換哪一塊看得見。
 */
/** 藏起來但留著位子。pointer-events 一併關掉，免得看不見的那塊還能被點到。 */
export const hiddenPanelClass = "invisible pointer-events-none";

/**
 * 這一段是不是「成對的亮／暗面板」。ShowcaseSection 算出來，面板自己讀。
 *
 * 藏一塊只有在它有雙胞胎時才成立。Patterns 那四頁的示範從頭到尾只寫了一塊
 * （沒有 dark 的那一半），照成對的規則走的話整頁在深色下會空掉 —— 而且不會報錯，
 * 只是什麼都不見。沒有雙胞胎時，那一塊就是「這一段的示範」本身：永遠露出來，而且
 * 不鎖 .light，跟著頁面的主題走。
 */
const PairedPanels = createContext(false);

export function usePanelVisible(dark?: boolean, both?: boolean) {
  const { resolvedTheme } = useTheme();
  // 伺服器與第一次繪製時還不知道主題；先照亮色那一份畫，避免 hydration 不一致。
  const isDark = useIsClient() && resolvedTheme === "dark";
  return Boolean(both) || Boolean(dark) === isDark;
}

/**
 * 只有 token 範圍、沒有框沒有底的那一種示範塊（Card 頁用）。
 *
 * 它是元件而不是把 usePanelVisible 直接搬去頁面裡用 —— 那些頁是 server
 * component，hook 過不了那條界線（會變成「從伺服器呼叫 client function」）。
 * 元件可以過，所以判斷留在這一側。
 */
export function PanelScope({
  dark,
  both,
  className,
  children,
}: {
  dark?: boolean;
  both?: boolean;
  className?: string;
  children: React.ReactNode;
}) {
  const visible = usePanelVisible(dark, both);
  return (
    <div aria-hidden={!visible} className={cn(!visible && hiddenPanelClass, dark ? "dark" : "light", className)}>
      {children}
    </div>
  );
}

export function PreviewPanel({
  dark,
  both,
  className,
  children,
}: {
  dark?: boolean;
  /** 不跟著主題走，兩塊都留著。 */
  both?: boolean;
  className?: string;
  children: React.ReactNode;
}) {
  const paired = useContext(PairedPanels);
  const matches = usePanelVisible(dark, both);
  const visible = !paired || matches;

  return (
    <div
      aria-hidden={!visible}
      className={cn(
        !visible && hiddenPanelClass,
        "flex min-h-[240px] items-center justify-center rounded-xl border p-10",
        // Both panels carry the same 1px shadow in the file (413:14162 /
        // 413:14174). The dark one was on Tailwind's shadow-2xl, an order of
        // magnitude heavier, which read as a lighting difference between the
        // two modes rather than the same panel in two palettes.
        !paired
          ? // 沒有雙胞胎：不鎖範圍，底與細線都吃會翻面的 token，示範因此跟著
            // 頁面的主題走，而不是在深色頁上留一塊白板。
            "border-(--fc-hairline) bg-(--bg-surface) shadow-[0_1px_1px_0_rgba(0,0,0,0.08)]"
          : dark
            ? "dark border-(--neutral-700) bg-(--neutral-900) shadow-[0_1px_1px_0_rgba(0,0,0,0.08)]"
            : "light border-(--neutral-100) bg-(--bg-surface) shadow-[0_1px_1px_0_rgba(0,0,0,0.08)]",
        className,
      )}
    >
      {children}
    </div>
  );
}

/** Splits "01. Sizing" into ["01", "Sizing"]; an unnumbered title keeps all of it. */
function splitTitle(title: string): [string | null, string] {
  const match = /^(\d+)\.\s*(.+)$/.exec(title);
  return match ? [match[1], match[2]] : [null, title];
}

/**
 * The heading every showcase section wears: a grey number, a brand-purple
 * label, and the rule under both. Exported because the pattern pages have
 * sections that are not previews — a table, a set of cards — and they should
 * still be the same heading rather than a second drawing of it.
 */
export function SectionHeading({ title, children }: { title: string; children?: React.ReactNode }) {
  const [numberPart, labelPart] = splitTitle(title);
  return (
    <div className="flex items-center justify-between border-b border-(--fc-section-rule) pb-2">
      <h2 className="flex items-baseline gap-2 font-sans text-xl/[normal] tracking-[-0.02px]">
        {numberPart ? <span className="font-medium text-(--fc-section-number)">{numberPart}</span> : null}
        <span className="font-bold text-(--fc-brand-ink)">{labelPart}</span>
      </h2>
      {children}
    </div>
  );
}

/**
 * 開發模式的護欄：面板一旦被包在一層 <div> 裡，這一段就不算「成對」—— 兩塊面板
 * 仍會各自決定藏不藏，但藏起來的那塊是 visibility:hidden，在包裝那層的排版裡照樣
 * 佔著位子，畫面上就多出一塊空方框（Description List 的 Grid 踩過一次）。
 *
 * 這種失效不會報錯，只會多一塊空白，所以在這裡主動喊一聲。只看結構、不量版面：
 * 直接子項不是面板，但它底下有面板，就是包過頭了。
 */
function warnIfPanelsAreWrapped(title: string, children: React.ReactNode) {
  if (process.env.NODE_ENV !== "development") return;
  Children.toArray(children).forEach((child) => {
    if (!isValidElement<{ dark?: boolean; both?: boolean; children?: React.ReactNode }>(child)) return;
    if ("dark" in child.props || "both" in child.props) return;
    const nested = Children.toArray(child.props.children).some(
      (grand) => isValidElement<{ dark?: boolean }>(grand) && "dark" in grand.props,
    );
    if (nested) {
      console.warn(
        `[ShowcaseSection] 「${title}」的 PreviewPanel 被包在一層裡。面板必須是 ShowcaseSection ` +
          "的直接子項，否則成對的亮／暗面板不會疊在一起，藏起來的那塊會留下一塊空方框。",
      );
    }
  });
}

/**
 * 一段組合用到的元件，每一顆都連到它自己的文件頁。
 *
 * 這是 Patterns 跟另外兩區的差別所在：元件頁講一個東西的所有狀態，範本給一整頁，
 * 而組合要回答的是「這一塊是由什麼湊出來的」—— 那件事光看預覽認不出來，看程式碼
 * 又太慢。名字從 component-pages.ts 查，拼錯會在建置時就爆。
 */
function ComponentInventory({ uses }: { uses: ComponentLabel[] }) {
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
      <span className="font-sans text-xs font-bold tracking-[0.5px] text-(--text-secondary)">
        由這些元件組成
      </span>
      {uses.map((label) => {
        const item = COMPONENT_BY_LABEL[label];
        return item?.ready ? (
          <Link
            key={label}
            href={`/components/${item.slug}`}
            className="group inline-flex items-center gap-1 rounded-full border border-(--fc-hairline) px-3 py-1 font-sans text-xs font-medium text-(--fc-brand-ink) transition-colors hover:border-(--fc-brand-ink)/40 hover:bg-(--fc-chip-bg)"
          >
            {label}
            <ArrowUpRight
              className="size-3 shrink-0 opacity-50 transition-opacity group-hover:opacity-100"
              aria-hidden="true"
            />
          </Link>
        ) : (
          // 還沒有文件頁的元件照樣列出來 —— 它仍然是這個組合的一部分，只是連不出去。
          <span
            key={label}
            className="inline-flex items-center rounded-full border border-(--fc-hairline) px-3 py-1 font-sans text-xs font-medium text-(--text-secondary)"
          >
            {label}
          </span>
        );
      })}
    </div>
  );
}

/* 成對面板左右放時，每一對落在哪一欄、哪一列。寫成字面值 Tailwind 才掃得到。
 *
 * 窄螢幕一律維持單欄（外層的 col-start-1 / row-start-N），sm 以上才由這兩組蓋過
 * 去。不能只寫 col-start-2 不帶斷點 —— grid-cols-1 的時候那一塊會自己長出一個隱
 * 式欄，整頁就橫捲了。 */
const colStartSm = ["sm:col-start-1", "sm:col-start-2"];
const rowStartSm = [
  "sm:row-start-1",
  "sm:row-start-2",
  "sm:row-start-3",
  "sm:row-start-4",
  "sm:row-start-5",
  "sm:row-start-6",
];

/* row-start-N 要寫成字面值，Tailwind 才掃得到；一段裡不會有超過十二對面板。 */
const rowClass = [
  "row-start-1",
  "row-start-1",
  "row-start-2",
  "row-start-3",
  "row-start-4",
  "row-start-5",
  "row-start-6",
  "row-start-7",
  "row-start-8",
  "row-start-9",
  "row-start-10",
  "row-start-11",
  "row-start-12",
];

const viewTabs = [
  { value: "preview", label: "Preview" },
  { value: "code", label: "Code" },
];

export function ShowcaseSection({
  title,
  uses,
  code,
  codeMeta,
  codeFooter,
  previewClassName,
  pairColumns = 1,
  children,
}: {
  title: string;
  /** 這一段是由哪些元件組成的，用元件頁上的名字寫（例如 "Data Grid"）。
   *  Patterns 的每一段都該列 —— 一個組合的重點就是它由什麼湊成，而光看畫面
   *  認不出來。元件頁不用傳：那裡只有一個元件，列它自己沒有意義。 */
  uses?: ComponentLabel[];
  code: string;
  /** Top-right label in the code window's title bar. */
  codeMeta?: string;
  /** Bottom-left status text in the code window's footer. */
  codeFooter?: string;
  /** Overrides the two-up preview grid — e.g. `sm:grid-cols-1` for a demo whose
   *  popover is wider than half the content column. */
  previewClassName?: string;
  /** 成對的亮／暗面板要排成幾欄。預設 1：每一對自成一列，一段裡的兩個區塊上下
   *  排，這是全站的既定版型。給 2 的話兩個區塊在 sm 以上左右並排 —— 適合兩塊只
   *  差一個 prop、要擺在一起比的段落。窄螢幕照樣疊回單欄。
   *
   *  只影響同一段裡「對與對」之間的排法；一對的亮塊與暗塊永遠疊在同一格。 */
  pairColumns?: 1 | 2;
  children: React.ReactNode;
}) {
  const [numberPart, labelPart] = splitTitle(title);
  const sectionNumber = numberPart;
  const sectionLabel = labelPart;
  const [tab, setTab] = useState<"preview" | "code">("preview");
  const { resolvedTheme } = useTheme();
  const isDark = useIsClient() && resolvedTheme === "dark";
  // 這一段的每一塊面板：是不是面板、在當下主題會不會露出來、以及它該站在
  // 哪一列。成對的亮／暗面板疊在同一列的同一格 —— 藏起來的那塊留著位子，所以
  // 按月亮時沒有任何東西的尺寸會變（見 usePanelVisible 上面的說明）。
  // 只認 props 上的 dark / both，不認元件本身。多數元件頁是 server component，
  // 它們寫下的 <PreviewPanel> 傳到這裡已經是 client reference，child.type 跟這個
  // 模組裡的 PreviewPanel 不是同一個東西（只有 "use client" 的頁面才相等）——
  // 拿 type 判斷會在一半的頁面失效。
  //
  // 而「一對亮／暗面板」只要看得到暗的那塊就成立了：<PreviewPanel dark> 一定明寫
  // dark，亮的那塊寫 <PreviewPanel>（不帶 prop）。所以規則是：這一段只要有人帶著
  // dark，就當成成對的面板 —— 單欄，暗的那塊跟在它前面那塊的同一列。
  warnIfPanelsAreWrapped(title, children);
  const items = Children.toArray(children).map((child) => {
    if (!isValidElement<{ dark?: boolean; both?: boolean }>(child)) {
      return { dark: false, both: false };
    }
    return { dark: Boolean(child.props.dark), both: Boolean(child.props.both) };
  });
  const paired = items.some((it) => it.dark) && !items.some((it) => it.both);
  // 亮的那塊開一列，暗的那塊跟上去 —— 所以同一對的兩塊拿到同一個對號。
  // 寫成每一塊各自把前面重摺一次，而不是在 map 外面放一個累加的 let：
  // react-hooks/immutability 會擋後者（算出來的值在下一次繪製可能不一致）。
  // 一段裡的面板是個位數，重摺的成本可以忽略。
  const rows = items.map((_, i) =>
    items.slice(0, i + 1).reduce((row, it) => (!it.dark || row === 0 ? row + 1 : row), 0),
  );
  const visiblePanels = paired
    ? items.filter((it) => it.dark === isDark).length
    : items.length;
  // 這一段總共有幾對。rows 是 1 起算的對號，所以最後一個就是對數。
  const pairCount = rows.length ? rows[rows.length - 1] : 0;
  const twoUp = paired && pairColumns === 2 && pairCount > 1;
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard is unavailable over plain http or without permission; the code is
      // selectable either way, so a failed copy just leaves the label alone.
    }
  };

  return (
    <PairedPanels.Provider value={paired}>
    <section className="flex w-full flex-col gap-8">
      <div className="flex items-center justify-between border-b border-(--fc-section-rule) pb-2">
        {/* Website file 312:5534 — the leading number is Medium and grey, the label
            Bold and brand purple, where both used to be one dark weight. Section 01
            splits them into two nodes with an 8px gap and no trailing dot; section 02
            still spells "02. " inside a single node. The colours agree, so those are
            taken as the change; 01 is followed on the dot since it is the node the
            designer just edited, and its normal leading (23px at 20px) over 02's 30px. */}
        <h2 className="flex items-baseline gap-2 font-sans text-xl/[normal] tracking-[-0.02px]">
          {sectionNumber ? (
            <span className="font-medium text-(--fc-section-number)">{sectionNumber}</span>
          ) : null}
          <span className="font-bold text-(--fc-brand-ink)">{sectionLabel}</span>
        </h2>
        {/* Site chrome, not a preview: pin the accent so the brand tabs above
            do not recolour the page's own controls. */}
        <Segmented
          className="[--brand-active:var(--brand-syncrobotic)] [--brand-active-tint:var(--brand-active-tint)]"
          aria-label="View"
          options={viewTabs}
          value={tab}
          onValueChange={(next) => setTab(next as "preview" | "code")}
        />
      </div>

      {uses?.length ? <ComponentInventory uses={uses} /> : null}

      {tab === "preview" ? (
        <div
          className={cn(
            "grid w-full grid-cols-1 gap-8",
            // 成對的亮／暗面板就單欄，兩塊疊在同一格；沒有配對（整段都是 both、
            // 或根本不是面板）才分欄。
            !paired && visiblePanels > 1 && "sm:grid-cols-2",
            // pairColumns=2：對與對之間改成左右放。欄數開兩欄，實際落點由下面
            // 每一對自己的 sm:col-start / sm:row-start 決定。
            twoUp && "sm:grid-cols-2",
            previewClassName,
          )}
        >
          {!paired
            ? children
            : Children.map(children, (child, i) => (
                // 位置放在外面包一層，不是直接加在面板身上：有些頁面會傳
                // className="sm:col-span-1" 給 PreviewPanel，而 col-span 產生的是
                // grid-column 簡寫，會把 col-start-1 洗掉 —— 兩塊於是各自被丟到
                // 隱式欄，又變回左右並排。包一層之後誰也蓋不到誰。
                //
                // 藏起來那塊的外框也要關掉指標：面板自己有 invisible 與
                // pointer-events-none，但外框沒有，它仍然是一個蓋在同一格上的
                // 可命中區塊。DOM 順序是「亮的在前、暗的在後」，所以亮色模式下
                // 那層空外框正好壓在看得見的面板上 —— chip 之類的 hover / active
                // 全被它吃掉，看起來就是「亮色模式沒有狀態樣式」。
                <div
                  key={i}
                  className={cn(
                    // 窄螢幕的落點：每一對自己一列，單欄。
                    "col-start-1",
                    rowClass[rows[i]] ?? "row-start-1",
                    // sm 以上、而且這一段要左右放時，改由對號決定欄與列。兩塊
                    // 疊在同一格靠的是「同一對拿到同一組座標」，而 rows[i] 對
                    // 亮塊與暗塊給的是同一個值，所以這裡不必分辨是哪一塊。
                    twoUp && colStartSm[(rows[i] - 1) % 2],
                    twoUp && (rowStartSm[Math.floor((rows[i] - 1) / 2)] ?? "sm:row-start-1"),
                    items[i].dark !== isDark && "pointer-events-none",
                  )}
                >
                  {child}
                </div>
              ))}
        </div>
      ) : (
        // SyncAI Design System Website › 02-1-3-component-button(code) › 41:1345
        // A code "window": traffic lights and a title in the top bar, the snippet in
        // the middle, a status line and a copy control along the bottom.
        <div className="flex w-full flex-col overflow-hidden rounded-lg border border-[rgba(59,46,143,0.2)] bg-[rgba(42,39,63,0.95)] shadow-[0_20px_25px_-5px_rgba(0,0,0,0.1),0_8px_10px_-6px_rgba(0,0,0,0.1)] backdrop-blur-[6px]">
          <div className="flex items-center justify-between border-b border-white/10 bg-white/5 px-6 pt-4 pb-4">
            <div className="flex items-center gap-4">
              <div className="flex gap-1.5" aria-hidden="true">
                {/* spec-exempt（色碼）：macOS 視窗的紅黃綠燈 —— 在模仿瀏覽器視窗，
                    不是系統的語意色；收進色票只會讓這個框看起來不像視窗。 */}
                <span className="size-3 rounded-full bg-[#ff5f56]" />
                <span className="size-3 rounded-full bg-[#ffbd2e]" />
                <span className="size-3 rounded-full bg-[#27c93f]" />
              </div>
              <span className="font-sans text-[12px] font-bold leading-[16.5px] tracking-[1.1px] text-[var(--neutral-400)]">
                Implementation Guide
              </span>
            </div>
            {codeMeta ? (
              <span className="font-sans text-[12px] font-bold leading-[16.5px] tracking-[1.1px] text-[var(--brand-active-tint)]">
                {codeMeta}
              </span>
            ) : null}
          </div>

          {/* A long snippet used to make the window taller than the preview it
              belongs to, pushing the next section off the screen. The window
              keeps its height and the code scrolls inside it. */}
          <pre className="max-h-[420px] overflow-auto p-8 font-mono text-[14px] leading-[22.75px] text-[var(--brand-active-tint)]">
            <code>{code}</code>
          </pre>

          <div className="flex items-center justify-between border-t border-white/10 bg-white/5 px-6 pt-3 pb-3">
            <span className="font-sans text-[10px] font-medium leading-[15px] text-[var(--neutral-400)]">{codeFooter}</span>
            <button
              type="button"
              onClick={copy}
              className="flex cursor-pointer items-center gap-2 rounded-xs font-sans text-[12px] font-bold leading-[16.5px] text-[var(--neutral-400)] outline-none transition-colors hover:text-white focus-visible:ring-2 focus-visible:ring-ring/50"
            >
              {copied ? <Check className="size-3" aria-hidden="true" /> : <Copy className="size-3" aria-hidden="true" />}
              {copied ? "Copied" : "Copy code"}
            </button>
          </div>
        </div>
      )}
    </section>
    </PairedPanels.Provider>
  );
}
