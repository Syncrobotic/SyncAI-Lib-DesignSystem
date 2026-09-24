import { cn } from "@/lib/utils";

/* --------------------------------------------------------------------------
 * 標誌。
 *
 * 兩個檔案都是單色的 SVG，而且裡面本來就留了 fill="var(--fill-0, …)" 的鉤子 ——
 * 但它們是用 <img> 載進來的，SVG 因此是另一份文件，讀不到頁面上的 CSS 變數，那個
 * 鉤子永遠只會落到 fallback。結果是深色模式下導覽列的標誌仍然是 #5347A8，壓在
 * #0b0b14 上只有 2.6:1，看起來就是一塊暗掉的紫。
 *
 * 改成拿 SVG 當遮罩、底色吃 currentColor：檔案還是外部檔（不進 bundle），顏色則
 * 由 token 決定，亮色是品牌紫／定錨灰，深色兩個都翻白。連帶 Top Bar 元件頁那幾個
 * 深色預覽框裡的標誌也會跟著對，因為 .dark 範圍就在它們身上。
 *
 * mask-size 用 100% 100% 而不是 contain：原檔寫著 preserveAspectRatio="none"，
 * 文字標在 88x9 的框裡本來就比它的 viewBox 比例略扁，contain 會把它還原成 94 寬。
 * ------------------------------------------------------------------------ */

const variants = {
  nav: {
    mark: "/brand/syncrobotic-mark-nav.svg",
    wordmark: "/brand/syncrobotic-wordmark-nav.svg",
    color: "text-(--fc-logo-fg)",
  },
  footer: {
    mark: "/brand/syncrobotic-mark.svg",
    wordmark: "/brand/syncrobotic-wordmark.svg",
    color: "text-(--fc-logo-footer-fg)",
  },
} as const;

function maskStyle(src: string): React.CSSProperties {
  const value = `url(${src}) center / 100% 100% no-repeat`;
  return { mask: value, WebkitMask: value };
}

export function Logo({
  variant = "nav",
  className,
  wordmarkClassName,
}: {
  variant?: keyof typeof variants;
  className?: string;
  /** 給字標單獨的 class —— 窄螢幕上常見的作法是只留圖記（`hidden sm:block`）。
   *  字標是 88 寬，在 390 的頁首上它一個人就吃掉四分之一。 */
  wordmarkClassName?: string;
}) {
  const { mark, wordmark, color } = variants[variant];

  return (
    <span
      role="img"
      aria-label="SYNCROBOTIC"
      className={cn("flex h-7 items-center gap-2", color, className)}
    >
      <span aria-hidden="true" className="block h-[21px] w-[18px] shrink-0 bg-current" style={maskStyle(mark)} />
      <span
        aria-hidden="true"
        className={cn("block h-[9px] w-[88px] shrink-0 bg-current", wordmarkClassName)}
        style={maskStyle(wordmark)}
      />
    </span>
  );
}
