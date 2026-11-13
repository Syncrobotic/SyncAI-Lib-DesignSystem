# Storybook

元件的沙箱。文件站回答「這個元件長什麼樣、什麼時候用哪一種」，這裡回答「把 prop
轉成這樣會發生什麼事」——一次一個狀態，可以自己動手調。

```bash
pnpm storybook        # 開發，預設 6006
pnpm build-storybook  # 靜態輸出到 storybook-static
pnpm test             # 故事會當成測試一起跑
```

只掃 `src/registry/**/*.stories.tsx`。那裡是 registry 會發布出去的元件，也是沙箱
該負責的範圍；`src/app` 底下是文件站自己的頁面，不是元件。

---

## 檔案分工

| 檔案 | 管什麼 | 改完怎麼生效 |
| --- | --- | --- |
| `theme.ts` | 外框的顏色、字體、圓角 | manager 那半要**重啟**，Docs 那半會熱更新 |
| `manager.ts` | 主題跟著工具列翻、補選取列的顏色 | **一定要重啟** |
| `manager-head.html` | 外框的字體來源 | **一定要重啟** |
| `preview.tsx` | 故事本身：token、字體、主題範圍、Docs 頁底 | 存檔就生效 |
| `main.ts` | 掃哪些檔案、載哪些 addon | **一定要重啟** |

**manager 不會熱更新。** 改了 `manager.ts` 或 `manager-head.html` 之後畫面沒有任何
變化，先重啟再懷疑程式碼——這一條吃掉過一輪除錯時間。

---

## 顏色怎麼對到畫面

`theme.ts` 裡的 key 不是照字面意思對應的。下面這張表是量出來的：

| key | 畫面上的位置 |
| --- | --- |
| `appBg` | 側邊欄、工具列 |
| `appContentBg` | Docs 頁底 **＋** 示範卡 **＋** 屬性表的格子 |
| `appPreviewBg` | 故事畫布 |
| `appBorderColor` | 所有框線 |
| `appHoverBg` | 側邊欄列的 hover |
| `colorPrimary` | 品牌色 |
| `colorSecondary` | 選取列底色（**只有亮色有效**，見下） |
| `barBg` / `barTextColor` / `barSelectedColor` | 工具列那一排 |
| `inputBg` / `inputBorder` | 搜尋框 |

`appContentBg` 那一格是重點：**一個 key 餵三個地方**。把它指到頁底的灰，示範卡與
屬性表會跟著變灰，卡片就不再是卡片，只剩一條框線在分。所以它給的是面板色
（`--bg-surface`），頁底另外用一條 CSS 蓋回來，寫在 `preview.tsx` 的 `DocsScope`
裡，值在 `theme.ts` 的 `PAGE_BG`。

那條規則蓋的是**頁**不是**卡**，這是刻意的：哪天選擇器失效，結果是頁面變白，不是
卡片消失在底色裡。

### 細線一律用實色

`HAIRLINE` 是不透明的，不是半透明的疊色。表格有斑馬紋，同一條 10% 的線畫在白列上
是 `rgb(238,237,246)`、畫在淺灰列上是 `rgb(228,226,242)`——一張表裡的線會深淺不
一。實色到哪裡都一樣。

深色那條是「亮色的線壓在面板上算出來的結果」，不是把亮色調暗：深色上的細線只能加
光，不能加墨。

---

## 為什麼值是寫死的 hex

manager 是另一份 HTML 文件。它不載 `globals.css`，也沒有 `.light` / `.dark` 的範圍
——在那裡寫 `var(--brand-syncrobotic)` 會解析成空值，該有顏色的地方變透明，而且不
會有任何錯誤。

所以 `theme.ts` 是一份**手抄的副本**。每一行都標了它對應的 token，`globals.css` 改
了這裡不會跟著動，只能靠那行註解提醒。改色時兩邊一起動，註解也要改——那是唯一記
錄「這個值從哪來」的地方。

故事那一邊沒有這個問題：`preview.tsx` 載了 `globals.css`，元件吃的是真的 token。

---

## 改了沒反應時

有些顏色 Storybook 寫死了，給了也不吃。判斷方法：**把那個 key 改成一個絕對不可能
出現的顏色**（純綠 `#00ff00` 很好用），重啟再看。

- 變綠了 → key 是對的，問題在你給的值
- 還是原樣 → 這個 key 在這個主題下不生效，只能用 CSS 補

### 已知吃不到主題的地方

**深色下的選取列**。亮色下它讀 `colorSecondary`（量到 `#5347a8`，就是給的值），深
色下固定是 `#442ee5`，把 `colorSecondary` 換成純綠也不動。那是整個介面最搶眼的一
塊顏色，所以 `manager.ts` 用一條 CSS 自己畫。

補的時候屬性選擇器寫了兩次：

```css
.sidebar-item[data-selected="true"][data-selected] { ... }
```

Storybook 自己那條是 emotion class 加同一個屬性，權重跟單寫一次的打平，而 emotion
是元件渲染時才把 style 插進 `head` 的，排在後面就贏了。多一個屬性變成 (0,3,0)，不
必動用 `!important`。

`.sidebar-item` 與 `data-selected` 是 Storybook 用了很多年的鉤子。真的哪天改掉了，
結果是這條規則失效、顏色退回它的預設，不會壞版。

**Docs 的屬性表**。分隔線寫死 `#e6e6e6`，外框是一圈黑色半透明的陰影，兩個都不看主
題——所以同一張表在 Controls 面板裡是主題的線、在 Docs 裡是中性灰，一個元件兩種長
相。`preview.tsx` 的 `docsCss()` 把它們接回 `HAIRLINE`。

蓋分隔線時要用它自己那條選擇器：

```css
.sb-argstableBlock-body tr:not(:first-child) { ... }
```

`:not()` 裡的 pseudo-class 算一層，它的權重是 (0,2,1)；用 `.sb-argstableBlock tbody
tr`（0,1,2）蓋不過去，量到的還是 `#e6e6e6`。

---

## 主題與品牌

工具列上兩個開關：主題（亮／深）與品牌（SYNCROBOTIC／ORBIE／LOCALMIND）。

這個系統的顏色不是常數。`.light` 與 `.dark` 各自宣告一整套 token，`data-brand` 再
把 `--brand-*` 重新指向另一組，所以**同一顆按鈕有六種長相**。沙箱如果只能看其中一
種，它就說不出這個元件實際的樣子——加新元件時六種都該翻一遍。

外框會跟著「主題」一起翻。manager 訂閱 globals，收到就重設 config。兩個事件都要
聽：`globalsUpdated` 是按下開關，`setGlobals` 是故事載入時報告自己的 globals，少了
後面那個，帶著 `?globals=theme:dark` 重新整理會退回亮色。

---

## preview.tsx 的兩個地雷

**字體變數要掛在 `html` 上。** `globals.css` 在 `@theme` 裡寫
`--font-sans: var(--font-roboto), …`，而 `@theme` 等於 `:root`——CSS 變數的代換發生
在宣告處，`:root` 讀不到掛在底下某個 div 的 `--font-roboto`，`--font-sans` 會就地
凍結成 `ui-sans-serif`，整個沙箱的字掉成系統字型而且不會報錯。

**這支檔案同時是測試的 setup。** `vitest` 的 storybook 專案把它當 setup file 載，
所以在這裡 import 的東西會在測試時被求值。直接 `import { DocsContainer } from
"@storybook/addon-docs/blocks"` 會讓 `button.stories.tsx` 整支匯入失敗，錯誤訊息是
`Vitest failed to find the current suite`，13 個故事一起掛。要用動態 import 擋在
`React.lazy` 後面，它才只在真的開 Docs 分頁時載入。

加任何新的 import 到 `preview.tsx` 之前，跑一次：

```bash
pnpm vitest run --project=storybook
```

---

## 驗證

別只靠眼睛。開 DevTools 點那一塊，看 Computed 的 `background-color`——螢幕的色彩設
定會讓 `#f5f4fa` 和 `#ffffff` 看起來一樣。示範卡跟頁底同色那次，就是量了才確定。

兩個主題各看一次，不要只看自己平常用的那個。

---

## 加一個新元件的 story

照 [`src/registry/syncai/ui/button.stories.tsx`](../src/registry/syncai/ui/button.stories.tsx)
的樣子寫：

- `title` 用中文分類，跟側邊欄的分組一致（例如 `基礎元素/Button`）
- 每一則 story 是**一個可以獨立看的狀態**，不是一整面的展示牆——展示牆是文件站的事
- `argTypes` 的 `description` 寫「什麼時候用這個」，不是重述型別
- 最後放一則 `Matrix`，所有變體一次看完，切主題與品牌時整面都該跟著翻

### 會動的元件要真的動

Sidebar 的收合、Toast 的進出場、LoadingOverlay 的轉圈變打勾、AnchorNav 的
scrollspy——這些元件的重點就是中間那段過程，兩張靜止的截圖說不出任何事。這類
story 自己管狀態、真的跑一次，而不是把兩個端點各畫一張。

反過來，**fixture 要寫死**。日期不要用 `new Date()`，圖片不要連外：story 會當成
測試跑，每天結果都不一樣的畫面沒辦法跟昨天比對，而一個時好時壞的網路請求只會讓
測試為了不相干的理由失敗。

### 沙箱一個元件一頁，文件站不是

沙箱裡 48 個元件各有自己的一欄，但 `component-pages.ts` 只有 46 個項目——有兩
個元件的說明住在別人的頁上，跟 Figma 的歸檔一致：

- **Segmented** 在 Button 頁的 07 段（Figma：`Button › Layout (segmented)`）
- **Time Picker** 在 DatePicker 頁的 03／04 段（Figma：`DateTime Pickers`）

那兩頁的目錄項補了搜尋字，所以搜「segmented」或「時間」找得到。**不要**再替它們
各開一頁——同一份說明寫兩份一定會走鐘。
