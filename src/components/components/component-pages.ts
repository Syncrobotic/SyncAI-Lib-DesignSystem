import { Blocks, Compass, Layers, SlidersHorizontal, Table2 } from "lucide-react";

/* 元件頁的清單。側邊欄與站台搜尋讀同一份 —— 兩邊各寫一份的話，加一頁就會有一邊
 * 漏掉。 */
export type ComponentItem = { label: string; slug: string; ready?: boolean };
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
