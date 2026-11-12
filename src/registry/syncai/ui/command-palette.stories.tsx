import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Boxes, FileText, LogOut, Moon, Plus, Search, Settings, Users } from "lucide-react";

import { Button } from "./button";
import {
  CommandPalette,
  CommandPaletteContent,
  CommandPaletteSurface,
  CommandPaletteTrigger,
  type CommandPaletteGroupData,
} from "./command-palette";

/* ---------------------------------------------------------------------------
 * Command Palette 是 ⌘K 開出來的那一張：打幾個字，直接跳到某個地方或做某件事。
 *
 * 它是給**已經熟了**的人用的捷徑，不是導覽的替代品 —— 第一次來的人不會知道這裡
 * 有東西，所以每一個能在面板裡做的事，介面上都要有另一條路走得到。
 *
 * 兩種用法：`CommandPaletteContent` 是包在對話框裡的完整版（有遮罩、焦點鎖、捲
 * 動鎖），`CommandPaletteSurface` 是面板本身，給要把它嵌進版面裡的情況。
 *
 * 鍵盤與滑鼠共用同一個高亮 —— 滑過去也會移動它，所以不會出現「鍵盤選在第三列、
 * 滑鼠停在第五列」兩個反白打架的狀況。
 * ------------------------------------------------------------------------- */

const GROUPS: CommandPaletteGroupData[] = [
  {
    heading: "前往",
    items: [
      { value: "deploys", label: "部署", description: "所有執行中的服務", icon: Boxes },
      { value: "members", label: "成員", description: "團隊與權限", icon: Users },
      { value: "docs", label: "文件", description: "API 與指南", icon: FileText },
    ],
  },
  {
    heading: "動作",
    items: [
      { value: "new", label: "新增部署", shortcut: "⌘N", icon: Plus },
      { value: "theme", label: "切換深色模式", shortcut: "⌘⇧D", icon: Moon },
      { value: "settings", label: "開啟設定", shortcut: "⌘,", icon: Settings },
      { value: "logout", label: "登出", icon: LogOut, disabled: true },
    ],
  },
];

const meta = {
  title: "反饋/Command Palette",
  component: CommandPalette,
  tags: ["autodocs"],
  parameters: { layout: "padded" },
} satisfies Meta<typeof CommandPalette>;

export default meta;
type Story = StoryObj<typeof meta>;

/** 預設型態：按鈕開一張對話框版的面板。打字看清單縮小。 */
export const Playground: Story = {
  render: (args) => (
    <CommandPalette {...args}>
      <CommandPaletteTrigger asChild>
        <Button variant="secondary">
          <Search aria-hidden="true" />
          搜尋指令
        </Button>
      </CommandPaletteTrigger>
      <CommandPaletteContent groups={GROUPS} />
    </CommandPalette>
  ),
};

/** 預設就打開，方便看面板本身。 */
export const Open: Story = {
  render: () => (
    <div className="h-[32rem]">
      <CommandPalette defaultOpen>
        <CommandPaletteContent groups={GROUPS} />
      </CommandPalette>
    </div>
  ),
};

/**
 * 打過字之後的樣子。標題裡命中的那幾個字用品牌色標起來，頁尾的「N 個指令」換成
 * 「N 個結果」。
 *
 * 標記用的是跟篩選同一套比對，所以「被標起來的字」永遠就是「讓這一列留下來的
 * 字」—— 兩邊各寫一套的話，大小寫或空白一不一致就會出現「明明命中了卻沒標記」。
 */
export const Search_: Story = {
  render: () => (
    <div className="w-[36rem]">
      <CommandPaletteSurface groups={GROUPS} defaultQuery="部署" />
    </div>
  ),
};

/**
 * 嵌在版面裡的面板版。沒有遮罩也沒有焦點鎖 —— 它就是一塊內容，適合放在搜尋頁或
 * 一個固定的側欄裡。
 */
export const Inline: Story = {
  render: () => (
    <div className="w-[36rem]">
      <CommandPaletteSurface groups={GROUPS} />
    </div>
  ),
};

/** 清單長的時候給一個高度上限，讓它自己捲 —— 面板本身不該長到超出畫面。 */
export const Scrolling: Story = {
  render: () => (
    <div className="w-[36rem]">
      <CommandPaletteSurface
        groups={[
          ...GROUPS,
          {
            heading: "最近開啟",
            items: Array.from({ length: 12 }, (_, index) => ({
              value: `recent-${index}`,
              label: `部署 dep-${90 - index}`,
              description: "3 月 18 日",
            })),
          },
        ]}
        listMaxHeight={240}
      />
    </div>
  ),
};

/** 一個都對不上時給一句話，而不是一塊空白。 */
export const NoResults: Story = {
  render: () => (
    <div className="w-[36rem]">
      <CommandPaletteSurface
        groups={[]}
        emptyMessage="沒有找到符合的指令，換個說法試試"
        placeholder="這裡什麼都搜不到"
      />
    </div>
  ),
};

/** 把頁尾的按鍵說明與搜尋列的快捷鍵提示關掉，面板會變得更素。 */
export const Bare: Story = {
  render: () => (
    <div className="w-[36rem]">
      <CommandPaletteSurface groups={GROUPS} showFooter={false} searchShortcut={null} />
    </div>
  ),
};
