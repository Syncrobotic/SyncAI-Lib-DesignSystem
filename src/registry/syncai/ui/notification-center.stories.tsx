import * as React from "react";
import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import {
  NotificationCard,
  NotificationCardDescription,
  NotificationCardHeader,
  NotificationCardTime,
  NotificationCardTitle,
  NotificationCenter,
  NotificationCenterAction,
  NotificationCenterFooter,
  NotificationCenterHeader,
  NotificationCenterTitle,
  NotificationCount,
  NotificationFilter,
  NotificationFilters,
  NotificationList,
  NotificationNew,
} from "./notification-center";

/* ---------------------------------------------------------------------------
 * Notification Center 是一疊累積起來的通知，使用者自己決定什麼時候來看。它跟
 * Toast 的分工是「會不會等」—— Toast 飄過去就沒了，這裡的東西要留著。
 *
 * 未讀是用**整張卡的底色**表示的，不是角落一個小圓點。掃一疊通知時眼睛不用去找
 * 那個點在哪，而且在縮圖、低對比螢幕或色盲的情況下，底色都還在。
 *
 * 元件只負責呈現：哪些是未讀、按了「全部標為已讀」之後怎麼辦，都是呼叫端的事。
 *
 * 注意：這個元件會隨 registry 發布，但文件站目前沒有它的頁 —— 它不在
 * component-pages.ts 的四十四個裡面。沙箱是現在唯一看得到它的地方。
 * ------------------------------------------------------------------------- */

type Notice = {
  id: string;
  title: string;
  body: string;
  time: string;
  unread: boolean;
};

const NOTICES: Notice[] = [
  {
    id: "1",
    title: "Export Successful",
    body: "Your component library documentation (PDF) is ready for download.",
    time: "2 minutes ago",
    unread: true,
  },
  {
    id: "2",
    title: "Mentioned by Alex",
    body: "@developer Please review the new Variable Mapping foundations.",
    time: "1 hour ago",
    unread: true,
  },
  {
    id: "3",
    title: "System Update",
    body: "LocalMind icons have been updated to v2.1.0. Sync your assets now.",
    time: "3 hours ago",
    unread: true,
  },
  {
    id: "4",
    title: "Workspace Shared",
    body: "Architectural Ledger invited you to join the 'Foundations' team.",
    time: "Yesterday",
    unread: false,
  },
];

function Feed({ notices, interactive }: { notices: Notice[]; interactive?: boolean }) {
  return (
    <NotificationList>
      {notices.map((notice) => (
        <NotificationCard
          key={notice.id}
          status={notice.unread ? "unread" : "read"}
          interactive={interactive}
          onClick={interactive ? () => {} : undefined}
        >
          <NotificationCardHeader>
            <NotificationCardTitle>{notice.title}</NotificationCardTitle>
            {notice.unread ? <NotificationNew /> : null}
          </NotificationCardHeader>
          <NotificationCardDescription muted={!notice.unread}>{notice.body}</NotificationCardDescription>
          <NotificationCardTime>{notice.time}</NotificationCardTime>
        </NotificationCard>
      ))}
    </NotificationList>
  );
}

const meta = {
  title: "反饋/Notification Center",
  component: NotificationCenter,
  tags: ["autodocs"],
  parameters: { layout: "padded" },
} satisfies Meta<typeof NotificationCenter>;

export default meta;
type Story = StoryObj<typeof meta>;

/** 預設型態：三則未讀、一則已讀。 */
export const Playground: Story = {
  render: (args) => (
    <NotificationCenter {...args}>
      <NotificationCenterHeader>
        <span className="flex items-center gap-2">
          <NotificationCenterTitle>Notifications</NotificationCenterTitle>
          <NotificationCount count={NOTICES.filter((n) => n.unread).length} />
        </span>
        <NotificationCenterAction>Mark Read</NotificationCenterAction>
      </NotificationCenterHeader>

      <Feed notices={NOTICES} />

      <NotificationCenterFooter>
        <a href="#all">View all notifications</a>
      </NotificationCenterFooter>
    </NotificationCenter>
  ),
};

/* ----------------------------- 狀態 ----------------------------- */

/** 未讀與已讀並排。差別是整張卡的底，不是一個點。 */
export const ReadAndUnread: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <NotificationCenter>
      <NotificationList className="pt-5">
        <NotificationCard status="unread">
          <NotificationCardHeader>
            <NotificationCardTitle>未讀</NotificationCardTitle>
            <NotificationNew />
          </NotificationCardHeader>
          <NotificationCardDescription>整張卡帶一層品牌色的薄底。</NotificationCardDescription>
          <NotificationCardTime>2 minutes ago</NotificationCardTime>
        </NotificationCard>
        <NotificationCard status="read">
          <NotificationCardHeader>
            <NotificationCardTitle>已讀</NotificationCardTitle>
          </NotificationCardHeader>
          <NotificationCardDescription muted>底退回面板色，說明再淡一階。</NotificationCardDescription>
          <NotificationCardTime>Yesterday</NotificationCardTime>
        </NotificationCard>
      </NotificationList>
    </NotificationCenter>
  ),
};

/**
 * 可以點的卡。滑過、按下與鍵盤聚焦各有自己的樣子 —— 這三個狀態截圖看不出來，
 * 要自己滑一次、按一次、用 Tab 走一次。
 */
export const Interactive: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <NotificationCenter>
      <NotificationCenterHeader>
        <span className="flex items-center gap-2">
          <NotificationCenterTitle>Notifications</NotificationCenterTitle>
          <NotificationCount count={3} />
        </span>
      </NotificationCenterHeader>
      <Feed notices={NOTICES} interactive />
    </NotificationCenter>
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
    pseudo: { hover: ".s-hover", active: ".s-active", focusVisible: ".s-focus" },
  },
  render: () => (
    <NotificationCenter>
      <NotificationList className="py-5">
        {(
          [
            ["unread", "Default", ""],
            // hover 與 active 疊的是同一層色的兩種濃度，疊在卡自己的底上，
            // 所以未讀與已讀共用同一條規則。
            ["unread", "Hover", "s-hover"],
            ["unread", "Active", "s-active"],
            ["unread", "Focus", "s-focus"],
            ["read", "已讀 Default", ""],
            ["read", "已讀 Hover", "s-hover"],
          ] as const
        ).map(([status, label, cls]) => (
          <NotificationCard
            key={label}
            status={status}
            interactive
            onClick={() => {}}
            className={cls}
          >
            <NotificationCardHeader>
              <NotificationCardTitle>{label}</NotificationCardTitle>
              {status === "unread" ? <NotificationNew /> : null}
            </NotificationCardHeader>
            <NotificationCardTime>2 minutes ago</NotificationCardTime>
          </NotificationCard>
        ))}
      </NotificationList>
    </NotificationCenter>
  ),
};

/* ----------------------------- 版型 ----------------------------- */

/** Grouped 那一版：頁首底下多一排篩選膠囊。 */
export const WithFilters: Story = {
  parameters: { controls: { disable: true } },
  render: () => {
    const [tab, setTab] = React.useState<"all" | "unread" | "mentions">("all");
    const shown = NOTICES.filter((notice) =>
      tab === "all" ? true : tab === "unread" ? notice.unread : notice.title.includes("Mentioned"),
    );

    return (
      <NotificationCenter>
        <NotificationCenterHeader>
          <span className="flex items-center gap-2">
            <NotificationCenterTitle>Notifications</NotificationCenterTitle>
            <NotificationCount count={NOTICES.filter((n) => n.unread).length} />
          </span>
          <NotificationCenterAction>Mark Read</NotificationCenterAction>
        </NotificationCenterHeader>

        <NotificationFilters>
          {(["all", "unread", "mentions"] as const).map((value) => (
            <NotificationFilter key={value} active={tab === value} onClick={() => setTab(value)}>
              {value === "all" ? "All" : value === "unread" ? "Unread" : "Mentions"}
            </NotificationFilter>
          ))}
        </NotificationFilters>

        <Feed notices={shown} />

        <NotificationCenterFooter>
          <a href="#all">View all notifications</a>
        </NotificationCenterFooter>
      </NotificationCenter>
    );
  },
};

/** 清單長的時候給面板一個高度，列會自己捲，頁首與頁尾留在原地。 */
export const Scrolling: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <NotificationCenter className="h-[26rem]">
      <NotificationCenterHeader>
        <span className="flex items-center gap-2">
          <NotificationCenterTitle>Notifications</NotificationCenterTitle>
          <NotificationCount count={12} />
        </span>
        <NotificationCenterAction>Mark Read</NotificationCenterAction>
      </NotificationCenterHeader>

      <Feed
        notices={Array.from({ length: 10 }, (_, index) => ({
          ...NOTICES[index % NOTICES.length],
          id: String(index),
        }))}
      />

      <NotificationCenterFooter>
        <a href="#all">View all notifications</a>
      </NotificationCenterFooter>
    </NotificationCenter>
  ),
};

/* ----------------------------- 細節 ----------------------------- */

/** 未讀數 0 的時候整顆不畫 —— 一個寫著 0 的紅點比沒有紅點更吵。超過上限顯示 99+。 */
export const CountLimits: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="flex items-center gap-6">
      {[0, 3, 12, 128].map((count) => (
        <span key={count} className="flex items-center gap-2 font-sans text-sm">
          {count}
          <NotificationCount count={count} />
        </span>
      ))}
    </div>
  ),
};

/** 全部讀完之後清單是空的 —— 那是一個好消息，要說出來，不要留一塊空白。 */
export const AllCaughtUp: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <NotificationCenter>
      <NotificationCenterHeader>
        <span className="flex items-center gap-2">
          <NotificationCenterTitle>Notifications</NotificationCenterTitle>
          <NotificationCount count={0} />
        </span>
      </NotificationCenterHeader>
      <p className="px-4 pt-2 pb-8 text-center font-sans text-sm text-(--nc-card-desc-fg)">
        都看完了，沒有新的通知。
      </p>
      <NotificationCenterFooter>
        <a href="#all">View all notifications</a>
      </NotificationCenterFooter>
    </NotificationCenter>
  ),
};
