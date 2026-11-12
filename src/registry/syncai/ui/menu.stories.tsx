import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Copy, Download, Pencil, Trash2 } from "lucide-react";

import {
  Menu,
  MenuGroup,
  MenuItem,
  MenuLabel,
  MenuSeparator,
  MenuShortcut,
  MenuSub,
  MenuSubContent,
  MenuSubTrigger,
} from "./menu";

/* ---------------------------------------------------------------------------
 * Menu 是選單那張**面板本身**，沒有觸發器、不會 portal，也不管開關。要一顆按鈕
 * 按出來的那種，用 Dropdown。
 *
 * 它存在的理由是：選單的長相會出現在很多不是下拉的地方 —— 右鍵選單、指令面板的
 * 結果區、側欄裡直接攤開的一段。那些情況不需要 Radix 的那一整套開關邏輯，只需
 * 要同一張面板。
 *
 * 因為它不 portal，所以它乖乖待在父層裡面 —— 主題與品牌的範圍自然就對了。
 * ------------------------------------------------------------------------- */

const meta = {
  title: "導航/Menu",
  component: Menu,
  tags: ["autodocs"],
  parameters: { layout: "padded" },
} satisfies Meta<typeof Menu>;

export default meta;
type Story = StoryObj<typeof meta>;

/** 預設型態：一張攤開的面板。 */
export const Playground: Story = {
  render: (args) => (
    <Menu {...args} className="w-56">
      <MenuItem>
        <Pencil aria-hidden="true" />
        重新命名
      </MenuItem>
      <MenuItem>
        <Copy aria-hidden="true" />
        複製
        <MenuShortcut>⌘C</MenuShortcut>
      </MenuItem>
      <MenuItem>
        <Download aria-hidden="true" />
        下載
      </MenuItem>
      <MenuSeparator />
      <MenuItem variant="destructive">
        <Trash2 aria-hidden="true" />
        刪除
      </MenuItem>
    </Menu>
  ),
};

/** 分組加標題。 */
export const Grouped: Story = {
  render: () => (
    <Menu className="w-56">
      <MenuLabel>檔案</MenuLabel>
      <MenuGroup>
        <MenuItem>新增</MenuItem>
        <MenuItem>開啟…</MenuItem>
      </MenuGroup>
      <MenuSeparator />
      <MenuLabel>編輯</MenuLabel>
      <MenuGroup>
        <MenuItem>複製</MenuItem>
        <MenuItem disabled>貼上（剪貼簿是空的）</MenuItem>
      </MenuGroup>
    </Menu>
  ),
};

/** 次選單。這裡的展開是 CSS 的事，不需要狀態。 */
export const Submenu: Story = {
  render: () => (
    <Menu className="w-56">
      <MenuItem>重新部署</MenuItem>
      <MenuSub>
        <MenuSubTrigger>移動到…</MenuSubTrigger>
        <MenuSubContent>
          <MenuItem>台北</MenuItem>
          <MenuItem>東京</MenuItem>
        </MenuSubContent>
      </MenuSub>
      <MenuSeparator />
      <MenuItem variant="destructive">刪除</MenuItem>
    </Menu>
  ),
};

/**
 * `inset` 把沒有圖示的項目往右推，讓它跟有圖示的那幾個在同一條線上。一張選單裡
 * 只有部分項目有圖示時才需要 —— 全部都有或全部都沒有的時候不要用。
 */
export const Inset: Story = {
  render: () => (
    <Menu className="w-56">
      <MenuItem>
        <Pencil aria-hidden="true" />
        重新命名
      </MenuItem>
      <MenuItem inset>移到封存</MenuItem>
      <MenuItem inset>匯出為 CSV</MenuItem>
    </Menu>
  ),
};

/** `asChild` 讓項目渲染成連結，而不是在 div 上綁 onClick 手動換頁。 */
export const AsLink: Story = {
  render: () => (
    <Menu className="w-56">
      <MenuItem asChild>
        <a href="#profile">個人資料</a>
      </MenuItem>
      <MenuItem asChild>
        <a href="#settings">設定</a>
      </MenuItem>
    </Menu>
  ),
};
