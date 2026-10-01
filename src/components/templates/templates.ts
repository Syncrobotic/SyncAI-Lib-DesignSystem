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
