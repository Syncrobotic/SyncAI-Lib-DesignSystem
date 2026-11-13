import * as React from "react";
import type { Decorator, Preview } from "@storybook/nextjs-vite";
import type { DocsContainerProps } from "@storybook/addon-docs/blocks";
import { Roboto, Smooch_Sans } from "next/font/google";

import { HAIRLINE, PAGE_BG, syncaiDark, syncaiLight } from "./theme";
import "../src/app/globals.css";

/* ---------------------------------------------------------------------------
 * Storybook 要跟文件站看到同一個元件，所以這裡把 app/layout.tsx 做的三件事補齊：
 * 載入 globals.css（所有 token 都在那裡）、掛上兩支字體的變數、以及套上主題與
 * 品牌的範圍。
 *
 * 主題與品牌都是工具列上的開關，而不是寫死的。這個系統的顏色不是常數：`.light`
 * 與 `.dark` 各自宣告一整套 token，`data-brand` 再把 --brand-* 重新指向另一組，
 * 所以同一顆按鈕在三個品牌 × 兩個主題下是六種長相。沙箱如果只能看其中一種，它
 * 就說不出這個元件實際的樣子。
 * ------------------------------------------------------------------------- */

const roboto = Roboto({
  subsets: ["latin"],
  weight: ["300", "400", "500", "700", "900"],
  variable: "--font-roboto",
  display: "swap",
});

const smoochSans = Smooch_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "700", "800", "900"],
  variable: "--font-smooch-sans",
  display: "swap",
});

/* 主題是 class 而不是媒體查詢 —— 整個系統都用 `.light` / `.dark` 的範圍，
 * 深色面板才能出現在亮色頁面裡。這裡照同一套做。 */
/* 真的寫成一個元件，而不是把 hooks 直接放進 decorator 的函式裡 ——
 * decorator 是小寫開頭的函式，eslint 的 rules-of-hooks 不會把它當元件，
 * 而 React 本身也不保證那樣呼叫 hooks 是安全的。 */
function Scope({
  theme,
  brand,
  children,
}: {
  theme: string;
  brand: string;
  children: React.ReactNode;
}) {

  /* 字體變數要掛在 html 上，不能跟主題一起放在這層 div。
   *
   * globals.css 在 @theme 裡寫 `--font-sans: var(--font-roboto), …`，而 @theme
   * 等於 :root —— CSS 變數的代換發生在宣告處，所以 :root 讀不到掛在底下某個
   * div 的 --font-roboto，--font-sans 就地凍結成 ui-sans-serif，整個沙箱的字
   * 都會掉成系統字型而且不會有任何錯誤。
   *
   * 主題沒有這個問題：.light / .dark 是直接宣告一整套 token，不是別名。 */
  React.useEffect(() => {
    const html = document.documentElement;
    const added = [roboto.variable, smoochSans.variable].filter((c) => !html.classList.contains(c));
    html.classList.add(...added);
    return () => html.classList.remove(...added);
  }, []);

  /* 主題也掛在 html 上，而不是只套在故事外面那層 div。
   *
   * 套在 div 上時，token 只對 div 以內有效，Storybook 自己的 body 仍然是亮的
   * —— 深色故事的四周會露出一圈白邊。掛到 html 之後連畫布一起翻，而且跟真站
   * 的做法一致（next-themes 也是寫在 html 上）。 */
  React.useEffect(() => {
    const html = document.documentElement;
    html.classList.remove("light", "dark");
    html.classList.add(theme);
    document.body.style.background = "var(--bg-surface)";
    document.body.style.color = "var(--text-primary)";
  }, [theme]);

  /* 品牌掛在 body 上，不是故事外面那層 div，也不是 html。
   *
   * 不能放 div：Radix 的下拉、彈出、對話框都 portal 到 body，落在那層 div 外
   * 面，就吃不到品牌的 token —— 切到 ORBIE 時，觸發器是藍的，彈出來的面板還是
   * 紫的。
   *
   * 不能放 html：globals.css 有一條 `.dark [data-brand]`，權重 0,2,0，刻意用來
   * 壓過 `[data-brand]` 的 0,1,0。兩個屬性放在同一個元素上，那條後代選擇器就不
   * 成立，深色配非預設品牌會整組掉回亮色的值。
   *
   * body 兩個條件都滿足：它是 html 的後代，而 portal 的內容是它的後代。 */
  React.useEffect(() => {
    document.body.setAttribute("data-brand", brand);
  }, [brand]);

  return <div style={{ padding: "2rem" }}>{children}</div>;
}

/* Docs 分頁是第三份外框：manager 是一份、故事是一份，而 Docs 那一頁的底、表格
 * 與程式碼框是 DocsContainer 自己畫的，吃的是 Storybook 的主題物件，不是
 * globals.css。不給它主題的話，切到深色時會變成「側邊欄黑的、文件頁白的、文件
 * 頁裡的元件又是深色的」三層打架。
 *
 * 主題從 channel 上拿，因為 DocsContainer 不是 story，拿不到 context.globals。
 * 初值要另外讀一次：setGlobals 在預覽啟動時就送出了，可能早於這個元件掛載 ——
 * 只靠事件的話，帶著 globals=theme:dark 重新整理會停在亮色。
 *
 * DocsContainer 只能用 lazy 載。直接 import 的話，這支檔案是 vitest 那個
 * storybook 專案的 setup，整包 docs blocks 會跟著被求值，而 button.stories 就
 * 開始報 "Vitest failed to find the current suite" —— 13 個故事全部變成匯入失
 * 敗。動態 import 之後它只會在真的開 Docs 分頁時才載，測試那條路徑碰不到。 */
const LazyDocsContainer = React.lazy(() =>
  import("@storybook/addon-docs/blocks").then((m) => ({ default: m.DocsContainer })),
);

function DocsScope({ context, children }: React.PropsWithChildren<DocsContainerProps>) {
  const [theme, setTheme] = React.useState<string>(() => {
    try {
      return (context.getStoryContext(context.storyById()).globals?.theme as string) ?? "light";
    } catch {
      return "light";
    }
  });

  React.useEffect(() => {
    const onGlobals = ({ globals }: { globals?: Record<string, unknown> }) => {
      if (typeof globals?.theme === "string") setTheme(globals.theme);
    };
    context.channel.on("globalsUpdated", onGlobals);
    context.channel.on("setGlobals", onGlobals);
    return () => {
      context.channel.off("globalsUpdated", onGlobals);
      context.channel.off("setGlobals", onGlobals);
    };
  }, [context]);

  const dark = theme === "dark";

  return (
    <React.Suspense fallback={null}>
      <LazyDocsContainer context={context} theme={dark ? syncaiDark : syncaiLight}>
        <style>{docsCss(dark)}</style>
        {children}
      </LazyDocsContainer>
    </React.Suspense>
  );
}

/* Docs 這一頁有兩個地方不吃主題，只能用 CSS 補。
 *
 * 一是頁底：Storybook 只有一個 appContentBg，同時餵給頁底、示範卡與屬性表，給
 * 同一個值的話卡片就不是卡片了。詳情在 theme.ts 的 PAGE_BG。蓋的是頁不是卡 ——
 * 這條規則哪天失效，結果是頁面變白，不是卡片消失在底色裡。
 *
 * 二是屬性表。它有兩層問題：
 *
 * 分隔線寫死 #e6e6e6，外框是一圈黑色半透明的陰影，兩個都不看主題 —— 整個介面
 * 都在用同一條細線，只有這張表自己一套灰。這裡把它接回 HAIRLINE。
 *
 * 然後是圓角。表格的框是四邊格子各自的 border 畫出來的，角落的格子同時帶著
 * `appBorderRadius`；但表格是 border-collapse: collapse，而**在 collapse 之下
 * border-radius 對框線不生效**，只有格子的底色會被圓角裁掉。結果是底是圓的、
 * 線是直的，中間露出一塊楔形的頁底。把它改成 separate + border-spacing: 0：
 * 幾何完全不變（每一條邊只有一邊在畫，不會有兩條線疊起來變粗），但圓角這下
 * 對框線也生效了。
 *
 * 外框改成實線的一圈，陰影只留亮色：黑色的模糊壓在 #0b0b14 上不會變成陰影，只
 * 會把邊緣糊掉。 */
function docsCss(dark: boolean) {
  const line = dark ? HAIRLINE.dark : HAIRLINE.light;
  const ring = dark
    ? `0 0 0 1px ${line}`
    : `0 1px 3px 0 rgba(26, 26, 46, 0.06), 0 0 0 1px ${line}`;

  return `
    .sbdocs-wrapper{background:${dark ? PAGE_BG.dark : PAGE_BG.light};}
    .sb-argstableBlock tbody{box-shadow:${ring};}
    .sb-argstableBlock-body tr:not(:first-child){border-top-color:${line};}
    .docblock-argstable{border-collapse:separate;border-spacing:0;}
  `;
}

const withScope: Decorator = (Story, context) => (
  <Scope theme={context.globals.theme as string} brand={context.globals.brand as string}>
    <Story />
  </Scope>
);

const preview: Preview = {
  decorators: [withScope],

  globalTypes: {
    theme: {
      description: "亮色或深色",
      toolbar: {
        title: "主題",
        icon: "circlehollow",
        items: [
          { value: "light", title: "亮色", icon: "sun" },
          { value: "dark", title: "深色", icon: "moon" },
        ],
        dynamicTitle: true,
      },
    },
    brand: {
      description: "品牌調色盤",
      toolbar: {
        title: "品牌",
        icon: "paintbrush",
        items: [
          { value: "syncrobotic", title: "SYNCROBOTIC" },
          { value: "orbie", title: "ORBIE" },
          { value: "localmind", title: "LOCALMIND" },
        ],
        dynamicTitle: true,
      },
    },
  },

  initialGlobals: { theme: "light", brand: "syncrobotic" },

  parameters: {
    // 預設的那塊白底會蓋掉上面那層範圍的底色，兩者會打架。
    backgrounds: { disable: true },
    layout: "centered",
    docs: { container: DocsScope },
    controls: {
      matchers: { color: /(background|color)$/i, date: /Date$/i },
    },
    /* 先留在 "todo"：報告照出，但 CI 不會因此失敗。
     *
     * 2026-11-13 開成 "error" 量過兩次。第一次 68 則紅；把「我的 story 自己沒
     * 給名字」那一類清掉之後剩 42 則、17 個元件。剩下的是兩種要有人決定的事：
     *
     *  1. 元件結構（約 12 則）
     *     - List 與 Notification Center 在 <ul> 裡放 role="button" 的 <li>，
     *       axe 判它破壞了清單語意（list / aria-allowed-role）。
     *     - Popover、DatePicker、TimePicker、Combobox 的 role="dialog" 沒名字
     *       （aria-dialog-name）。
     *     - Select 有可聚焦的元素被包在 aria-hidden 裡（aria-hidden-focus）。
     *     - Command Palette 的 role="listbox" 中間隔了一層 group
     *       （aria-required-children）。
     *     這些要改元件，會影響已經 shadcn add 裝出去的人。
     *
     *  2. color-contrast（約 30 則）
     *     散在 badge、menu、sidebar、tabs、tree-view、anchor-nav 等等。這是設計
     *     決定不是 bug —— 這套系統有些對比是刻意壓低的（次要文字、停用狀態、
     *     時間戳），要一條一條看過才知道哪些該改、哪些本來就是那樣。
     *
     * 另外有幾則純粹是展示用的排法：Top Bar 的 Surfaces 一次放三條 <header>、
     * Anchor Nav 一次放三個 <nav>。真實頁面不會這樣，所以那是要個別關掉規則，
     * 不是改元件。
     *
     * 開關隨時翻得回來，擋住的是上面那些決定。 */
    a11y: { test: "todo" },
  },
};

export default preview;
