import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  XAxis,
  YAxis,
} from "recharts";

import {
  ChartContainer,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "./chart";

/* ---------------------------------------------------------------------------
 * Chart 是 Recharts 的一層包裝，負責三件事：把 config 裡的顏色變成 CSS 變數
 * （所以序列可以寫 `var(--color-user)`）、提供跟系統一致的提示框與圖例、以及讓
 * 整張圖跟著主題與品牌翻。
 *
 * 圖表本身仍然是 Recharts 的元素 —— 這裡不再包一層「LineChart 元件」，因為那會
 * 把 Recharts 的能力關掉一大半，而圖表的需求幾乎每次都不一樣。
 *
 * `config` 的 key 要跟 `dataKey` 對得起來，提示框與圖例才知道該顯示哪個標籤。
 * ------------------------------------------------------------------------- */

const TREND = [
  { x: "一月", user: 186, system: 80 },
  { x: "二月", user: 305, system: 200 },
  { x: "三月", user: 237, system: 120 },
  { x: "四月", user: 273, system: 190 },
  { x: "五月", user: 209, system: 130 },
  { x: "六月", user: 324, system: 240 },
];

const SHARE = [
  { name: "推論", value: 48 },
  { name: "訓練", value: 27 },
  { name: "儲存", value: 15 },
  { name: "其他", value: 10 },
];

const CONFIG = {
  user: { label: "使用者", color: "var(--chart-1)" },
  system: { label: "系統", color: "var(--chart-2)" },
} satisfies ChartConfig;

const meta = {
  title: "資料展示/Chart",
  component: ChartContainer,
  tags: ["autodocs"],
  parameters: { layout: "padded" },
  /* ChartContainer 的 config 與 children 都是必填，所以 meta 這層就要給一組 ——
     下面每一則 story 都自己 render，args 只是讓型別成立的底。 */
  args: {
    config: CONFIG,
    children: (
      <LineChart data={TREND}>
        <Line type="monotone" dataKey="user" stroke="var(--color-user)" strokeWidth={2} dot={false} />
      </LineChart>
    ),
  },
  argTypes: {
    config: { control: false },
    children: { control: false },
  },
} satisfies Meta<typeof ChartContainer>;

export default meta;
type Story = StoryObj<typeof meta>;

/* 名字尾端的底線是因為 Recharts 的元件就叫 Line / Area / Bar / Pie —— 同一支
   檔案裡不能有兩個同名的匯出。Storybook 會自己把尾底線去掉，側邊欄上看到的仍
   然是 Line。 */

/** 折線。看趨勢用，點之間的連線本身就是在說「這是連續的」。 */
export const Line_: Story = {
  render: () => (
    <div className="h-64 w-[36rem]">
      <ChartContainer config={CONFIG} className="h-full">
        <LineChart data={TREND} margin={{ top: 8, right: 24, left: 24, bottom: 0 }}>
          <CartesianGrid vertical={false} />
          <XAxis dataKey="x" tickLine={false} axisLine={false} />
          <ChartTooltip content={<ChartTooltipContent />} />
          <Line type="monotone" dataKey="user" stroke="var(--color-user)" strokeWidth={2} dot={false} />
          <Line type="monotone" dataKey="system" stroke="var(--color-system)" strokeWidth={2} dot={false} />
          <Legend content={<ChartLegendContent />} />
        </LineChart>
      </ChartContainer>
    </div>
  ),
};

/** 面積。強調「累積了多少」，所以填色一定要夠淡，不然兩條疊起來會看不見下面那條。 */
export const Area_: Story = {
  render: () => (
    <div className="h-64 w-[36rem]">
      <ChartContainer config={CONFIG} className="h-full">
        <AreaChart data={TREND} margin={{ top: 8, right: 24, left: 24, bottom: 0 }}>
          <CartesianGrid vertical={false} />
          <XAxis dataKey="x" tickLine={false} axisLine={false} />
          <ChartTooltip content={<ChartTooltipContent />} />
          <Area
            type="monotone"
            dataKey="user"
            stroke="var(--color-user)"
            fill="var(--color-user)"
            fillOpacity={0.15}
          />
          <Area
            type="monotone"
            dataKey="system"
            stroke="var(--color-system)"
            fill="var(--color-system)"
            fillOpacity={0.15}
          />
          <Legend content={<ChartLegendContent />} />
        </AreaChart>
      </ChartContainer>
    </div>
  ),
};

/** 長條。比較各自獨立的幾個值用，軸一定要從零開始，不然高度比例會騙人。 */
export const Bar_: Story = {
  render: () => (
    <div className="h-64 w-[36rem]">
      <ChartContainer config={CONFIG} className="h-full">
        <BarChart data={TREND} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
          <CartesianGrid vertical={false} />
          <XAxis dataKey="x" tickLine={false} axisLine={false} />
          <YAxis tickLine={false} axisLine={false} width={40} />
          <ChartTooltip content={<ChartTooltipContent />} />
          <Bar dataKey="user" fill="var(--color-user)" radius={[4, 4, 0, 0]} maxBarSize={28} />
        </BarChart>
      </ChartContainer>
    </div>
  ),
};

/** 堆疊：兩條 `Bar` 共用同一個 `stackId`。少了它就會變成並排。 */
export const StackedBar: Story = {
  render: () => (
    <div className="h-64 w-[36rem]">
      <ChartContainer config={CONFIG} className="h-full">
        <BarChart data={TREND} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
          <CartesianGrid vertical={false} />
          <XAxis dataKey="x" tickLine={false} axisLine={false} />
          <ChartTooltip content={<ChartTooltipContent />} />
          <Bar dataKey="user" stackId="stack" fill="var(--color-user)" maxBarSize={28} />
          <Bar
            dataKey="system"
            stackId="stack"
            fill="var(--color-system)"
            radius={[4, 4, 0, 0]}
            maxBarSize={28}
          />
          <Legend content={<ChartLegendContent />} />
        </BarChart>
      </ChartContainer>
    </div>
  ),
};

/** 圓餅只適合「幾個部分加起來是一個整體」，而且超過五六塊就該換成長條。 */
export const Pie_: Story = {
  render: () => {
    const config = Object.fromEntries(
      SHARE.map((slice, index) => [
        slice.name,
        { label: slice.name, color: `var(--chart-${index + 1})` },
      ]),
    ) satisfies ChartConfig;

    return (
      <div className="h-64 w-[36rem]">
        <ChartContainer config={config} className="h-full">
          <PieChart>
            <ChartTooltip content={<ChartTooltipContent nameKey="name" />} />
            <Pie data={SHARE} dataKey="value" nameKey="name" innerRadius={48} outerRadius={80}>
              {SHARE.map((slice, index) => (
                <Cell key={slice.name} fill={`var(--chart-${index + 1})`} />
              ))}
            </Pie>
            <Legend content={<ChartLegendContent nameKey="name" />} />
          </PieChart>
        </ChartContainer>
      </div>
    );
  },
};

/* ----------------------------- 提示框 ----------------------------- */

/** 提示框的指示符有三種：點、線、虛線。線條圖配線、長條圖配點比較不會搶。 */
export const TooltipIndicators: Story = {
  render: () => (
    <div className="flex flex-col gap-6">
      {(["dot", "line", "dashed"] as const).map((indicator) => (
        <div key={indicator} className="h-40 w-[36rem]">
          <ChartContainer config={CONFIG} className="h-full">
            <LineChart data={TREND} margin={{ top: 8, right: 24, left: 24, bottom: 0 }}>
              <CartesianGrid vertical={false} />
              <XAxis dataKey="x" tickLine={false} axisLine={false} />
              <ChartTooltip content={<ChartTooltipContent indicator={indicator} />} />
              <Line type="monotone" dataKey="user" stroke="var(--color-user)" strokeWidth={2} dot={false} />
            </LineChart>
          </ChartContainer>
        </div>
      ))}
    </div>
  ),
};
