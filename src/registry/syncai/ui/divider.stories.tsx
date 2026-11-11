import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { Divider } from "./divider";

/* ---------------------------------------------------------------------------
 * Divider 畫一條線，把兩段內容分開。
 *
 * 兩件事值得先知道：
 *
 * 一、`decorative` 決定它對讀螢幕的人存不存在。預設是純裝飾（不會被念出來）；
 * 真的在分隔兩個段落時給 false，它才會以 separator 的身分被報出來。
 *
 * 二、給了 children 就會變成另一種版型：中間一段文字，兩側各一條線。那個版型只
 * 有水平方向有意義，垂直的帶標籤分隔線在這套系統裡沒有定義。
 * ------------------------------------------------------------------------- */

const meta = {
  title: "基礎元素/Divider",
  component: Divider,
  tags: ["autodocs"],
  argTypes: {
    orientation: { control: "inline-radio", options: ["horizontal", "vertical"] },
    weight: {
      control: "inline-radio",
      options: ["sm", "md", "lg"],
      description: "線的粗細：1px / 2px / 4px。粗的那兩階是在分章節，不是在分列。",
    },
    align: {
      control: "inline-radio",
      options: ["start", "center", "end"],
      description: "標籤的位置。沒有 children 的時候不作用。",
    },
    decorative: {
      control: "boolean",
      description: "預設 true（純裝飾）。設成 false 才會以 separator 的身分被輔助技術讀出來。",
    },
    children: { control: "text", description: "給了就變成「線—文字—線」的版型。" },
  },
} satisfies Meta<typeof Divider>;

export default meta;
type Story = StoryObj<typeof meta>;

/** 預設型態：一條 1px 的水平線。 */
export const Playground: Story = {
  parameters: { layout: "padded" },
  render: (args) => (
    <div className="w-80">
      <Divider {...args} />
    </div>
  ),
};

/* ----------------------------- 粗細 ----------------------------- */

export const Weights: Story = {
  parameters: { layout: "padded" },
  render: (args) => (
    <div className="flex w-80 flex-col gap-6">
      {(["sm", "md", "lg"] as const).map((weight) => (
        <div key={weight} className="flex flex-col gap-2">
          <span className="font-sans text-xs text-(--text-secondary)">{weight}</span>
          <Divider {...args} weight={weight} />
        </div>
      ))}
    </div>
  ),
};

/* ----------------------------- 方向 ----------------------------- */

/** 垂直的線要靠父層給高度 —— 它自己是 `h-full`，放在沒有高度的容器裡會消失。 */
export const Vertical: Story = {
  render: (args) => (
    <div className="flex h-10 items-center gap-4 font-sans text-sm">
      <span>草稿</span>
      <Divider {...args} orientation="vertical" />
      <span>審核中</span>
      <Divider {...args} orientation="vertical" />
      <span>已發布</span>
    </div>
  ),
};

/* ----------------------------- 帶標籤 ----------------------------- */

/** 常見用途是把「或者」塞進兩個登入方式之間。 */
export const WithLabel: Story = {
  parameters: { layout: "padded" },
  args: { children: "或者" },
  render: (args) => (
    <div className="w-80">
      <Divider {...args} />
    </div>
  ),
};

/** 標籤靠左或靠右時，那一側的線整條不畫，而不是縮成一小段。 */
export const LabelAlignment: Story = {
  parameters: { layout: "padded" },
  args: { children: "區段" },
  render: (args) => (
    <div className="flex w-80 flex-col gap-6">
      {(["start", "center", "end"] as const).map((align) => (
        <Divider key={align} {...args} align={align} />
      ))}
    </div>
  ),
};
