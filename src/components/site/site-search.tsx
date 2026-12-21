"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { searchSite, type SearchEntry } from "@/components/site/search-index";
import { cn } from "@/lib/utils";
import { TopBarSearch } from "@/registry/syncai/ui/top-bar";

/* 導覽列的搜尋。原本的欄位打得進字、但什麼也不會發生 —— 它只是把輸入記在自己
 * 的 state 裡。
 *
 * 這裡接上站台的頁面索引（SEARCH_INDEX，就是四條側邊欄讀的那幾份清單）：邊打邊
 * 列出命中的頁面，上下鍵選、Enter 或點擊跳過去。沒有後端，也不需要 —— 要找的東
 * 西就是這個站自己的幾十頁。 */
export function SiteSearch({ className }: { className?: string }) {
  const router = useRouter();
  const pathname = usePathname();
  const [query, setQuery] = React.useState("");
  const [active, setActive] = React.useState(0);

  const hits = React.useMemo(() => searchSite(query), [query]);

  // 換頁就把欄位收乾淨，不然新頁面頂上還掛著上一次的結果。用「上次看到的路徑」
  // 比對，而不是每次 effect 都寫一次 state。
  const seen = React.useRef(pathname);
  React.useEffect(() => {
    if (seen.current === pathname) return;
    seen.current = pathname;
    setQuery("");
  }, [pathname]);

  const type = (next: string) => {
    setQuery(next);
    // 換了一批結果，選取回到第一筆；停在第四筆卻只剩兩筆的話 Enter 會沒反應。
    setActive(0);
  };

  const go = (entry: SearchEntry | undefined) => {
    if (!entry) return;
    setQuery("");
    router.push(entry.href);
  };

  return (
    <TopBarSearch
      className={className}
      value={query}
      onValueChange={type}
      onSubmit={() => go(hits[active])}
      onKeyDown={(event) => {
        if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
        if (!hits.length) return;
        event.preventDefault();
        setActive((index) => {
          const next = index + (event.key === "ArrowDown" ? 1 : -1);
          return (next + hits.length) % hits.length;
        });
      }}
      results={<Results hits={hits} active={active} onHover={setActive} onPick={go} query={query} />}
    />
  );
}

function Results({
  hits,
  active,
  query,
  onHover,
  onPick,
}: {
  hits: SearchEntry[];
  active: number;
  query: string;
  onHover: (index: number) => void;
  onPick: (entry: SearchEntry) => void;
}) {
  if (!hits.length) {
    return (
      <div className="w-[280px] rounded-md border border-(--fc-hairline) bg-(--bg-surface) p-4 shadow-e2">
        <p className="font-sans text-sm text-(--text-secondary)">
          找不到「{query}」
        </p>
      </div>
    );
  }

  return (
    // role=listbox 不寫：欄位沒有 aria-activedescendant 的配套，半套的 combobox
    // 語意比沒有更糟。上下鍵仍然能用，讀屏使用者用 Tab 走連結也到得了。
    // The frame is a wrapper and the list scrolls inside its padding, so the scrollbar stops short of the rounded corners.
    <div className="w-[280px] overflow-hidden rounded-md border border-(--fc-hairline) bg-(--bg-surface) py-1.5 shadow-e2">
      <ul className="max-h-[calc(60vh-0.75rem)] overflow-y-auto">
        {hits.map((hit, index) => (
          <li key={hit.href}>
            <Link
              href={hit.href}
              onMouseEnter={() => onHover(index)}
              // mousedown 而不是 click：欄位的 blur 會先發生，等到 click 時這張清單
              // 已經收起來了。
              onMouseDown={(event) => {
                event.preventDefault();
                onPick(hit);
              }}
              className={cn(
                "flex items-center justify-between gap-3 px-4 py-2 font-sans text-sm transition-colors",
                index === active
                  ? "bg-(--sb-item-bg) text-(--sb-item-active-fg)"
                  : "text-(--text-primary)",
              )}
            >
              <span className="truncate">{hit.title}</span>
              <span className="shrink-0 text-xs text-(--text-secondary)">{hit.section}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
