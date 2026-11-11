import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { TreeView, type TreeViewNode } from "./tree-view";

/* ---------------------------------------------------------------------------
 * TreeView 是有層級的清單：檔案瀏覽器、權限範圍、分類目錄。沒有層級的東西用
 * List，硬塞進樹裡只是多一排縮排。
 *
 * `checkable` 打開之後每一列多一個三態的勾選框，而且會上下傳遞 —— 勾一個資料夾
 * 等於勾它底下全部，子項勾了一半時父項是 indeterminate。那個傳遞是元件自己做
 * 的，呼叫端只會收到最後的 id 清單。
 * ------------------------------------------------------------------------- */

const TREE: TreeViewNode[] = [
  {
    id: "src",
    label: "src",
    type: "folder",
    children: [
      {
        id: "components",
        label: "components",
        type: "folder",
        children: [
          { id: "button", label: "button.tsx", size: "8.1kb" },
          { id: "card", label: "card.tsx", size: "4.6kb" },
        ],
      },
      { id: "utils", label: "utils.ts", size: "1.2kb" },
    ],
  },
  {
    id: "public",
    label: "public",
    type: "folder",
    children: [{ id: "logo", label: "logo.svg", size: "2.4kb" }],
  },
  { id: "readme", label: "README.md", size: "3.0kb" },
  { id: "lock", label: "pnpm-lock.yaml", size: "812kb", disabled: true },
];

const meta = {
  title: "資料展示/Tree View",
  component: TreeView,
  tags: ["autodocs"],
  parameters: { layout: "padded" },
  args: { data: TREE, defaultExpandedIds: ["src"], "aria-label": "專案檔案" },
  argTypes: {
    data: { control: false },
    showIcons: { control: "boolean", description: "每一列的資料夾／檔案圖示。預設開。" },
    showSize: { control: "boolean", description: "尾端的大小標籤。預設跟著 showIcons。" },
    checkable: { control: "boolean", description: "三態勾選框，父子之間會自己傳遞。" },
    bordered: { control: "boolean", description: "外面那層檔案瀏覽器的殼。" },
    defaultExpandedIds: { control: false },
  },
} satisfies Meta<typeof TreeView>;

export default meta;
type Story = StoryObj<typeof meta>;

/** 預設型態。點資料夾展開，鍵盤的上下左右也能走。 */
export const Playground: Story = {
  render: (args) => (
    <div className="w-80">
      <TreeView {...args} />
    </div>
  ),
};

/** 加上殼之後就是一個檔案瀏覽器的樣子。 */
export const Bordered: Story = {
  args: { bordered: true, defaultExpandedIds: ["src", "components"] },
  render: (args) => (
    <div className="w-80">
      <TreeView {...args} />
    </div>
  ),
};

/** 沒有圖示跟大小的素樹。當它表示的不是檔案時（例如部門、權限）用這個。 */
export const Plain: Story = {
  args: { showIcons: false, defaultExpandedIds: ["src"] },
  render: (args) => (
    <div className="w-80">
      <TreeView {...args} />
    </div>
  ),
};

/**
 * 勾選框會上下傳遞：勾 `components` 會把底下兩個一起勾起來，而只勾其中一個時，
 * 父層變成那條橫線。
 */
export const Checkable: Story = {
  args: {
    checkable: true,
    bordered: true,
    defaultExpandedIds: ["src", "components"],
    defaultCheckedIds: ["button"],
  },
  render: (args) => (
    <div className="w-80">
      <TreeView {...args} />
    </div>
  ),
};

/** 被選到的那一列是「目前在看哪一個」，跟勾選是兩件事。 */
export const Selected: Story = {
  args: { defaultSelectedId: "card", defaultExpandedIds: ["src", "components"], bordered: true },
  render: (args) => (
    <div className="w-80">
      <TreeView {...args} />
    </div>
  ),
};
