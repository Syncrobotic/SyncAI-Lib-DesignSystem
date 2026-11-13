import * as React from "react";
import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { Badge } from "./badge";
import { Checkbox } from "./checkbox";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from "./table";

/* ---------------------------------------------------------------------------
 * Table 是會被逐列讀、逐欄比的資料。要排序、篩選、分頁那一整套的是 Data Grid；
 * 這裡是比較素的那一個，版面由呼叫端自己排。
 *
 * 幾個預設值值得記住：
 *   bordered  外面那層圓角卡殼，預設沒有
 *   striped   隔列上色，欄位多的寬表才需要
 *   compact   行高從 46 收到 40
 *
 * 數字欄一律靠右（`align="right"`）。數字靠左時，位數不同的值對不齊，看起來就
 * 像大小關係跟實際相反。
 * ------------------------------------------------------------------------- */

const ROWS = [
  { id: "dep-91", service: "排程器", region: "台北", status: "執行中", cost: 128.4 },
  { id: "dep-88", service: "推論 API", region: "東京", status: "執行中", cost: 1042.0 },
  { id: "dep-74", service: "批次匯出", region: "新加坡", status: "已停止", cost: 16.2 },
];

const meta = {
  title: "資料展示/Table",
  component: Table,
  tags: ["autodocs"],
  parameters: { layout: "padded" },
  argTypes: {
    bordered: { control: "boolean", description: "外面那層圓角卡殼。" },
  },
} satisfies Meta<typeof Table>;

export default meta;
type Story = StoryObj<typeof meta>;

/** 預設型態。數字欄靠右。 */
export const Playground: Story = {
  args: { bordered: true },
  render: (args) => (
    <Table {...args}>
      <TableHeader>
        <TableRow>
          <TableHead>服務</TableHead>
          <TableHead>區域</TableHead>
          <TableHead>狀態</TableHead>
          <TableHead align="right">本月費用</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {ROWS.map((row) => (
          <TableRow key={row.id}>
            <TableCell>{row.service}</TableCell>
            <TableCell>{row.region}</TableCell>
            <TableCell>
              <Badge tone="soft" size="sm" variant={row.status === "執行中" ? "success" : "info"}>
                {row.status}
              </Badge>
            </TableCell>
            <TableCell align="right">${row.cost.toFixed(2)}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  ),
};

/* ----------------------------- 密度與斑馬紋 ----------------------------- */

/** compact 要頭尾一起給：TableHead 跟 TableCell 各有自己的那一個。 */
export const Compact: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <Table bordered>
      <TableHeader>
        <TableRow>
          <TableHead compact>服務</TableHead>
          <TableHead compact align="right">
            本月費用
          </TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {ROWS.map((row) => (
          <TableRow key={row.id}>
            <TableCell compact>{row.service}</TableCell>
            <TableCell compact align="right">
              ${row.cost.toFixed(2)}
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  ),
};

/** 隔列上色是給寬表用的 —— 欄位少的時候只是多了噪點。 */
export const Striped: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <Table bordered>
      <TableHeader>
        <TableRow>
          <TableHead>服務</TableHead>
          <TableHead>區域</TableHead>
          <TableHead>狀態</TableHead>
          <TableHead align="right">本月費用</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody striped>
        {ROWS.map((row) => (
          <TableRow key={row.id}>
            <TableCell>{row.service}</TableCell>
            <TableCell>{row.region}</TableCell>
            <TableCell>{row.status}</TableCell>
            <TableCell align="right">${row.cost.toFixed(2)}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  ),
};

/* ----------------------------- 排序與選取 ----------------------------- */

/**
 * 排序的狀態是傳進來的，元件自己不排 —— 真實的資料多半在伺服器那邊排。`aria-sort`
 * 會跟著 `sorted` 一起寫好，所以讀螢幕的人聽得到目前是哪一欄在排。
 */
export const Sortable: Story = {
  parameters: { controls: { disable: true } },
  render: () => {
    const [dir, setDir] = React.useState<"asc" | "desc">("desc");
    const sorted = [...ROWS].sort((a, b) => (dir === "asc" ? a.cost - b.cost : b.cost - a.cost));

    return (
      <Table bordered>
        <TableHeader>
          <TableRow>
            <TableHead>服務</TableHead>
            <TableHead
              align="right"
              sortable
              sorted={dir}
              onSort={() => setDir(dir === "asc" ? "desc" : "asc")}
            >
              本月費用
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {sorted.map((row) => (
            <TableRow key={row.id}>
              <TableCell>{row.service}</TableCell>
              <TableCell align="right">${row.cost.toFixed(2)}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    );
  },
};

/** 被選到的列會上色，而且滑過時維持同一個底 —— 不然選取狀態會在滑過時消失。 */
export const Selectable: Story = {
  parameters: { controls: { disable: true } },
  render: () => {
    const [picked, setPicked] = React.useState<string[]>(["dep-88"]);

    return (
      <Table bordered>
        <TableHeader>
          <TableRow>
            {/* 表頭不能是空的 —— 勾選框那一欄也要有名字，只是不必看得見。 */}
            <TableHead className="w-12">
              <span className="sr-only">選取</span>
            </TableHead>
            <TableHead>服務</TableHead>
            <TableHead align="right">本月費用</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {ROWS.map((row) => (
            <TableRow key={row.id} selected={picked.includes(row.id)}>
              <TableCell>
                <Checkbox
                  aria-label={`選取 ${row.service}`}
                  checked={picked.includes(row.id)}
                  onCheckedChange={(next) =>
                    setPicked((rest) =>
                      next ? [...rest, row.id] : rest.filter((id) => id !== row.id),
                    )
                  }
                />
              </TableCell>
              <TableCell>{row.service}</TableCell>
              <TableCell align="right">${row.cost.toFixed(2)}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    );
  },
};

/* ----------------------------- 頭尾 ----------------------------- */

/** 合計放 `TableFooter`，不要當成最後一列資料 —— 排序時它不該跟著動。 */
export const WithFooterAndCaption: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <Table bordered>
      <TableCaption>2026 年 3 月的用量，含稅。</TableCaption>
      <TableHeader>
        <TableRow>
          <TableHead>服務</TableHead>
          <TableHead align="right">本月費用</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {ROWS.map((row) => (
          <TableRow key={row.id}>
            <TableCell>{row.service}</TableCell>
            <TableCell align="right">${row.cost.toFixed(2)}</TableCell>
          </TableRow>
        ))}
      </TableBody>
      <TableFooter>
        <TableRow>
          <TableCell>合計</TableCell>
          <TableCell align="right">
            ${ROWS.reduce((sum, row) => sum + row.cost, 0).toFixed(2)}
          </TableCell>
        </TableRow>
      </TableFooter>
    </Table>
  ),
};
