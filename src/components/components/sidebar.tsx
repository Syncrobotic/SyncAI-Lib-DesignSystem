"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Blocks, SlidersHorizontal, Table2, Compass, Layers, GitFork } from "lucide-react";
import {
  Sidebar,
  SidebarAction,
  SidebarBrand,
  SidebarFooter,
  SidebarGroup,
  SidebarHeader,
  SidebarNav,
  SidebarNestedItem,
  SidebarSection,
} from "@/registry/syncai/ui/sidebar";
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

/** rail 是桌機那條（lg 以下整條收起來）；drawer 是同一份內容裝進抽屜給手機用。 */
export type SidebarVariant = "rail" | "drawer";

export function ComponentsSidebar({ variant = "rail" }: { variant?: SidebarVariant }) {
  const pathname = usePathname();
  const activeGroup = groups.find((g) => g.items.some((it) => pathname === `/components/${it.slug}`));
  // 沒有任何一頁命中時（例如 /components 本身）預設攤開第一組。
  const openKey = activeGroup?.key ?? "basic";

  // Two nested boxes on purpose. The <aside> is `self-stretch`, so its fill and
  // right hairline run the whole height of the row and the page's purple never
  // shows beneath the nav. The inner box is what actually sticks — and because
  // its containing block is the (full-height) aside, sticky clamps it to the
  // bottom of the row, which is exactly where the footer starts.
  //
  // sticky, not fixed: an ancestor transform gives a fixed child a containing
  // block, so a fixed aside scrolled away with the content instead of floating,
  // and since fixed takes no layout space main started at x=0 underneath it.
  //
  // Sidebar 本身畫的是一張有圓角、外框與陰影的卡（元件頁的示範就是那個樣子）；
  // 文件站要的是貼齊版面、只有右側一條細線的欄，所以外觀那幾項在這裡關掉，
  // 留下它的結構與互動。
  const body = (
    <Sidebar className={cn("w-full rounded-none border-0 bg-transparent shadow-none", variant === "drawer" && "h-full")}>
      {/* 抽屜裡上面那層已經標出在哪個區段了（而且是選取狀態），這裡不再說
          第二次 —— 手機的畫面高度得留給清單。 */}
      {variant === "drawer" ? null : (
        <SidebarHeader>
          <SidebarBrand title="Components" version="v1.0.4-alpha" />
        </SidebarHeader>
      )}

      <SidebarNav>
        {/* 全部群組收在同一個沒有標籤的 Section 裡：SidebarNav 的 gap-6 是給
            「一疊分類」用的，文件站只有一疊，交給 Section 內部的 gap-1。 */}
        <SidebarSection>
          {groups.map((group) => {
            const groupActive = group.key === activeGroup?.key;
            return (
              // SidebarGroup 的開合是自己的 state，defaultOpen 只在掛載時讀一次。
              // key 帶上當下該攤開的是哪一組，換頁換組時整批重掛，defaultOpen 才會
              // 重新生效 —— 同一組之內換頁 key 不變，使用者手動收合的狀態也就留著。
              <SidebarGroup
                key={`${group.key}:${openKey}`}
                icon={group.icon}
                label={group.label}
                active={groupActive}
                defaultOpen={group.key === openKey}
              >
                {group.items.map((it) => {
                  const href = `/components/${it.slug}`;
                  const active = pathname === href;
                  return (
                    <SidebarNestedItem
                      key={it.slug}
                      asChild
                      active={active}
                      className={cn(!it.ready && !active && "opacity-70")}
                    >
                      <Link href={href}>{it.label}</Link>
                    </SidebarNestedItem>
                  );
                })}
              </SidebarGroup>
            );
          })}
        </SidebarSection>
      </SidebarNav>

      <SidebarFooter>
        <SidebarAction href="https://github.com" target="_blank" rel="noreferrer">
          <GitFork className="size-3.5" aria-hidden="true" />
          View GitHub
        </SidebarAction>
      </SidebarFooter>
    </Sidebar>
  );

  if (variant === "drawer") {
    return <div className="h-full bg-(--bg-surface)">{body}</div>;
  }

  return (
    <aside className="hidden w-64 shrink-0 self-stretch border-r border-(--fc-hairline) bg-(--bg-surface) lg:block lg:z-20">
      <div className="sticky top-16 h-[min(calc(100dvh-4rem),100%)]">
        {body}
      </div>
    </aside>
  );
}
