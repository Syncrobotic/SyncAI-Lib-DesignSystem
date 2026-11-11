import { create } from "storybook/theming";

/* ---------------------------------------------------------------------------
 * Storybook 自己的外框（側邊欄、工具列、面板）的配色。
 *
 * 這一層跟故事裡面是兩份文件：故事在 iframe 裡，吃的是 globals.css 的 token；
 * 外框是 manager 那份 HTML，載不到 globals.css，也沒有 .light / .dark 的範圍，
 * 所以這裡只能把值寫成字面量。每一條都標了它在 globals.css 裡的來源 token，
 * 改色時兩邊要一起動 —— 這是把設計檔搬進 Storybook 的代價，不是隨手挑的顏色。
 *
 * 對應關係照文件站的版型來分：
 *   appBg        側邊欄 → 站上的側欄是白面板（--bg-surface）
 *   appContentBg 畫布外圍 → 站上的內容底（--fc-page-bg）
 *   appPreviewBg 故事底 → 示範框（--bg-surface），跟 preview.tsx 設的 body 底一致
 *
 * 沒有用 brandImage：public/brand 那兩個 SVG 是單色遮罩用的，檔案裡的 fill 只
 * 是 fallback，用 <img> 載進來永遠是亮色那支紫，壓在深色外框上只有 2.6:1。
 * 字標交給 brandTitle，顏色就跟著主題走。
 * ------------------------------------------------------------------------- */

/* manager 沒有 next/font，字體由 manager-head.html 從 Google Fonts 載。 */
const SANS = '"Roboto", ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif';
const MONO = 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", monospace';

const BRAND = "SYNCROBOTIC Design System";

/* 頁面底，給 Docs 那一頁用。
 *
 * Storybook 只有一個 appContentBg，而它同時餵給三個東西：Docs 的頁底、示範卡
 * 與屬性表的格子。三個給同一個值的話，卡片跟頁面就是同一塊顏色，只剩一條框線
 * 在分 —— 那是 Storybook 自己的做法（預設三個都是白的），但站上不是這樣：示範
 * 框是白面板，壓在 --fc-page-bg 的淺灰頁上。
 *
 * 所以 appContentBg 給面板色（卡片、表格都正確），頁底另外用一條 CSS 蓋回來，
 * 蓋的對象是頁而不是卡：哪天這條規則失效，結果是頁面變白，不是卡片不見。 */
/* 細線。
 *
 * 寫成不透明的實色，不是半透明的疊色 —— 表格有斑馬紋，同一條 10% 的線畫在白列
 * 上是一個值、畫在淺灰列上是另一個值（量過：rgb(238,237,246) 對
 * rgb(228,226,242)），一張表裡的線會深淺不一。實色到哪裡都一樣。
 *
 * 值取站上畫表格那條線：亮色是 --neutral-200，深色是 --fc-hairline
 * （rgba(255,255,255,0.08)）壓在 --bg-surface 上算出來的結果。深色的細線是加光
 * 不是加墨，所以不能直接把亮色那條調暗。 */
export const HAIRLINE = {
  light: "#e6e5ed", // --neutral-200
  dark: "#292937", // rgba(255,255,255,0.08) over #161626
};

export const PAGE_BG = {
  light: "#f5f4fa", // --fc-page-bg
  dark: "#0b0b14", // --fc-page-bg (.dark) = --neutral-900
};

export const syncaiLight = create({
  base: "light",
  brandTitle: BRAND,

  colorPrimary: "#5347a8", // --brand-syncrobotic
  colorSecondary: "#5347a8", // 選取色。預設是藍的，站上的強調色是品牌紫。

  appBg: "#ffffff", // --bg-surface
  appContentBg: "#ffffff", // --bg-surface：Docs 的示範卡與屬性表都吃這個，見下方 PAGE_BG
  appPreviewBg: "#ffffff", // --bg-surface
  appHoverBg: "rgba(83, 71, 168, 0.06)", // 站上列的 hover 是品牌色的低濃度混色
  appBorderColor: HAIRLINE.light,
  appBorderRadius: 12, // --radius

  fontBase: SANS,
  fontCode: MONO,

  textColor: "#1a1a2e", // --text-primary
  textInverseColor: "#ffffff",
  textMutedColor: "#565670", // --text-secondary

  barBg: "#ffffff", // --bg-surface，跟站上的頁首一樣
  barTextColor: "#605d7a", // --fc-nav-muted
  barHoverColor: "#1a1633", // --fc-nav-active
  barSelectedColor: "#5347a8", // --brand-syncrobotic

  buttonBg: "#f5f4fa", // --bg-base
  buttonBorder: HAIRLINE.light,
  booleanBg: "#f3f3f7", // --neutral-100
  booleanSelectedBg: "#ffffff",

  inputBg: "#ffffff",
  inputBorder: HAIRLINE.light,
  inputTextColor: "#1a1a2e",
  inputBorderRadius: 8, // --radius-sm
});

export const syncaiDark = create({
  base: "dark",
  brandTitle: BRAND,

  /* 深色下品牌紫要往上提一階，#5347a8 壓在 #161626 上讀不出來。這是站上
     --fc-brand-ink 在 .dark 裡的做法（指到 --brand-active-dark）。 */
  colorPrimary: "#8d80ef", // --brand-active-dark
  colorSecondary: "#8d80ef",

  appBg: "#161626", // --bg-surface (.dark)
  appContentBg: "#161626", // --bg-surface (.dark)：同上，卡片與表格是面板不是底
  appPreviewBg: "#161626",
  appHoverBg: "rgba(255, 255, 255, 0.06)", // --fc-chip-bg (.dark)
  appBorderColor: HAIRLINE.dark,
  appBorderRadius: 12,

  fontBase: SANS,
  fontCode: MONO,

  textColor: "#f0f0f5", // --text-primary (.dark)
  textInverseColor: "#0b0b14",
  textMutedColor: "#b0b0c4", // --text-secondary (.dark)

  barBg: "#161626",
  barTextColor: "#b0b0c4", // --fc-nav-muted (.dark)
  barHoverColor: "#f0f0f5", // --fc-nav-active (.dark)
  barSelectedColor: "#8d80ef",

  buttonBg: "#0b0b14",
  buttonBorder: HAIRLINE.dark,
  booleanBg: "rgba(255, 255, 255, 0.06)",
  booleanSelectedBg: "#272534", // --neutral-700

  inputBg: "#0b0b14",
  inputBorder: HAIRLINE.dark,
  inputTextColor: "#f0f0f5",
  inputBorderRadius: 8,
});
