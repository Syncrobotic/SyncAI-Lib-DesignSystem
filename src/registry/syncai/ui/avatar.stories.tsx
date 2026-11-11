import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Bot } from "lucide-react";

import { Avatar, AvatarGroup } from "./avatar";

/* ---------------------------------------------------------------------------
 * Avatar 是一個人或一個實體的頭像，底下是 Radix Avatar：圖還沒載好、或根本載不
 * 到的時候，它會退回縮寫，再退回一個人形圖示。那個退路是重點 —— 頭像的圖來自
 * 使用者上傳，壞掉是常態，不是例外。
 *
 * 這裡的圖用 data URI，不是外部網址：story 會當成測試跑，連外的圖在那個環境下
 * 不一定載得到，而一個時好時壞的 fixture 比沒有圖更糟。
 * ------------------------------------------------------------------------- */

/** 一張不依賴網路的假頭像。 */
const PORTRAIT =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80">
       <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
         <stop offset="0" stop-color="#8d80ef"/><stop offset="1" stop-color="#2d2463"/>
       </linearGradient></defs>
       <rect width="80" height="80" fill="url(#g)"/>
       <circle cx="40" cy="31" r="14" fill="rgba(255,255,255,0.85)"/>
       <ellipse cx="40" cy="72" rx="24" ry="18" fill="rgba(255,255,255,0.85)"/>
     </svg>`,
  );

const SIZES = ["xs", "sm", "md", "lg", "xl"] as const;

const meta = {
  title: "基礎元素/Avatar",
  component: Avatar,
  tags: ["autodocs"],
  args: { initials: "EH" },
  argTypes: {
    size: { control: "inline-radio", options: SIZES },
    shape: { control: "inline-radio", options: ["circle", "square"] },
    src: { control: "text", description: "圖的來源。載入中或失敗時換成 initials，再沒有就換成圖示。" },
    initials: { control: "text", description: "一到兩個字。會自動轉大寫。" },
    status: {
      control: "inline-radio",
      options: [undefined, "online", "away", "busy", "offline"],
      description: "右下角的狀態點。它是 aria-hidden 的，旁邊要有文字說明狀態。",
    },
    delayMs: {
      control: "number",
      description: "等多久才顯示退路。圖很快就載好時，這個可以避免縮寫閃一下。",
    },
    icon: { control: false },
  },
} satisfies Meta<typeof Avatar>;

export default meta;
type Story = StoryObj<typeof meta>;

/** 預設型態。右邊的 Controls 可以把每一個 prop 轉一遍。 */
export const Playground: Story = {};

/* ----------------------------- 三層退路 ----------------------------- */

/** 有圖就顯示圖。 */
export const WithImage: Story = {
  args: { src: PORTRAIT, alt: "Evelyn Hsu" },
};

/** 沒有圖就顯示縮寫。 */
export const Initials: Story = {
  args: { initials: "EH" },
};

/** 連縮寫都沒有就顯示人形圖示；也可以自己換一個，例如機器人代表自動化帳號。 */
export const IconFallback: Story = {
  args: { initials: undefined },
  render: (args) => (
    <div className="flex items-center gap-4">
      <Avatar {...args} />
      <Avatar {...args} icon={<Bot className="size-1/2" aria-hidden="true" />} />
    </div>
  ),
};

/**
 * 圖載不到時會自己退回縮寫 —— 這一則故意給一個不存在的網址，畫面上看到的是
 * 退路，不是破圖。
 */
export const BrokenImage: Story = {
  args: { src: "/this-file-does-not-exist.png", initials: "EH" },
};

/* ----------------------------- 尺寸與形狀 ----------------------------- */

export const Sizes: Story = {
  args: { src: PORTRAIT, alt: "" },
  render: (args) => (
    <div className="flex items-end gap-4">
      {SIZES.map((size) => (
        <Avatar key={size} {...args} size={size} />
      ))}
    </div>
  ),
};

/** 方形給的是圓角的方塊，不是直角 —— 直角在這套系統裡只出現在表格。 */
export const Shapes: Story = {
  args: { src: PORTRAIT, alt: "" },
  render: (args) => (
    <div className="flex items-center gap-4">
      <Avatar {...args} shape="circle" />
      <Avatar {...args} shape="square" />
    </div>
  ),
};

/* ----------------------------- 狀態 ----------------------------- */

/** 狀態點的白邊是用頭像底色畫的，所以疊在圖上也切得乾淨。 */
export const Status: Story = {
  args: { src: PORTRAIT, alt: "" },
  render: (args) => (
    <div className="flex items-center gap-4">
      {(["online", "away", "busy", "offline"] as const).map((status) => (
        <Avatar key={status} {...args} status={status} />
      ))}
    </div>
  ),
};

/* ----------------------------- 群組 ----------------------------- */

/**
 * 疊在一起的一排，超過 `max` 的收成一顆「+N」。N 是算出來的，不是傳進去的 ——
 * 多塞一個人進去，數字自己會變。
 */
export const Group: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="flex flex-col gap-6">
      <AvatarGroup>
        <Avatar initials="EH" />
        <Avatar src={PORTRAIT} alt="" />
        <Avatar initials="JL" />
      </AvatarGroup>

      <AvatarGroup max={3}>
        <Avatar initials="EH" />
        <Avatar src={PORTRAIT} alt="" />
        <Avatar initials="JL" />
        <Avatar initials="KW" />
        <Avatar initials="MT" />
      </AvatarGroup>
    </div>
  ),
};
