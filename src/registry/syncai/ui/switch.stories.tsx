import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { Field } from "./field";
import { Switch } from "./switch";

/* ---------------------------------------------------------------------------
 * Switch 是「立刻生效」的開關。按下去就該發生事情，沒有送出這一步 —— 需要按送
 * 出才算數的二選一，用的是 Checkbox。
 *
 * 它的動畫不只是滑過去：滑塊帶一點過衝（量過，軌道兩端各留 2px 剛好吃得下），
 * 軌道的換色比滑塊慢而且兩端對稱，所以顏色還在走的時候滑塊已經落定。按下去整顆
 * 會縮一下，那是 Figma 的 Active 狀態。
 * ------------------------------------------------------------------------- */

const meta = {
  title: "表單輸入/Switch",
  component: Switch,
  tags: ["autodocs"],
  argTypes: {
    checked: { control: "boolean" },
    disabled: { control: "boolean", description: "整顆變淡；亮色下連顏色一起洗掉。" },
    "aria-invalid": {
      control: "boolean",
      description: "錯誤。只有開著的時候看得出來 —— 軌道改成平的紅色，保留內光。",
    },
  },
} satisfies Meta<typeof Switch>;

export default meta;
type Story = StoryObj<typeof meta>;

/** 預設型態。按下去看一次動畫，那是這個元件最該被看的部分。 */
export const Playground: Story = {
  /* 開關本身沒有文字，所以一定要有名字。 */
  args: { defaultChecked: false, "aria-label": "部署通知" },
};

/* ----------------------------- 狀態 ----------------------------- */

export const States: Story = {
  parameters: { controls: { disable: true }, layout: "padded" },
  render: () => (
    <div className="flex flex-col gap-4">
      {(
        [
          ["關", { checked: false }],
          ["開", { checked: true }],
          ["停用（關）", { checked: false, disabled: true }],
          ["停用（開）", { checked: true, disabled: true }],
          ["錯誤", { checked: true, "aria-invalid": true }],
        ] as const
      ).map(([label, props]) => (
        <div key={label} className="flex items-center gap-4">
          <span className="w-24 shrink-0 font-sans text-xs text-(--text-secondary)">{label}</span>
          <Switch {...props} aria-label={label} />
        </div>
      ))}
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
      {([false, true] as const).map((checked) => (
        <div key={String(checked)} className="flex items-center gap-6">
          <span className="w-10 shrink-0 font-sans text-xs text-(--text-secondary)">
            {checked ? "開" : "關"}
          </span>
          <Switch checked={checked} aria-label="default" />
          {/* hover 是唯一不動填色的狀態 —— 它只把軌道的陰影放寬。 */}
          <Switch checked={checked} className="s-hover" aria-label="hover" />
          <Switch checked={checked} className="s-active" aria-label="active" />
          <Switch checked={checked} className="s-focus" aria-label="focus" />
          <Switch checked={checked} disabled aria-label="disabled" />
        </div>
      ))}
    </div>
  ),
};

/* ----------------------------- 實際用法 ----------------------------- */

/**
 * 設定列：標籤在左、開關在右。開關本身沒有文字，所以一定要有 `id` 跟 label 配
 * 對，不然讀螢幕的人只會聽到「切換」。
 */
export const SettingRow: Story = {
  parameters: { controls: { disable: true }, layout: "padded" },
  render: () => (
    <div className="flex w-80 flex-col gap-4">
      {[
        { id: "deploy", label: "部署通知", hint: "每次上線後寄一封信" },
        { id: "digest", label: "每週摘要", hint: "週一早上九點" },
      ].map((row) => (
        <div key={row.id} className="flex items-start justify-between gap-6">
          <label htmlFor={row.id} className="flex flex-col gap-0.5">
            <span className="font-sans text-sm font-bold">{row.label}</span>
            <span className="font-sans text-xs text-(--text-secondary)">{row.hint}</span>
          </label>
          <Switch id={row.id} defaultChecked={row.id === "deploy"} />
        </div>
      ))}
    </div>
  ),
};

/** 用 Field 包起來時標籤在上面，說明那行仍然由 Field 管。 */
export const WithField: Story = {
  parameters: { controls: { disable: true }, layout: "padded" },
  render: () => (
    <Field id="beta" label="加入搶先版" hint="隨時可以關掉">
      <Switch id="beta" aria-describedby="beta-help" />
    </Field>
  ),
};
