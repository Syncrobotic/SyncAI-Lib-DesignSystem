import * as React from "react";
import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { ChevronRight, FileText } from "lucide-react";

import { Avatar } from "./avatar";
import { Badge } from "./badge";
import { Checkbox } from "./checkbox";
import {
  List,
  ListItem,
  ListItemContent,
  ListItemDescription,
  ListItemLeading,
  ListItemMeta,
  ListItemTitle,
  ListItemTrailing,
} from "./list";

/* ---------------------------------------------------------------------------
 * List 是一疊同質的列，用來快速由上往下掃。它跟 Table 的差別是「要不要跨欄比
 * 較」—— 要比數字的用表格，只是要找到某一列的用清單。
 *
 * 兩種外殼：divided 是一塊面板，列與列之間只有一條細線，適合關係緊密的一串；
 * card 是每一列各自一張卡，之間留空隙，適合每一列都獨立可按的情況。
 *
 * `interactive` 是滑過與按下的樣子，`onClick` 才讓它真的變成一顆可以按的控制項
 * —— 一張只有勾選框可以按的卡不該整列變成按鈕，那會讓讀螢幕的人以為按哪裡都行。
 * ------------------------------------------------------------------------- */

const NOTICES = [
  {
    id: "1",
    title: "Security Breach Detected",
    body: "Unauthorized access attempt in Sector-G.",
    time: "2 min ago",
  },
  { id: "2", title: "部署完成", body: "v2.4.0 已經在三個節點上線。", time: "18 min ago" },
  { id: "3", title: "額度即將用盡", body: "本月用量已達 92%。", time: "1 hour ago" },
];

const meta = {
  title: "資料展示/List",
  component: List,
  tags: ["autodocs"],
  parameters: { layout: "padded" },
  argTypes: {
    variant: {
      control: "inline-radio",
      options: ["divided", "card"],
      description: "divided 是一塊面板加細線；card 是一列一張卡。",
    },
  },
} satisfies Meta<typeof List>;

export default meta;
type Story = StoryObj<typeof meta>;

/** 預設型態：一塊面板，列之間只有一條線。 */
export const Playground: Story = {
  render: (args) => (
    <div className="w-96">
      <List {...args}>
        {NOTICES.map((notice) => (
          <ListItem key={notice.id} variant={args.variant ?? "divided"}>
            <ListItemContent>
              <ListItemTitle>{notice.title}</ListItemTitle>
              <ListItemDescription>{notice.body}</ListItemDescription>
              <ListItemMeta>{notice.time}</ListItemMeta>
            </ListItemContent>
          </ListItem>
        ))}
      </List>
    </div>
  ),
};

/* ----------------------------- 兩種外殼 ----------------------------- */

export const Variants: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="flex flex-col gap-8">
      {(["divided", "card"] as const).map((variant) => (
        <div key={variant} className="flex w-96 flex-col gap-2">
          <span className="font-sans text-xs text-(--text-secondary)">{variant}</span>
          <List variant={variant}>
            {NOTICES.slice(0, 2).map((notice) => (
              <ListItem key={notice.id} variant={variant}>
                <ListItemContent>
                  <ListItemTitle>{notice.title}</ListItemTitle>
                  <ListItemDescription>{notice.body}</ListItemDescription>
                </ListItemContent>
              </ListItem>
            ))}
          </List>
        </div>
      ))}
    </div>
  ),
};

/* ----------------------------- 插槽 ----------------------------- */

/** 前置插槽放圖示或頭像，尾端放動作、徽章或時間。 */
export const WithSlots: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="w-96">
      <List>
        <ListItem interactive onClick={() => {}}>
          <ListItemLeading>
            <Avatar size="sm" initials="EH" />
          </ListItemLeading>
          <ListItemContent>
            <ListItemTitle>Evelyn Hsu</ListItemTitle>
            <ListItemDescription>管理員</ListItemDescription>
          </ListItemContent>
          <ListItemTrailing>
            <ChevronRight className="size-4 text-(--text-secondary)" aria-hidden="true" />
          </ListItemTrailing>
        </ListItem>

        <ListItem interactive onClick={() => {}}>
          <ListItemLeading>
            <FileText className="size-5 text-(--text-secondary)" aria-hidden="true" />
          </ListItemLeading>
          <ListItemContent>
            <ListItemTitle>年度報告.pdf</ListItemTitle>
            <ListItemDescription>3.2 MB</ListItemDescription>
          </ListItemContent>
          <ListItemTrailing>
            <Badge tone="soft" size="sm" variant="success">
              已同步
            </Badge>
          </ListItemTrailing>
        </ListItem>
      </List>
    </div>
  ),
};

/* ---------------------------- 指標狀態 ---------------------------- */

/**
 * hover / active / focus 釘在畫面上。平常這幾個狀態只有把游標移上去才存在 ——
 * 截圖看不到、CI 測不到、視覺比對也比不到。`pseudo` 參數強制套上虛擬類別，整排
 * 就能靜止地排出來。
 */
export const PointerStates: Story = {
  parameters: {
    controls: { disable: true },
    pseudo: { hover: ".s-hover", active: ".s-active" },
  },
  render: () => (
    <div className="flex flex-col gap-8 lg:flex-row">
      {(["divided", "card"] as const).map((variant) => (
        <div key={variant} className="flex w-80 flex-col gap-2">
          <span className="font-sans text-xs text-(--text-secondary)">{variant}</span>
          <List variant={variant}>
            {([
              ["Default", ""],
              ["Hover", "s-hover"],
              // divided 的 active 用 inset shadow 而不是 border —— 真的加一條
              // 邊框會把底下每一列往下推一個像素。
              ["Active", "s-active"],
            ] as const).map(([label, cls]) => (
              <ListItem key={label} variant={variant} interactive onClick={() => {}} className={cls}>
                <ListItemContent>
                  <ListItemTitle>{label}</ListItemTitle>
                  <ListItemDescription>同一列在三種狀態下的樣子。</ListItemDescription>
                </ListItemContent>
              </ListItem>
            ))}
            <ListItem variant={variant} interactive selected onClick={() => {}}>
              <ListItemContent>
                <ListItemTitle>Selected</ListItemTitle>
                <ListItemDescription>按下去的樣子被留著當常態。</ListItemDescription>
              </ListItemContent>
            </ListItem>
          </List>
        </div>
      ))}
    </div>
  ),
};

/* ----------------------------- 狀態 ----------------------------- */

/** `selected` 是把按下去的樣子留著 —— 按下去會變成什麼樣，選中的那一列就長什麼樣。 */
export const Selected: Story = {
  parameters: { controls: { disable: true } },
  render: () => {
    const [current, setCurrent] = React.useState("2");

    return (
      <div className="w-96">
        <List>
          {NOTICES.map((notice) => (
            <ListItem
              key={notice.id}
              interactive
              selected={current === notice.id}
              onClick={() => setCurrent(notice.id)}
            >
              <ListItemContent>
                <ListItemTitle>{notice.title}</ListItemTitle>
                <ListItemDescription>{notice.body}</ListItemDescription>
              </ListItemContent>
            </ListItem>
          ))}
        </List>
      </div>
    );
  },
};

/**
 * 卡片式清單加勾選框 —— 這一列**沒有** `onClick`，只有 `interactive`，所以它仍
 * 然是一個普通的清單項，不會被當成按鈕報出來。可以按的只有那個勾選框。
 */
export const CardWithCheckbox: Story = {
  parameters: { controls: { disable: true } },
  render: () => {
    const [read, setRead] = React.useState<string[]>(["2"]);

    return (
      <div className="w-96">
        <List variant="card">
          {NOTICES.map((notice) => (
            <ListItem key={notice.id} variant="card" interactive>
              <ListItemLeading>
                <Checkbox
                  aria-label={`標記「${notice.title}」為已讀`}
                  checked={read.includes(notice.id)}
                  onCheckedChange={(next) =>
                    setRead((rest) =>
                      next ? [...rest, notice.id] : rest.filter((id) => id !== notice.id),
                    )
                  }
                />
              </ListItemLeading>
              <ListItemContent>
                <ListItemTitle>{notice.title}</ListItemTitle>
                <ListItemDescription>{notice.body}</ListItemDescription>
                <ListItemMeta>{notice.time}</ListItemMeta>
              </ListItemContent>
            </ListItem>
          ))}
        </List>
      </div>
    );
  },
};
