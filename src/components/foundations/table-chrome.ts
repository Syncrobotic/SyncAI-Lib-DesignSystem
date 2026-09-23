/**
 * 規範表的外觀。
 *
 * Foundations 有七張規範表（Elevation / Z-index / Motion / Radius / Spacing /
 * Typography / Breakpoints），原本每一張都自己寫一套：表頭字有 10、11、12px
 * 三種，列與列之間的線有六個不同的灰，卡片圓角 lg / xl / 3xl 都有，兩張還穿
 * 了玻璃底。同一個網站上七張「同一種表」長七個樣子，讀者會以為它們在講不同
 * 層級的事。這裡把那套外觀收成一份。
 *
 * 用法：格線的欄寬與 gap 留給各頁自己寫（每張表的欄位數不同），其餘接上去 ——
 *   <div className={tableCardClass} style={tableCardStyle}>
 *     <div className={`grid ${cols} gap-x-4 ${tableHeadClass}`} style={tableHeadStyle}>
 *       <span className={tableHeadCell}>Token</span>
 *
 * 顏色住在 TS 而不是 globals.css：這個專案的 dev server 對 globals.css 的改動
 * 會慢好幾拍才編進去（改了值、瀏覽器還拿得到舊的），而表格外觀是要邊看邊調的
 * 東西 —— 放在這裡改一次就看得到一次。
 */

/** 表頭帶。品牌紫疊白：比表格內容的白深一階，也比頁面底色深，兩邊都分得出來。
    深色模式的那一份住在 globals.css 的 .dark 裡；這裡帶著亮色的 fallback，
    所以就算 CSS 晚一步編進去，表頭也不會變成透明。 */
export const tableHeadBg =
  "var(--fc-table-head-bg, color-mix(in srgb, var(--brand-syncrobotic) 16%, #ffffff))";

/** 外層卡片。窄螢幕橫向捲動，圓角與框線跟其他 Foundations 卡片同一階。 */
export const tableCardClass = "overflow-x-auto rounded-xl border bg-[var(--fc-table-card-bg,#ffffff)]";
export const tableCardStyle = { borderColor: "var(--fc-hairline)" } as const;

/** 表頭那一列（欄寬與 gap 由各頁補）。 */
export const tableHeadClass = "border-b px-8 py-4";
export const tableHeadStyle = { background: tableHeadBg, borderColor: "var(--fc-hairline)" } as const;

/* 12px、大寫、字重 bold：11px 是奇數字級，10px + 2px 字距在這個表寬下讀起來
   像標籤而不像欄名。用 --fc-body 而不是更淡的灰，欄名要看得到。 */
export const tableHeadCell = "font-sans text-xs font-bold tracking-[1px] uppercase text-(--fc-body)";

/** 內容列（欄寬、gap 與上下內距由各頁補：每張表的列高本來就不一樣高）。 */
export const tableRowClass = "items-center border-t border-(--fc-hairline) px-8 first:border-t-0";
