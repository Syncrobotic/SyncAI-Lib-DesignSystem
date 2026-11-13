import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "./accordion";

/* ---------------------------------------------------------------------------
 * Accordion 把一段內容收起來，需要的人自己打開。它適合「大部分人不需要讀」的東
 * 西 —— 進階設定、常見問答。重要的內容收起來只會沒人看到。
 *
 * `type` 是 Radix 的：single 一次只開一個，multiple 可以同時開好幾個。single
 * 要搭配 `collapsible` 才能把唯一開著的那個也關掉。
 *
 * 兩種外殼：boxed 每一塊自己一個殼（Figma 的矩陣就是這個），divided 把殼拿掉、
 * 改用一條細線分隔 —— 給已經在一張卡或側欄裡、外面那層框已經有人畫了的情況。
 * ------------------------------------------------------------------------- */

const QA = [
  {
    value: "billing",
    question: "費用怎麼計算？",
    answer: "依照節點數與實際執行時間計費，每分鐘結算一次，未滿一分鐘以一分鐘計。",
  },
  {
    value: "region",
    question: "可以跨區部署嗎？",
    answer: "可以。同一個服務最多同時部署到三個區域，流量會由最近的節點接手。",
  },
  {
    value: "sla",
    question: "服務水準如何？",
    answer: "Enterprise 方案提供 99.95% 的可用性保證，未達標的部分以點數退還。",
  },
];

const meta = {
  title: "資料展示/Accordion",
  component: Accordion,
  tags: ["autodocs"],
  parameters: { layout: "padded" },
  /* Radix 的 Root 要求一定要給 `type`，所以 meta 這層先給一組底；下面自己
     render 的 story 用的是它們各自寫的值。 */
  args: { type: "single", collapsible: true },
  argTypes: {
    variant: {
      control: "inline-radio",
      options: ["boxed", "divided"],
      description: "boxed 每塊一個殼；divided 只用細線分隔。",
    },
    type: { control: "inline-radio", options: ["single", "multiple"] },
    collapsible: {
      control: "boolean",
      description: "single 專用：允許把唯一開著的那一個也關掉。",
    },
  },
} satisfies Meta<typeof Accordion>;

export default meta;
type Story = StoryObj<typeof meta>;

/** 預設型態：一次開一個。 */
export const Playground: Story = {
  args: { defaultValue: "billing" },
  render: (args) => (
    <div className="w-[32rem]">
      <Accordion {...args}>
        {QA.map((item) => (
          <AccordionItem key={item.value} value={item.value}>
            <AccordionTrigger>{item.question}</AccordionTrigger>
            <AccordionContent>{item.answer}</AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </div>
  ),
};

/* ----------------------------- 外殼 ----------------------------- */

/** 兩種外殼並排。divided 刻意安靜，因為它外面通常已經有一個框了。 */
export const Variants: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="flex flex-col gap-8 lg:flex-row">
      {(["boxed", "divided"] as const).map((variant) => (
        <div key={variant} className="flex w-96 flex-col gap-2">
          <span className="font-sans text-xs text-(--text-secondary)">{variant}</span>
          <Accordion type="single" collapsible defaultValue={`${variant}-billing`} variant={variant}>
            {/* 兩組並排時，value 要帶上 variant —— 展開的面板是 role="region"，
                兩個同名的 region 在 landmark 清單上分不出來。 */}
            {QA.slice(0, 2).map((item) => (
              <AccordionItem key={item.value} value={`${variant}-${item.value}`}>
                <AccordionTrigger>{`${item.question}（${variant}）`}</AccordionTrigger>
                <AccordionContent>{item.answer}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      ))}
    </div>
  ),
};

/* ----------------------------- 圖示 ----------------------------- */

/** 加號／減號是 Figma 的畫法；箭頭那一版在打開時翻過來。 */
export const Icons: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="flex w-[32rem] flex-col gap-6">
      <Accordion type="single" collapsible defaultValue="a">
        <AccordionItem value="a">
          <AccordionTrigger icon="plus">加號／減號</AccordionTrigger>
          <AccordionContent>Figma 的矩陣畫的是這一個。</AccordionContent>
        </AccordionItem>
      </Accordion>

      <Accordion type="single" collapsible defaultValue="b">
        <AccordionItem value="b">
          <AccordionTrigger icon="chevron">箭頭</AccordionTrigger>
          <AccordionContent>打開時翻過來。</AccordionContent>
        </AccordionItem>
      </Accordion>
    </div>
  ),
};

/**
 * 圖示放在標籤前面時，所有的圖示會排成一欄，眼睛可以直接往下掃 —— 不用讀字就
 * 數得出有幾個是開著的。窄的或巢狀的清單適合這樣排。
 */
export const IconAtStart: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="w-80">
      <Accordion type="multiple" defaultValue={["billing"]} variant="divided">
        {QA.map((item) => (
          <AccordionItem key={item.value} value={item.value}>
            <AccordionTrigger iconSide="start" icon="chevron">
              {item.question}
            </AccordionTrigger>
            <AccordionContent>{item.answer}</AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </div>
  ),
};

/* ----------------------------- 行為 ----------------------------- */

/** multiple：可以同時開好幾個。內容需要互相對照時用這個。 */
export const Multiple: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="w-[32rem]">
      <Accordion type="multiple" defaultValue={["billing", "sla"]}>
        {QA.map((item) => (
          <AccordionItem key={item.value} value={item.value}>
            <AccordionTrigger>{item.question}</AccordionTrigger>
            <AccordionContent>{item.answer}</AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </div>
  ),
};

/** 單一項目可以停用 —— 例如那一段還沒寫好。 */
export const DisabledItem: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="w-[32rem]">
      <Accordion type="single" collapsible defaultValue="billing">
        <AccordionItem value="billing">
          <AccordionTrigger>{QA[0].question}</AccordionTrigger>
          <AccordionContent>{QA[0].answer}</AccordionContent>
        </AccordionItem>
        <AccordionItem value="soon" disabled>
          <AccordionTrigger>資料落地規範（整理中）</AccordionTrigger>
          <AccordionContent>尚未提供。</AccordionContent>
        </AccordionItem>
      </Accordion>
    </div>
  ),
};
