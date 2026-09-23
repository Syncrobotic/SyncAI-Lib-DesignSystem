"use client";

import * as React from "react";
import { createPortal } from "react-dom";
import { Download, FolderInput, MoreVertical, Plus, Trash2 } from "lucide-react";
import { Badge } from "@/registry/syncai/ui/badge";
import { Button } from "@/registry/syncai/ui/button";
import { Chip } from "@/registry/syncai/ui/chip";
import { Card, CardContent } from "@/registry/syncai/ui/card";
import { DataGrid, type DataGridColumn } from "@/registry/syncai/ui/data-grid";
import {
  DescriptionDetails,
  DescriptionItem,
  DescriptionList,
  DescriptionTerm,
} from "@/registry/syncai/ui/description-list";
import {
  Drawer,
  DrawerBody,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
} from "@/registry/syncai/ui/drawer";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/registry/syncai/ui/dropdown-menu";
import { SearchInput } from "@/registry/syncai/ui/search-input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/registry/syncai/ui/select";
import {
  Timeline,
  TimelineContent,
  TimelineHeader,
  TimelineItem,
  TimelineTime,
  TimelineTitle,
} from "@/registry/syncai/ui/timeline";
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

/* ---------------------------------------------------------------------------
 * Templates > 列表管理.
 *
 * 一整頁的清單：上面是縮小它的方式，中間是資料本身與每一列能做的事，勾起來
 * 之後上緣換成批次動作，點開一列則從右邊滑出那一筆的全部。
 *
 * Search & Discovery 與 Content Handling 兩個 pattern 接成同一頁，用的都是
 * 既有的元件：SearchInput、Select、Chip、DataGrid、DropdownMenu、Drawer、
 * DescriptionList、Timeline、Toast、Badge。
 * ------------------------------------------------------------------------- */

type Status = "處理中" | "已出貨" | "已取消";

type Order = {
  id: string;
  customer: string;
  email: string;
  status: Status;
  total: string;
  items: number;
  placed: string;
  channel: string;
  address: string;
};

const STATUS_TONE: Record<Status, "info" | "success" | "error"> = {
  處理中: "info",
  已出貨: "success",
  已取消: "error",
};

const CHANNELS = ["網站", "行動 App", "電話訂購"];
const STATUSES: Status[] = ["處理中", "已出貨", "已取消"];
const ANY = "__any__";

const ORDERS: Order[] = [
  { id: "#10231", customer: "王小明", email: "ming@example.com", status: "處理中", total: "NT$1,280", items: 3, placed: "今天 09:12", channel: "網站", address: "台北市大安區和平東路一段 12 號" },
  { id: "#10230", customer: "李佳蓉", email: "jia@example.com", status: "已出貨", total: "NT$3,450", items: 5, placed: "今天 08:40", channel: "行動 App", address: "新北市板橋區文化路二段 88 號" },
  { id: "#10229", customer: "陳彥廷", email: "chen@example.com", status: "處理中", total: "NT$890", items: 1, placed: "昨天 21:05", channel: "網站", address: "桃園市中壢區中央西路 45 號" },
  { id: "#10228", customer: "林淑芬", email: "lin@example.com", status: "已取消", total: "NT$2,100", items: 4, placed: "昨天 16:22", channel: "電話訂購", address: "台中市西屯區台灣大道三段 99 號" },
  { id: "#10227", customer: "張博文", email: "chang@example.com", status: "已出貨", total: "NT$760", items: 2, placed: "昨天 11:48", channel: "行動 App", address: "高雄市苓雅區四維三路 6 號" },
  { id: "#10226", customer: "王小明", email: "ming@example.com", status: "已出貨", total: "NT$5,980", items: 8, placed: "3 天前", channel: "網站", address: "台北市大安區和平東路一段 12 號" },
  { id: "#10225", customer: "黃郁婷", email: "huang@example.com", status: "處理中", total: "NT$1,050", items: 2, placed: "3 天前", channel: "網站", address: "台南市東區林森路一段 30 號" },
  { id: "#10224", customer: "吳承翰", email: "wu@example.com", status: "已取消", total: "NT$430", items: 1, placed: "4 天前", channel: "行動 App", address: "新竹市東區光復路二段 101 號" },
  { id: "#10223", customer: "李佳蓉", email: "jia@example.com", status: "已出貨", total: "NT$2,760", items: 6, placed: "5 天前", channel: "網站", address: "新北市板橋區文化路二段 88 號" },
  { id: "#10222", customer: "鄭雅文", email: "cheng@example.com", status: "處理中", total: "NT$1,690", items: 3, placed: "6 天前", channel: "電話訂購", address: "基隆市仁愛區愛三路 20 號" },
  { id: "#10221", customer: "許家豪", email: "hsu@example.com", status: "已出貨", total: "NT$980", items: 2, placed: "上週", channel: "網站", address: "宜蘭縣羅東鎮中正路 8 號" },
  { id: "#10220", customer: "陳彥廷", email: "chen@example.com", status: "已出貨", total: "NT$6,240", items: 11, placed: "上週", channel: "行動 App", address: "桃園市中壢區中央西路 45 號" },
];

/** 一筆訂單的歷程，給抽屜裡用 —— 詳情不是只有欄位，還有它怎麼走到現在。 */
const HISTORY: Record<Status, { title: string; when: string; status: "done" | "current" | "pending" | "error" }[]> = {
  處理中: [
    { title: "訂單成立", when: "今天 09:12", status: "done" },
    { title: "付款完成", when: "今天 09:13", status: "done" },
    { title: "揀貨中", when: "進行中", status: "current" },
    { title: "出貨", when: "預計明天", status: "pending" },
  ],
  已出貨: [
    { title: "訂單成立", when: "3 天前", status: "done" },
    { title: "付款完成", when: "3 天前", status: "done" },
    { title: "已出貨", when: "昨天 14:20", status: "done" },
    { title: "配送中", when: "預計後天送達", status: "current" },
  ],
  已取消: [
    { title: "訂單成立", when: "5 天前", status: "done" },
    { title: "付款完成", when: "5 天前", status: "done" },
    { title: "顧客取消", when: "4 天前", status: "error" },
    { title: "退款完成", when: "3 天前", status: "done" },
  ],
};

type Note = {
  id: number;
  variant: ToastVariant;
  position: ToastPosition;
  title?: string;
  body: string;
  undo?: () => void;
};

function useIsClient() {
  return React.useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
}

function useNotes() {
  const isClient = useIsClient();
  const [notes, setNotes] = React.useState<Note[]>([]);
  const next = React.useRef(0);

  const notify = React.useCallback((note: Omit<Note, "id">) => {
    const id = next.current++;
    setNotes((all) => [...all, { id, ...note }]);
  }, []);

  const drop = (id: number) => setNotes((all) => all.filter((note) => note.id !== id));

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
                    onOpenChange={(open) => {
                      if (!open) drop(note.id);
                    }}
                  >
                    {note.variant === "simple" ? (
                      note.body
                    ) : (
                      <>
                        <ToastMain>
                          <ToastIcon />
                          <ToastBody>
                            {note.title ? <ToastTitle>{note.title}</ToastTitle> : null}
                            <ToastDescription>{note.body}</ToastDescription>
                          </ToastBody>
                        </ToastMain>
                        {note.undo ? (
                          <ToastAction
                            altText="復原"
                            onClick={() => {
                              note.undo?.();
                              drop(note.id);
                            }}
                          >
                            復原
                          </ToastAction>
                        ) : null}
                        <ToastClose />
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

export default function DataTableTemplate() {
  const { notify, stack } = useNotes();
  const [host, setHost] = React.useState<HTMLDivElement | null>(null);
  const [orders, setOrders] = React.useState<Order[]>(ORDERS);
  const [query, setQuery] = React.useState("");
  const [channel, setChannel] = React.useState(ANY);
  const [status, setStatus] = React.useState(ANY);
  const [picked, setPicked] = React.useState<string[]>([]);
  const [open, setOpen] = React.useState<Order | null>(null);

  const rows = orders.filter((order) => {
    const needle = query.trim().toLowerCase();
    if (needle && !`${order.id} ${order.customer} ${order.email}`.toLowerCase().includes(needle)) return false;
    if (channel !== ANY && order.channel !== channel) return false;
    if (status !== ANY && order.status !== status) return false;
    return true;
  });

  const active = [
    ...(query.trim() ? [{ key: "query", label: `含「${query.trim()}」`, clear: () => setQuery("") }] : []),
    ...(channel !== ANY ? [{ key: "channel", label: channel, clear: () => setChannel(ANY) }] : []),
    ...(status !== ANY ? [{ key: "status", label: status, clear: () => setStatus(ANY) }] : []),
  ];

  const ship = (ids: string[]) => {
    const before = orders;
    setOrders((all) => all.map((order) => (ids.includes(order.id) ? { ...order, status: "已出貨" } : order)));
    notify({
      variant: "success",
      position: "top-right",
      title: `已標記 ${ids.length} 筆為已出貨`,
      body: "顧客會收到一封通知信。",
      undo: () => setOrders(before),
    });
    setPicked([]);
  };

  const remove = (ids: string[]) => {
    const before = orders;
    setOrders((all) => all.filter((order) => !ids.includes(order.id)));
    // 一次刪很多筆，更需要一條回頭路 —— 整份舊資料收在 undo 裡還回去。
    notify({
      variant: "info",
      position: "top-right",
      title: `已刪除 ${ids.length} 筆訂單`,
      body: ids.slice(0, 2).join("、") + (ids.length > 2 ? ` 等 ${ids.length} 筆` : ""),
      undo: () => setOrders(before),
    });
    setPicked([]);
    setOpen(null);
  };

  const columns: DataGridColumn<Order>[] = [
    {
      id: "id",
      header: "訂單",
      accessor: (order) => <span className="font-bold text-(--fc-anchor-grey)">{order.id}</span>,
      sortable: true,
      sortValue: (order) => order.id,
      // 不凍結：這張表在 1280 以上完全放得下（量到表格 894、容器 894），
      // 凍結欄留下的那條陰影與接縫因此是白付的成本 —— 它是為了「捲出去時
      // 還看得到是哪一筆」而存在的，而這裡沒有捲出去。
    },
    {
      id: "customer",
      header: "顧客",
      accessor: (order) => (
        <div className="flex flex-col">
          <span className="text-(--fc-anchor-grey)">{order.customer}</span>
          <span className="font-sans text-xs text-(--fc-body)">{order.email}</span>
        </div>
      ),
      sortable: true,
      sortValue: (order) => order.customer,
    },
    {
      id: "status",
      header: "狀態",
      accessor: (order) => (
        <Badge variant={STATUS_TONE[order.status]} tone="soft" size="md">
          {order.status}
        </Badge>
      ),
    },
    {
      id: "total",
      header: "金額",
      align: "right",
      accessor: (order) => order.total,
      sortable: true,
      sortValue: (order) => Number(order.total.replace(/[^\d]/g, "")),
    },
    { id: "items", header: "件數", align: "right", accessor: (order) => order.items, sortable: true, sortValue: (order) => order.items },
    { id: "placed", header: "下單時間", accessor: (order) => order.placed },
    {
      id: "channel",
      header: "通路",
      accessor: (order) => (
        <Chip variant="secondary" size="sm">
          {order.channel}
        </Chip>
      ),
    },
  ];

  return (
    <div ref={setHost} className="flex flex-col gap-4 px-6 py-6 sm:px-10">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="font-sans text-2xl font-bold text-(--fc-page-title)">訂單</h1>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="secondary">
            <Download aria-hidden="true" />
            匯出 CSV
          </Button>
          <Button>
            <Plus aria-hidden="true" />
            新增訂單
          </Button>
        </div>
      </header>


      {/* 一張卡裝完整件事：先問「找什麼」，再看結果，最後翻頁。表格自己帶了
          選取、分頁與每頁筆數，勾起來之後上緣換成批次動作。 */}
      <Card variant="outlined" className="gap-4 p-6">
        <CardContent className="flex flex-col gap-4 p-0">
        <div className="flex flex-col gap-3">
          <div className="grid gap-3 sm:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_minmax(0,1fr)]">
            <SearchInput
              value={query}
              onValueChange={setQuery}
              placeholder="搜尋訂單編號、顧客或 email..."
              aria-label="搜尋訂單"
            />
            <Select value={channel} onValueChange={setChannel}>
              <SelectTrigger aria-label="通路">
                <SelectValue />
              </SelectTrigger>
              <SelectContent container={host}>
                <SelectItem value={ANY}>所有通路</SelectItem>
                {CHANNELS.map((item) => (
                  <SelectItem key={item} value={item}>
                    {item}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={status} onValueChange={setStatus}>
              <SelectTrigger aria-label="狀態">
                <SelectValue />
              </SelectTrigger>
              <SelectContent container={host}>
                <SelectItem value={ANY}>所有狀態</SelectItem>
                {STATUSES.map((item) => (
                  <SelectItem key={item} value={item}>
                    {item}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* 生效中的條件要看得見，也要能一個一個拿掉。沒有條件時這一列不存在。 */}
          {active.length > 0 ? (
            <div className="flex flex-wrap items-center gap-2">
              {active.map((item) => (
                <Chip key={item.key} variant="primary" size="md" onDismiss={item.clear}>
                  {item.label}
                </Chip>
              ))}
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setQuery("");
                  setChannel(ANY);
                  setStatus(ANY);
                }}
              >
                清除全部
              </Button>
            </div>
          ) : null}
        </div>

        <DataGrid
          data={rows}
          columns={columns}
          getRowId={(order) => order.id}
          hideToolbar
          selectable
          defaultSelectedIds={picked}
          onSelectedIdsChange={setPicked}
          portalContainer={host}
          rowActionsLabel="操作"
          pageSize={8}
          pageSizeOptions={[8, 12, 24]}
          pageSizeSuffix=" 筆"
          emptyMessage="這組條件沒有符合的訂單"
          contextualActions={[
            { label: "標記為已出貨", icon: FolderInput, onClick: () => ship(picked) },
            { label: "匯出選取", icon: Download, onClick: () => notify({ variant: "simple", position: "bottom-center", body: `開始匯出 ${picked.length} 筆訂單` }) },
            { label: "刪除", icon: Trash2, variant: "destructive", onClick: () => remove(picked) },
          ]}
          rowActions={(order) => (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label={`${order.id} 的操作`}
                  className="size-7 rounded text-muted-foreground hover:bg-muted hover:text-foreground"
                >
                  <MoreVertical aria-hidden="true" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" container={host}>
                <DropdownMenuItem onSelect={() => setOpen(order)}>查看詳情</DropdownMenuItem>
                <DropdownMenuItem disabled={order.status !== "處理中"} onSelect={() => ship([order.id])}>
                  標記為已出貨
                </DropdownMenuItem>
                <DropdownMenuItem
                  onSelect={() =>
                    notify({ variant: "simple", position: "bottom-center", body: `已複製訂單編號 ${order.id}` })
                  }
                >
                  複製訂單編號
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem variant="destructive" onSelect={() => remove([order.id])}>
                  刪除訂單
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        />
        </CardContent>
      </Card>

      {/* 一筆的全部從右邊滑出來，清單留在原地 —— 看完一筆還要回到同一個位置。 */}
      <Drawer open={open !== null} onOpenChange={(next) => (next ? null : setOpen(null))}>
        <DrawerContent side="right" size="lg">
          {/* 預設的頁首是 72 的一行，給單獨一個標題用的；這裡標題底下還有一行
              副標，所以讓它自己長高並改成上下排。 */}
          <DrawerHeader className="h-auto flex-col items-start justify-center gap-1 py-4">
            <DrawerTitle>{open?.id}</DrawerTitle>
            <DrawerDescription>
              {open?.customer}・{open?.placed}
            </DrawerDescription>
          </DrawerHeader>
          <DrawerBody className="flex flex-col gap-8">
            {open ? (
              <>
                <div className="flex items-center gap-3">
                  <Badge variant={STATUS_TONE[open.status]} tone="soft" size="md">
                    {open.status}
                  </Badge>
                  <Chip variant="secondary" size="sm">
                    {open.channel}
                  </Chip>
                </div>

                <DescriptionList>
                  <DescriptionItem>
                    <DescriptionTerm>顧客</DescriptionTerm>
                    <DescriptionDetails>
                      {open.customer}（{open.email}）
                    </DescriptionDetails>
                  </DescriptionItem>
                  <DescriptionItem>
                    <DescriptionTerm>金額</DescriptionTerm>
                    <DescriptionDetails>
                      {open.total}・{open.items} 件
                    </DescriptionDetails>
                  </DescriptionItem>
                  <DescriptionItem>
                    <DescriptionTerm>配送地址</DescriptionTerm>
                    <DescriptionDetails>{open.address}</DescriptionDetails>
                  </DescriptionItem>
                  <DescriptionItem>
                    <DescriptionTerm>下單時間</DescriptionTerm>
                    <DescriptionDetails>{open.placed}</DescriptionDetails>
                  </DescriptionItem>
                </DescriptionList>

                <div className="flex flex-col gap-3">
                  <p className="font-sans text-sm font-bold text-(--fc-anchor-grey)">訂單歷程</p>
                  <Timeline>
                    {HISTORY[open.status].map((step) => (
                      <TimelineItem key={step.title} status={step.status} size="compact">
                        <TimelineContent>
                          <TimelineHeader>
                            <TimelineTitle>{step.title}</TimelineTitle>
                            <TimelineTime>{step.when}</TimelineTime>
                          </TimelineHeader>
                        </TimelineContent>
                      </TimelineItem>
                    ))}
                  </Timeline>
                </div>
              </>
            ) : null}
          </DrawerBody>
          <DrawerFooter>
            {/* 破壞性的那一顆離主要動作遠一點。 */}
            <Button variant="ghost" className="text-destructive hover:text-destructive" onClick={() => open && remove([open.id])}>
              <Trash2 aria-hidden="true" />
              刪除訂單
            </Button>
            <Button disabled={open?.status !== "處理中"} onClick={() => open && ship([open.id])}>
              標記為已出貨
            </Button>
          </DrawerFooter>
        </DrawerContent>
      </Drawer>
      {stack}
    </div>
  );
}
