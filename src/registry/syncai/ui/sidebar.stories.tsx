import * as React from "react";
import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { BarChart3, Boxes, LifeBuoy, Settings, Users } from "lucide-react";

import { Avatar } from "./avatar";
import {
  Sidebar,
  SidebarAction,
  SidebarBrand,
  SidebarFooter,
  SidebarGroup,
  SidebarHeader,
  SidebarNav,
  SidebarNestedItem,
  SidebarSection,
  SidebarToggle,
  SidebarUser,
} from "./sidebar";

/* ---------------------------------------------------------------------------
 * Sidebar 是應用程式左邊那條主導覽。
 *
 * 收起來的那個狀態（`collapsed`）不是「把寬度設成 0」—— 它變成一條只有圖示的
 * 軌，標籤跟著寬度一起收，而不是先消失再收。所以收合是一個可以一直停在那裡的狀
 * 態，不是一個動畫的中間格。
 *
 * `active` 要放在**那一層**：有子項的群組拿它表示「目前這一頁在這個分支底下」，
 * 沒有子項的扁平列拿它表示「就是這一列」。兩個都標的話，側欄上會出現兩個目前位
 * 置。
 * ------------------------------------------------------------------------- */

const meta = {
  title: "導航/Sidebar",
  component: Sidebar,
  tags: ["autodocs"],
  parameters: { layout: "padded" },
  argTypes: {
    collapsed: { control: "boolean", description: "只有圖示的軌。標籤跟著寬度一起收。" },
  },
} satisfies Meta<typeof Sidebar>;

export default meta;
type Story = StoryObj<typeof meta>;

function Nav() {
  return (
    <SidebarNav>
      <SidebarSection label="工作區">
        <SidebarGroup icon={BarChart3} label="總覽" active />
        <SidebarGroup icon={Boxes} label="部署" defaultOpen>
          <SidebarNestedItem href="#running">執行中</SidebarNestedItem>
          <SidebarNestedItem href="#history">歷史紀錄</SidebarNestedItem>
        </SidebarGroup>
        <SidebarGroup icon={Users} label="成員" />
      </SidebarSection>
      <SidebarSection label="設定">
        <SidebarGroup icon={Settings} label="一般" />
      </SidebarSection>
    </SidebarNav>
  );
}

/** 預設型態：展開。 */
export const Playground: Story = {
  render: (args) => (
    <div className="h-[32rem] w-72">
      <Sidebar {...args} className="h-full">
        <SidebarHeader>
          <SidebarBrand title="SYNCROBOTIC" version="v2.4.0" />
        </SidebarHeader>
        <Nav />
        <SidebarFooter>
          <SidebarUser name="Evelyn Hsu" role="管理員" avatar={<Avatar size="sm" initials="EH" />} />
        </SidebarFooter>
      </Sidebar>
    </div>
  ),
};

/** 收起來的軌。標籤不見了，但每一列的位置沒有動。 */
export const Collapsed: Story = {
  args: { collapsed: true },
  parameters: { controls: { disable: true } },
  render: (args) => (
    <div className="h-[32rem] w-20">
      <Sidebar {...args} className="h-full">
        <SidebarHeader>
          <SidebarBrand title="SYNCROBOTIC" />
        </SidebarHeader>
        <Nav />
        <SidebarFooter>
          <SidebarUser name="Evelyn Hsu" avatar={<Avatar size="sm" initials="EH" />} />
        </SidebarFooter>
      </Sidebar>
    </div>
  ),
};

/**
 * 真的可以收合。按一次看寬度跟標籤一起動 —— 這是這個元件最該在沙箱裡被看一次的
 * 地方，截圖看不出來。
 */
export const Toggleable: Story = {
  parameters: { controls: { disable: true } },
  render: () => {
    const [collapsed, setCollapsed] = React.useState(false);

    return (
      <div className="h-[32rem]">
        <Sidebar collapsed={collapsed} className="h-full">
          <SidebarHeader>
            <SidebarBrand title="SYNCROBOTIC" version="v2.4.0" />
            {/* 不用給 collapsed —— SidebarToggle 自己從 Sidebar 的 context 讀，
                所以它的 aria-label 永遠跟實際狀態一致。 */}
            <SidebarToggle onClick={() => setCollapsed((open) => !open)} />
          </SidebarHeader>
          <Nav />
          <SidebarFooter>
            <SidebarAction href="#help">
              <LifeBuoy aria-hidden="true" />
              說明與支援
            </SidebarAction>
            <SidebarUser
              name="Evelyn Hsu"
              role="管理員"
              avatar={<Avatar size="sm" initials="EH" />}
            />
          </SidebarFooter>
        </Sidebar>
      </div>
    );
  },
};

/** 沒有子項的扁平列用自己的 `active`；有子項的群組則是標那個分支。 */
export const FlatItems: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="h-80 w-72">
      <Sidebar className="h-full">
        <SidebarNav>
          <SidebarSection>
            <SidebarGroup icon={BarChart3} label="總覽" />
            <SidebarGroup icon={Boxes} label="部署" active />
            <SidebarGroup icon={Users} label="成員" />
          </SidebarSection>
        </SidebarNav>
      </Sidebar>
    </div>
  ),
};
