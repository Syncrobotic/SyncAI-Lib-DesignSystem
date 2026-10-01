"use client";

import * as React from "react";
import { createPortal } from "react-dom";
import { Clock, Copy, MoreVertical, Search as SearchIcon, Trash2, TrendingUp, Truck } from "lucide-react";
import { Badge } from "@/registry/syncai/ui/badge";
import { Button } from "@/registry/syncai/ui/button";
import { Chip } from "@/registry/syncai/ui/chip";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/registry/syncai/ui/dropdown-menu";
import { EmptyState } from "@/registry/syncai/ui/empty-state";
import {
  List,
  ListItem,
  ListItemContent,
  ListItemDescription,
  ListItemTitle,
  ListItemTrailing,
} from "@/registry/syncai/ui/list";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPageSize,
  PaginationPrevious,
} from "@/registry/syncai/ui/pagination";
import { Popover, PopoverAnchor, PopoverContent, PopoverItem } from "@/registry/syncai/ui/popover";
import { SearchInput } from "@/registry/syncai/ui/search-input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/registry/syncai/ui/select";
import {
  Toast,
  ToastAction,
  ToastBody,
  ToastClose,
  ToastDescription,
  ToastIcon,
  ToastMain,
  ToastProvider,
  ToastTitle,
  ToastViewport,
  type ToastPosition,
  type ToastVariant,
} from "@/registry/syncai/ui/toast";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/registry/syncai/ui/table";
import { BrandScope, useBrand } from "@/components/components/brand-tabs";
import { PreviewPanel, ShowcaseSection } from "@/components/components/showcase-section";
import { patternPage } from "@/components/patterns/patterns";
import { Reveal } from "@/components/motion/reveal";

/* ---------------------------------------------------------------------------
 * Patterns > 搜尋與篩選.
 *
 * One list, taken down to the few rows someone wanted, three ways: the filter
 * bar that narrows it, the field that guesses while you type, and what the page
 * says when the answer is nothing at all.
 *
 * Every control here is the system's — SearchInput, Select, Chip, Table,
 * Pagination, List, EmptyState, Popover — and all three demos work on the same
 * fourteen rows, because a filter pattern that filters nothing proves nothing.
 * ------------------------------------------------------------------------- */

type Status = "處理中" | "已出貨" | "已取消";
type Order = { id: string; customer: string; status: Status; total: string; placed: string };

const CHANNELS = ["網站", "行動 App", "電話訂購"] as const;
const STATUSES: Status[] = ["處理中", "已出貨", "已取消"];

const ORDERS: (Order & { channel: (typeof CHANNELS)[number] })[] = [
  { id: "#10231", customer: "王小明", status: "處理中", total: "NT$1,280", placed: "今天 09:12", channel: "網站" },
  { id: "#10230", customer: "李佳蓉", status: "已出貨", total: "NT$3,450", placed: "今天 08:40", channel: "行動 App" },
  { id: "#10229", customer: "陳彥廷", status: "處理中", total: "NT$890", placed: "昨天 21:05", channel: "網站" },
  { id: "#10228", customer: "林淑芬", status: "已取消", total: "NT$2,100", placed: "昨天 16:22", channel: "電話訂購" },
  { id: "#10227", customer: "張博文", status: "已出貨", total: "NT$760", placed: "昨天 11:48", channel: "行動 App" },
  { id: "#10226", customer: "王小明", status: "已出貨", total: "NT$5,980", placed: "3 天前", channel: "網站" },
  { id: "#10225", customer: "黃郁婷", status: "處理中", total: "NT$1,050", placed: "3 天前", channel: "網站" },
  { id: "#10224", customer: "吳承翰", status: "已取消", total: "NT$430", placed: "4 天前", channel: "行動 App" },
  { id: "#10223", customer: "李佳蓉", status: "已出貨", total: "NT$2,760", placed: "5 天前", channel: "網站" },
  { id: "#10222", customer: "鄭雅文", status: "處理中", total: "NT$1,690", placed: "6 天前", channel: "電話訂購" },
  { id: "#10221", customer: "許家豪", status: "已出貨", total: "NT$980", placed: "上週", channel: "網站" },
  { id: "#10220", customer: "陳彥廷", status: "已出貨", total: "NT$6,240", placed: "上週", channel: "行動 App" },
  { id: "#10219", customer: "周美玲", status: "已取消", total: "NT$1,120", placed: "上週", channel: "網站" },
  { id: "#10218", customer: "蔡宗翰", status: "已出貨", total: "NT$3,010", placed: "2 週前", channel: "行動 App" },
];

const STATUS_TONE: Record<Status, "success" | "info" | "error"> = {
  處理中: "info",
  已出貨: "success",
  已取消: "error",
};

/** Everything that portals out of the page takes the strip's brand with it. */
function useBrandProps() {
  const brand = useBrand();
  return { "data-brand": brand } as const;
}

function useIsClient() {
  return React.useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
}

type Note = {
  id: number;
  variant: ToastVariant;
  /** Which corner it answers from. A one-line confirmation sits under the work
   *  it confirms; something with a consequence and a way back goes to the
   *  corner notices live in. */
  position: ToastPosition;
  /** A one-line confirmation is the chip; anything with a status to carry is
   *  the semantic card. */
  title?: string;
  body: string;
  /** A row's own way back, offered rather than asked for. */
  undo?: () => void;
};

/**
 * The row menu's answers. A copy or a delete needs no decision from the
 * reader, so it reports itself at the edge of the window and takes itself away
 * — and the delete brings its own 復原 rather than a dialog asking first.
 */
function useNotes() {
  const brandProps = useBrandProps();
  const isClient = useIsClient();
  const [notes, setNotes] = React.useState<Note[]>([]);
  const next = React.useRef(0);

  const notify = React.useCallback((note: Omit<Note, "id">) => {
    const id = next.current++;
    setNotes((all) => [...all, { id, ...note }]);
  }, []);

  const drop = (id: number) => setNotes((all) => all.filter((note) => note.id !== id));

  // One provider per corner: a Root portals into whichever viewport its own
  // provider registered, so two positions means two of them.
  const stack = isClient
    ? createPortal(
        <>
          {(["top-right", "bottom-center"] as ToastPosition[]).map((position) => (
            <ToastProvider key={position} duration={5000} swipeDirection="right">
              {notes
                .filter((note) => note.position === position)
                .map((note) => (
                  <Toast
                    key={note.id}
                    variant={note.variant}
                    {...brandProps}
                    onOpenChange={(open) => {
                      if (!open) drop(note.id);
                    }}
                  >
                    {note.variant === "simple" ? (
                      <ToastDescription>{note.body}</ToastDescription>
                    ) : (
                      <>
                        <ToastMain>
                          <ToastIcon />
                          <ToastBody>
                            <ToastTitle>{note.title}</ToastTitle>
                            <ToastDescription>{note.body}</ToastDescription>
                          </ToastBody>
                        </ToastMain>
                        <div className="flex shrink-0 items-center gap-2">
                          {note.undo ? (
                            <ToastAction
                              altText={`復原：${note.title}`}
                              onClick={() => {
                                note.undo?.();
                                drop(note.id);
                              }}
                            >
                              復原
                            </ToastAction>
                          ) : null}
                          <ToastClose />
                        </div>
                      </>
                    )}
                  </Toast>
                ))}
              <ToastViewport position={position} />
            </ToastProvider>
          ))}
        </>,
        document.body,
      )
    : null;

  return { notify, stack };
}

/* ------------------------------ The filter state ---------------------------- */

const ANY = "__any__";

type Filters = { query: string; channel: string; status: string };

const EMPTY: Filters = { query: "", channel: ANY, status: ANY };

type Row = (typeof ORDERS)[number];

function useFilters(initial: Partial<Filters> = {}, dataset: Row[] = ORDERS) {
  const [filters, setFilters] = React.useState<Filters>({ ...EMPTY, ...initial });

  const rows = React.useMemo(() => {
    const query = filters.query.trim().toLowerCase();
    return dataset.filter((order) => {
      // 一個搜尋框要同時找得到訂單編號與客戶名字，使用者不會分它們是兩個欄位。
      if (query && !`${order.id} ${order.customer}`.toLowerCase().includes(query)) return false;
      if (filters.channel !== ANY && order.channel !== filters.channel) return false;
      if (filters.status !== ANY && order.status !== filters.status) return false;
      return true;
    });
  }, [filters, dataset]);

  const active = [
    ...(filters.query ? [{ key: "query", label: `含「${filters.query}」` }] : []),
    ...(filters.channel !== ANY ? [{ key: "channel", label: filters.channel }] : []),
    ...(filters.status !== ANY ? [{ key: "status", label: filters.status }] : []),
  ];

  const drop = (key: string) =>
    setFilters((current) => {
      if (key === "query") return { ...current, query: "" };
      if (key === "channel") return { ...current, channel: ANY };
      if (key === "status") return { ...current, status: ANY };
      return current;
    });

  return { filters, setFilters, rows, active, drop, clear: () => setFilters(EMPTY) };
}

/* -------------------------------- The results ------------------------------- */

function ResultTable({ rows, action }: { rows: Row[]; action?: (order: Row) => React.ReactNode }) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead className="w-[110px]">訂單</TableHead>
          <TableHead className="w-[130px]">客戶</TableHead>
          <TableHead className="w-[110px]">狀態</TableHead>
          <TableHead className="w-[120px]">金額</TableHead>
          <TableHead>下單時間</TableHead>
          <TableHead className="w-[110px]">通路</TableHead>
          {action ? <TableHead className="w-[64px] text-right">操作</TableHead> : null}
        </TableRow>
      </TableHeader>
      <TableBody>
        {rows.map((order) => (
          <TableRow key={order.id}>
            <TableCell className="font-bold text-(--fc-anchor-grey)">{order.id}</TableCell>
            <TableCell className="text-(--fc-body)">{order.customer}</TableCell>
            <TableCell>
              <Badge variant={STATUS_TONE[order.status]} tone="soft" size="md">
                {order.status}
              </Badge>
            </TableCell>
            <TableCell className="text-(--fc-body)">{order.total}</TableCell>
            <TableCell className="text-(--fc-body)">{order.placed}</TableCell>
            <TableCell>
              <Chip variant="secondary" size="sm">
                {order.channel}
              </Chip>
            </TableCell>
            {action ? <TableCell className="text-right">{action(order)}</TableCell> : null}
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

/* ---------------------------- 01. Advanced Filter --------------------------- */

function AdvancedFilterDemo() {
  const brandProps = useBrandProps();
  const { notify, stack } = useNotes();
  const [host, setHost] = React.useState<HTMLDivElement | null>(null);
  // The rows are state, because the row menu actually changes them.
  const [data, setData] = React.useState<Row[]>(ORDERS);
  const { filters, setFilters, rows, active, drop, clear } = useFilters({}, data);
  const [page, setPage] = React.useState(1);
  const [pageSize, setPageSize] = React.useState(5);

  // 條件一改就回到第一頁，否則會停在一個已經不存在的頁碼上看空白。
  const update = (next: Partial<Filters>) => {
    setFilters((current) => ({ ...current, ...next }));
    setPage(1);
  };

  const ship = (id: string) =>
    setData((all) => all.map((order) => (order.id === id ? { ...order, status: "已出貨" } : order)));

  const remove = (order: Row) => {
    const index = data.findIndex((each) => each.id === order.id);
    setData((all) => all.filter((each) => each.id !== order.id));
    // 刪掉一筆不必先問，但要留一條回去的路 —— 這是 Toast 帶著復原的那一種。
    notify({
      variant: "info",
      // 刪掉一整筆是有後果的，而且帶著一條回頭路，所以落在通知該在的右上角。
      position: "top-right",
      title: "已刪除訂單",
      body: `${order.id}・${order.customer}`,
      undo: () =>
        setData((all) => {
          if (all.some((each) => each.id === order.id)) return all;
          const restored = [...all];
          restored.splice(Math.max(0, index), 0, order);
          return restored;
        }),
    });
  };

  const copy = async (id: string) => {
    try {
      await navigator.clipboard.writeText(id);
      // 一句話就講完的事，用單行的貼片就好，貼在工作的下緣。
      notify({ variant: "simple", position: "bottom-center", body: `已複製訂單編號 ${id}` });
    } catch {
      // 剪貼簿在沒有權限或非安全來源時會拒絕，那也要說一聲。
      notify({
        variant: "error",
        position: "top-right",
        title: "複製失敗",
        body: "瀏覽器不允許寫入剪貼簿，請手動複製。",
      });
    }
  };

  /** 每一列最後面那顆點點：一列能做的事收在一個選單裡，不是三顆並排的小按鈕。
   *  直的三點，跟 Data Grid 的列操作同一個字形。 */
  const rowMenu = (order: Row) => (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          aria-label={`${order.id} 的操作`}
          // Data Grid's row action is a 28 box on a 4 radius in the muted grey,
          // going to ink on a muted wash. A row's menu should not be the only
          // brand-purple thing in the table.
          className="size-7 rounded text-muted-foreground hover:bg-muted hover:text-foreground"
        >
          <MoreVertical aria-hidden="true" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" container={host}>
        <DropdownMenuItem onSelect={() => void copy(order.id)}>
          <Copy aria-hidden="true" />
          複製訂單編號
        </DropdownMenuItem>
        <DropdownMenuItem disabled={order.status !== "處理中"} onSelect={() => ship(order.id)}>
          <Truck aria-hidden="true" />
          標記為已出貨
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        {/* 破壞性的那一項自己走一格，並且是選單裡唯一的紅字。 */}
        <DropdownMenuItem variant="destructive" onSelect={() => remove(order)}>
          <Trash2 aria-hidden="true" />
          刪除訂單
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );

  const pageCount = Math.max(1, Math.ceil(rows.length / pageSize));
  const current = Math.min(page, pageCount);
  const shown = rows.slice((current - 1) * pageSize, current * pageSize);

  return (
    <div ref={setHost} className="flex w-full flex-col gap-4">
      {/* 搜尋在最上面，條件跟在它後面：先問「找什麼」，再問「縮到哪裡」。 */}
      <div className="grid gap-3 sm:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_minmax(0,1fr)]">
        <SearchInput
          value={filters.query}
          onValueChange={(query) => update({ query })}
          placeholder="搜尋訂單編號或客戶..."
          aria-label="搜尋訂單編號或客戶"
        />
        <Select value={filters.channel} onValueChange={(channel) => update({ channel })}>
          <SelectTrigger aria-label="通路">
            <SelectValue />
          </SelectTrigger>
          <SelectContent {...brandProps}>
            <SelectItem value={ANY}>所有通路</SelectItem>
            {CHANNELS.map((channel) => (
              <SelectItem key={channel} value={channel}>
                {channel}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={filters.status} onValueChange={(status) => update({ status })}>
          <SelectTrigger aria-label="狀態">
            <SelectValue />
          </SelectTrigger>
          <SelectContent {...brandProps}>
            <SelectItem value={ANY}>所有狀態</SelectItem>
            {STATUSES.map((status) => (
              <SelectItem key={status} value={status}>
                {status}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* 生效中的條件要看得見，也要能一個一個拿掉 —— 不然使用者只會看到一份
          莫名其妙變短的清單。沒有條件時這一列整個不存在。 */}
      {active.length > 0 ? (
        <div className="flex flex-wrap items-center gap-2">
          {active.map((item) => (
            <Chip
              key={item.key}
              variant="primary"
              size="md"
              onDismiss={() => {
                drop(item.key);
                setPage(1);
              }}
            >
              {item.label}
            </Chip>
          ))}
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              clear();
              setPage(1);
            }}
          >
            清除全部
          </Button>
        </div>
      ) : null}

      {rows.length > 0 ? (
        <>
          <ResultTable rows={shown} action={rowMenu} />
          {/* Data Grid 的頁尾就是這個形狀：左邊每頁筆數，右邊翻頁，用的是同一個
              PaginationPageSize，兩邊不會走鐘。 */}
          <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
            <PaginationPageSize
              value={pageSize}
              onValueChange={(next) => {
                setPageSize(next);
                setPage(1);
              }}
              options={[5, 10, 20]}
              suffix=" 筆"
              container={host}
            />
            {pageCount > 1 ? (
              <Pagination className="w-fit">
                <PaginationContent>
                  <PaginationItem>
                    <PaginationPrevious disabled={current === 1} onClick={() => setPage(current - 1)} />
                  </PaginationItem>
                  {Array.from({ length: pageCount }, (_, index) => index + 1).map((number) => (
                    <PaginationItem key={number}>
                      <PaginationLink isActive={number === current} onClick={() => setPage(number)}>
                        {number}
                      </PaginationLink>
                    </PaginationItem>
                  ))}
                  <PaginationItem>
                    <PaginationNext disabled={current === pageCount} onClick={() => setPage(current + 1)} />
                  </PaginationItem>
                </PaginationContent>
              </Pagination>
            ) : null}
          </div>
        </>
      ) : (
        <EmptyState
          variant="no-results"
          size="md"
          title="沒有符合的訂單"
          description="這組條件把清單縮到空的了。放寬其中一個，或直接清掉重來。"
          actions={
            <Button
              onClick={() => {
                clear();
                setPage(1);
              }}
            >
              清除所有條件
            </Button>
          }
        />
      )}
      {stack}
    </div>
  );
}

/* ----------------------------- 02. Typeahead -------------------------------- */

// 最近與熱門是拿來按的，所以每一個都必須真的找得到東西 —— 一個按下去
// 回空白的建議，比沒有建議更糟。
const RECENT = ["王小明", "#10228", "李佳蓉"];
const POPULAR = ["陳彥廷", "#1022", "張博文"];

type Suggestion = { kind: "訂單" | "客戶" | "最近搜尋" | "熱門"; value: string; hint?: string };

function suggestionsFor(query: string): Suggestion[] {
  const q = query.trim().toLowerCase();
  if (!q) {
    return [
      ...RECENT.map((value) => ({ kind: "最近搜尋" as const, value })),
      ...POPULAR.map((value) => ({ kind: "熱門" as const, value })),
    ];
  }
  const orders = ORDERS.filter((order) => order.id.toLowerCase().includes(q))
    .slice(0, 5)
    .map((order) => ({ kind: "訂單" as const, value: order.id, hint: `${order.customer}・${order.total}` }));
  const customers = [...new Set(ORDERS.map((order) => order.customer))]
    .filter((name) => name.toLowerCase().includes(q))
    .slice(0, 4)
    .map((name) => ({
      kind: "客戶" as const,
      value: name,
      hint: `${ORDERS.filter((order) => order.customer === name).length} 筆訂單`,
    }));
  const recent = RECENT.filter((value) => value.toLowerCase().includes(q)).map((value) => ({
    kind: "最近搜尋" as const,
    value,
  }));
  return [...orders, ...customers, ...recent];
}

function TypeaheadDemo() {
  const brandProps = useBrandProps();
  const [query, setQuery] = React.useState("");
  const [open, setOpen] = React.useState(false);
  const [highlighted, setHighlighted] = React.useState(0);

  const items = suggestionsFor(query);
  const needle = query.trim().toLowerCase();
  // 沒有關鍵字時不是「還沒有搜尋」—— 就是還沒縮小的清單，所以先給最新的幾筆。
  const matches = needle
    ? ORDERS.filter((order) => `${order.id} ${order.customer}`.toLowerCase().includes(needle))
    : ORDERS.slice(0, 5);
  const groups = ["訂單", "客戶", "最近搜尋", "熱門"].filter((kind) => items.some((item) => item.kind === kind));

  const choose = (value: string) => {
    setQuery(value);
    setOpen(false);
  };

  // 建議是給鍵盤用的，不只是給滑鼠：上下移動、Enter 選取、Esc 收起。
  const onKeyDown = (event: React.KeyboardEvent) => {
    if (!open && (event.key === "ArrowDown" || event.key === "ArrowUp")) return setOpen(true);
    if (!open) return;
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setHighlighted((index) => (index + 1) % Math.max(items.length, 1));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setHighlighted((index) => (index - 1 + items.length) % Math.max(items.length, 1));
    } else if (event.key === "Enter" && items[highlighted]) {
      event.preventDefault();
      choose(items[highlighted].value);
    } else if (event.key === "Escape") {
      setOpen(false);
    }
  };

  return (
    <div className="flex w-full max-w-[560px] flex-col gap-4">
      <Popover open={open && items.length > 0} onOpenChange={setOpen}>
        <PopoverAnchor asChild>
          <div onKeyDown={onKeyDown}>
            <SearchInput
              value={query}
              onValueChange={(next) => {
                setQuery(next);
                setHighlighted(0);
                setOpen(true);
              }}
              onFocus={() => setOpen(true)}
              placeholder="搜尋訂單編號或客戶..."
              aria-label="搜尋訂單"
              aria-expanded={open}
              aria-controls="typeahead-suggestions"
            />
          </div>
        </PopoverAnchor>

        <PopoverContent
          id="typeahead-suggestions"
          align="start"
          sideOffset={6}
          className="w-[var(--radix-popover-trigger-width)] p-2"
          onOpenAutoFocus={(event) => event.preventDefault()}
          {...brandProps}
        >
          {groups.map((kind) => (
            <div key={kind} className="flex flex-col">
              <p className="px-3 pt-2 pb-1 font-sans text-[10px] font-bold tracking-[0.5px] text-(--menu-label-fg) uppercase">
                {kind}
              </p>
              {items
                .filter((item) => item.kind === kind)
                .map((item) => {
                  const index = items.indexOf(item);
                  return (
                    <PopoverItem
                      key={`${item.kind}-${item.value}`}
                      active={index === highlighted}
                      onMouseEnter={() => setHighlighted(index)}
                      onClick={() => choose(item.value)}
                    >
                      {item.kind === "最近搜尋" ? (
                        <Clock aria-hidden="true" />
                      ) : item.kind === "熱門" ? (
                        <TrendingUp aria-hidden="true" />
                      ) : (
                        <SearchIcon aria-hidden="true" />
                      )}
                      <span className="flex-1">{item.value}</span>
                      {item.hint ? <span className="text-xs opacity-70">{item.hint}</span> : null}
                    </PopoverItem>
                  );
                })}
            </div>
          ))}
        </PopoverContent>
      </Popover>

      <p className="font-sans text-[12px]/[20px] text-(--fc-body)" role="status">
        {needle ? (
          <>
            「<span className="font-bold text-(--fc-anchor-grey)">{query.trim()}</span>」找到 {matches.length} 筆
          </>
        ) : (
          "最新的五筆訂單。開始打字，建議會換成符合的訂單與客戶 —— 上下鍵移動、Enter 選取。"
        )}
      </p>

      {/* 建議面板浮在欄位上方，選完就收起來 —— 所以結果要留在版面上，
          不然按下 Enter 之後畫面等於什麼都沒發生。 */}
      {matches.length > 0 ? (
        <List variant="divided">
          {matches.map((order) => (
            <ListItem key={order.id}>
              <ListItemContent>
                <ListItemTitle>
                  {order.id}・{order.customer}
                </ListItemTitle>
                <ListItemDescription>
                  {order.total}・{order.placed}・{order.channel}
                </ListItemDescription>
              </ListItemContent>
              <ListItemTrailing>
                <Badge variant={STATUS_TONE[order.status]} tone="soft" size="md">
                  {order.status}
                </Badge>
              </ListItemTrailing>
            </ListItem>
          ))}
        </List>
      ) : (
        <EmptyState
          variant="no-results"
          size="sm"
          title={`沒有符合「${query.trim()}」的訂單`}
          description="換一個關鍵字，或從建議裡挑一個。"
        />
      )}
    </div>
  );
}

/* ----------------------------- 03. No Results ------------------------------- */

/** 替代關鍵字要真的找得到東西，所以每一顆自己帶著它要套上去的條件 ——
 *  客戶名字換的是搜尋字，「已出貨」換的是狀態，不是把它硬塞進搜尋框。 */
const ALTERNATIVES: { label: string; filters: Filters }[] = [
  { label: "王小明", filters: { ...EMPTY, query: "王小明" } },
  { label: "#1023", filters: { ...EMPTY, query: "#1023" } },
  { label: "已出貨", filters: { ...EMPTY, status: "已出貨" } },
];

function NoResultsDemo() {
  const { filters, setFilters, rows, active, drop, clear } = useFilters({ query: "#99999", status: "已取消" });

  return (
    <div className="flex w-full flex-col gap-4">
      <SearchInput
        value={filters.query}
        onValueChange={(query) => setFilters((current) => ({ ...current, query }))}
        placeholder="搜尋訂單編號或客戶..."
        aria-label="搜尋訂單編號或客戶"
      />

      {active.length > 0 ? (
        <div className="flex flex-wrap items-center gap-2">
          {active.map((item) => (
            <Chip key={item.key} variant="primary" size="md" onDismiss={() => drop(item.key)}>
              {item.label}
            </Chip>
          ))}
          <Button variant="ghost" size="sm" onClick={clear}>
            清除全部
          </Button>
        </div>
      ) : null}

      {rows.length > 0 ? (
        <ResultTable rows={rows} />
      ) : (
        /* 空的畫面要說三件事：沒找到什麼、為什麼、以及下一步按哪裡。 */
        <EmptyState
          variant="no-results"
          size="md"
          title={`找不到「${filters.query || "—"}」`}
          description="目前的條件沒有符合的訂單。可以拿掉其中一個條件，或換一個關鍵字試試。"
          actions={
            <div className="flex flex-col items-center gap-4">
              <Button onClick={clear}>清除所有條件</Button>
              <div className="flex flex-wrap items-center justify-center gap-2">
                <span className="font-sans text-[12px]/[20px] text-(--fc-body)">試試：</span>
                {ALTERNATIVES.map((option) => (
                  <Chip
                    key={option.label}
                    variant="secondary"
                    size="md"
                    selected={false}
                    onClick={() => setFilters(option.filters)}
                  >
                    {option.label}
                  </Chip>
                ))}
              </div>
            </div>
          }
        />
      )}
    </div>
  );
}

/* ---------------------------------- Code ------------------------------------ */

const filterCode = `const [filters, setFilters] = React.useState(EMPTY);

// 一份資料、一個過濾器；每個控制項只負責改自己的那個鍵
const rows = React.useMemo(() => ORDERS.filter((order) => {
  // 一個搜尋框要同時找得到訂單編號與客戶名字
  if (query && !\`\${order.id} \${order.customer}\`.toLowerCase().includes(query)) return false;
  if (filters.channel !== ANY && order.channel !== filters.channel) return false;
  if (filters.status !== ANY && order.status !== filters.status) return false;
  return true;
}), [filters]);

<SearchInput value={filters.query} onValueChange={(query) => setFilters((f) => ({ ...f, query }))} />
<Select value={filters.channel} onValueChange={(channel) => setFilters((f) => ({ ...f, channel }))}>…</Select>
<Select value={filters.status} onValueChange={(status) => setFilters((f) => ({ ...f, status }))}>…</Select>

{/* 生效中的條件要看得見，也要能一個一個拿掉 */}
{active.map((item) => (
  <Chip key={item.key} onDismiss={() => drop(item.key)}>{item.label}</Chip>
))}
<Button variant="ghost" size="sm" onClick={clear}>清除全部</Button>

{/* 每一列都要能做事：複製編號、標記出貨、刪除（刪除自己帶一條回頭路） */}
<ResultTable rows={page} action={(order) => (
  <DropdownMenu>
    <DropdownMenuTrigger asChild>
      <Button variant="ghost" size="icon" className="size-7"><MoreVertical /></Button>
    </DropdownMenuTrigger>
    <DropdownMenuContent align="end">
      <DropdownMenuItem onSelect={() => copy(order)}>複製訂單編號</DropdownMenuItem>
      <DropdownMenuItem disabled={order.status !== "處理中"}>標記為已出貨</DropdownMenuItem>
      <DropdownMenuSeparator />
      <DropdownMenuItem variant="destructive" onSelect={() => remove(order)}>刪除訂單</DropdownMenuItem>
    </DropdownMenuContent>
  </DropdownMenu>
)} />

{/* 縮到空的時候，換成一個能按的出口 */}
{rows.length === 0 && (
  <EmptyState variant="no-results" title="沒有符合的訂單"
    description="這組條件把清單縮到空的了。"
    actions={<Button onClick={clear}>清除所有條件</Button>} />
)}`;

const typeaheadCode = `{/* 建議掛在欄位下方（PopoverAnchor），不搶走輸入游標 */}
<Popover open={open && items.length > 0} onOpenChange={setOpen}>
  <PopoverAnchor asChild>
    <div onKeyDown={onKeyDown}>
      <SearchInput value={query} onValueChange={…} onFocus={() => setOpen(true)} aria-expanded={open} />
    </div>
  </PopoverAnchor>
  <PopoverContent
    align="start"
    className="w-[var(--radix-popover-trigger-width)] p-2"
    onOpenAutoFocus={(e) => e.preventDefault()}
  >
    {groups.map((kind) => (
      <>
        <p className="…uppercase">{kind}</p>   {/* 訂單 / 客戶 / 最近搜尋 / 熱門 */}
        {items.filter((i) => i.kind === kind).map((item) => (
          <PopoverItem active={index === highlighted} onClick={() => choose(item.value)}>
            <SearchIcon /><span className="flex-1">{item.value}</span>
            <span className="text-xs opacity-70">{item.hint}</span>  {/* 王小明・NT$1,280 */}
          </PopoverItem>
        ))}
      </>
    ))}
  </PopoverContent>
</Popover>

// 建議是給鍵盤用的，不只是給滑鼠
function onKeyDown(e) {
  if (e.key === "ArrowDown") setHighlighted((i) => (i + 1) % items.length);
  if (e.key === "ArrowUp") setHighlighted((i) => (i - 1 + items.length) % items.length);
  if (e.key === "Enter") choose(items[highlighted].value);
  if (e.key === "Escape") setOpen(false);
}`;

const noResultsCode = `{/* 空的畫面要說三件事：沒找到什麼、為什麼、下一步按哪裡 */}
<EmptyState
  variant="no-results"
  title={\`找不到「\${filters.query}」\`}
  description="目前的條件沒有符合的訂單。可以拿掉其中一個條件，或換一個關鍵字試試。"
  actions={
    <>
      <Button onClick={clear}>清除所有條件</Button>
      {/* 替代關鍵字是可以按的，不是寫給人看的；每一顆自己帶著要套上去的條件 */}
      {ALTERNATIVES.map(({ label, filters }) => (
        <Chip key={label} onClick={() => setFilters(filters)}>{label}</Chip>
      ))}
    </>
  }
/>`;

/* ---------------------------------- Page ------------------------------------ */

export default function SearchPatternPage() {
  // 名字與說明都住在 patterns.ts，側邊欄與索引卡片讀的是同一份。
  const { label, blurb } = patternPage("search");

  return (
    <div className="flex flex-col gap-16 pt-8">
      <Reveal>
        <header className="flex flex-col gap-5">
          <h1 className="font-brand text-[64px]/[1.1] font-black tracking-[2px] text-(--fc-page-title)">{label}</h1>
          <p className="text-base leading-[1.6] text-(--fc-body)">{blurb}</p>
        </header>
      </Reveal>

      <BrandScope>
        <div className="flex flex-col gap-32">
          <Reveal>
            <div id="advanced-filter" className="scroll-mt-24">
              <ShowcaseSection
                title="01. Advanced Filter"
                uses={["Search Input", "Select", "Chip", "Table", "Pagination", "Dropdown", "Button", "Badge"]}
                code={filterCode}
                codeFooter="搜尋框同時找訂單編號與客戶，兩個下拉再往下收窄；每個條件都變成一顆可以拿掉的 Chip，每一列都能複製、出貨或刪除，縮到空的時候直接換成能按的出口。"
                previewClassName="sm:grid-cols-1"
              >
                <PreviewPanel className="min-h-[560px] items-start justify-center">
                  <AdvancedFilterDemo />
                </PreviewPanel>
              </ShowcaseSection>
            </div>
          </Reveal>

          <Reveal>
            <div id="autocomplete" className="scroll-mt-24">
              <ShowcaseSection
                title="02. Autocomplete / Typeahead"
                uses={["Search Input", "Popover", "List", "Badge", "Empty State"]}
                code={typeaheadCode}
                codeFooter="點一下看最近搜尋與熱門，打字換成符合的訂單與客戶；上下鍵移動、Enter 選取、Esc 收起，游標全程留在欄位裡。"
                previewClassName="sm:grid-cols-1"
              >
                <PreviewPanel className="min-h-[320px] items-start justify-center">
                  <TypeaheadDemo />
                </PreviewPanel>
              </ShowcaseSection>
            </div>
          </Reveal>

          <Reveal>
            <div id="no-results" className="scroll-mt-24">
              <ShowcaseSection
                title="03. No Results Found"
                uses={["Empty State", "Search Input", "Chip", "Table", "Button"]}
                code={noResultsCode}
                codeFooter="一開始就是找不到的狀態：說清楚找不到什麼、為什麼，然後給兩條出路 —— 清掉條件，或換一個真的找得到的關鍵字。"
                previewClassName="sm:grid-cols-1"
              >
                <PreviewPanel className="min-h-[420px] items-start justify-center">
                  <NoResultsDemo />
                </PreviewPanel>
              </ShowcaseSection>
            </div>
          </Reveal>
        </div>
      </BrandScope>
    </div>
  );
}
