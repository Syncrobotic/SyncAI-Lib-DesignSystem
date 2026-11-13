import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { MoreHorizontal } from "lucide-react";

import { Badge } from "./badge";
import { Button } from "./button";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardMedia,
  CardRow,
  CardTitle,
} from "./card";

/* ---------------------------------------------------------------------------
 * Card 把一組相關的東西圈成一塊。它是一個容器，不是一個版面 —— 一張卡裡面放兩
 * 件不相關的事，就該是兩張卡。
 *
 * 三種外殼差在「這塊東西浮多高」：flat 貼著頁面，outlined 只有一條框線，
 * elevated 是這套系統的預設（亮色是半透明的面加背後的模糊，深色是一塊不透明的
 * 面板，上面兩層陰影）。
 *
 * `hoverable` 只在整張卡可以點的時候才給。不能點的卡會動，等於騙人。
 * ------------------------------------------------------------------------- */

const meta = {
  title: "資料展示/Card",
  component: Card,
  tags: ["autodocs"],
  parameters: { layout: "padded" },
  argTypes: {
    variant: {
      control: "inline-radio",
      options: ["flat", "outlined", "elevated"],
      description: "外殼。預設 elevated。",
    },
    hoverable: {
      control: "boolean",
      description: "加上滑過的反應。只有整張卡可以點時才給 —— 會動但點不了是騙人。",
    },
  },
} satisfies Meta<typeof Card>;

export default meta;
type Story = StoryObj<typeof meta>;

/** 預設型態：標題、說明、內容、頁尾。 */
export const Playground: Story = {
  render: (args) => (
    <Card {...args} className="w-80">
      <CardHeader>
        <CardTitle>部署完成</CardTitle>
        <CardDescription>v2.4.0 已經在三個節點上線</CardDescription>
      </CardHeader>
      <CardContent>
        <p className="font-sans text-sm text-(--text-secondary)">
          這次改動包含排程器的重試邏輯與兩個圖表的色階。
        </p>
      </CardContent>
      <CardFooter>
        <Button size="sm" variant="secondary">
          查看紀錄
        </Button>
      </CardFooter>
    </Card>
  ),
};

/* ----------------------------- 外殼 ----------------------------- */

export const Variants: Story = {
  parameters: { controls: { exclude: ["variant"] } },
  render: (args) => (
    <div className="flex flex-wrap gap-4">
      {(["flat", "outlined", "elevated"] as const).map((variant) => (
        <Card key={variant} {...args} variant={variant} className="w-56">
          <CardHeader>
            <CardTitle>{variant}</CardTitle>
            <CardDescription>外殼的三種浮法</CardDescription>
          </CardHeader>
        </Card>
      ))}
    </div>
  ),
};

/** 三種外殼各有自己的滑過反應：elevated 浮起來，outlined 換框線色，flat 換底。 */
export const Hoverable: Story = {
  args: { hoverable: true },
  parameters: { controls: { exclude: ["variant", "hoverable"] } },
  render: (args) => (
    <div className="flex flex-wrap gap-4">
      {(["flat", "outlined", "elevated"] as const).map((variant) => (
        <Card key={variant} {...args} variant={variant} className="w-56">
          <CardHeader>
            <CardTitle>{variant}</CardTitle>
            <CardDescription>把滑鼠移上來</CardDescription>
          </CardHeader>
        </Card>
      ))}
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
    pseudo: { hover: ".s-hover" },
  },
  render: () => (
    <div className="flex flex-col gap-6">
      {(["flat", "outlined", "elevated"] as const).map((variant) => (
        <div key={variant} className="flex items-start gap-4">
          <span className="w-20 shrink-0 pt-4 font-sans text-xs text-(--text-secondary)">{variant}</span>
          <Card variant={variant} hoverable className="w-48">
            <CardHeader>
              <CardTitle>Default</CardTitle>
            </CardHeader>
          </Card>
          {/* 三種外殼各有自己的滑過反應：elevated 浮起來、outlined 換框線色、
              flat 換底。 */}
          <Card variant={variant} hoverable className="s-hover w-48">
            <CardHeader>
              <CardTitle>Hover</CardTitle>
            </CardHeader>
          </Card>
        </div>
      ))}
    </div>
  ),
};

/* ----------------------------- 組合 ----------------------------- */

/** `CardAction` 會被推到標題那一列的右邊，不必自己排。 */
export const WithAction: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <Card className="w-80">
      <CardHeader>
        <CardTitle>排程器</CardTitle>
        <CardDescription>每五分鐘檢查一次佇列</CardDescription>
        <CardAction>
          <Button variant="ghost" size="icon" aria-label="更多">
            <MoreHorizontal aria-hidden="true" />
          </Button>
        </CardAction>
      </CardHeader>
      <CardContent>
        <Badge tone="soft" variant="success">
          執行中
        </Badge>
      </CardContent>
    </Card>
  ),
};

/** `CardRow` + `CardMedia` 是橫式的卡：左邊一塊縮圖，右邊是文字。 */
export const WithMedia: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <Card className="w-96">
      <CardRow>
        <CardMedia status="online">
          <div className="size-full bg-[linear-gradient(135deg,#8d80ef,#2d2463)]" />
        </CardMedia>
        <CardHeader className="flex-1">
          <CardTitle>邊緣節點 03</CardTitle>
          <CardDescription>台北 · 最後回報 12 秒前</CardDescription>
        </CardHeader>
      </CardRow>
    </Card>
  ),
};

/** 縮圖角落的狀態點有三種。它是 aria-hidden 的，狀態要另外用文字說一次。 */
export const MediaStatus: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="flex flex-wrap gap-4">
      {(["online", "busy", "offline"] as const).map((status) => (
        <Card key={status} className="w-56">
          <CardRow>
            <CardMedia status={status}>
              <div className="size-full bg-[linear-gradient(135deg,#8d80ef,#2d2463)]" />
            </CardMedia>
            <CardHeader className="flex-1">
              <CardTitle>{status}</CardTitle>
            </CardHeader>
          </CardRow>
        </Card>
      ))}
    </div>
  ),
};
