import { variantCount } from "@/components/components/component-stats";
import { cn } from "@/lib/utils";

/* ---------------------------------------------------------------------------
 * 一個元件提供幾種變體。側邊欄與總覽頁共用這一顆 —— 兩邊各寫一份的話，調了一邊
 * 的顏色或字級，另一邊就開始長得不一樣。
 *
 * 給它一個底，是為了跟旁邊的收合箭頭分開：有容器的讀作資料，光禿禿的記號讀作
 * 可以按的控制項。底色取自文字本身而不是固定的 token —— 選取中的那一列有自己的
 * 底，用固定色的話藥丸會在那一列不見（亮色量出來 1.03）。current/10 則不管底下
 * 是什麼都相對加深一階，量出來 1.15 到 1.20。
 *
 * 墨維持滿版。85% 疊在這個底上，亮色是 4.49，差 0.01 過不了 AA。
 * ------------------------------------------------------------------------- */

export function VariantCount({
  item,
  className,
}: {
  item: { slug: string; source?: string };
  className?: string;
}) {
  const count = variantCount(item);
  // 沒有變體就不畫。一個 0 要人讀完才知道它等於沒有，而留白已經說完了。
  if (count === 0) return null;

  return (
    <span
      className={cn(
        "shrink-0 rounded-full bg-current/10 px-1.5 py-0.5",
        "font-sans text-[11px] font-normal tabular-nums text-(--text-secondary)",
        className,
      )}
    >
      {count}
      {/* 單獨一個數字在讀屏上沒有意思，補一個看不見的單位。 */}
      <span className="sr-only"> 種變體</span>
    </span>
  );
}
