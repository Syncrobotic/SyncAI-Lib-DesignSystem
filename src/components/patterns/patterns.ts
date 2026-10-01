import type { LucideIcon } from "lucide-react";
import { BellRing, ClipboardList, GraduationCap, LayoutDashboard, PanelsTopLeft, Search } from "lucide-react";

/**
 * The patterns. A pattern is a recurring composition — which components solve a
 * recurring problem together, and when to reach for which — so it sits between
 * Components (one thing and its states) and Templates (a whole page).
 *
 * One page per family: the sections inside it are the situations that family
 * covers, and the rail links straight to them. There is no index page — the
 * header goes to the first family, the way Components goes to Button — so this
 * list is the whole of Patterns' navigation. A family listed with `ready:
 * false` shows in the rail without being a route, for work that is planned but
 * not written.
 */
export type PatternSection = {
  /** The section's anchor within its page. */
  slug: string;
  label: string;
  zh: string;
  blurb: string;
};

export type PatternPage = {
  slug: string;
  /** The name the rail carries, in the language the rest of the site titles
   *  with. Short enough to sit on one line of the rail, and
   *  deliberately not a component's name — a pattern is a recurring job, so
   *  "Data Entry" rather than "Forms", "System Status" rather than "Feedback",
   *  which would read as a sibling of Toast and Inline Alert. What the family
   *  covers is `zh` and `blurb`'s job, not the title's. */
  label: string;
  /** The Chinese name, which sits under it the way a page's description does. */
  zh: string;
  icon: LucideIcon;
  ready: boolean;
  /** The family's own description — the paragraph under its page's h1. */
  blurb: string;
  sections: PatternSection[];
};

export const PATTERN_PAGES: PatternPage[] = [
  {
    slug: "navigation",
    label: "Navigation & Shell",
    zh: "導覽與骨架",
    icon: PanelsTopLeft,
    ready: true,
    blurb:
      "一個產品的第一個組合是「人在哪裡、怎麼去別的地方」，而這件事沒有單一元件答得出來 —— 側邊欄自己是一根柱子，頂欄自己是一條橫桿，要先架起來才有「頁面」這個東西。這一家是那座骨架，加上在骨架裡移動的幾種方式。",
    sections: [
      {
        slug: "app-shell",
        label: "App Shell",
        zh: "應用程式外框",
        blurb: "側邊欄、頂欄與麵包屑合起來的那座框：三個都在說位置，但問的不是同一個問題。",
      },
      {
        slug: "page-header",
        label: "Page Header",
        zh: "頁面抬頭",
        blurb: "麵包屑說你在哪裡、標題說這是什麼、右邊那排說你在這裡能做什麼。",
      },
      {
        slug: "tabbed-page",
        label: "Tabbed Page",
        zh: "分頁式頁面",
        blurb: "同一個對象的不同面，切換器在標題之上，標題跟著分頁換。",
      },
      {
        slug: "on-page-nav",
        label: "On-page Navigation",
        zh: "頁內導覽",
        blurb: "一頁長到要捲好幾個畫面時，上面那排就是這一頁的目錄。",
      },
      {
        slug: "command-palette",
        label: "Command Palette",
        zh: "全域指令",
        blurb: "⌘K：一個輸入框同時負責「去哪裡」與「做什麼」，靠分組分開兩者。",
      },
    ],
  },
  {
    slug: "data-display",
    label: "Data Display",
    zh: "資料呈現",
    icon: LayoutDashboard,
    ready: true,
    blurb:
      "把已經存在的資料擺上畫面的幾種組合 —— 一排指標、一條用量、一張可以批次處理的表、一列卡片，以及點開之後從旁邊滑出來的那一份細節。這一家都不是在請使用者做事，是在把東西給他看。",
    sections: [
      {
        slug: "metric-row",
        label: "Metric Row",
        zh: "指標列",
        blurb: "一排等高的數字卡：名稱、值、跟前一期的增減，以及一條只說方向的走勢。",
      },
      {
        slug: "table-toolbar",
        label: "Table Toolbar",
        zh: "資料表工具列",
        blurb: "搜尋與動作併成一列，勾起資料列之後整列換成批次動作。",
      },
      {
        slug: "card-list",
        label: "Card List",
        zh: "卡片清單",
        blurb: "同一批資料換成卡片：頭像、狀態、兩三個事實，加一顆往下走的按鈕。",
      },
      {
        slug: "quota",
        label: "Quota & Usage",
        zh: "用量與配額",
        blurb: "用掉多少、還剩多少、超過會怎樣 —— 一條進度條說不完，要有分母與門檻。",
      },
      {
        slug: "detail-drawer",
        label: "Detail Drawer",
        zh: "側邊詳情",
        blurb: "清單留在原地，細節從右邊滑出來 —— 中繼資料用詞條列，經過用時間軸。",
      },
    ],
  },
  {
    slug: "forms",
    label: "Data Entry",
    zh: "表單",
    icon: ClipboardList,
    ready: true,
    blurb:
      "使用者將資料提交至系統的介面元件與互動流程，透過合理的欄位排版、明確的標籤指引與即時驗證，最大化降低填寫錯誤與認知負擔。",
    sections: [
      {
        slug: "create-rename",
        label: "Create & Rename",
        zh: "建立與重新命名",
        blurb: "送出時驗證、修好即解除，以及同一套規則縮進 Dialog 的樣子。",
      },
      {
        slug: "settings",
        label: "Settings that Save Themselves",
        zh: "改了就存的設定頁",
        blurb: "離開欄位才存、切換就存，每一列自己回報，以及即時儲存的邊界。",
      },
    ],
  },
  {
    slug: "search",
    label: "Search & Discovery",
    zh: "搜尋與篩選",
    icon: Search,
    ready: true,
    blurb:
      "幫助使用者在大規模資料集或產品架構中，精準定位目標內容或探索相關資源，結合動態檢索、複合篩選與建議導引，提升資訊獲取效率。",
    sections: [
      {
        slug: "advanced-filter",
        label: "Advanced Filter",
        zh: "複合篩選器",
        blurb: "頂部搜尋框加上側邊欄或下拉的多條件過濾，常見於 Data Table 或商品列表。",
      },
      {
        slug: "autocomplete",
        label: "Autocomplete / Typeahead",
        zh: "自動完成與建議",
        blurb: "輸入關鍵字時即時跳出分類建議、歷史搜尋或熱門結果。",
      },
      {
        slug: "no-results",
        label: "No Results Found",
        zh: "搜尋結果無資料",
        blurb: "輸入無匹配內容時，給予清除條件或替代關鍵字的引導。",
      },
    ],
  },
  {
    slug: "feedback",
    label: "System Status",
    zh: "反饋與系統狀態",
    icon: BellRing,
    ready: true,
    blurb:
      "即時傳達系統當前的運作狀態、資料處理進度與操作結果，確保使用者始終掌握系統動態，建立安全與信任感。",
    sections: [
      {
        slug: "empty-states",
        label: "Empty States",
        zh: "空狀態",
        blurb: "首次使用、資料已被清空或無權限時的視覺插圖與行動引導。",
      },
      {
        slug: "notifications",
        label: "Notifications & Toasts",
        zh: "通知與推播系統",
        blurb: "全域 Banner、右上角 Toast 浮動提示，以及站內通知中心。",
      },
      {
        slug: "loading",
        label: "Loading States",
        zh: "載入中",
        blurb: "知不知道還要多久、這段時間還能不能做別的事 —— 兩個問題決定用哪一種。",
      },
      {
        slug: "loading",
        label: "Loading States",
        zh: "載入中",
        blurb: "知不知道還要多久、這段時間還能不能做別的事 —— 兩個問題決定用哪一種。",
      },
      {
        slug: "confirmation",
        label: "Confirmation Dialogs",
        zh: "刪除與危險操作確認",
        blurb: "不可逆操作的二次驗證，例如要求輸入專案名稱才能刪除。",
      },
    ],
  },
  {
    slug: "guidance",
    label: "User Guidance",
    zh: "引導與教學",
    icon: GraduationCap,
    ready: true,
    blurb:
      "在使用者需要的時機給出剛好的說明：第一次進來時帶著走完一段完整流程，功能更新時只站在原地指出那一顆按鈕，把學習成本分散在使用過程裡，而不是全部堆在最前面。",
    sections: [
      {
        slug: "onboarding",
        label: "Onboarding",
        zh: "新手引導",
        blurb: "第一次來的人給整段流程：走到第幾步看得見，走過的回得去，隨時能略過。",
      },
      {
        slug: "feature-tours",
        label: "Feature Tours",
        zh: "功能導覽",
        blurb: "新功能上線時站在原地指一下：氣泡直接指著那顆按鈕，一次講一件事。",
      },
    ],
  },
];

/**
 * A family by slug. The rail and the page's own header both read the name and
 * the description from here, so a rename or a copy change lands in both at
 * once instead of drifting between them.
 */
export function patternPage(slug: string): PatternPage {
  const page = PATTERN_PAGES.find((entry) => entry.slug === slug);
  if (!page) throw new Error(`Unknown pattern page: ${slug}`);
  return page;
}
