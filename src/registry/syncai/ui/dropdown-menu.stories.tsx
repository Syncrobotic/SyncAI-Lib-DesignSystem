import * as React from "react";
import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Copy, LogOut, Settings, Trash2, User } from "lucide-react";

import { Button } from "./button";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "./dropdown-menu";

/* ---------------------------------------------------------------------------
 * Dropdown 是一顆按鈕按出來的一張選單，裡面是**動作**。要從清單裡選一個值的是
 * Select —— 兩者長得像，但一個是做事，一個是填欄位。
 *
 * 面板 portal 到 body，所以它不在觸發器的 DOM 裡面。切換工具列的主題與品牌時，
 * 面板要跟著翻，這也是這幾則 story 在沙箱裡最值得看的地方。
 *
 * 破壞性的動作用 `variant="destructive"`，而且放在最後一組、跟其他動作之間隔一
 * 條線 —— 刪除不該排在「複製」旁邊，手滑的代價差太多。
 * ------------------------------------------------------------------------- */

const meta = {
  title: "導航/Dropdown",
  component: DropdownMenu,
  tags: ["autodocs"],
  parameters: { layout: "padded" },
} satisfies Meta<typeof DropdownMenu>;

export default meta;
type Story = StoryObj<typeof meta>;

/** 預設型態：一組動作。 */
export const Playground: Story = {
  render: (args) => (
    <DropdownMenu {...args}>
      <DropdownMenuTrigger asChild>
        <Button variant="secondary">開啟選單</Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuItem>
          <User aria-hidden="true" />
          個人資料
        </DropdownMenuItem>
        <DropdownMenuItem>
          <Settings aria-hidden="true" />
          設定
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem variant="destructive">
          <LogOut aria-hidden="true" />
          登出
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  ),
};

/** 分組加標題。超過六七個動作時才需要分 —— 三個動作分兩組只是多一條線。 */
export const Grouped: Story = {
  render: () => (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="secondary">部署動作</Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuLabel>這個部署</DropdownMenuLabel>
        <DropdownMenuGroup>
          <DropdownMenuItem>
            <Copy aria-hidden="true" />
            複製設定
            <DropdownMenuShortcut>⌘C</DropdownMenuShortcut>
          </DropdownMenuItem>
          <DropdownMenuItem>重新部署</DropdownMenuItem>
          <DropdownMenuItem disabled>回滾（沒有上一版）</DropdownMenuItem>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuItem variant="destructive">
          <Trash2 aria-hidden="true" />
          刪除
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  ),
};

/** 勾選項：可以同時開好幾個的開關。 */
export const CheckboxItems: Story = {
  render: () => {
    const [cols, setCols] = React.useState({ region: true, status: true, cost: false });

    return (
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="secondary">顯示欄位</Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuLabel>欄位</DropdownMenuLabel>
          <DropdownMenuSeparator />
          {(["region", "status", "cost"] as const).map((key) => (
            <DropdownMenuCheckboxItem
              key={key}
              checked={cols[key]}
              onCheckedChange={(next) => setCols((rest) => ({ ...rest, [key]: Boolean(next) }))}
            >
              {key}
            </DropdownMenuCheckboxItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
    );
  },
};

/** 單選項：一組互斥的選項，例如排序方式。 */
export const RadioItems: Story = {
  render: () => {
    const [sort, setSort] = React.useState("cost");

    return (
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="secondary">排序方式</Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuRadioGroup value={sort} onValueChange={setSort}>
            <DropdownMenuRadioItem value="name">名稱</DropdownMenuRadioItem>
            <DropdownMenuRadioItem value="cost">費用</DropdownMenuRadioItem>
            <DropdownMenuRadioItem value="updated">最後更新</DropdownMenuRadioItem>
          </DropdownMenuRadioGroup>
        </DropdownMenuContent>
      </DropdownMenu>
    );
  },
};

/** 次選單。只有一層 —— 再深下去使用者會找不到路回來。 */
export const Submenu: Story = {
  render: () => (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="secondary">更多</Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuItem>重新部署</DropdownMenuItem>
        <DropdownMenuSub>
          <DropdownMenuSubTrigger>移動到…</DropdownMenuSubTrigger>
          <DropdownMenuSubContent>
            <DropdownMenuItem>台北</DropdownMenuItem>
            <DropdownMenuItem>東京</DropdownMenuItem>
            <DropdownMenuItem>新加坡</DropdownMenuItem>
          </DropdownMenuSubContent>
        </DropdownMenuSub>
        <DropdownMenuSeparator />
        <DropdownMenuItem variant="destructive">刪除</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  ),
};

/** 預設就打開，方便看面板本身。 */
export const Open: Story = {
  render: () => (
    <div className="h-64">
      <DropdownMenu defaultOpen>
        <DropdownMenuTrigger asChild>
          <Button variant="secondary">開啟選單</Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuItem>個人資料</DropdownMenuItem>
          <DropdownMenuItem>設定</DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem variant="destructive">登出</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  ),
};
