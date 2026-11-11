import * as React from "react";
import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { Checkbox } from "./checkbox";
import { Field } from "./field";

/* ---------------------------------------------------------------------------
 * Checkbox 有三個狀態，不是兩個：勾選、未勾選，以及「部分勾選」。第三個是給全
 * 選那一格用的，它不是一個比較淡的勾，是一條橫線。
 *
 * 停用而且未勾選時會換成一把鎖 —— 那是 Figma 畫的。但停用而且已勾選不換，因為
 * 把勾藏到鎖後面就等於把這個欄位的值藏起來了。
 * ------------------------------------------------------------------------- */

const meta = {
  title: "表單輸入/Checkbox",
  component: Checkbox,
  tags: ["autodocs"],
  argTypes: {
    checked: {
      control: "inline-radio",
      options: [true, false, "indeterminate"],
      description: "三態。indeterminate 畫的是一條橫線，給「子項目勾了一部分」用。",
    },
    disabled: { control: "boolean", description: "未勾選時會換成一把鎖；已勾選時保留勾。" },
    "aria-invalid": { control: "boolean", description: "錯誤：2px 紅邊，未勾選時中間多一個紅點。" },
  },
} satisfies Meta<typeof Checkbox>;

export default meta;
type Story = StoryObj<typeof meta>;

/** 預設型態。右邊的 Controls 可以把每一個 prop 轉一遍。 */
export const Playground: Story = {
  args: { defaultChecked: false },
};

/* ----------------------------- 三個狀態 ----------------------------- */

export const States: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="flex items-center gap-6">
      {([false, true, "indeterminate"] as const).map((checked) => (
        <label key={String(checked)} className="flex items-center gap-2 font-sans text-sm">
          <Checkbox checked={checked} />
          {String(checked)}
        </label>
      ))}
    </div>
  ),
};

/** 停用而且未勾選換成鎖；停用而且已勾選仍然看得到那個勾。 */
export const Disabled: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="flex items-center gap-6">
      <label className="flex items-center gap-2 font-sans text-sm">
        <Checkbox disabled checked={false} />
        鎖住
      </label>
      <label className="flex items-center gap-2 font-sans text-sm">
        <Checkbox disabled checked />
        鎖住但已勾選
      </label>
    </div>
  ),
};

export const Invalid: Story = {
  args: { "aria-invalid": true, checked: false },
};

/* ----------------------------- 實際用法 ----------------------------- */

/**
 * 全選那一格就是 indeterminate 的理由：三個子項目勾了一個，父項既不是勾也不是
 * 沒勾。點它時要一次決定全部，而不是讓它自己在三態之間輪。
 */
export const SelectAll: Story = {
  parameters: { controls: { disable: true }, layout: "padded" },
  render: () => {
    const items = ["部署通知", "每週摘要", "安全性警示"];
    const [picked, setPicked] = React.useState<string[]>([items[0]]);
    const all = picked.length === items.length;
    const some = picked.length > 0 && !all;

    return (
      <div className="flex flex-col gap-3">
        <label className="flex items-center gap-2 font-sans text-sm font-bold">
          <Checkbox
            checked={all ? true : some ? "indeterminate" : false}
            onCheckedChange={() => setPicked(all ? [] : items)}
          />
          全部
        </label>

        <div className="flex flex-col gap-3 pl-7">
          {items.map((item) => (
            <label key={item} className="flex items-center gap-2 font-sans text-sm">
              <Checkbox
                checked={picked.includes(item)}
                onCheckedChange={(next) =>
                  setPicked((rest) =>
                    next ? [...rest, item] : rest.filter((value) => value !== item),
                  )
                }
              />
              {item}
            </label>
          ))}
        </div>
      </div>
    );
  },
};

/**
 * 勾選框群組不能被 `<label for>` 指到，所以 Field 的標籤也帶自己的 id，群組用
 * `aria-labelledby` 反過來指它。
 */
export const WithField: Story = {
  parameters: { controls: { disable: true }, layout: "padded" },
  render: () => (
    <Field id="terms" label="條款" error="要先同意才能繼續">
      <div role="group" aria-labelledby="terms-label" aria-describedby="terms-help">
        <label className="flex items-center gap-2 font-sans text-sm">
          <Checkbox aria-invalid checked={false} />
          我已閱讀並同意服務條款
        </label>
      </div>
    </Field>
  ),
};
