import { Blocks, Compass, Layers, SlidersHorizontal, Table2 } from "lucide-react";

/* 元件頁的清單。側邊欄與站台搜尋讀同一份 —— 兩邊各寫一份的話，加一頁就會有一邊
 * 漏掉。 */
export type ComponentItem = {
  label: string;
  slug: string;
  ready?: boolean;
  /** 站台搜尋的額外比對字。
   *
   *  給兩種情況用：目錄上的名字跟程式裡的名字不一樣（Inline Alert 的元件叫
   *  Alert，Radio 的元件叫 RadioGroup），以及中文 —— 搜尋比對的是標題，而標題
   *  全是英文，所以打「警示」什麼都不會出來。
   *
   *  只寫查得到的事實：元件自己的匯出名，加上這個元件在系統裡的中文說法。不在
   *  這裡替四十四個元件各編一個中文名，那是另一件事。 */
  keywords?: string;
  /** 這個元件在 registry 裡的檔名，只有跟 slug 不一樣時才寫。
   *
   *  數變體時要靠它找到對的檔案。對不上就會安靜地算成 0 —— 側邊欄少一個數字
   *  不會有人發現，所以有一條測試在守這層對應。 */
  source?: string;
};
export type ComponentGroup = {
  key: string;
  label: string;
  icon: typeof Blocks;
  items: ComponentItem[];
};

function slugify(label: string) {
  return label
    .toLowerCase()
    .replace(/\s+/g, "-")
    .replace(/\//g, "-");
}

function item(label: string, ready = false, keywords?: string, source?: string): ComponentItem {
  return { label, slug: slugify(label), ready, keywords, source };
}

const groupsInSourceOrder: ComponentGroup[] = [
  {
    key: "basic",
    label: "基礎元素",
    icon: Blocks,
    items: [
      /* Segmented 的說明在這一頁的 07 段 —— Figma 也把它歸在
         Button › Layout (segmented)，所以它不自己開一頁。 */
      item("Button", true, "segmented control 分段 切換 區間"),
      item("Copy Button", true, "copy clipboard 複製 剪貼簿"),
      item("Button Group", true, "split button 分割按鈕 stepper 加減 zoom 縮放 按鈕組"),
      item("Theme Toggle", true, "主題 深色 淺色 dark light mode 外觀 theme switch"),
      item("Badge", true),
      item("Tier Badge", true, "tier 層級 授權 license deployment"),
      item("Chip", true),
      item("Chip Group", true, "chip group 籌碼群組 篩選 saved views filter links"),
      item("Divider", true),
      item("Scroll Area", true, "scroll 捲動 捲軸 scrollbar 淡出 fade overflow"),
      item("Resizable", true, "resizable 調整大小 拖拉 分隔 split pane panel 面板"),
      item("Skeleton", true),
      item("Avatar", true),
      item("Kbd", true, "keyboard shortcut 快捷鍵 按鍵"),
      item("Code", true, "inline code 程式碼 等寬"),
      item("Code Block", true, "code block 程式碼區塊 terminal 終端機 secret api key 密鑰"),
      item("Status Glyph", true, "status 狀態 圖形"),
      item("Inline Status", true, "status 狀態 eyebrow 小標"),
      item("Icon Tile", true, "icon 圖示 底塊"),
    ],
  },
  {
    key: "forms",
    label: "表單輸入",
    icon: SlidersHorizontal,
    items: [
      item("Input", true),
      /* Figma 叫這頁「Label & Field」（2681:2），但 & 進不了網址，元件也只匯出
         Field，所以目錄上用 Field，標籤那半邊靠 keywords 找得到。 */
      item("Field", true, "label & field 標籤 欄位 必填 選填 提示 錯誤"),
      item("Select", true),
      item("Combobox", true),
      item("Checkbox", true),
      item("Radio", true, "radio group radiogroup 單選", "radio-group"),
      item("Switch", true),
      item("Choice Field", true, "fieldset choice row 選項 勾選列 選擇列 開關列"),
      item("All or Some Field", true, "all some select all 全部 部分 固定清單 授權"),
      item("Quota Field", true, "quota limit unlimited 配額 上限 不限 用量"),
      item("Questionnaire", true, "questionnaire survey checklist form 問卷 問題 量表 檢查清單"),
      item("Toggle", true, "toggle group 切換 開關按鈕"),
      item("Input Group", true, "input addon 輸入框 單位 搜尋 密碼 adornment"),
      item("Input OTP", true, "otp one-time code 驗證碼 一次性密碼 pin 配對碼 簡訊"),
      item("Phone Input", true, "phone tel 電話 手機 國碼 country e164"),
      item("Inline Edit", true, "inline edit 就地編輯 原地編輯 重新命名 rename 點擊編輯"),
      item("Slider", true),
      /* 這一頁同時涵蓋 DatePicker 與 TimePicker（Figma 也是一頁
         「DateTime Pickers」75:167），所以兩邊的字都要查得到。 */
      item("DatePicker", true, "date picker 日期 time picker timepicker 時間 時分秒", "date-picker"),
      /* DatePicker 彈出的那張月曆，Figma 另開一頁（2683:2）。 */
      item("Calendar", true, "月曆 日曆 date range 日期區間"),
      item("File Upload", true),
      item("Facets", true, "facets facet filter 篩選欄 分面 側欄篩選 drawer"),
      item("Filters", true, "filters query rules saved views 篩選 條件 查詢 檢視"),
      item("Filter Form", true, "filter form url search params 篩選表單 網址 搜尋"),
      item("Form", true, "form validation submit 表單 驗證 送出 錯誤 伺服器"),
    ],
  },
  {
    key: "data",
    label: "資料展示",
    icon: Table2,
    items: [
      item("Table", true),
      item("Data Grid", true),
      item("List", true),
      item("Item", true, "row 列 清單項目 item card"),
      item("Grouped List", true, "grouped 分組 清單 設定 settings list"),
      item("Card", true),
      item("Description List", true),
      item("Accordion", true),
      item("Collapsible", true, "收合 展開 折疊 disclosure expand"),
      item("Reveal", true, "展開 收合 動畫 高度 animated height fold motion"),
      item("Chart", true),
      item("Statistic", true),
      item("Timeline", true),
      item("Tree View", true),
      item("Empty State", true),
      item("Progress", true),
      item("Meter", true, "電量 battery 儲存 storage 訊號 signal 門檻 gauge"),
      item("Share Bar", true, "占比 比例 堆疊 stacked bar 組成 split"),
      item("Bar List", true, "排名 排行 top ranking 長條 清單"),
      item("Marker", true, "日誌 log 分隔 換日 未讀 unread marker row 事件"),
      item("Load More", true, "載入更多 分批 分頁 pagination more"),
    ],
  },
  {
    key: "navigation",
    label: "導航",
    icon: Compass,
    items: [
      item("Tabs", true),
      item("Breadcrumbs", true, "breadcrumb 麵包屑", "breadcrumb"),
      item("Pagination", true),
      item("Stepper", true),
      item("Item Strip", true, "item strip previous next rail 上一項 下一項 項目 進度 標註"),
      item("Sidebar", true),
      item("Dropdown", true, "dropdown menu dropdownmenu 下拉", "dropdown-menu"),
      item("Menu", true),
      item("Context Menu", true, "right click 右鍵 長按 選單 contextmenu"),
      item("Anchor Nav", true),
      item("Top Bar", true),
      item("Navigation Menu", true, "navigation menu navbar 導覽 導航列 mega menu 網站選單"),
      item("Page Header", true, "頁首 標題 page title header 麵包屑 操作"),
      item("Section Header", true, "區塊標題 段落標題 section title heading 筆數"),
    ],
  },
  {
    key: "overlay",
    label: "反饋",
    icon: Layers,
    items: [
      item("Dialog", true),
      item("Popover", true),
      item("Tooltip", true),
      item("Toast", true),
      item("Drawer", true),
      item("Inline Alert", true, "alert 警示 提示 橫幅 banner", "alert"),
      item("Command Palette", true),
      item("Notification Center", true, "notification 通知 未讀 通知中心", "notification-center"),
      item("Loading Overlay", true),
      item("Route Progress", true, "頁面載入 路由 導覽 進度條 nprogress top bar loading"),
      item("Banner", true, "橫幅 頁頂 系統通知 announcement"),
      item("Alert Dialog", true, "確認 刪除 不可復原 confirm destructive alertdialog"),
      item("Hover Card", true, "懸停 預覽 hovercard preview"),
      item("Alarm", true, "警報 告警 isa-18.2 acknowledge 確認 severity 嚴重度"),
      item("Spinner", true, "loading 載入 轉圈 讀取中"),
      item("Permission Gate", true, "permission rbac access 權限 停用 唯讀 無權限 forbidden read only"),
      item("Step-up Dialog", true, "step up sudo 2fa totp reauth 二次驗證 驗證碼 密碼 再確認"),
    ],
  },
];

/** Alphabetical within each group; the group order itself is deliberate. */
export const COMPONENT_GROUPS: ComponentGroup[] = groupsInSourceOrder.map((group) => ({
  ...group,
  items: [...group.items].sort((a, b) => a.label.localeCompare(b.label, "en")),
}));

/** 用元件名查它的文件頁。Patterns 的每一段都會列出自己由哪些元件組成，連結從這裡
 *  來 —— 打錯名字會在建置時就爆，而不是上線後連到 404。 */
export const COMPONENT_BY_LABEL: Record<string, ComponentItem> = Object.fromEntries(
  groupsInSourceOrder.flatMap((group) => group.items.map((item) => [item.label, item])),
);

export type ComponentLabel = keyof typeof COMPONENT_BY_LABEL;

/** 這個元件的程式在 registry 的哪個檔案。多數就是 slug。 */
export function componentSource(item: ComponentItem) {
  return item.source ?? item.slug;
}
