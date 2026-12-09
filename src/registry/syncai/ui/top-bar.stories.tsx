import * as React from "react";
import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Bell, ChevronDown, HelpCircle } from "lucide-react";

import { Avatar } from "./avatar";
import { Badge } from "./badge";
import {
  TopBar,
  TopBarGroup,
  TopBarIconButton,
  TopBarLink,
  TopBarNav,
  TopBarSearch,
  TopBarTitle,
  TopBarWorkspace,
} from "./top-bar";

/* ---------------------------------------------------------------------------
 * TopBar 是頁面最上面那條。它由零件組起來，因為每個產品的頁首內容都不一樣 ——
 * 有些是標題加兩顆按鈕，有些是整排導覽加工作區切換。
 *
 * `surface` 的三種值不是三種風格，而是三種場合：solid 是一般頁首，glass 是捲動
 * 之後壓在內容上的那一條（底下的東西要透出來），transparent 是整條融進 hero。
 *
 * 搜尋那顆是會長出來的 —— 收起來只有一顆圖示，點開才掃出一條輸入框。版面不必為
 * 一個不常用的欄位長期留位置。
 * ------------------------------------------------------------------------- */

const meta = {
  title: "導航/Top Bar",
  component: TopBar,
  tags: ["autodocs"],
  parameters: { layout: "padded" },
  argTypes: {
    size: { control: "inline-radio", options: ["md", "lg"] },
    surface: {
      control: "inline-radio",
      options: ["solid", "glass", "transparent"],
      description: "glass 是捲動後壓在內容上的那一條；transparent 融進 hero。",
    },
  },
} satisfies Meta<typeof TopBar>;

export default meta;
type Story = StoryObj<typeof meta>;

/** 預設型態：標題在左，動作在右。 */
export const Playground: Story = {
  render: (args) => (
    <div className="w-[48rem]">
      <TopBar {...args}>
        <TopBarTitle>部署</TopBarTitle>
        <TopBarGroup className="ml-auto">
          <TopBarIconButton aria-label="說明">
            <HelpCircle aria-hidden="true" />
          </TopBarIconButton>
          <TopBarIconButton aria-label="通知">
            <Bell aria-hidden="true" />
          </TopBarIconButton>
          <Avatar size="sm" initials="EH" />
        </TopBarGroup>
      </TopBar>
    </div>
  ),
};

/* ----------------------------- 表面 ----------------------------- */

/** 三種表面壓在同一張底圖上才看得出差別 —— glass 要有東西透過來才叫 glass。 */
export const Surfaces: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="flex w-[48rem] flex-col gap-4 rounded-xl bg-[linear-gradient(135deg,#8d80ef,#2d2463)] p-6">
      {(["solid", "glass", "transparent"] as const).map((surface) => (
        /* 取名還不夠：一頁只能有一個 banner，三個 <header> 即使名字不同也還是
           三個 banner。這裡的三條不是真的頁首，是並排的樣本，所以各自包一層
           沒有名字的 <section> —— <header> 被 section 包住就不再是 banner。 */
        <section key={surface}>
          <TopBar surface={surface} aria-label={`${surface} 頁首`}>
            <TopBarTitle>{surface}</TopBarTitle>
          </TopBar>
        </section>
      ))}
    </div>
  ),
};

/* ----------------------------- 導覽 ----------------------------- */

/** 整排導覽。目前這一頁用 `active`，它會帶上 `aria-current="page"`。 */
export const WithNav: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="w-[48rem]">
      <TopBar>
        <TopBarTitle>SYNCROBOTIC</TopBarTitle>
        <TopBarNav>
          <TopBarLink href="#overview" active>
            總覽
          </TopBarLink>
          <TopBarLink href="#deploys">部署</TopBarLink>
          <TopBarLink href="#members">成員</TopBarLink>
          <TopBarLink href="#settings">設定</TopBarLink>
        </TopBarNav>
        <TopBarGroup className="ml-auto">
          <Avatar size="sm" initials="EH" />
        </TopBarGroup>
      </TopBar>
    </div>
  ),
};

/**
 * 窄螢幕把導覽收成一顆漢堡。預設是關的 —— 有些呼叫端在外層就處理掉了，再收一次
 * 會變成兩顆漢堡。
 *
 * `collapseAt` 是分界點：整頁寬的頁首用預設的 md 就好，但這條 bar 如果活在一個
 * 比較窄的容器裡，就要往上調到容器真的裝得下整排為止。
 */
export const CollapsibleNav: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="w-96">
      <TopBar size="md">
        <TopBarTitle>SYNCROBOTIC</TopBarTitle>
        <TopBarNav collapsible collapseAt="lg" collapseLabel="開啟選單">
          <TopBarLink href="#overview" active>
            總覽
          </TopBarLink>
          <TopBarLink href="#deploys">部署</TopBarLink>
          <TopBarLink href="#members">成員</TopBarLink>
        </TopBarNav>
      </TopBar>
    </div>
  ),
};

/* ----------------------------- 右側 ----------------------------- */

/** 搜尋收起來只有一顆圖示，點開掃出輸入框。 */
export const WithSearch: Story = {
  parameters: { controls: { disable: true } },
  render: () => {
    const [open, setOpen] = React.useState(false);

    return (
      <div className="w-[48rem]">
        <TopBar>
          <TopBarTitle>部署</TopBarTitle>
          <TopBarGroup className="ml-auto">
            <TopBarSearch
              open={open}
              onOpenChange={setOpen}
              placeholder="搜尋部署"
              label="搜尋"
            />
            <TopBarIconButton aria-label="通知">
              <Bell aria-hidden="true" />
            </TopBarIconButton>
          </TopBarGroup>
        </TopBar>
      </div>
    );
  },
};

/** 工作區切換放在最左邊，因為它決定了底下所有東西的範圍。 */
export const WithWorkspace: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="w-[48rem]">
      <TopBar>
        <TopBarWorkspace>
          Robotic Sync
          <ChevronDown aria-hidden="true" />
        </TopBarWorkspace>
        <TopBarNav>
          <TopBarLink href="#overview" active>
            總覽
          </TopBarLink>
          <TopBarLink href="#deploys">部署</TopBarLink>
        </TopBarNav>
        <TopBarGroup className="ml-auto">
          <TopBarIconButton aria-label="通知">
            <Bell aria-hidden="true" />
            <Badge dot variant="error" className="absolute top-1 right-1" />
          </TopBarIconButton>
          <Avatar size="sm" initials="EH" status="online" />
        </TopBarGroup>
      </TopBar>
    </div>
  ),
};
