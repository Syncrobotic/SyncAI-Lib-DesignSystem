import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Activity, Users } from "lucide-react";

import {
  Statistic,
  StatisticHeader,
  StatisticIcon,
  StatisticLabel,
  StatisticMeta,
  StatisticSparkline,
  StatisticTrend,
  StatisticValue,
} from "./statistic";

/* ---------------------------------------------------------------------------
 * Statistic 是儀表板上的一格 KPI：一個標籤、一個大數字，可能再加一個漲跌與一條
 * 走勢。
 *
 * 漲跌的顏色是元件給的，但**方向與格式是呼叫端的責任** —— `direction` 決定紅綠
 * 與箭頭，`value` 是你自己排好的字串。理由是「變大」不一定等於「變好」：錯誤率
 * 上升是紅的，營收上升是綠的，元件沒有資格替你決定。
 *
 * 走勢線是真的圖表（跟 Chart 頁同一個 Recharts 包裝），不是一條寫死的折線 ——
 * KPI 的序列會動，線也要跟著動。
 * ------------------------------------------------------------------------- */

const SERIES = [12, 18, 15, 22, 28, 24, 33, 38];

const meta = {
  title: "資料展示/Statistic",
  component: Statistic,
  tags: ["autodocs"],
  parameters: { layout: "padded" },
  argTypes: {
    variant: {
      control: "inline-radio",
      options: ["plain", "card", "gradient"],
      description: "plain 沒有外殼，給已經在卡片裡的情況用；gradient 是強調的那一格。",
    },
  },
} satisfies Meta<typeof Statistic>;

export default meta;
type Story = StoryObj<typeof meta>;

/** 預設型態：標籤、數字、時間戳。 */
export const Playground: Story = {
  render: (args) => (
    <Statistic {...args} className="w-64">
      <StatisticHeader>
        <StatisticLabel>每月活躍用戶</StatisticLabel>
      </StatisticHeader>
      <StatisticValue value="24,318" />
      <StatisticMeta>更新於 3 分鐘前</StatisticMeta>
    </Statistic>
  ),
};

/* ----------------------------- 外殼 ----------------------------- */

export const Variants: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="flex flex-wrap gap-4">
      {(["plain", "card", "gradient"] as const).map((variant) => (
        <Statistic key={variant} variant={variant} className="w-56">
          <StatisticHeader>
            <StatisticLabel>{variant}</StatisticLabel>
          </StatisticHeader>
          <StatisticValue value="1,284" />
        </Statistic>
      ))}
    </div>
  ),
};

/* ----------------------------- 組合 ----------------------------- */

/** 前後綴給單位用。`$` 跟 `%` 不該是數字字串的一部分，不然排版時對不齊。 */
export const WithUnits: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="flex flex-wrap gap-4">
      <Statistic className="w-56">
        <StatisticHeader>
          <StatisticLabel>本月支出</StatisticLabel>
        </StatisticHeader>
        <StatisticValue value="1,186.50" prefix="$" />
      </Statistic>
      <Statistic className="w-56">
        <StatisticHeader>
          <StatisticLabel>成功率</StatisticLabel>
        </StatisticHeader>
        <StatisticValue value="99.4" suffix="%" />
      </Statistic>
    </div>
  ),
};

/**
 * 漲跌。注意第二格：錯誤率**上升**用的是 `direction="down"` ——「變好／變壞」是
 * 語意，不是數字的方向，紅綠要跟著語意走。
 */
export const WithTrend: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="flex flex-wrap gap-4">
      <Statistic className="w-56">
        <StatisticHeader>
          <StatisticLabel>營收</StatisticLabel>
          <StatisticTrend direction="up" value="+12.5%" icon />
        </StatisticHeader>
        <StatisticValue value="86,420" prefix="$" />
      </Statistic>
      <Statistic className="w-56">
        <StatisticHeader>
          <StatisticLabel>錯誤率</StatisticLabel>
          <StatisticTrend direction="down" value="+0.4%" icon />
        </StatisticHeader>
        <StatisticValue value="1.8" suffix="%" />
      </Statistic>
    </div>
  ),
};

/** 圖示放在標頭左邊，給一眼分類用。 */
export const WithIcon: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <Statistic className="w-64">
      <StatisticHeader>
        <StatisticIcon>
          <Users aria-hidden="true" />
        </StatisticIcon>
        <StatisticLabel>團隊成員</StatisticLabel>
      </StatisticHeader>
      <StatisticValue value="48" />
    </Statistic>
  ),
};

/** 走勢線補的是「怎麼走到這個數字的」。沒有這條線，一個數字看不出好壞。 */
export const WithSparkline: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <Statistic variant="gradient" className="w-64">
      <StatisticHeader>
        <StatisticIcon>
          <Activity aria-hidden="true" />
        </StatisticIcon>
        <StatisticLabel>每秒請求數</StatisticLabel>
        <StatisticTrend direction="up" value="+8.1%" />
      </StatisticHeader>
      <StatisticValue value="1,042" />
      <StatisticSparkline data={SERIES} />
    </Statistic>
  ),
};

/** 儀表板上的一排。四格寬度一致，數字才會在同一條基線上。 */
export const Dashboard: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {[
        { label: "部署次數", value: "128", trend: "+6", dir: "up" as const },
        { label: "平均延遲", value: "84", suffix: " ms", trend: "-12 ms", dir: "up" as const },
        { label: "錯誤率", value: "1.8", suffix: "%", trend: "+0.4%", dir: "down" as const },
        { label: "本月支出", value: "1,186", prefix: "$", trend: "-3.2%", dir: "up" as const },
      ].map((cell) => (
        <Statistic key={cell.label}>
          <StatisticHeader>
            <StatisticLabel>{cell.label}</StatisticLabel>
            <StatisticTrend direction={cell.dir} value={cell.trend} />
          </StatisticHeader>
          <StatisticValue value={cell.value} prefix={cell.prefix} suffix={cell.suffix} />
        </Statistic>
      ))}
    </div>
  ),
};
