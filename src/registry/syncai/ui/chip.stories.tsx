import * as React from "react";
import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { Chip } from "./chip";

/* ---------------------------------------------------------------------------
 * Chip 是可以動的標記：點得下去、選得起來、拿得掉。只是陳述一件事而沒有行為的
 * 那個是 Badge。
 *
 * 「可不可以互動」不是一個 prop，而是從 `onClick` 或 `selected` 推出來的 ——
 * 給了其中一個，它就變成一顆有角色、進得了 tab 順序的控制項。所以下面有幾則
 * story 必須自己管狀態，不能只給 args。
 * ------------------------------------------------------------------------- */

const VARIANTS = ["primary", "secondary", "success", "error", "info"] as const;

const meta = {
  title: "基礎元素/Chip",
  component: Chip,
  tags: ["autodocs"],
  args: { children: "Chip" },
  argTypes: {
    variant: {
      control: "inline-radio",
      options: VARIANTS,
      description: "secondary 是淡色底，給一整排可選的籌碼用；其餘四個是實心。",
    },
    size: { control: "inline-radio", options: ["sm", "md", "lg"] },
    selected: {
      control: "boolean",
      description:
        "選取狀態。給了這個 prop（即使是 false）就會讓籌碼變成可互動 —— secondary 被選取時會翻成實心的品牌色。",
    },
    disabled: { control: "boolean", description: "擋下點擊與鍵盤操作，並退出 tab 順序。" },
    onDismiss: {
      control: false,
      description: "給了就會長出一個 × 鈕。移除是呼叫端的事，元件自己不會消失。",
    },
    children: { control: "text" },
  },
} satisfies Meta<typeof Chip>;

export default meta;
type Story = StoryObj<typeof meta>;

/** 預設型態。右邊的 Controls 可以把每一個 prop 轉一遍。 */
export const Playground: Story = {};

/* ----------------------------- 語意 ----------------------------- */

export const Variants: Story = {
  parameters: { controls: { exclude: ["variant"] } },
  render: (args) => (
    <div className="flex flex-wrap items-center gap-2">
      {VARIANTS.map((variant) => (
        <Chip key={variant} {...args} variant={variant}>
          {variant}
        </Chip>
      ))}
    </div>
  ),
};

export const Sizes: Story = {
  render: (args) => (
    <div className="flex items-center gap-3">
      <Chip {...args} size="sm">
        Small
      </Chip>
      <Chip {...args} size="md">
        Medium
      </Chip>
      <Chip {...args} size="lg">
        Large
      </Chip>
    </div>
  ),
};

/* --------------------------- 可以動的那幾種 --------------------------- */

/**
 * 篩選器。一整排 secondary，選到的那顆翻成實心 —— 選取不是加一圈框線，而是換一
 * 種長相，所以一眼就看得出哪幾個在作用中。
 */
export const Filter: Story = {
  parameters: { controls: { disable: true } },
  render: () => {
    const options = ["全部", "執行中", "已完成", "已取消"];
    const [picked, setPicked] = React.useState("執行中");

    return (
      <div className="flex flex-wrap items-center gap-2">
        {options.map((option) => (
          <Chip
            key={option}
            variant="secondary"
            selected={picked === option}
            onClick={() => setPicked(option)}
          >
            {option}
          </Chip>
        ))}
      </div>
    );
  },
};

/**
 * 可移除的籌碼。按 × 之後要不要消失是呼叫端決定的，元件只負責通知 —— 常見的情
 * 況是先送出一個請求，成功了才真的拿掉。
 */
export const Dismissible: Story = {
  parameters: { controls: { disable: true } },
  render: () => {
    const [tags, setTags] = React.useState(["設計", "前端", "文件"]);

    return (
      <div className="flex min-h-8 flex-wrap items-center gap-2">
        {tags.map((tag) => (
          <Chip
            key={tag}
            variant="secondary"
            onDismiss={() => setTags((rest) => rest.filter((t) => t !== tag))}
          >
            {tag}
          </Chip>
        ))}
        {tags.length === 0 ? (
          <span className="font-sans text-sm text-(--text-secondary)">都移除了</span>
        ) : null}
      </div>
    );
  },
};

/** 停用。滑鼠事件不會發生，tabIndex 變成 -1。 */
export const Disabled: Story = {
  args: { disabled: true, selected: false },
  render: (args) => (
    <div className="flex items-center gap-3">
      <Chip {...args} variant="primary">
        Primary
      </Chip>
      <Chip {...args} variant="secondary">
        Secondary
      </Chip>
    </div>
  ),
};

/* ---------------------------- 指標狀態 ---------------------------- */

/**
 * hover / active / focus 釘在畫面上。
 *
 * 這幾個狀態平常只有把游標移上去才存在 —— 截圖看不到、CI 測不到、視覺比對也比
 * 不到。`pseudo` 參數強制套上對應的虛擬類別，整排就能靜止地排出來，跟 Figma 的
 * 狀態矩陣對得起來。
 *
 * 選擇器用 class 而不是 `hover: true`：後者會套到故事裡每一個元件上，整排一起
 * 變 hover 就比不出差別了。
 */
export const PointerStates: Story = {
  parameters: {
    layout: "padded",
    controls: { disable: true },
    pseudo: { hover: ".s-hover", active: ".s-active", focusVisible: ".s-focus" },
  },
  render: () => (
    <div className="flex flex-col gap-4">
      {(["primary", "secondary"] as const).map((variant) => (
        <div key={variant} className="flex items-center gap-3">
          <span className="w-20 shrink-0 font-sans text-xs text-(--text-secondary)">{variant}</span>
          {/* selected={false} 就足以讓它變成可互動 —— 沒有這個，hover 的規則
              根本不會被套上去。 */}
          <Chip variant={variant} selected={false}>
            Default
          </Chip>
          <Chip variant={variant} selected={false} className="s-hover">
            Hover
          </Chip>
          <Chip variant={variant} selected={false} className="s-active">
            Active
          </Chip>
          <Chip variant={variant} selected={false} className="s-focus">
            Focus
          </Chip>
          <Chip variant={variant} selected={false} disabled>
            Disabled
          </Chip>
        </div>
      ))}
    </div>
  ),
};

/* --------------------------- 一次看完 --------------------------- */

/** 語意 × 尺寸。切換工具列的主題與品牌時，整面都該跟著翻。 */
export const Matrix: Story = {
  parameters: { layout: "padded", controls: { disable: true } },
  render: () => (
    <div className="flex flex-col gap-4">
      {(["sm", "md", "lg"] as const).map((size) => (
        <div key={size} className="flex items-center gap-3">
          <span className="w-10 shrink-0 font-sans text-xs text-(--text-secondary)">{size}</span>
          {VARIANTS.map((variant) => (
            <Chip key={variant} variant={variant} size={size}>
              {variant}
            </Chip>
          ))}
        </div>
      ))}
    </div>
  ),
};
