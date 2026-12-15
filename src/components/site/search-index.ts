import { COMPONENT_GROUPS, componentSource } from "@/components/components/component-pages";
import { FOUNDATION_PAGES } from "@/components/foundations/foundation-pages";
import { PATTERN_PAGES } from "@/components/patterns/patterns";
import { TEMPLATE_PAGES } from "@/components/templates/templates";

/* 站台搜尋的索引。四個區段的頁面清單本來就各自存在（側邊欄讀的就是它們），這裡
 * 只是把它們攤平 —— 沒有第二份要維護的資料，加一頁就會自動被搜到。 */
export interface SearchEntry {
  /** 頁面標題，也是比對的對象。 */
  title: string;
  href: string;
  /** 顯示在標題右邊，讓同名的東西分得出來（例如 Sidebar 元件 vs Patterns）。 */
  section: string;
  /** 額外的比對關鍵字：中文的分類名，讓「導航」也找得到 Breadcrumbs。 */
  keywords: string;
  /** 元件在程式裡的名字；打的字跟它完全一樣就排第一，Alert 才不會被 Alert Dialog 搶走。 */
  code?: string;
}

export const SEARCH_INDEX: SearchEntry[] = [
  ...FOUNDATION_PAGES.map((page) => ({
    title: page.label,
    href: page.href,
    section: "Foundations",
    keywords: "",
  })),
  ...COMPONENT_GROUPS.flatMap((group) =>
    group.items.map((item) => ({
      title: item.label,
      href: `/components/${item.slug}`,
      section: "Components",
      // 分類名加上這個元件自己的別名，中間留一個空格 —— 比對是子字串，兩段
      // 黏在一起會意外造出跨欄位的字。
      keywords: [group.label, item.keywords].filter(Boolean).join(" "),
      code: componentSource(item),
    })),
  ),
  ...PATTERN_PAGES.filter((page) => page.ready).map((page) => ({
    title: page.label,
    href: `/patterns/${page.slug}`,
    section: "Patterns",
    keywords: "",
  })),
  ...TEMPLATE_PAGES.map((page) => ({
    title: page.label,
    href: `/templates/${page.slug}`,
    section: "Templates",
    keywords: "",
  })),
  { title: "元件總覽", href: "/components", section: "Components", keywords: "overview 全部 all 目錄 gallery" },
  { title: "組合總覽", href: "/patterns", section: "Patterns", keywords: "overview 全部 all 目錄 gallery pattern" },
  { title: "範本總覽", href: "/templates", section: "Templates", keywords: "overview 全部 all 目錄 gallery template" },
  { title: "更新紀錄", href: "/changelog", section: "Changelog", keywords: "changelog 版本 release" },
];

/** 比對規則刻意簡單：不分大小寫的子字串，標題命中排在關鍵字命中前面，標題從頭
 *  命中又排在中間命中前面。使用者打的是元件名字，不是句子。 */
export function searchSite(query: string, limit = 8): SearchEntry[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];

  const scored: { entry: SearchEntry; score: number }[] = [];
  for (const entry of SEARCH_INDEX) {
    const title = entry.title.toLowerCase();
    const at = title.indexOf(q);
    if (q === entry.code) scored.push({ entry, score: -1 });
    else if (at === 0) scored.push({ entry, score: 0 });
    else if (at > 0) scored.push({ entry, score: 1 });
    else if (`${entry.section} ${entry.keywords}`.toLowerCase().includes(q)) scored.push({ entry, score: 2 });
  }

  return scored
    .sort((a, b) => a.score - b.score || a.entry.title.localeCompare(b.entry.title, "en"))
    .slice(0, limit)
    .map((hit) => hit.entry);
}
