import type { LucideIcon } from "lucide-react";
import { Boxes, CalendarCheck, ChartNoAxesCombined, Contact, FolderOpen, ReceiptText, UsersRound } from "lucide-react";

/**
 * The templates. A template is a whole page — the last step after Components
 * (one thing and its states) and Patterns (a recurring composition): everything
 * assembled into something a product could ship as it stands.
 *
 * So these pages carry no documentation of their own. There is no heading
 * explaining the page, no code panel beside it: what you see is the page, and
 * the rail is how you get to the next one.
 */
export type TemplatePage = {
  slug: string;
  /** The name the rail carries, in the language the rest of the site titles with. */
  label: string;
  /** The Chinese name, for the rail's second line and the document title. */
  zh: string;
  icon: LucideIcon;
};

export const TEMPLATE_PAGES: TemplatePage[] = [
  { slug: "analytics", label: "Analytics", zh: "數據分析", icon: ChartNoAxesCombined },
  { slug: "billing", label: "Billing", zh: "用量與帳務", icon: ReceiptText },
  { slug: "bookings", label: "Bookings", zh: "預約與排程", icon: CalendarCheck },
  { slug: "crm", label: "CRM", zh: "客戶與銷售", icon: Contact },
  { slug: "files", label: "Files", zh: "檔案管理", icon: FolderOpen },
  { slug: "inventory", label: "Inventory", zh: "庫存管理", icon: Boxes },
  { slug: "users", label: "Users", zh: "成員與權限", icon: UsersRound },
];

/** A template by slug. The rail and the page read the same entry. */
export function templatePage(slug: string): TemplatePage {
  const page = TEMPLATE_PAGES.find((entry) => entry.slug === slug);
  if (!page) throw new Error(`Unknown template page: ${slug}`);
  return page;
}

/**
 * 每個範本裡的檢視。放在這裡而不是各自的頁面，是因為總覽頁要數它們 —— 數字寫死
 * 的那一刻就開始等著過期，而一份清單分兩個地方放，改了一邊就會對不起來。
 *
 * `as const` 要留著：每一頁用 `(typeof VIEWS)[number]["value"]` 取出自己的字面
 * 值型別，拿掉就只剩 string，分頁的值就不再被型別擋。
 */
export const TEMPLATE_VIEWS = {
  analytics: [
  {
    value: "core",
    tab: "核心數據",
    title: "產品核心數據與風險監控",
  },
  {
    value: "funnel",
    tab: "轉換漏斗",
    title: "新用戶轉換漏斗",
  },
  {
    value: "events",
    tab: "事件總覽",
    title: "數據事件總覽",
  },
  ],
  billing: [
  {
    value: "usage",
    tab: "用量與台帳",
    title: "用量計費與台帳明細",
  },
  {
    value: "payment",
    tab: "支付方式",
    title: "支付方式與扣款維護",
  },
  {
    value: "invoices",
    tab: "發票與交易",
    title: "發票與交易歷史紀錄",
  },
  {
    value: "revenue",
    tab: "營運戰情室",
    title: "平台營運與收入戰情室",
  },
  ],
  bookings: [
  { value: "book", tab: "預約流程", title: "多步驟服務預約" },
  { value: "availability", tab: "可預約時段", title: "服務人員的時段設定" },
  { value: "manage", tab: "我的預約", title: "預約管理與改期取消" },
  { value: "resources", tab: "資源調度", title: "資源與空間調度" },
  ],
  crm: [
  { value: "pipeline", tab: "交易看板", title: "銷售管道與交易看板" },
  { value: "account", tab: "客戶 360", title: "客戶全景與活動時間軸" },
  { value: "leads", tab: "名單評分", title: "潛在客戶評分與分配" },
  { value: "forecast", tab: "業績預測", title: "銷售業績與預測戰情室" },
  ],
  files: [
  { value: "explorer", tab: "檔案瀏覽", title: "雲端檔案瀏覽" },
  { value: "upload", tab: "上傳", title: "多檔案拖曳上傳" },
  { value: "details", tab: "詳情與版本", title: "檔案詳細資訊與版本歷史" },
  { value: "share", tab: "分享與權限", title: "檔案權限與外連管理" },
  ],
  inventory: [
  { value: "matrix", tab: "庫存總覽", title: "多倉庫存動態" },
  { value: "reorder", tab: "補貨警示", title: "庫存偏低與採購建議" },
  { value: "transfer", tab: "調撥", title: "庫存調撥與跨倉轉移" },
  { value: "receiving", tab: "進貨驗收", title: "採購單比對與入庫" },
  { value: "lots", tab: "批號效期", title: "批號與有效期限追蹤" },
  ],
  users: [
  { value: "directory", tab: "成員名冊", title: "團隊成員名冊與目錄" },
  { value: "roles", tab: "角色與權限", title: "角色與權限設定 Matrix" },
  { value: "audit", tab: "稽核日誌", title: "操作歷史與資安審計日誌" },
  { value: "security", tab: "個人與安全", title: "成員個人檔案與帳號安全性" },
  ],
} as const;

/** 全部範本的檢視總數。總覽頁的說明文字用它，不手寫。 */
export const TEMPLATE_VIEW_COUNT = Object.values(TEMPLATE_VIEWS).reduce((n, v) => n + v.length, 0);
