"use client";

import * as React from "react";
import { Bar, BarChart, XAxis, YAxis } from "recharts";
import { ChartContainer, type ChartConfig } from "@/registry/syncai/ui/chart";

/* --------------------------------------------------------------------------
 * Card 頁「Statistics」那張卡裡的長條圖。
 *
 * 之所以是一個獨立的 client 檔：Card 頁本身是 server component，而 recharts 的
 * BarChart / Bar / XAxis 都沒有 "use client"，直接 import 會在 server 端炸掉。
 * 把圖表單獨切出來，Card 頁就不必整頁轉成 client。
 *
 * 幾何是照檔案（524:253）來的，不是 recharts 的預設：
 *  - 檔案裡第一根 bar 的中心距離繪圖區左緣 33.5，五根平均分佈到右緣。recharts 的
 *    類別軸是 band scale，第一根一定落在 (區寬/5)/2 = 92.6 —— 差了將近 60px。
 *    XAxis 的 padding 可以吃負值，把 band 的範圍往兩側撐開，算出來是 -73.4：
 *      中心 = a + (i+0.5)(b-a)/5，要 a+0.1(b-a)=33.5、a+0.9(b-a)=892.5
 *      → b-a = 1073.75，a = -73.4，padding 兩側各 -73.4（與繪圖區寬度無關的比例，
 *        所以這裡用百分比寫不了，只能給 px；卡片寬度變動時第一根會跟著偏，這是
 *        band scale 換來資料驅動的代價）。
 *  - Y 軸的定義域鎖成 0–118（141 減掉標籤那一條的 23），單位因此就是 px，
 *    barData 可以原樣沿用檔案量到的高度。
 *  - 漸層是這張卡自己的（--brand-syncrobotic 撐到 63.043% 再開向 --brand-active），
 *    不是 Chart 頁那條 20% 的；那是另一組圖表的刻意調整。
 * ------------------------------------------------------------------------- */

export type CardBar = { label: string; height: number };

const config = {
  height: { label: "Value", color: "var(--brand-syncrobotic)" },
} satisfies ChartConfig;

/** 標籤那一條：文字 15 + tickMargin 8。 */
const AXIS_HEIGHT = 23;
/** 內容區 173 減上下內距 16 剩 141，再扣掉標籤那一條就是 bar 真正站的高度。
 *  Y 軸的上界就設成它，資料的單位因此是 px —— barData 可以沿用檔案量到的值。 */
const PLOT_HEIGHT = 141 - AXIS_HEIGHT;
/** 檔案裡第一根 bar 的中心距離繪圖區左緣的距離（也是 67 寬欄位的一半）。 */
const FIRST_CENTER = 33.5;

/* padding 只能給 px，而要維持的是「不管多寬，第一根都在 33.5」：
     band 範圍 = [p, W-p]，第一根中心 = p + 0.1(W-2p) = 0.8p + 0.1W
     要它等於 33.5 → p = (33.5 - 0.1W) / 0.8
   所以 p 會跟著寬度走，不能寫死。寫死 -73.4 在 926 寬時是對的，但 390 的畫面上
   繪圖區只剩 230，第一根會被推到 -36，整根掉到卡片外面。 */
function edgePull(width: number) {
  return (FIRST_CENTER - width / 10) / 0.8;
}

/** 量外框的寬度 —— ChartContainer 裡面是 ResponsiveContainer，拿不到它算出來的
 *  尺寸，所以自己觀察一次。 */
function useWidth() {
  const ref = React.useRef<HTMLDivElement>(null);
  const [width, setWidth] = React.useState(0);
  React.useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, width] as const;
}

export function CardBarChart({ data, id }: { data: CardBar[]; id: string }) {
  const [ref, width] = useWidth();

  return (
    <div ref={ref} className="h-full w-full">
      <ChartContainer config={config} className="h-full w-full">
        <BarChart data={data} margin={{ top: 0, right: 0, left: 0, bottom: 0 }} barCategoryGap={0}>
          <defs>
            <linearGradient id={`${id}-bar`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="63.043%" stopColor="var(--brand-syncrobotic)" />
              <stop offset="100%" stopColor="var(--brand-active)" />
            </linearGradient>
          </defs>
          <XAxis
            dataKey="label"
            padding={{ left: edgePull(width), right: edgePull(width) }}
            tickLine={false}
            axisLine={false}
            tickMargin={8}
            height={AXIS_HEIGHT}
            tick={{ fill: "var(--cd-bar-label)", fontSize: 10 }}
          />
          <YAxis hide domain={[0, PLOT_HEIGHT]} />
          <Bar dataKey="height" fill={`url(#${id}-bar)`} radius={[2, 2, 0, 0]} maxBarSize={24} isAnimationActive={false} />
        </BarChart>
      </ChartContainer>
    </div>
  );
}
