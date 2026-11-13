import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Rocket, Sparkle } from "lucide-react";

import { Button } from "./button";

/* ---------------------------------------------------------------------------
 * Button 的沙箱。
 *
 * 跟文件站的分工：那邊回答「這個元件長什麼樣、什麼時候用哪一種」，一次把所有變
 * 體排出來給人看；這裡回答「把 prop 轉成這樣會發生什麼事」，一次一個，可以自己
 * 動手調。所以下面每一則 story 都是一個可以獨立看的狀態，而不是一整面的展示牆。
 *
 * 主題與品牌在工具列上。這個系統的顏色不是常數，同一顆按鈕在三個品牌 × 兩個主
 * 題下是六種長相，切過去都該是對的。
 * ------------------------------------------------------------------------- */

const meta = {
  title: "基礎元素/Button",
  component: Button,
  tags: ["autodocs"],
  args: {
    children: "Button",
  },
  argTypes: {
    variant: {
      control: "inline-radio",
      options: ["default", "secondary", "ghost", "destructive", "link"],
      description: "這顆按鈕在畫面上的份量。一個區塊裡只該有一顆 default。",
    },
    size: {
      control: "inline-radio",
      options: ["sm", "default", "lg", "icon"],
      description: "高度與左右內距。icon 是正方形，給只有圖示沒有文字的按鈕。",
    },
    loading: {
      control: "boolean",
      description: "換成旋轉圖示並擋下點擊。按鈕本身不會變 disabled，所以仍然聚焦得到、讀得出來。",
    },
    disabled: { control: "boolean" },
    asChild: {
      control: false,
      description: "把樣式套到唯一的子元素上，而不是自己渲染一個 button。包 Link 或 a 的時候用。",
    },
    children: { control: "text" },
  },
} satisfies Meta<typeof Button>;

export default meta;
type Story = StoryObj<typeof meta>;

/** 預設型態。右邊的 Controls 可以把每一個 prop 轉一遍。 */
export const Playground: Story = {};

/* ----------------------------- 份量 ----------------------------- */

export const Primary: Story = {
  args: { variant: "default", children: "Primary Flux" },
};

export const Secondary: Story = {
  args: { variant: "secondary", children: "Secondary Flux" },
};

export const Ghost: Story = {
  args: { variant: "ghost", children: "Ghost Flux" },
};

/** 不可逆的動作才用。它跟 Primary 一樣重，所以一個畫面裡不該同時出現兩顆。 */
export const Destructive: Story = {
  args: { variant: "destructive", children: "Destructive Flux" },
};

/** 看起來像連結，但行為仍然是按鈕。真的要導頁的話用 `asChild` 包一個 `a`。 */
export const Link: Story = {
  args: { variant: "link", children: "Link Interaction" },
};

/* ----------------------------- 尺寸 ----------------------------- */

export const Sizes: Story = {
  parameters: {
    docs: { description: { story: "三個尺寸只改高度與左右內距，字級不變。" } },
  },
  render: (args) => (
    <div className="flex items-center gap-4">
      <Button {...args} size="sm">
        Small
      </Button>
      <Button {...args} size="default">
        Default
      </Button>
      <Button {...args} size="lg">
        Large
      </Button>
    </div>
  ),
};

/* --------------------------- 圖示與狀態 --------------------------- */

/** 圖示在文字前面，間距由元件自己給，呼叫端不必寫 gap。 */
export const WithIcon: Story = {
  args: { children: undefined },
  render: (args) => (
    <Button {...args}>
      <Rocket aria-hidden="true" />
      With Icon
    </Button>
  ),
};

/**
 * 只有圖示時用 `size="icon"`，而且一定要給 `aria-label` —— 這顆按鈕沒有任何
 * 文字，少了它讀螢幕的人只會聽到「按鈕」。
 */
export const IconOnly: Story = {
  args: { size: "icon", children: undefined, "aria-label": "Icon only" },
  render: (args) => (
    <Button {...args}>
      <Sparkle aria-hidden="true" />
    </Button>
  ),
};

/**
 * `loading` 換上旋轉圖示並擋下點擊，但不會把按鈕設成 disabled：它仍然聚焦得到、
 * 也仍然被讀得出來，所以鍵盤使用者不會在送出的瞬間失去焦點位置。
 */
export const Loading: Story = {
  args: { loading: true, children: "Loading" },
};

/** 真的停用。跟 loading 不同，它退出 tab 順序。 */
export const Disabled: Story = {
  args: { disabled: true, children: "Disabled" },
};

/**
 * `asChild` 把樣式交給子元素，所以渲染出來的是一個 `a` 而不是 `button`。
 * 要導頁時用這個，不要把 `onClick` 綁在按鈕上手動換頁。
 */
export const AsLink: Story = {
  args: { asChild: true, children: undefined },
  render: (args) => (
    <Button {...args}>
      <a href="#as-child">我是一個連結</a>
    </Button>
  ),
};

/* --------------------------- 指標狀態 --------------------------- */

/**
 * hover / active / focus 釘在畫面上。
 *
 * 這幾個狀態平常只有把游標移上去才存在 —— 截圖看不到、CI 測不到、視覺比對也
 * 比不到，而它們正是這套系統花最多力氣在寫的部分。`pseudo` 參數強制套用對應的
 * 虛擬類別，所以整排可以靜止地排出來，跟 Figma 的狀態矩陣對得上。
 *
 * 用 class 當選擇器而不是 `pseudo: { hover: true }`：後者會套到故事裡**每一顆**
 * 按鈕上，整排都變成 hover，比不出差別。
 */
export const PointerStates: Story = {
  parameters: {
    layout: "padded",
    controls: { disable: true },
    pseudo: { hover: ".s-hover", active: ".s-active", focusVisible: ".s-focus" },
  },
  render: () => (
    <div className="flex flex-col gap-4">
      {(["default", "secondary", "ghost", "destructive"] as const).map((variant) => (
        <div key={variant} className="flex items-center gap-4">
          <span className="w-24 shrink-0 font-sans text-xs text-(--text-secondary)">{variant}</span>
          <Button variant={variant}>Default</Button>
          <Button variant={variant} className="s-hover">
            Hover
          </Button>
          <Button variant={variant} className="s-active">
            Active
          </Button>
          <Button variant={variant} className="s-focus">
            Focus
          </Button>
          <Button variant={variant} disabled>
            Disabled
          </Button>
        </div>
      ))}
    </div>
  ),
};

/* --------------------------- 一次看完 --------------------------- */

/** 所有份量 × 所有尺寸。切換工具列的主題與品牌時，整面都該跟著翻。 */
export const Matrix: Story = {
  parameters: { layout: "padded", controls: { disable: true } },
  render: () => (
    <div className="flex flex-col gap-4">
      {(["default", "secondary", "ghost", "destructive", "link"] as const).map((variant) => (
        <div key={variant} className="flex items-center gap-4">
          <span className="w-28 shrink-0 font-sans text-xs text-(--text-secondary)">{variant}</span>
          {(["sm", "default", "lg"] as const).map((size) => (
            <Button key={size} variant={variant} size={size}>
              Button
            </Button>
          ))}
        </div>
      ))}
    </div>
  ),
};
