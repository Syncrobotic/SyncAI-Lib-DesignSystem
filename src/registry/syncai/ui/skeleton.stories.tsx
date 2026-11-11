import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { Skeleton } from "./skeleton";

/* ---------------------------------------------------------------------------
 * Skeleton 是在等資料的時候，先把那塊東西的形狀畫出來。
 *
 * 它沒有 shape 或 size 這種 prop —— 形狀一律用 className 給。理由是骨架要長得
 * 像它等一下要被換掉的那個東西，而那個東西的尺寸本來就寫在呼叫端；多一組 prop
 * 只會變成同一個數字寫兩次，然後其中一份慢慢過期。
 *
 * 它是 aria-hidden 的。螢幕閱讀器不該念到一排沒有內容的方塊，載入中的訊息要由
 * 外層的 region 自己宣告。
 * ------------------------------------------------------------------------- */

const meta = {
  title: "基礎元素/Skeleton",
  component: Skeleton,
  tags: ["autodocs"],
  parameters: { layout: "padded" },
  argTypes: {
    className: {
      control: "text",
      description: "形狀全靠這裡給：圓形 `size-12 rounded-full`、文字行 `h-4 w-32 rounded-md`。",
    },
  },
} satisfies Meta<typeof Skeleton>;

export default meta;
type Story = StoryObj<typeof meta>;

/** 預設型態。改 className 就換形狀。 */
export const Playground: Story = {
  args: { className: "h-4 w-48 rounded-md" },
};

/* ----------------------------- 三種基本形 ----------------------------- */

/** 文字行。長度刻意不一樣 —— 等寬的三條看起來像表格，不像段落。 */
export const TextLines: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="flex w-80 flex-col gap-2">
      <Skeleton className="h-4 w-full rounded-md" />
      <Skeleton className="h-4 w-full rounded-md" />
      <Skeleton className="h-4 w-3/5 rounded-md" />
    </div>
  ),
};

export const Circle: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="flex items-center gap-4">
      <Skeleton className="size-8 rounded-full" />
      <Skeleton className="size-10 rounded-full" />
      <Skeleton className="size-12 rounded-full" />
    </div>
  ),
};

export const Block: Story = {
  parameters: { controls: { disable: true } },
  render: () => <Skeleton className="h-24 w-40 rounded-xl" />,
};

/* ----------------------------- 組起來 ----------------------------- */

/**
 * 真正的用法是把幾個拼成那一塊內容的輪廓。骨架的行高與間距要跟換上來的內容對
 * 得起來，不然資料到位的瞬間整頁會跳一下。
 */
export const CardPlaceholder: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="flex w-80 flex-col gap-4 rounded-xl border border-(--card-hairline) bg-(--bg-surface) p-4">
      <div className="flex items-center gap-3">
        <Skeleton className="size-10 rounded-full" />
        <div className="flex flex-1 flex-col gap-2">
          <Skeleton className="h-4 w-24 rounded-md" />
          <Skeleton className="h-3 w-16 rounded-md" />
        </div>
      </div>
      <Skeleton className="h-32 w-full rounded-xl" />
      <div className="flex flex-col gap-2">
        <Skeleton className="h-4 w-full rounded-md" />
        <Skeleton className="h-4 w-4/5 rounded-md" />
      </div>
    </div>
  ),
};

/** 清單通常重複同一列的輪廓，三到五列就夠 —— 畫滿整頁只會讓等待感更長。 */
export const ListPlaceholder: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="flex w-80 flex-col gap-3">
      {[0, 1, 2].map((row) => (
        <div key={row} className="flex items-center gap-3">
          <Skeleton className="size-8 rounded-full" />
          <Skeleton className="h-4 flex-1 rounded-md" />
          <Skeleton className="h-4 w-10 rounded-md" />
        </div>
      ))}
    </div>
  ),
};
