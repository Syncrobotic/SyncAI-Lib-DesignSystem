import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { Field, fieldControlProps } from "./field";
import { Input, Textarea } from "./input";

/* ---------------------------------------------------------------------------
 * Input 是一片表面，不是一個外框加一個底 —— 亮色是一張白卡，深色是一層模糊的漸
 * 層配淺紫邊與內光。兩個模式連左右內距都不一樣（17 對 21），所以那也是一個
 * token，不是寫死的值。
 *
 * 錯誤狀態走 `aria-invalid`，不是一個 `error` prop。理由是那個屬性本來就要給輔
 * 助技術，拿同一個屬性當樣式的開關，就不會出現「畫面是紅的但螢幕閱讀器說一切正
 * 常」這種事。實務上用 Field 包起來，它會把 id、aria-invalid 與說明文字一次接好。
 * ------------------------------------------------------------------------- */

const meta = {
  title: "表單輸入/Input",
  component: Input,
  tags: ["autodocs"],
  args: { placeholder: "請輸入" },
  argTypes: {
    inputSize: {
      control: "inline-radio",
      options: ["sm", "default", "lg"],
      description: "高度 32 / 40 / 48。錯誤時 default 會長到 48，因為邊框變成 2px。",
    },
    disabled: { control: "boolean", description: "文字仍然讀得到，只是表面被洗淡。" },
    "aria-invalid": {
      control: "boolean",
      description: "錯誤狀態的開關。同一個屬性同時給樣式與輔助技術用。",
    },
    type: { control: "text" },
    placeholder: { control: "text" },
  },
} satisfies Meta<typeof Input>;

export default meta;
type Story = StoryObj<typeof meta>;

/** 預設型態。右邊的 Controls 可以把每一個 prop 轉一遍。 */
export const Playground: Story = {
  render: (args) => (
    <div className="w-80">
      <Input {...args} />
    </div>
  ),
};

/* ----------------------------- 尺寸 ----------------------------- */

export const Sizes: Story = {
  render: (args) => (
    <div className="flex w-80 flex-col gap-3">
      <Input {...args} inputSize="sm" placeholder="Small" />
      <Input {...args} inputSize="default" placeholder="Default" />
      <Input {...args} inputSize="lg" placeholder="Large" />
    </div>
  ),
};

/* ----------------------------- 狀態 ----------------------------- */

/** 有值跟沒值的差別只在 placeholder 的顏色，表面本身不變。 */
export const Filled: Story = {
  args: { defaultValue: "SYNCROBOTIC" },
  render: (args) => (
    <div className="w-80">
      <Input {...args} />
    </div>
  ),
};

/** 停用不是把字變灰到看不見 —— 內容仍然要讀得出來，被洗淡的是底。 */
export const Disabled: Story = {
  args: { disabled: true, defaultValue: "不能改" },
  render: (args) => (
    <div className="w-80">
      <Input {...args} />
    </div>
  ),
};

/** 錯誤：2px 紅邊，深色下另外換一圈品牌色的光暈。 */
export const Invalid: Story = {
  args: { "aria-invalid": true, defaultValue: "not-an-email" },
  render: (args) => (
    <div className="w-80">
      <Input {...args} />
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
    <div className="flex w-80 flex-col gap-3">
      <Input aria-label="Placeholder" defaultValue="Placeholder" placeholder="Placeholder" />
      <Input aria-label="Default" defaultValue="Default" />
      {/* hover 與 active 走同一個品牌色：預設邊框只是它的 20%（暗色 65%），
          這兩個狀態把它推到滿。active 還會上色，hover 不會。 */}
      <Input aria-label="Hover" defaultValue="Hover" className="s-hover" />
      <Input aria-label="Active" defaultValue="Active" className="s-active" />
      <Input aria-label="Focus" defaultValue="Focus" className="s-focus" />
      {/* 錯誤的焦點環是另一組顏色，不是把預設那圈染紅。 */}
      <Input aria-label="Focus + 錯誤" defaultValue="Focus + 錯誤" aria-invalid className="s-focus" />
      <Input aria-label="Disabled" defaultValue="Disabled" disabled />
      {/* 唯讀是把欄位拿掉只留字。注意它和 disabled 的差別不只是顏色 ——
          CSS 的 :read-only 連 disabled 的欄位都算，所以元件那邊是用
          not-disabled 擋著的，這兩列排在一起才看得出擋成功了。 */}
      <Input aria-label="Read-only" defaultValue="Read-only" readOnly />
    </div>
  ),
};

/* ----------------------------- 跟 Field 一起 ----------------------------- */

/**
 * 實際上會這樣用。`fieldControlProps` 把 id、`aria-invalid` 與 `aria-describedby`
 * 一次交給控制項，所以畫面上的紅字跟螢幕閱讀器聽到的是同一件事。
 *
 * 錯誤訊息是**取代**提示，不是疊在它下面 —— 一個欄位出錯不該把下面整張表單往下推。
 */
export const WithField: Story = {
  parameters: { controls: { disable: true }, layout: "padded" },
  render: () => (
    <div className="flex w-80 flex-col gap-6">
      <Field id="email" label="電子郵件" hint="用來接收部署通知" required>
        <Input {...fieldControlProps("email", { hint: true })} placeholder="you@example.com" />
      </Field>

      <Field id="email-bad" label="電子郵件" error="這個網域不在允許清單裡" required>
        <Input
          {...fieldControlProps("email-bad", { error: true })}
          defaultValue="me@localhost"
        />
      </Field>
    </div>
  ),
};

/**
 * 標籤後面的標記有四種，說的是四件不同的事：沒有標記＝沒有特別規定，`*`＝這欄必填，
 * `(optional)`＝這欄可以不填，`ⓘ`＝底下那行提示值得讀。一次只會出現一個。
 *
 * `(optional)` 的字是 prop 不是寫死的 —— 元件庫畫的是英文，因為它的標籤是英文，
 * 我們的不是。
 *
 * `ⓘ` 刻意不進無障礙樹：它承諾的內容就是底下那行提示，而提示已經透過
 * `aria-describedby` 念出來了，圖示再報一次名字就會聽到兩遍。
 */
export const LabelMarkers: Story = {
  parameters: { controls: { disable: true }, layout: "padded" },
  render: () => (
    <div className="flex w-80 flex-col gap-6">
      <Field id="m-none" label="節點名稱">
        <Input {...fieldControlProps("m-none")} defaultValue="robot-7f3a" />
      </Field>
      <Field id="m-req" label="節點名稱" required>
        <Input {...fieldControlProps("m-req")} defaultValue="robot-7f3a" />
      </Field>
      <Field id="m-opt" label="暱稱" marker="optional" optionalLabel="（選填）">
        <Input {...fieldControlProps("m-opt")} placeholder="顯示在清單上的名字" />
      </Field>
      <Field id="m-info" label="部署區域" marker="info" hint="跨區部署會增加約 40 ms 延遲。">
        <Input {...fieldControlProps("m-info", { hint: true })} defaultValue="Asia/Taipei" />
      </Field>
    </div>
  ),
};

/* ----------------------------- Textarea ----------------------------- */

/** 同一片表面，只是高度放開、不給拉。多行欄位的高度由版面決定，不該讓使用者自己拖。 */
export const TextareaStory: Story = {
  name: "Textarea",
  parameters: { controls: { disable: true }, layout: "padded" },
  render: () => (
    <div className="w-80">
      <Field id="note" label="備註" hint="最多 200 字">
        <Textarea {...fieldControlProps("note", { hint: true })} placeholder="想說的話" />
      </Field>
    </div>
  ),
};
