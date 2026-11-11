import { addons } from "storybook/manager-api";

import { syncaiDark, syncaiLight } from "./theme";

/* ---------------------------------------------------------------------------
 * 外框的主題跟著工具列上的「主題」一起翻。
 *
 * manager 的主題本來是開機時決定一次的常數，所以一般的做法是外框固定一種、只
 * 有故事跟著開關翻 —— 切到深色時畫布是黑的、側邊欄還是白的，中間一條邊界。
 * 這裡改成訂閱 globals：preview 每次送出 globals 都會打到 manager 的 channel
 * 上，收到就重設 config。
 *
 * 兩個事件都要聽。globalsUpdated 是「使用者按了工具列」，setGlobals 是「某個
 * 故事剛載好，這是它的 globals」—— 只聽前者的話，重新整理頁面後外框會退回亮
 * 色，因為那一次沒有人按過開關。
 * ------------------------------------------------------------------------- */

const themeFor = (theme?: unknown) => (theme === "dark" ? syncaiDark : syncaiLight);

/* 側邊欄選取中那一列的底色不吃主題。
 *
 * 亮色下它用的是 colorSecondary（量過：#5347a8，就是這裡給的值），深色下卻固
 * 定是 #442ee5 —— Storybook 10 的深色那一組 token 把它寫死了，把 colorSecondary
 * 換成純綠再量一次也還是 #442ee5。那是整個外框最搶眼的一塊顏色，留著就等於留
 * 一塊 Storybook 的藍紫在 SyncAI 的介面上。
 *
 * 所以這一條用 CSS 補。.sidebar-item 與 data-selected 是 Storybook 用了很多年
 * 的鉤子；真的哪天改掉了，結果是這條規則失效、顏色退回它的預設，不會壞版。 */
const SELECTED = {
  light: { bg: "#5347a8", fg: "#ffffff" }, // --brand-syncrobotic
  dark: { bg: "#8d80ef", fg: "#0b0b14" }, // --brand-active-dark 配深底的字
};

function paintSelectedRow(mode: "light" | "dark") {
  const id = "syncai-sidebar-accent";
  const { bg, fg } = SELECTED[mode];
  const style =
    document.getElementById(id) ?? Object.assign(document.createElement("style"), { id });

  /* 屬性選擇器寫兩次是為了權重：Storybook 那條規則是 emotion 產的 class 加同
     一個屬性（0,2,0），跟單寫一次的這條打平，而 emotion 的 style 是元件渲染時
     才插進 head 的，排在後面就贏了。多一個屬性變成 (0,3,0)，不必動用
     !important。 */
  style.textContent =
    `.sidebar-item[data-selected="true"][data-selected]{background:${bg};color:${fg};}`;
  if (!style.isConnected) document.head.append(style);
}

addons.setConfig({ theme: themeFor("light") });
paintSelectedRow("light");

addons.register("syncai/theme-follows-toolbar", (api) => {
  const apply = ({ globals }: { globals?: Record<string, unknown> }) => {
    const mode = globals?.theme === "dark" ? "dark" : "light";
    addons.setConfig({ theme: themeFor(mode) });
    paintSelectedRow(mode);
  };

  api.on("setGlobals", apply);
  api.on("globalsUpdated", apply);
});
