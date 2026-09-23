"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Blocks,
  SlidersHorizontal,
  Table2,
  Compass,
  Layers,
  GitFork,
  ChevronDown,
} from "lucide-react";
import { cn } from "@/lib/utils";

type ComponentItem = { label: string; slug: string; ready?: boolean };
type ComponentGroup = {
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

function item(label: string, ready = false): ComponentItem {
  return { label, slug: slugify(label), ready };
}

const groupsInSourceOrder: ComponentGroup[] = [
  {
    key: "basic",
    label: "基礎元素",
    icon: Blocks,
    items: [
      item("Button", true),
      item("Badge", true),
      item("Chip", true),
      item("Divider", true),
      item("Skeleton", true),
      item("Avatar", true),
    ],
  },
  {
    key: "forms",
    label: "表單輸入",
    icon: SlidersHorizontal,
    items: [
      item("Input", true),
      item("Select", true),
      item("Combobox", true),
      item("Checkbox", true),
      item("Radio", true),
      item("Switch", true),
      item("Slider", true),
      item("DatePicker", true),
      item("File Upload", true),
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
      item("Card", true),
      item("Description List", true),
      item("Accordion", true),
      item("Chart", true),
      item("Statistic", true),
      item("Timeline", true),
      item("Tree View", true),
      item("Empty State", true),
      item("Progress", true),
    ],
  },
  {
    key: "navigation",
    label: "導航",
    icon: Compass,
    items: [
      item("Tabs", true),
      item("Breadcrumbs", true),
      item("Pagination", true),
      item("Stepper", true),
      item("Sidebar", true),
      item("Dropdown", true),
      item("Menu", true),
      item("Anchor Nav", true),
      item("Top Bar", true),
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
      item("Inline Alert", true),
      item("Command Palette", true),
      item("Loading Overlay", true),
    ],
  },
];

/** Alphabetical within each group; the group order itself is deliberate. */
const groups: ComponentGroup[] = groupsInSourceOrder.map((group) => ({
  ...group,
  items: [...group.items].sort((a, b) => a.label.localeCompare(b.label, "en")),
}));

export function ComponentsSidebar() {
  const pathname = usePathname();
  const anyActive = groups.some((g) => g.items.some((it) => pathname === `/components/${it.slug}`));

  // Two nested boxes on purpose. The <aside> is `self-stretch`, so its white fill
  // and right hairline run the whole height of the row and the page's purple never
  // shows beneath the nav. The inner rail is what actually sticks — and because its
  // containing block is the (full-height) aside, sticky clamps it to the bottom of
  // the row, which is exactly where the footer starts.
  //
  // sticky, not fixed: an ancestor transform gives a fixed child a containing block,
  // so a fixed aside scrolled away with the content instead of floating, and since
  // fixed takes no layout space main started at x=0 underneath it.
  return (
    <aside className="hidden w-64 shrink-0 self-stretch border-r border-(--fc-hairline) bg-(--bg-surface) lg:block lg:z-20">
      <div className="sticky top-16 flex h-[min(calc(100dvh-4rem),100%)] flex-col">
        <div className="flex flex-col items-start gap-1 px-6 pb-8 pt-4">
          <h2 className="font-sans text-lg font-bold text-(--fc-sidebar-heading)">Components</h2>
          <p className="font-sans text-xs text-(--fc-nav-muted) opacity-60">v1.0.4-alpha</p>
        </div>

        <nav className="flex min-h-0 flex-1 flex-col gap-1 overflow-y-auto px-4 pb-4">
          {groups.map((group) => {
            const groupActive = group.items.some((it) => pathname === `/components/${it.slug}`);
            const isOpen = groupActive || (!anyActive && group.key === "basic");
            const summaryColorClass = isOpen ? 'text-[var(--fc-brand-ink)] font-bold' : 'text-[var(--fc-nav-muted)] font-normal hover:text-[var(--fc-brand-ink)]';
            return (
              <details key={group.key} className="group mb-2" open={isOpen}>
                <summary
                  className={`flex h-9 cursor-pointer list-none items-center justify-between rounded px-3 py-2 font-sans text-sm transition-colors [&::-webkit-details-marker]:hidden ${summaryColorClass}`}
                >
                  <span className="flex items-center gap-4">
                    <group.icon className="size-5 text-current" aria-hidden="true" />
                    {group.label}
                  </span>
                  <ChevronDown
                    className="size-3 shrink-0 transition-transform group-open:rotate-180 text-current"
                    aria-hidden="true"
                  />
                </summary>
                {/* --neutral-100 在兩個模式是同一個 #f3f3f7（色階本來就不翻面），畫在深色
                    側邊欄上就是一條近乎白的直線，比它旁邊的項目還搶眼。細線走 hairline。 */}
                <div className="ml-3 flex flex-col gap-1 border-l border-(--fc-hairline) py-1 pl-4">
                  {group.items.map((it) => {
                    const href = `/components/${it.slug}`;
                    const active = pathname === href;
                    return (
                      <Link
                        key={it.slug}
                        href={href}
                        aria-current={active ? "page" : undefined}
                        className={cn(
                          "flex h-8 items-center rounded-r border-l-4 px-3 font-sans text-sm transition-colors",
                          active
                            // bg-primary/5 在亮色是一層看得出來的淡紫（5% 疊白），
                            // 深色疊在 #161626 上幾乎沒有。--sb-item-bg 兩邊各有一份
                            // （亮 5%、深 20%），選取列才會兩個模式都有底。
                            ? "border-primary bg-(--sb-item-bg) font-bold text-primary"
                            : "border-transparent text-[color:var(--sb-nested-fg,var(--sb-item-fg))] hover:bg-(--sb-item-bg) hover:text-(--sb-item-active-fg)",
                          !it.ready && !active && "opacity-70",
                        )}
                      >
                        {it.label}
                      </Link>
                    );
                  })}
                </div>
              </details>
            );
          })}
        </nav>

        <div className="shrink-0 p-6">
          <a
            href="https://github.com"
            target="_blank"
            rel="noreferrer"
            className="flex items-center justify-center gap-2 rounded-xs border border-(--fc-hairline) bg-[var(--fc-page-bg)] py-2 font-sans text-xs font-bold tracking-[1.2px] text-primary transition-colors hover:bg-(--bg-surface)"
          >
            <GitFork className="size-3.5" aria-hidden="true" />
            View GitHub
          </a>
        </div>
      </div>
    </aside>
  );
}

