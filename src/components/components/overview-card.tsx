"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import { CardActive } from "@/components/components/card-active";
import { Reveal } from "@/components/motion/reveal";
import { cn } from "@/lib/utils";

/* ---------------------------------------------------------------------------
 * 總覽頁的一張卡片。
 *
 * 看起來只是「一張可以點的卡」，但它不能寫成 <a> 包住全部 —— 預覽裡放的是真的
 * 元件，裡面有真的 <button>，而互動元素不能巢在連結裡。更要緊的是指標：連結蓋
 * 在元件上面的話，元件永遠收不到 :hover，卡片就只是一張靜態圖。
 *
 * 所以連結是一層鋪滿整張卡的透明層，壓在預覽底下（z-0 對 z-10）：
 *   · 指標移到預覽上 → 碰到的是元件本身，它自己的 hover / active 樣式就會亮起來。
 *     這裡沒有重寫任何一條 hover 樣式，亮的是元件自己的那一條，所以不會走鐘。
 *   · 點下去 → 捕捉階段先攔下來，一律當成「我要看這個元件」，導到它的頁面。
 *     不攔的話點 Switch 會變成切開關，而這裡不是讓人改設定的地方。
 *   · 點預覽以外的地方 → 就是那層連結，原生的中鍵開新分頁、右鍵選單都還在。
 *
 * 鍵盤只停在那層連結上。預覽整段 aria-hidden，裡面的控制項一律拔掉 tab 順序
 * —— 44 張卡各帶兩三個可聚焦的東西，等於要按九十幾次 Tab 才走得完一頁；而且
 * aria-hidden 裡面藏著可聚焦的元素本身就是個無障礙錯誤。
 * ------------------------------------------------------------------------- */

const FOCUSABLE = 'a,button,input,select,textarea,summary,[contenteditable],[tabindex]:not([tabindex="-1"])';

export function OverviewCard({
  label,
  href,
  preview,
  caption,
  layout = "track",
  heightClass,
  index = 0,
}: {
  /** 卡片底下的名字，也是它的可及名稱。 */
  label: string;
  href: string;
  /** 卡片中央那一塊。由呼叫端給，所以元件總覽與 Patterns 總覽共用同一張卡。 */
  preview: React.ReactNode;
  /** 名字底下的第二行，Patterns 用來放中文名。 */
  caption?: string;
  /** `track` 是橫向捲軌裡的一張（固定寬、吸附邊界）；`grid` 是格線裡的一格，
   *  寬度交給格子決定。兩者只差在外框怎麼量，卡片裡面完全一樣。 */
  layout?: "track" | "grid";
  /** 覆寫卡片高度。Templates 放的是整頁的縮圖，需要接近頁面的比例，不是
   *  元件那種一格一物的矮卡。 */
  heightClass?: string;
  index?: number;
}) {
  const router = useRouter();
  // 指標或鍵盤焦點停在這張卡上。透過 context 交給預覽，讓會動的那幾個元件動起來
  // —— 動的是元件自己的 prop（開關被打開、進度被推高），不是另外畫一套動畫。
  const [active, setActive] = React.useState(false);
  const previewRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    const el = previewRef.current;
    if (!el) return;
    // Radix 的零件掛載後會自己補 tabIndex（Select 的 trigger、Tabs 的每一顆），
    // 一次性清掉會被它們加回來，所以要盯著。但這個 observer 監看的正是自己要改
    // 的那個屬性：寫入就算值沒變也會再觸發一次回呼，所以兩件事都要做 —— 寫之前
    // 先確認真的需要寫，而且寫的時候把 observer 收起來。少做任何一件都會變成
    // 無窮迴圈，而且是把主執行緒卡死那種，整頁都不會動。
    const observer = new MutationObserver(() => drop());
    const watch = () => observer.observe(el, { childList: true, subtree: true, attributeFilter: ["tabindex"] });
    function drop() {
      observer.disconnect();
      for (const node of el!.querySelectorAll<HTMLElement>(FOCUSABLE)) {
        if (node.tabIndex !== -1) node.tabIndex = -1;
      }
      watch();
    }
    drop();
    return () => observer.disconnect();
  }, []);

  return (
    // 一張一張浮上來，而不是整排同時出現。延遲到第九張就封頂，不然一排十二張
    // 的尾巴要等半秒才看得到，那不是節奏，是延遲。
    <Reveal className={layout === "track" ? "shrink-0 snap-start" : undefined} delay={Math.min(index, 8) * 0.04}>
    <div
      onPointerEnter={() => setActive(true)}
      onPointerLeave={() => setActive(false)}
      // 鍵盤走到這張卡時也要活起來，不然只有滑鼠使用者看得到。
      onFocusCapture={() => setActive(true)}
      onBlurCapture={() => setActive(false)}
      className={cn(
        // 多一行說明就多一行的高度。不這麼做的話，預覽區會被那一行吃掉 12px，
        // 而卡片的尺寸是固定的 —— 被吃掉的部分只會變成裁切。
        heightClass ?? (caption ? "h-52" : "h-48"),
        layout === "track" ? "w-56" : "w-full",
        "group/card relative flex flex-col overflow-hidden rounded-xl",
        "border border-(--fc-hairline) bg-(--bg-surface)",
        "shadow-[0_1px_2px_0_rgba(0,0,0,0.06)]",
        // translate 在 Tailwind v4 是自己的屬性，不在 transform 底下 —— 過渡
        // 名單裡寫 transform 的話這個上浮永遠是瞬間完成的。
        "transition-[translate,border-color,box-shadow] duration-200 ease-standard",
        "hover:-translate-y-1 hover:border-(--fc-brand-ink)/40",
        "hover:shadow-[0_8px_16px_-6px_rgba(0,0,0,0.12)]",
        "motion-reduce:transition-none motion-reduce:hover:translate-y-0",
        // 焦點環畫在卡片上，不是畫在那層看不見的連結上。
        "has-[a:focus-visible]:ring-[3px] has-[a:focus-visible]:ring-ring/50",
      )}
    >
      {/* 鋪滿整張卡的連結，壓在預覽底下。卡片的可及名稱就是元件名。 */}
      <Link href={href} className="absolute inset-0 z-0 rounded-xl outline-none">
        <span className="sr-only">{label}</span>
      </Link>

      {/* 上半：元件本身，疊在連結上面，所以它收得到指標。 */}
      <div
        ref={previewRef}
        aria-hidden="true"
        // 捕捉階段：在元件自己的 onClick 之前就接手，所以點 Switch 不會切開關、
        // 點 Select 不會展開選單，一律是「帶我去這個元件的頁面」。
        onClickCapture={(event) => {
          event.preventDefault();
          event.stopPropagation();
          router.push(href);
        }}
        className="relative z-10 flex flex-1 items-center justify-center overflow-hidden p-3 select-none"
      >
        <CardActive.Provider value={active}>{preview}</CardActive.Provider>
      </div>

      {/* 下半：英文名。一條細線把它和預覽分開，否則元件自己的邊框會跟名字黏成
          一塊，看起來像元件的一部分。 */}
      {/* 不給它 position —— 有定位的連結層會畫在沒有定位的內容上面，所以這一條
          仍然是可以點的。加上 relative 的話它會蓋過連結，整條名字就變成死區。 */}
      <div className="flex min-w-0 flex-col border-t border-(--fc-hairline) px-4 py-2.5">
        <span className="truncate font-sans text-sm font-medium text-(--text-secondary)">{label}</span>
        {caption ? (
          <span className="truncate font-sans text-xs text-(--text-secondary)/70">{caption}</span>
        ) : null}
      </div>
    </div>
    </Reveal>
  );
}
