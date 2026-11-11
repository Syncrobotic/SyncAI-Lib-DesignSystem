import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import {
  DescriptionDetails,
  DescriptionDot,
  DescriptionItem,
  DescriptionList,
  DescriptionTerm,
} from "./description-list";

/* ---------------------------------------------------------------------------
 * DescriptionList 是「名稱—值」的清單：詳情頁、設定摘要、一張卡的規格那種。它
 * 渲染的是真的 `<dl>/<dt>/<dd>`，所以輔助技術知道哪個值配哪個名稱 —— 用兩欄
 * div 排出來的表面上一樣，但那層關係就沒有了。
 *
 * 三種版型差在名稱跟值的關係：horizontal 是一列一組（名稱在左），vertical 是名
 * 稱在值上面，grid 則是一排三組。要給的 `variant` 兩層都要給：外層決定間距，每
 * 一組自己決定要橫排還是疊起來。
 * ------------------------------------------------------------------------- */

const ROWS = [
  { term: "方案", detail: "Enterprise" },
  { term: "區域", detail: "Asia/Taipei" },
  { term: "建立於", detail: "2026-01-14" },
];

const meta = {
  title: "資料展示/Description List",
  component: DescriptionList,
  tags: ["autodocs"],
  parameters: { layout: "padded" },
  argTypes: {
    variant: {
      control: "inline-radio",
      options: ["horizontal", "vertical", "grid"],
      description: "外層只決定間距；每一組 DescriptionItem 也要給同一個值。",
    },
  },
} satisfies Meta<typeof DescriptionList>;

export default meta;
type Story = StoryObj<typeof meta>;

/** 預設型態：一列一組，名稱在左。 */
export const Playground: Story = {
  render: (args) => (
    <div className="w-96">
      <DescriptionList {...args}>
        {ROWS.map((row) => (
          <DescriptionItem key={row.term} variant={args.variant ?? "horizontal"}>
            <DescriptionTerm>{row.term}</DescriptionTerm>
            <DescriptionDetails>{row.detail}</DescriptionDetails>
          </DescriptionItem>
        ))}
      </DescriptionList>
    </div>
  ),
};

/* ----------------------------- 版型 ----------------------------- */

/** 名稱在值上面。值很長、或名稱很長的時候用這個，橫排會擠。 */
export const Vertical: Story = {
  args: { variant: "vertical" },
  parameters: { controls: { disable: true } },
  render: (args) => (
    <div className="w-96">
      <DescriptionList {...args}>
        {ROWS.map((row) => (
          <DescriptionItem key={row.term} variant="vertical">
            <DescriptionTerm>{row.term}</DescriptionTerm>
            <DescriptionDetails>{row.detail}</DescriptionDetails>
          </DescriptionItem>
        ))}
      </DescriptionList>
    </div>
  ),
};

/** 一排三組。欄位短、而且數量剛好湊得滿的時候最好看。 */
export const Grid: Story = {
  args: { variant: "grid" },
  parameters: { controls: { disable: true } },
  render: (args) => (
    <div className="w-[36rem]">
      <DescriptionList {...args}>
        {ROWS.map((row) => (
          <DescriptionItem key={row.term} variant="vertical">
            <DescriptionTerm>{row.term}</DescriptionTerm>
            <DescriptionDetails>{row.detail}</DescriptionDetails>
          </DescriptionItem>
        ))}
      </DescriptionList>
    </div>
  ),
};

/* ----------------------------- 值裡面的東西 ----------------------------- */

/**
 * 值不一定是一行字。一個值有好幾項時用 `DescriptionDot` 當項目符號 —— 它是
 * aria-hidden 的，純粹是視覺上的分隔。
 */
export const MultiLineValue: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="w-96">
      <DescriptionList>
        <DescriptionItem variant="horizontal">
          <DescriptionTerm>已啟用的功能</DescriptionTerm>
          <DescriptionDetails>
            <span className="flex flex-col gap-1">
              {["自動擴充", "每日備份", "稽核紀錄"].map((feature) => (
                <span key={feature}>
                  <DescriptionDot />
                  {feature}
                </span>
              ))}
            </span>
          </DescriptionDetails>
        </DescriptionItem>
      </DescriptionList>
    </div>
  ),
};
