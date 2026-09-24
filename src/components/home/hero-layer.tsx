"use client";

import { m, useReducedMotion, useScroll, useTransform } from "framer-motion";

/* Hero 的分層視差。
 *
 * 第一版只把背後那團光拿去做視差，結果是「技術上有動、看起來什麼都沒發生」。量出
 * 來的原因有兩個：
 *
 * 1. 行程大半發生在看不到的時候。hero 只有 373 高，捲到 300 它已經幾乎離開畫面，
 *    而那時候光才走了它 600px 行程裡的 110
 * 2. 那團光沒有邊緣。40px 模糊、峰值只比底色亮 35～49 階、鋪在 1061×398 上 —— 它
 *    是一片沒有輪廓的霧，而視差是靠「有邊的東西相對移動」被感知的
 *
 * 所以改成：行程收到 400（貼著 hero 的實際高度），而且真正拿來演視差的是有硬邊的
 * 那一層 —— 標題與按鈕。背景落後得比前景多，看起來才像它在更後面。
 *
 * useTransform 產生的是 style 不是 animation，globals.css 那個 reduced-motion 總
 * 開關管不到它，所以這裡自己讀一次。 */

/** 視差的行程。hero 量到 373 高，取 400 —— 動作在它還看得到的時候走完。 */
const RANGE = 400;

export interface HeroLayerProps {
  /** 捲到 RANGE 時落後頁面幾 px。數字越大＝看起來離讀者越遠。 */
  lag: number;
  /** 起點與終點的濃度。style 的 opacity 會蓋掉 class 上的 opacity-*，所以起點要
   *  自己帶著。 */
  fadeFrom?: number;
  fadeTo: number;
  scaleTo?: number;
  className?: string;
  children: React.ReactNode;
}

export function HeroLayer({
  lag,
  fadeFrom = 1,
  fadeTo,
  scaleTo = 1,
  className,
  children,
}: HeroLayerProps) {
  const reduced = useReducedMotion();
  const { scrollY } = useScroll();

  const y = useTransform(scrollY, [0, RANGE], [0, lag]);
  // 淡出比位移晚開始（RANGE 的 35% 之後）。同步淡的話，只往下捲一點想讀完那段
  // 說明文字，標題就已經暗了一截 —— 那不是效果，那是干擾。
  const opacity = useTransform(scrollY, [RANGE * 0.35, RANGE], [fadeFrom, fadeTo]);
  const scale = useTransform(scrollY, [0, RANGE], [1, scaleTo]);

  if (reduced) {
    return (
      <div className={className} style={{ opacity: fadeFrom }}>
        {children}
      </div>
    );
  }

  return (
    <m.div className={className} style={{ y, opacity, scale }}>
      {children}
    </m.div>
  );
}
