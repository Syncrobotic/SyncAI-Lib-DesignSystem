"use client";

import * as React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

import { cn } from "@/lib/utils";

/* ---------------------------------------------------------------------------
 * 一條橫向的捲軌。
 *
 * 總覽頁每一個分類都是一條，裝的卡片比軌道寬，多出來的往右捲。捲動停在卡片的
 * 邊界上（snap），所以放開手之後不會停在半張卡上 —— 那是橫向清單最容易讓人
 * 以為「後面沒有了」的狀態。
 *
 * 原生的捲軸在這裡關掉，改用兩顆按鈕。理由不是好看：這條軌道只有一行高，而
 * 捲軸是 10px，等於把卡片下緣切掉一條。按鈕只在真的捲得動的時候出現，捲到底
 * 的那一側會自己失效，所以它同時也是「還有沒有東西」的指示。
 *
 * 不藏任何東西：捲軌本身仍然可以用滑鼠滾輪、觸控板、觸控拖曳，鍵盤 Tab 進去
 * 之後也能用方向鍵 —— 按鈕是多給的，不是唯一的路。
 * ------------------------------------------------------------------------- */

/**
 * 把 CSS 的 cubic-bezier 字串變成可以取值的函式。
 *
 * 只解 x 用二分法，夠用而且短：一次捲動大約三十幀，每幀多算二十次加減法沒有
 * 任何感覺，換到的是曲線跟 CSS 裡那條是同一條。解不出來就退回線性。
 */
function bezier(value: string): (t: number) => number {
  const nums = value.match(/-?[\d.]+/g)?.map(Number);
  if (!nums || nums.length < 4) return (t) => t;
  const [x1, y1, x2, y2] = nums;
  const curve = (a: number, b: number, t: number) =>
    3 * a * (1 - t) ** 2 * t + 3 * b * (1 - t) * t ** 2 + t ** 3;
  return (x) => {
    let low = 0;
    let high = 1;
    for (let i = 0; i < 20; i += 1) {
      const mid = (low + high) / 2;
      if (curve(x1, x2, mid) < x) low = mid;
      else high = mid;
    }
    return curve(y1, y2, (low + high) / 2);
  };
}

export function ScrollTrack({
  /** 給按鈕的無障礙名稱用，例如「基礎元素」。 */
  label,
  className,
  children,
}: {
  label: string;
  className?: string;
  children: React.ReactNode;
}) {
  const ref = React.useRef<HTMLDivElement>(null);
  // 兩端都算「到底」是刻意的初值：還沒量之前先當作捲不動，按鈕就不會在第一幀
  // 閃一下又消失。
  const [edges, setEdges] = React.useState({ start: true, end: true });

  const sync = React.useCallback(() => {
    const el = ref.current;
    if (!el) return;
    // 1px 的寬容值：scrollLeft 在縮放與小數寬度下不會剛好等於 0 或 max，
    // 嚴格比較會讓按鈕在捲到底時仍然是可按的。
    const max = el.scrollWidth - el.clientWidth;
    setEdges({ start: el.scrollLeft <= 1, end: el.scrollLeft >= max - 1 });
  }, []);

  React.useEffect(() => {
    const el = ref.current;
    if (!el) return;
    sync();
    // 卡片是圖文混排，字體載入與換行都會改變 scrollWidth，所以量一次不夠。
    const observer = new ResizeObserver(sync);
    observer.observe(el);
    for (const child of Array.from(el.children)) observer.observe(child);
    return () => observer.disconnect();
  }, [sync]);

  /* 滾輪在這條軌道上就是左右捲。
   *
   * 直立的滾輪在一條橫的東西上本來什麼也不會做，使用者只好去找那兩顆按鈕或
   * 拖捲軸（而捲軸已經藏起來了）。所以把垂直的量轉成水平的量。
   *
   * 三件事決定它不會變成捲動陷阱：
   *   · 捲到任一端就不攔截，手勢原樣還給頁面，頁面照常往下走。
   *   · 觸控板本來就送得出水平量（deltaX），那種手勢直接放行走原生的。
   *   · deltaMode 1 的滑鼠報的是「行」不是像素，要換算，否則一格只動 3px。
   *
   * 必須用原生監聽並指定 passive: false —— React 的 onWheel 是被動的，
   * 在那裡呼叫 preventDefault 不會有任何作用，只會收到一則主控台警告。 */
  React.useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const onWheel = (event: WheelEvent) => {
      if (Math.abs(event.deltaX) > Math.abs(event.deltaY)) return;
      const max = el.scrollWidth - el.clientWidth;
      if (max <= 0) return;
      const delta = event.deltaMode === 1 ? event.deltaY * 16 : event.deltaY;
      const atStart = delta < 0 && el.scrollLeft <= 0;
      const atEnd = delta > 0 && el.scrollLeft >= max - 1;
      if (atStart || atEnd) return;
      event.preventDefault();
      // instant，不是 CSS 的 scroll-smooth：平滑是給那兩顆按鈕一次跳一版用的，
      // 滾輪要跟著手走，中間補一段動畫只會變成拖泥帶水。
      el.scrollBy({ left: delta, behavior: "instant" });
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, []);

  /* 按箭頭時自己走動畫，而不是交給 scrollBy 的 smooth。
   *
   * 原生的平滑捲動沒有任何旋鈕：時間與曲線都是瀏覽器決定的，480px 大概兩百多
   * 毫秒就到了，快到看不清楚自己走了多遠。這裡把時間拉到系統的 duration-slow，
   * 曲線用系統的 easing-standard —— 兩個都是從 CSS 讀出來的，不是另外抄一份數
   * 字放在 JS 裡等它們哪天對不起來。 */
  const animation = React.useRef(0);

  const glideTo = (el: HTMLDivElement, to: number) => {
    cancelAnimationFrame(animation.current);
    el.style.scrollSnapType = "";
    const from = el.scrollLeft;
    const distance = to - from;
    if (Math.abs(distance) < 1) return;

    const styles = getComputedStyle(el);
    // 單位要看：這個 token 寫的是 500ms，但計算值會被瀏覽器正規化成 .5s，
    // 直接 parseFloat 會拿到 0.5，動畫於是在半毫秒內跑完 —— 落點正確，卻完全
    // 看不到它移動過。
    const raw = styles.getPropertyValue("--duration-slow").trim();
    const parsed = Number.parseFloat(raw);
    const ms = Number.isFinite(parsed) && parsed > 0 ? (raw.endsWith("ms") ? parsed : parsed * 1000) : 500;
    const ease = bezier(styles.getPropertyValue("--easing-standard"));

    // 減少動態時直接到位。走一段縮短的動畫仍然是動畫，而這個設定的意思是不要。
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      el.scrollLeft = to;
      return;
    }


    // 動畫期間關掉吸附。mandatory 會把每一幀設下去的位置都拉回最近的卡片邊界，
    // 於是三十幀的曲線被量化成「0、240、480」三跳 —— 位置是對的，但看起來就是
    // 瞬移。原生的 smooth 不會有這個問題，因為吸附與捲動都是瀏覽器自己在排。
    // 終點本來就落在吸附點上，所以結束時把它放回去不會再跳一次。
    el.style.scrollSnapType = "none";
    const started = performance.now();
    const frame = (now: number) => {
      const t = Math.min(1, (now - started) / ms);
      el.scrollLeft = from + distance * ease(t);
      if (t < 1) {
        animation.current = requestAnimationFrame(frame);
      } else {
        el.style.scrollSnapType = "";
      }
    };
    animation.current = requestAnimationFrame(frame);
  };

  React.useEffect(() => () => cancelAnimationFrame(animation.current), []);

  const page = (direction: 1 | -1) => {
    const el = ref.current;
    if (!el) return;
    // 一次兩張卡。原本捲的是將近一個版面，一下跳掉三四張，眼睛接不上前一批看
    // 到哪裡。
    //
    // 步長從前兩張卡的左緣距離量，不是寫死 —— 那個差就是「卡寬加間距」，所以
    // 它天生落在吸附點上，而且卡片換尺寸時不必回來改這裡。量不到就退回半個
    // 版面，仍然比原本保守。
    const [first, second] = Array.from(el.children);
    const stride =
      first && second
        ? second.getBoundingClientRect().left - first.getBoundingClientRect().left
        : el.clientWidth / 2;
    const max = el.scrollWidth - el.clientWidth;
    glideTo(el, Math.max(0, Math.min(max, el.scrollLeft + direction * stride * 2)));
  };

  // 捲得動的那一側讓卡片淡出去，告訴眼睛「這條還有」。只淡真的還有東西的那一
  // 邊 —— 兩邊都淡的話，停在開頭時第一張卡會無緣無故缺一角。
  const fade = [
    edges.start ? null : "transparent 0, #000 32px",
    edges.end ? null : "#000 calc(100% - 32px), transparent 100%",
  ].filter(Boolean);
  const maskImage = fade.length
    ? `linear-gradient(to right, ${[edges.start ? "#000 0" : null, ...fade].filter(Boolean).join(", ")})`
    : undefined;

  return (
    <div className={cn("relative", className)}>
      <div
        ref={ref}
        onScroll={sync}
        tabIndex={0}
        role="group"
        aria-label={label}
        className={cn(
          // overflow-y 要明寫 hidden。只寫 overflow-x-auto 的話，另一軸的
          // `visible` 會被採用值改成 `auto` —— 這條軌道於是多出一條垂直捲動，
          // 而且真的捲得動：還沒進場的卡片帶著 slideUp 的 y:24 坐在下面，撐出
          // 16px 的捲動範圍，橫向的卡片就變成可以上下滑。
          "flex snap-x snap-mandatory gap-4 overflow-x-auto overflow-y-hidden",
          // 捲軸是給按鈕頂掉的，不是忘了處理。Firefox 吃 scrollbar-width，
          // Safari 只認 ::-webkit-scrollbar，兩個都要寫。
          "[scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
          // 軌道往兩側頂出文字欄，卡片才貼著版心的邊緣開始，捲出去的部分一路
          // 走到畫面邊。內距把第一張卡推回版心上，所以靜止時看起來仍然對齊。
          "-mx-5 scroll-px-5 px-5 sm:-mx-8 sm:scroll-px-8 sm:px-8",
          // 鍵盤停在軌道上時要看得出來 —— 它是可以用方向鍵捲的。
          "rounded-xl outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50",
          // 下緣要 24：還沒進場的卡片帶著 slideUp 的 y:24 坐在那裡，內距小於 24
          // 就還是會多出可捲的範圍（hidden 擋得住滾輪，但程式與「捲到可見處」
          // 仍然捲得動，畫面會莫名其妙跳一下）。這 24 同時夠 hover 陰影往下的
          // 約 18px —— 裁切發生在 padding box 的邊緣，內距就是留給它的位置。
          // 上緣 8 給 4px 的上浮。
          "pt-2 pb-6",
          // 遮罩要跟著捲動改，所以走 style 而不是 class —— 它的值是兩個邊緣
          // 狀態算出來的，不是一組固定的可能性。
          "transition-[mask-image] duration-200 ease-standard",
        )}
        style={maskImage ? { maskImage, WebkitMaskImage: maskImage } : undefined}
      >
        {children}
      </div>

      {/* 箭頭貼在這條橫條的左右兩邊，而不是浮在它上面 —— 上面那一排是抬頭與
          數量的位置，箭頭擺在那裡會把數字壓掉。
          那一側沒有東西了就不畫，不是畫成灰的：一顆按不動的按鈕仍然要人先看
          懂它按不動，而「不出現」本身就說完了。
          垂直位置扣掉 8：捲軌的上下內距是 8 與 24（下面那段是留給 hover 陰影
          的），所以卡片的中線比框的中線高 8。 */}
      {!edges.start ? (
        <TrackButton
          label={`${label}：上一批`}
          onClick={() => page(-1)}
          icon={ChevronLeft}
          className="left-0 -translate-x-1/2"
        />
      ) : null}
      {!edges.end ? (
        <TrackButton
          label={`${label}：下一批`}
          onClick={() => page(1)}
          icon={ChevronRight}
          className="right-0 translate-x-1/2"
        />
      ) : null}
    </div>
  );
}

function TrackButton({
  label,
  onClick,
  icon: Icon,
  className,
}: {
  label: string;
  onClick: () => void;
  icon: typeof ChevronLeft;
  className?: string;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className={cn(
        "absolute top-1/2 z-20 -mt-2 flex size-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full",
        "border border-(--fc-hairline) bg-(--bg-surface) text-(--fc-brand-ink)",
        // 它壓在卡片上，所以要有一點浮起來的樣子，不然會像卡片自己的一塊。
        "shadow-[0_4px_12px_-2px_rgba(0,0,0,0.12)]",
        "transition-[color,border-color] duration-200 ease-standard",
        "hover:border-(--fc-brand-ink)/40",
        "focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none",
        className,
      )}
    >
      <Icon className="size-4" aria-hidden="true" />
    </button>
  );
}
