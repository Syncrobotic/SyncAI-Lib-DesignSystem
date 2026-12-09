import * as React from "react";
import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { AnchorNav, AnchorNavItem } from "./anchor-nav";

/* ---------------------------------------------------------------------------
 * AnchorNav 是同一頁之內的跳點：長文件右邊那條「目前讀到哪一節」。它不是導覽列
 * —— 按下去不會離開這一頁。
 *
 * 作用中的那一項有兩種來源：給 `activeHref` 就是你自己控制，不給而給 `spyHrefs`
 * 就由它自己盯著那幾個區塊（scrollspy）。兩個都給的話以 `activeHref` 為準。
 *
 * 頁面不是整頁捲動時（例如捲動發生在某個面板裡），要把那個容器用 `scrollRoot`
 * 交給它，不然它盯的是視窗，永遠不會更新。下面的 Scrollspy 就是這種情況。
 * ------------------------------------------------------------------------- */

const SECTIONS = [
  { href: "#intro", label: "介紹" },
  { href: "#install", label: "安裝" },
  { href: "#usage", label: "使用方式" },
  { href: "#api", label: "API" },
];

const meta = {
  title: "導航/Anchor Nav",
  component: AnchorNav,
  tags: ["autodocs"],
  parameters: { layout: "padded" },
  argTypes: {
    variant: {
      control: "inline-radio",
      options: ["vertical", "horizontal", "marketing"],
      description: "vertical 是文件側欄那條軌；horizontal 是膠囊軌；marketing 是一排素連結。",
    },
    spyHrefs: { control: false },
    scrollRoot: { control: false },
  },
} satisfies Meta<typeof AnchorNav>;

export default meta;
type Story = StoryObj<typeof meta>;

/** 預設型態：垂直的軌，第二項作用中。 */
export const Playground: Story = {
  args: { activeHref: "#install" },
  render: (args) => (
    <AnchorNav {...args}>
      {SECTIONS.map((section) => (
        <AnchorNavItem key={section.href} href={section.href}>
          {section.label}
        </AnchorNavItem>
      ))}
    </AnchorNav>
  ),
};

/* ----------------------------- 外觀 ----------------------------- */

export const Variants: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="flex flex-col gap-10">
      {(["vertical", "horizontal", "marketing"] as const).map((variant) => (
        <div key={variant} className="flex flex-col gap-2">
          <span className="font-sans text-xs text-(--text-secondary)">{variant}</span>
          {/* 同一頁三個 <nav>，不各自取名的話 landmark 清單上就是三個分不出來的
              「navigation」。 */}
          <AnchorNav variant={variant} activeHref="#install" aria-label={`${variant} 導覽`}>
            {SECTIONS.map((section) => (
              <AnchorNavItem key={section.href} href={section.href}>
                {section.label}
              </AnchorNavItem>
            ))}
          </AnchorNav>
        </div>
      ))}
    </div>
  ),
};

/** 子層級往內縮一階。只縮一階 —— 文件的目錄深到第三層時，問題在文件不在目錄。 */
export const Nested: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <AnchorNav activeHref="#props">
      <AnchorNavItem href="#intro">介紹</AnchorNavItem>
      <AnchorNavItem href="#api">API</AnchorNavItem>
      <AnchorNavItem href="#props" nested>
        Props
      </AnchorNavItem>
      <AnchorNavItem href="#events" nested>
        Events
      </AnchorNavItem>
      <AnchorNavItem href="#faq">常見問題</AnchorNavItem>
    </AnchorNav>
  ),
};

/**
 * 自動跟著捲動。這一則把捲動放在一個面板裡，所以 `scrollRoot` 要指向那個面板
 * —— 不指的話它盯的是整個視窗，而視窗根本沒有在動。
 */
export const Scrollspy: Story = {
  parameters: { controls: { disable: true } },
  render: () => {
    const [root, setRoot] = React.useState<HTMLElement | null>(null);

    return (
      <div className="flex gap-8">
        <AnchorNav
          spyHrefs={SECTIONS.map((section) => section.href)}
          scrollRoot={root}
          className="sticky top-0 h-fit"
        >
          {SECTIONS.map((section) => (
            <AnchorNavItem key={section.href} href={section.href}>
              {section.label}
            </AnchorNavItem>
          ))}
        </AnchorNav>

        <div
          ref={setRoot}
          // 會捲動的區塊要自己能被聚焦，否則只用鍵盤的人捲不動它 —— 裡面是純
          // 文字，沒有任何可聚焦的東西可以借。
          tabIndex={0}
          className="h-64 w-96 overflow-y-auto rounded-xl border border-(--card-hairline) p-4"
        >
          {SECTIONS.map((section) => (
            <section key={section.href} id={section.href.slice(1)} className="flex flex-col gap-2 py-8">
              <h3 className="font-sans text-base font-bold">{section.label}</h3>
              <p className="font-sans text-sm text-(--text-secondary)">
                捲動這個面板，左邊那條軌會跟著換。
              </p>
            </section>
          ))}
        </div>
      </div>
    );
  },
};
