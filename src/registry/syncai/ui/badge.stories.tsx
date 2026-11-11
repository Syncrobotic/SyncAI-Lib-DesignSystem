import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Check } from "lucide-react";

import { Badge } from "./badge";

/* ---------------------------------------------------------------------------
 * Badge 是標記，不是按鈕 —— 它陳述一件事（狀態、分類、數量），沒有行為。要可以
 * 點、可以移除的那個是 Chip。
 *
 * 四個軸是獨立的：語意（variant）、濃度（tone）、尺寸、形狀。下面每一則各轉一
 * 個軸，最後的 Matrix 一次看完語意 × 濃度。
 * ------------------------------------------------------------------------- */

const VARIANTS = ["primary", "success", "warning", "error", "info"] as const;

const meta = {
  title: "基礎元素/Badge",
  component: Badge,
  tags: ["autodocs"],
  args: { children: "Badge" },
  argTypes: {
    variant: {
      control: "inline-radio",
      options: VARIANTS,
      description: "語意。primary 是分類標記，其餘四個是狀態，顏色跟著全站的 --semantic-* 走。",
    },
    tone: {
      control: "inline-radio",
      options: ["solid", "soft"],
      description: "濃度。solid 是實心，用在要被先看到的那一個；soft 是淡色底，用在一整排都是標記的地方。",
    },
    size: { control: "inline-radio", options: ["sm", "md", "lg"] },
    shape: {
      control: "inline-radio",
      options: ["square", "rounded", "circle"],
      description: "circle 會變成正方形的圓章，給數字用；sm 以外的尺寸會自己放大。",
    },
    dot: {
      control: "boolean",
      description: "只畫一個點，不畫內容。掛在圖示角落當未讀提示用。",
    },
    children: { control: "text" },
  },
} satisfies Meta<typeof Badge>;

export default meta;
type Story = StoryObj<typeof meta>;

/** 預設型態。右邊的 Controls 可以把每一個 prop 轉一遍。 */
export const Playground: Story = {};

/* ----------------------------- 濃度 ----------------------------- */

/** 實心。一個區塊裡只該有一兩個，多了就沒有「這個比較重要」可言。 */
export const Solid: Story = {
  parameters: { controls: { exclude: ["variant"] } },
  render: (args) => (
    <div className="flex flex-wrap items-center gap-2">
      {VARIANTS.map((variant) => (
        <Badge key={variant} {...args} tone="solid" variant={variant}>
          {variant}
        </Badge>
      ))}
    </div>
  ),
};

/** 淡色底。一整排標記、或標記只是附註的時候用這個。 */
export const Soft: Story = {
  parameters: { controls: { exclude: ["variant"] } },
  render: (args) => (
    <div className="flex flex-wrap items-center gap-2">
      {VARIANTS.map((variant) => (
        <Badge key={variant} {...args} tone="soft" variant={variant}>
          {variant}
        </Badge>
      ))}
    </div>
  ),
};

/* ----------------------------- 尺寸與形狀 ----------------------------- */

/** sm 會轉成小寫字母大寫開頭並加字距，所以同一段文字在三個尺寸下長得不一樣。 */
export const Sizes: Story = {
  render: (args) => (
    <div className="flex items-center gap-3">
      <Badge {...args} size="sm">
        Small
      </Badge>
      <Badge {...args} size="md">
        Medium
      </Badge>
      <Badge {...args} size="lg">
        Large
      </Badge>
    </div>
  ),
};

export const Shapes: Story = {
  render: (args) => (
    <div className="flex items-center gap-3">
      <Badge {...args} shape="square">
        Square
      </Badge>
      <Badge {...args} shape="rounded">
        Rounded
      </Badge>
      <Badge {...args} shape="circle">
        8
      </Badge>
    </div>
  ),
};

/** 圓章放數字。超過兩位數就該改用 `99+`，再長會把圓撐成橢圓。 */
export const Counter: Story = {
  args: { shape: "circle" },
  render: (args) => (
    <div className="flex items-center gap-3">
      <Badge {...args} size="sm">
        3
      </Badge>
      <Badge {...args} size="md">
        12
      </Badge>
      <Badge {...args} size="lg" variant="error">
        99+
      </Badge>
    </div>
  ),
};

/* ----------------------------- 其他 ----------------------------- */

/** 圖示由呼叫端給，間距跟尺寸由元件自己處理。 */
export const WithIcon: Story = {
  args: { children: undefined, tone: "soft", variant: "success" },
  render: (args) => (
    <Badge {...args}>
      <Check aria-hidden="true" />
      已完成
    </Badge>
  ),
};

/**
 * `dot` 不畫內容，只留一個帶白邊的點。它沒有文字，所以旁邊一定要有東西說明它指
 * 的是什麼 —— 單獨一個點對讀螢幕的人等於不存在。
 */
export const Dot: Story = {
  args: { dot: true },
  render: (args) => (
    <div className="flex items-center gap-4">
      {VARIANTS.map((variant) => (
        <Badge key={variant} {...args} variant={variant} />
      ))}
    </div>
  ),
};

/* --------------------------- 一次看完 --------------------------- */

/** 語意 × 濃度。切換工具列的主題與品牌時，整面都該跟著翻。 */
export const Matrix: Story = {
  parameters: { layout: "padded", controls: { disable: true } },
  render: () => (
    <div className="flex flex-col gap-4">
      {(["solid", "soft"] as const).map((tone) => (
        <div key={tone} className="flex items-center gap-3">
          <span className="w-16 shrink-0 font-sans text-xs text-(--text-secondary)">{tone}</span>
          {VARIANTS.map((variant) => (
            <Badge key={variant} tone={tone} variant={variant}>
              {variant}
            </Badge>
          ))}
        </div>
      ))}
    </div>
  ),
};
