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
  /* 裸的勾選框沒有可及名稱 —— 實際頁面上它永遠配著一個 label，
     示範時也要給，不然等於示範了一個沒人唸得出來的控制項。 */
  args: { defaultChecked: false, "aria-label": "接收通知" },
};

/* ----------------------------- 三個狀態 ----------------------------- */

export const States: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="flex items-center gap-6">
      {([false, true, "indeterminate"] as const).map((checked) => (
        <label key={String(checked)} className="flex items-center gap-2 font-sans text-sm">
          <Checkbox checked={checked} aria-label={String(checked)} />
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
        <Checkbox disabled checked={false} aria-label="鎖住" />
        鎖住
      </label>
      <label className="flex items-center gap-2 font-sans text-sm">
        <Checkbox disabled checked aria-label="鎖住但已勾選" />
        鎖住但已勾選
      </label>
    </div>
  ),
};

export const Invalid: Story = {
  args: { "aria-invalid": true, checked: false, "aria-label": "必填" },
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
      {([false, true, "indeterminate"] as const).map((checked) => (
        <div key={String(checked)} className="flex items-center gap-6">
          <span className="w-24 shrink-0 font-sans text-xs text-(--text-secondary)">
            {String(checked)}
          </span>
          <Checkbox checked={checked} aria-label={`${String(checked)} default`} />
          {/* Figma 的 Hover 格跟 Unchecked 一模一樣，所以這裡的 hover 是這套系統
              自己補的：框線移到待定狀態的紫色，是跟該組一致的最輕提示。 */}
          <Checkbox checked={checked} className="s-hover" aria-label={`${String(checked)} hover`} />
          <Checkbox checked={checked} className="s-active" aria-label={`${String(checked)} active`} />
          <Checkbox checked={checked} className="s-focus" aria-label={`${String(checked)} focus`} />
          <Checkbox checked={checked} disabled aria-label={`${String(checked)} disabled`} />
        </div>
      ))}
    </div>
  ),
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
          <Checkbox aria-invalid checked={false} aria-label="我已閱讀並同意服務條款" />
          我已閱讀並同意服務條款
        </label>
      </div>
    </Field>
  ),
};
