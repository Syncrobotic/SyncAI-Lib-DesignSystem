import * as React from "react";
import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { Field } from "./field";
import { Slider } from "./slider";

/* ---------------------------------------------------------------------------
 * Slider 用在「大概多少就好」的數值：音量、透明度、預算上限。要精確到個位數的
 * 欄位該用 Input，拖不準。
 *
 * 軌道是一條中性的軌，只有錯誤與停用會重畫它；其他每一個狀態都只動滑塊的光暈。
 * 滑塊會隨著互動長大（18 → 22 → 22.5），而填滿的那一段會跟著被裁短，所以兩者的
 * 接縫永遠貼著。
 *
 * Radix 把 `role="slider"` 放在滑塊上，所以名字也要掛在那裡 —— 掛在根元素上等
 * 於沒有命名。雙滑塊的範圍會自己拆成「最小值」「最大值」兩個名字。
 * ------------------------------------------------------------------------- */

const meta = {
  title: "表單輸入/Slider",
  component: Slider,
  tags: ["autodocs"],
  args: { defaultValue: [40], "aria-label": "數值" },
  argTypes: {
    size: { control: "inline-radio", options: ["default", "sm"] },
    ticks: { control: "number", description: "畫出刻度軌。要搭配 step 用，不然刻度對不上落點。" },
    step: { control: "number" },
    disabled: { control: "boolean" },
    orientation: { control: "inline-radio", options: ["horizontal", "vertical"] },
  },
} satisfies Meta<typeof Slider>;

export default meta;
type Story = StoryObj<typeof meta>;

/** 預設型態。拖一次看滑塊長大，以及填滿那一段跟著收。 */
export const Playground: Story = {
  parameters: { layout: "padded" },
  render: (args) => (
    <div className="w-80">
      <Slider {...args} />
    </div>
  ),
};

/* ----------------------------- 尺寸 ----------------------------- */

/** sm 整組等比例縮小：軌道 4px、滑塊 14px。 */
export const Sizes: Story = {
  parameters: { layout: "padded", controls: { disable: true } },
  render: () => (
    <div className="flex w-80 flex-col gap-8">
      <Slider defaultValue={[40]} aria-label="預設" />
      <Slider defaultValue={[40]} size="sm" aria-label="小" />
    </div>
  ),
};

/* ---------------------------- 指標狀態 ---------------------------- */

/**
 * hover / active / focus 釘在畫面上。平常這幾個狀態只有把游標移上去才存在 ——
 * 截圖看不到、CI 測不到、視覺比對也比不到。`pseudo` 參數強制套上虛擬類別，整排
 * 就能靜止地排出來。
 */
export const PointerStates: Story = {
  parameters: {
    layout: "padded",
    controls: { disable: true },
    pseudo: { hover: ".s-hover", active: ".s-active", focusVisible: ".s-focus" },
  },
  render: () => (
    <div className="flex w-80 flex-col gap-8">
      {(
        [
          ["Default", ""],
          // 滑塊會隨互動長大（18 → 22 → 22.5），而填滿的那一段跟著被裁短，
          // 所以兩者的接縫永遠貼著。
          ["Hover", "s-hover"],
          ["Active", "s-active"],
          ["Focus", "s-focus"],
        ] as const
      ).map(([label, cls]) => (
        <div key={label} className="flex flex-col gap-2">
          <span className="font-sans text-xs text-(--text-secondary)">{label}</span>
          <Slider defaultValue={[40]} aria-label={label} className={cls} />
        </div>
      ))}
    </div>
  ),
};

/* ----------------------------- 變化 ----------------------------- */

/** 刻度：值只能落在幾個固定的位置時用，要跟 `step` 一起給。 */
export const Discrete: Story = {
  parameters: { layout: "padded", controls: { disable: true } },
  render: () => (
    <div className="w-80">
      <Slider defaultValue={[50]} step={25} ticks={5} aria-label="品質" />
    </div>
  ),
};

/** 兩個滑塊就是一個區間。它們不會交換，拖到底就停在另一個旁邊。 */
export const Range: Story = {
  parameters: { layout: "padded", controls: { disable: true } },
  render: () => (
    <div className="w-80">
      <Slider defaultValue={[20, 70]} aria-label="價格" />
    </div>
  ),
};

export const Disabled: Story = {
  parameters: { layout: "padded", controls: { disable: true } },
  render: () => (
    <div className="w-80">
      <Slider defaultValue={[40]} disabled aria-label="停用" />
    </div>
  ),
};

/** 錯誤時整條軌道連同填滿的那一段一起重畫，不是只換滑塊。 */
export const Invalid: Story = {
  parameters: { layout: "padded", controls: { disable: true } },
  render: () => (
    <div className="w-80">
      <Slider defaultValue={[90]} aria-invalid aria-label="超出額度" />
    </div>
  ),
};

/** 垂直的要由父層給高度，它自己只負責寬度那一邊。 */
export const Vertical: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="flex h-48 gap-10">
      <Slider defaultValue={[40]} orientation="vertical" aria-label="左" />
      <Slider defaultValue={[70]} orientation="vertical" aria-label="右" />
    </div>
  ),
};

/* ----------------------------- 實際用法 ----------------------------- */

/**
 * 滑桿旁邊幾乎都該有一個數字。拖的時候看不到確切的值，而使用者常常只是想確認
 * 「我停在 60 還是 62」。
 */
export const WithValue: Story = {
  parameters: { layout: "padded", controls: { disable: true } },
  render: () => {
    const [value, setValue] = React.useState([60]);
    return (
      <div className="w-80">
        <Field id="budget" label={`每月上限 ${value[0]} 美元`} hint="超過會先停掉非必要的工作">
          <Slider
            value={value}
            onValueChange={setValue}
            max={200}
            step={10}
            aria-label="每月上限"
            aria-describedby="budget-help"
          />
        </Field>
      </div>
    );
  },
};
