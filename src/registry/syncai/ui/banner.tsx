import * as React from "react";
import { cva } from "class-variance-authority";
import { CircleAlert, Info, RefreshCw, TriangleAlert, X } from "lucide-react";

import { cn } from "@/lib/utils";

// SyncAI Component Library › Banner — component set 2644:279.
//
// A full-width notice about the app itself: maintenance, read-only, a trial
// ending, no connection. It goes first on the page, above the header, one at a
// time. A tint over the header background with a hairline underneath; danger is
// a tint too, never solid red. At most one action, a secondary Button labelled
// by its result. Leave out the dismiss for conditions that end on their own
// (offline, read-only). Danger is role="alert"; the others are role="status".

export type BannerTone = "neutral" | "info" | "warning" | "danger";

// 2644:279 is a fixed 56 whatever it holds: the 40 action eats into the 12 padding, so the row is min 56 and pads 8/7 (+1 border).
const bannerVariants = cva(
  "flex min-h-14 w-full items-center gap-3 border-b border-(--bn-border) bg-(--bg-header) bg-[linear-gradient(var(--bn-tint),var(--bn-tint))] pt-2 pr-3 pb-[7px] pl-4 text-[14px]/4",
  {
    variants: {
      /** neutral 平穩告知、info 只在某個程序進行中、warning 在東西會遺失之前、danger 應用程式無法運作。 */
      tone: {
        neutral: "[--bn-border:var(--border-strong)] [--bn-icon:var(--text-secondary)] [--bn-tint:var(--fill-subtle)]",
        info: "[--bn-border:var(--status-info-border)] [--bn-icon:var(--semantic-info)] [--bn-tint:var(--status-info-tint)]",
        warning:
          "[--bn-border:var(--status-warning-border)] [--bn-icon:var(--semantic-warning)] [--bn-tint:var(--status-warning-tile)]",
        danger:
          "[--bn-border:var(--status-critical-border)] [--bn-icon:var(--semantic-error)] [--bn-tint:var(--status-critical-tile)]",
      },
    },
    defaultVariants: { tone: "neutral" },
  },
);

const ICON: Record<BannerTone, React.ElementType> = {
  neutral: Info,
  info: RefreshCw,
  warning: TriangleAlert,
  danger: CircleAlert,
};

export interface BannerProps extends Omit<React.ComponentProps<"div">, "title"> {
  /** neutral 平穩告知、info 只在某個程序進行中、warning 在東西會遺失之前、danger 應用程式無法運作。 */
  tone?: BannerTone;
  /** 粗一點的開頭，例如 Scheduled maintenance。 */
  title: React.ReactNode;
  /** 接在標題後面的一句說明。 */
  description?: React.ReactNode;
  /** 換掉預設圖示（neutral 資訊、info 重新整理、warning 三角、danger 驚嘆號）。 */
  icon?: React.ReactNode;
  /** 最多一個動作，放一顆 Button variant="secondary"，文字寫出結果。 */
  action?: React.ReactNode;
  /** 給了才會出現關閉鈕。會自己結束的狀況（離線、唯讀）不要給。 */
  onDismiss?: () => void;
}

function Banner({ className, tone = "neutral", title, description, icon, action, onDismiss, ...props }: BannerProps) {
  const Icon = ICON[tone];
  return (
    <div
      role={tone === "danger" ? "alert" : "status"}
      data-slot="banner"
      data-tone={tone}
      className={cn(bannerVariants({ tone }), className)}
      {...props}
    >
      <span aria-hidden className="flex shrink-0 text-(--bn-icon) [&>svg]:size-5">
        {icon ?? <Icon />}
      </span>
      <p className="min-w-0 flex-1 text-(--text-secondary)">
        <span className="mr-2 font-medium text-(--text-primary)">{title}</span>
        {description}
      </p>
      {action ? <span className="flex shrink-0">{action}</span> : null}
      {onDismiss ? (
        <button
          type="button"
          aria-label="Dismiss"
          onClick={onDismiss}
          className="flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-sm text-(--text-secondary) outline-none hover:bg-(--fill-muted) focus-visible:outline-2 focus-visible:outline-(--focus-outline)"
        >
          <X className="size-4" aria-hidden />
        </button>
      ) : null}
    </div>
  );
}

export { Banner };
