import * as React from "react";

import { cn } from "@/lib/utils";

// SyncAI Component Library › Page Header — component set 2650:315.
//
// The top of a page, top to bottom: a Breadcrumb; the title row — one heading,
// at most one Inline Status, Badges for fixed attributes, and the page's
// actions at the right with its one primary; a one-line description; then
// MetaPills for facts. Each slot takes the kit's own component. Shell is the
// tighter size under an app shell's top bar, with 16 title and Small buttons.

export interface PageHeaderProps extends Omit<React.ComponentProps<"header">, "title"> {
  title: React.ReactNode;
  /** 頁面只有一個 h1；放在另一個標題底下時改成 h2。 */
  as?: "h1" | "h2";
  /** 放一個 <Breadcrumb>。 */
  breadcrumb?: React.ReactNode;
  /** 最多一個 <InlineStatus>。 */
  status?: React.ReactNode;
  /** 固定屬性的 <Badge>，例如 Production、Beta、版本。 */
  badges?: React.ReactNode;
  /** 一行說明。 */
  description?: React.ReactNode;
  /** <MetaPill> 們：筆數、負責人、更新時間。 */
  meta?: React.ReactNode;
  /** 右側的 <Button> 們，頁面唯一的 Primary 放最右邊；shell 時用 size="sm"。 */
  actions?: React.ReactNode;
  /** shell：在 app shell 的 Top Bar 底下，標題 16、間距更緊。 */
  size?: "default" | "shell";
}

function PageHeader({
  className,
  title,
  as: Heading = "h1",
  breadcrumb,
  status,
  badges,
  description,
  meta,
  actions,
  size = "default",
  ...props
}: PageHeaderProps) {
  const shell = size === "shell";
  return (
    <header
      data-slot="page-header"
      data-size={size}
      className={cn("flex flex-col", shell ? "gap-1" : "gap-2", className)}
      {...props}
    >
      {breadcrumb}
      <div className={cn("flex flex-wrap items-center gap-4", shell ? "min-h-9" : "min-h-10")}>
        <div className="flex min-w-0 flex-1 flex-wrap items-center gap-3">
          <Heading className={cn("font-bold text-(--text-primary)", shell ? "text-[16px]/[1.2]" : "text-[18px]/[1.2]")}>
            {title}
          </Heading>
          {status}
          {badges}
        </div>
        {actions ? <div className="flex shrink-0 items-center gap-2">{actions}</div> : null}
      </div>
      {description ? <p className="text-[14px]/4 text-(--text-secondary)">{description}</p> : null}
      {meta ? <div className="flex flex-wrap items-center gap-2">{meta}</div> : null}
    </header>
  );
}

export interface MetaPillProps extends React.ComponentProps<"span"> {
  /** 有 href 時是一個加底線的連結。 */
  href?: string;
}

function MetaPill({ className, href, children, ...props }: MetaPillProps) {
  return (
    <span
      data-slot="meta-pill"
      className={cn(
        "inline-flex h-6 items-center rounded-full bg-(--fill-subtle) px-2 text-[12px]/[1.2] text-(--text-secondary)",
        className,
      )}
      {...props}
    >
      {href ? (
        <a
          href={href}
          className="rounded-xs text-(--brand-accent) underline underline-offset-2 outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--focus-outline)"
        >
          {children}
        </a>
      ) : (
        children
      )}
    </span>
  );
}

export { PageHeader, MetaPill };
