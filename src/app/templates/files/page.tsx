"use client";

import * as React from "react";
import { createPortal } from "react-dom";
import {
  Download,
  FileImage,
  FileText,
  FileVideo,
  Folder,
  FolderInput,
  History,
  Link2,
  MoreVertical,
  RotateCcw,
  Share2,
  Sheet,
  Trash2,
} from "lucide-react";

import {
  Alert,
  AlertBody,
  AlertDescription,
  AlertIcon,
  AlertMain,
  AlertTitle,
} from "@/registry/syncai/ui/alert";
import { Avatar } from "@/registry/syncai/ui/avatar";
import { Badge } from "@/registry/syncai/ui/badge";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/registry/syncai/ui/breadcrumb";
import { Button } from "@/registry/syncai/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/registry/syncai/ui/card";
import { Checkbox } from "@/registry/syncai/ui/checkbox";
import { Chip } from "@/registry/syncai/ui/chip";
import {
  DescriptionDetails,
  DescriptionItem,
  DescriptionList,
  DescriptionTerm,
} from "@/registry/syncai/ui/description-list";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/registry/syncai/ui/dialog";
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
import { Field, fieldControlProps } from "@/registry/syncai/ui/field";
import { FileUpload } from "@/registry/syncai/ui/file-upload";
import { Input } from "@/registry/syncai/ui/input";
import {
  List,
  ListItem,
  ListItemContent,
  ListItemDescription,
  ListItemTitle,
  ListItemTrailing,
} from "@/registry/syncai/ui/list";
import { Segmented } from "@/registry/syncai/ui/segmented";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/registry/syncai/ui/select";
import { Switch } from "@/registry/syncai/ui/switch";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/registry/syncai/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/registry/syncai/ui/tabs";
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
 * Templates > 檔案管理.
 *
 * 一整頁，不是一段示範：一座雲端硬碟的四個面 —— 找檔案、上傳、看一份檔案的來
 * 龍去脈、把它分享出去。
 *
 * 四個分頁共用同一份檔案清單：在瀏覽頁刪掉一個檔案，它在詳情與分享那兩頁也會
 * 不見。分頁之間互相連得過去：列表的選單可以直接帶著那個檔案跳到詳情或分享。
 *
 * 每一塊都是既有的元件：Card、Table、FileUpload、Drawer、Dialog、Timeline、
 * DescriptionList、List、Segmented、Select、Switch、Checkbox、DropdownMenu、
 * Breadcrumb、Alert、Badge、Chip、Avatar、Toast、Tabs、Button。
 * ------------------------------------------------------------------------- */

const VIEWS = [
  { value: "explorer", tab: "檔案瀏覽", title: "雲端檔案瀏覽", lead: "網格與清單兩種看法、資料夾層級、批次操作與篩選" },
  { value: "upload", tab: "上傳", title: "多檔案拖曳上傳", lead: "拖進來就開始傳，每一個檔案各自的進度與結果" },
  { value: "details", tab: "詳情與版本", title: "檔案詳細資訊與版本歷史", lead: "中繼資料、版本紀錄與還原、操作日誌" },
  { value: "share", tab: "分享與權限", title: "檔案權限與外連管理", lead: "邀請成員、設定權限、產生公開連結" },
] as const;

type ViewValue = (typeof VIEWS)[number]["value"];

/* --- 共用：檔案 --------------------------------------------------------- */

type Kind = "folder" | "doc" | "image" | "video" | "sheet";

const KIND_LABEL: Record<Kind, string> = {
  folder: "資料夾",
  doc: "文件",
  image: "圖片",
  video: "影片",
  sheet: "試算表",
};

const KIND_ICON: Record<Kind, typeof FileText> = {
  folder: Folder,
  doc: FileText,
  image: FileImage,
  video: FileVideo,
  sheet: Sheet,
};

type Owner = { id: string; name: string; initials: string };

const OWNERS: Owner[] = [
  { id: "o_lin", name: "林宛諭", initials: "宛" },
  { id: "o_chen", name: "陳柏叡", initials: "柏" },
  { id: "o_huang", name: "黃詩涵", initials: "詩" },
];

const ownerOf = (id: string) => OWNERS.find((o) => o.id === id) ?? OWNERS[0];

type FileRow = {
  id: string;
  name: string;
  kind: Kind;
  /** 位元組。顯示用的字串是算出來的，不是另外存一份。 */
  bytes: number;
  owner: string;
  modified: string;
  /** 距今幾天，篩選「修改日期」用的就是它。 */
  age: number;
  /** 圖片與影片才有；文件是頁數。 */
  meta?: string;
  shared: number;
  link: boolean;
};

const INITIAL_FILES: FileRow[] = [
  { id: "f_brand", name: "品牌識別", kind: "folder", bytes: 0, owner: "o_lin", modified: "今天 09:12", age: 0, shared: 4, link: false },
  { id: "f_spec", name: "設計規範 v3.pdf", kind: "doc", bytes: 8_412_000, owner: "o_lin", modified: "今天 08:40", age: 0, meta: "42 頁", shared: 6, link: true },
  { id: "f_hero", name: "首頁主視覺.png", kind: "image", bytes: 3_180_000, owner: "o_huang", modified: "昨天 17:25", age: 1, meta: "2880 × 1620", shared: 2, link: false },
  { id: "f_demo", name: "產品導覽.mp4", kind: "video", bytes: 184_600_000, owner: "o_chen", modified: "9/26 14:03", age: 4, meta: "4 分 12 秒・1080p", shared: 9, link: true },
  { id: "f_tokens", name: "Token 對照表.xlsx", kind: "sheet", bytes: 642_000, owner: "o_chen", modified: "9/24 11:50", age: 6, meta: "5 個工作表", shared: 3, link: false },
  { id: "f_shots", name: "元件截圖", kind: "folder", bytes: 0, owner: "o_huang", modified: "9/20 16:30", age: 10, shared: 1, link: false },
  { id: "f_audit", name: "無障礙稽核.pdf", kind: "doc", bytes: 1_240_000, owner: "o_lin", modified: "9/12 10:08", age: 18, meta: "16 頁", shared: 5, link: false },
  { id: "f_icons", name: "圖示組.svg", kind: "image", bytes: 286_000, owner: "o_huang", modified: "8/29 09:44", age: 32, meta: "128 個圖示", shared: 0, link: false },
];

/** 位元組換成人讀得懂的單位。資料夾沒有大小，顯示成「—」而不是 0 B。 */
function sizeOf(file: FileRow) {
  if (file.kind === "folder") return "—";
  const units = ["B", "KB", "MB", "GB"];
  let n = file.bytes;
  let i = 0;
  while (n >= 1024 && i < units.length - 1) {
    n /= 1024;
    i += 1;
  }
  return `${n.toFixed(n >= 10 || i === 0 ? 0 : 1)} ${units[i]}`;
}

const AGE_FILTERS = [
  { value: "any", label: "不限時間", within: Infinity },
  { value: "today", label: "今天", within: 0 },
  { value: "week", label: "最近 7 天", within: 7 },
  { value: "month", label: "最近 30 天", within: 30 },
];

/* --- 分頁三：版本與日誌 -------------------------------------------------- */

type Version = { tag: string; when: string; who: string; note: string; bytes: number };

const VERSIONS: Record<string, Version[]> = {
  f_spec: [
    { tag: "v3.0", when: "今天 08:40", who: "o_lin", note: "補上深色模式的規範表", bytes: 8_412_000 },
    { tag: "v2.4", when: "9/18 15:22", who: "o_lin", note: "間距全面貼齊 4px 格線", bytes: 7_980_000 },
    { tag: "v2.3", when: "9/04 10:11", who: "o_chen", note: "新增 Data Grid 一章", bytes: 7_640_000 },
    { tag: "v2.0", when: "8/12 09:30", who: "o_lin", note: "改版：拆成四個基礎章節", bytes: 6_120_000 },
  ],
  f_hero: [
    { tag: "v1.2", when: "昨天 17:25", who: "o_huang", note: "調整漸層對比", bytes: 3_180_000 },
    { tag: "v1.1", when: "9/22 13:40", who: "o_huang", note: "換成新的字標", bytes: 3_060_000 },
    { tag: "v1.0", when: "9/10 11:02", who: "o_huang", note: "初版", bytes: 2_840_000 },
  ],
  f_demo: [
    { tag: "v1.1", when: "9/26 14:03", who: "o_chen", note: "重新配音，補字幕", bytes: 184_600_000 },
    { tag: "v1.0", when: "9/19 18:20", who: "o_chen", note: "初版剪輯", bytes: 171_200_000 },
  ],
};

type LogEntry = { what: string; when: string; who: string; status: "done" | "current" | "error" };

const LOGS: Record<string, LogEntry[]> = {
  f_spec: [
    { what: "上傳 v3.0", when: "今天 08:40", who: "林宛諭", status: "current" },
    { what: "分享給 6 位成員", when: "9/19 09:05", who: "林宛諭", status: "done" },
    { what: "建立公開連結（14 天後到期）", when: "9/19 09:06", who: "林宛諭", status: "done" },
    { what: "下載 12 次", when: "9/18 起", who: "多位", status: "done" },
  ],
  f_hero: [
    { what: "上傳 v1.2", when: "昨天 17:25", who: "黃詩涵", status: "current" },
    { what: "移入「品牌識別」", when: "9/22 13:41", who: "黃詩涵", status: "done" },
  ],
  f_demo: [
    { what: "上傳 v1.1", when: "9/26 14:03", who: "陳柏叡", status: "current" },
    { what: "轉檔失敗，已重試", when: "9/26 13:58", who: "系統", status: "error" },
    { what: "上傳 v1.0", when: "9/19 18:20", who: "陳柏叡", status: "done" },
  ],
};

/* --- 分頁四：權限 -------------------------------------------------------- */

const ROLES = [
  { value: "admin", label: "管理權限" },
  { value: "edit", label: "可編輯" },
  { value: "view", label: "僅檢視" },
];

const EXPIRY = [
  { value: "never", label: "永不到期" },
  { value: "7", label: "7 天後" },
  { value: "14", label: "14 天後" },
  { value: "30", label: "30 天後" },
];

const LIMITS = [
  { value: "0", label: "不限次數" },
  { value: "10", label: "10 次" },
  { value: "50", label: "50 次" },
];

type Member = { id: string; name: string; initials: string; mail: string; role: string };

const INITIAL_MEMBERS: Member[] = [
  { id: "m_lin", name: "林宛諭", initials: "宛", mail: "lin@syncrobotic.example", role: "admin" },
  { id: "m_chen", name: "陳柏叡", initials: "柏", mail: "chen@syncrobotic.example", role: "edit" },
  { id: "m_huang", name: "黃詩涵", initials: "詩", mail: "huang@syncrobotic.example", role: "view" },
];

/* --- 提示 ---------------------------------------------------------------- */

type Note = { id: number; variant: ToastVariant; position: ToastPosition; title?: string; body: string };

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
    setNotes((all) => [...all, { id: next.current++, ...note }]);
  }, []);

  const drop = (id: number) => setNotes((all) => all.filter((note) => note.id !== id));

  const stack = isClient
    ? createPortal(
        <>
          {(["top-right", "bottom-center"] as ToastPosition[]).map((position) => (
            <ToastProvider key={position} duration={4000} swipeDirection="right">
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

export default function FilesTemplate() {
  const { notify, stack } = useNotes();
  const [host, setHost] = React.useState<HTMLDivElement | null>(null);
  const [view, setView] = React.useState<ViewValue>("explorer");

  const [files, setFiles] = React.useState(INITIAL_FILES);
  const [layout, setLayout] = React.useState("grid");
  const [kind, setKind] = React.useState("any");
  const [age, setAge] = React.useState("any");
  const [owner, setOwner] = React.useState("any");
  const [picked, setPicked] = React.useState<string[]>([]);

  const [detailId, setDetailId] = React.useState<string | null>(null);
  const [shareId, setShareId] = React.useState<string | null>(null);
  const [members, setMembers] = React.useState(INITIAL_MEMBERS);
  const [invite, setInvite] = React.useState("");
  const [inviteRole, setInviteRole] = React.useState("view");
  const [linkOn, setLinkOn] = React.useState(false);
  const [expiry, setExpiry] = React.useState("14");
  const [limit, setLimit] = React.useState("0");
  const [passOn, setPassOn] = React.useState(false);
  const [pass, setPass] = React.useState("");

  const current = VIEWS.find((v) => v.value === view) ?? VIEWS[0];

  /** 三個篩選條件是「而且」，不是「或者」。篩完沒東西的時候要說出是哪幾個條件
   *  把結果篩光的 —— 空白畫面讓人以為壞了。 */
  const shown = files.filter((f) => {
    if (kind !== "any" && f.kind !== kind) return false;
    if (owner !== "any" && f.owner !== owner) return false;
    const within = AGE_FILTERS.find((a) => a.value === age)?.within ?? Infinity;
    if (f.age > within) return false;
    return true;
  });

  const activeFilters = [
    kind !== "any" ? KIND_LABEL[kind as Kind] : null,
    owner !== "any" ? ownerOf(owner).name : null,
    age !== "any" ? AGE_FILTERS.find((a) => a.value === age)?.label : null,
  ].filter(Boolean) as string[];

  const clearFilters = () => {
    setKind("any");
    setAge("any");
    setOwner("any");
  };

  const detail = files.find((f) => f.id === detailId) ?? null;
  const shareFile = files.find((f) => f.id === shareId) ?? null;
  const versionable = files.filter((f) => VERSIONS[f.id]);

  const toggle = (id: string) =>
    setPicked((all) => (all.includes(id) ? all.filter((x) => x !== id) : [...all, id]));

  const remove = (ids: string[]) => {
    setFiles((all) => all.filter((f) => !ids.includes(f.id)));
    setPicked([]);
    notify({ variant: "simple", position: "bottom-center", body: `已刪除 ${ids.length} 個項目` });
  };

  const openDetail = (id: string) => {
    setDetailId(id);
    setView("details");
  };

  const openShare = (id: string) => {
    setShareId(id);
    setView("share");
  };

  return (
    <Tabs
      ref={setHost}
      value={view}
      onValueChange={(next) => setView(next as ViewValue)}
      className="flex flex-col gap-4 px-6 py-6 sm:px-10"
    >
      <header className="flex flex-col gap-4">
        {/* 分頁在最上面。範本就是整頁本身，沒有可以往上走的層級 —— 頁首不放
            「Syncrobotic Cloud › …」那種路徑。資料夾的麵包屑是另一回事，它是
            檔案總管的內容，在下面那張卡裡。 */}
        <div className="-mx-6 overflow-x-auto px-6 sm:mx-0 sm:px-0">
          <TabsList variant="capsule" className="w-fit">
            {VIEWS.map((v) => (
              <TabsTrigger key={v.value} value={v.value}>
                {v.tab}
              </TabsTrigger>
            ))}
          </TabsList>
        </div>
        <div className="flex flex-col gap-1">
          <h1 className="font-sans text-2xl font-bold text-(--fc-page-title)">{current.title}</h1>
          <p className="font-sans text-sm text-(--fc-body)">{current.lead}</p>
        </div>
      </header>

      {/* ---- 檔案瀏覽 ----------------------------------------------------- */}
      <TabsContent value="explorer" className="flex flex-col gap-4">
        <Card variant="outlined" className="gap-4 p-6">
          <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-3 p-0">
            {/* 資料夾層級：這條麵包屑是內容，走得回上一層。 */}
            <Breadcrumb>
              <BreadcrumbList>
                <BreadcrumbItem>
                  <BreadcrumbLink href="#">我的雲端硬碟</BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator />
                <BreadcrumbItem>
                  <BreadcrumbLink href="#">專案</BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator />
                <BreadcrumbItem>
                  <BreadcrumbPage>2026 設計系統</BreadcrumbPage>
                </BreadcrumbItem>
              </BreadcrumbList>
            </Breadcrumb>
            <Segmented
              options={[
                { value: "grid", label: "網格" },
                { value: "list", label: "清單" },
              ]}
              value={layout}
              onValueChange={setLayout}
            />
          </CardHeader>

          <CardContent className="flex flex-col gap-4 p-0">
            <div className="flex flex-wrap items-center gap-3">
              <Select value={kind} onValueChange={setKind}>
                <SelectTrigger aria-label="依類型篩選" className="w-[140px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent container={host}>
                  <SelectItem value="any">所有類型</SelectItem>
                  {(Object.keys(KIND_LABEL) as Kind[]).map((k) => (
                    <SelectItem key={k} value={k}>
                      {KIND_LABEL[k]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select value={age} onValueChange={setAge}>
                <SelectTrigger aria-label="依修改日期篩選" className="w-[140px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent container={host}>
                  {AGE_FILTERS.map((a) => (
                    <SelectItem key={a.value} value={a.value}>
                      {a.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select value={owner} onValueChange={setOwner}>
                {/* 160 不是 140：「所有擁有者」五個字加上收合箭頭在 140 會被截成
                      「所有擁有…」。三個篩選器不必等寬，寬度要跟著最長的選項走。 */}
                <SelectTrigger aria-label="依擁有者篩選" className="w-[160px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent container={host}>
                  <SelectItem value="any">所有擁有者</SelectItem>
                  {OWNERS.map((o) => (
                    <SelectItem key={o.id} value={o.id}>
                      {o.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {activeFilters.length > 0 ? (
                <Button variant="secondary" size="sm" onClick={clearFilters}>
                  清除篩選（{activeFilters.length}）
                </Button>
              ) : null}
              <span className="ml-auto font-sans text-sm text-(--text-secondary)">
                {shown.length} / {files.length} 個項目
              </span>
            </div>

            {/* 選起來之後才出現的批次列。沒選東西時不佔位子，選了就在原地長出來。 */}
            {picked.length > 0 ? (
              <div className="flex flex-wrap items-center gap-3 rounded-md bg-(--fc-chip-bg) px-4 py-3">
                <span className="font-sans text-sm font-bold text-(--fc-page-title)">已選 {picked.length} 個</span>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => notify({ variant: "simple", position: "bottom-center", body: `下載 ${picked.length} 個項目` })}
                >
                  <Download aria-hidden="true" />
                  下載
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => notify({ variant: "simple", position: "bottom-center", body: `移動 ${picked.length} 個項目` })}
                >
                  <FolderInput aria-hidden="true" />
                  移動
                </Button>
                <Button variant="destructive" size="sm" onClick={() => remove(picked)}>
                  <Trash2 aria-hidden="true" />
                  刪除
                </Button>
                <Button variant="ghost" size="sm" className="ml-auto" onClick={() => setPicked([])}>
                  取消選取
                </Button>
              </div>
            ) : null}

            {shown.length === 0 ? (
              <div className="flex flex-col items-center gap-3 py-12 text-center">
                <p className="font-sans text-sm text-(--fc-body)">
                  沒有同時符合「{activeFilters.join("」「")}」的項目。
                </p>
                <Button variant="secondary" size="sm" onClick={clearFilters}>
                  清除篩選
                </Button>
              </div>
            ) : layout === "grid" ? (
              <div className="grid grid-cols-[minmax(0,1fr)] gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {shown.map((f) => {
                  const Icon = KIND_ICON[f.kind];
                  const on = picked.includes(f.id);
                  return (
                    <Card
                      key={f.id}
                      variant="outlined"
                      hoverable
                      className={on ? "gap-3 p-4 ring-2 ring-(--brand-active)" : "gap-3 p-4"}
                    >
                      <CardHeader className="flex flex-row items-start justify-between gap-2 p-0">
                        <Checkbox
                          checked={on}
                          onCheckedChange={() => toggle(f.id)}
                          aria-label={`選取 ${f.name}`}
                        />
                        <FileMenu
                          file={f}
                          host={host}
                          onDetail={() => openDetail(f.id)}
                          onShare={() => openShare(f.id)}
                          onRemove={() => remove([f.id])}
                        />
                      </CardHeader>
                      <CardContent className="flex flex-col items-center gap-3 p-0 text-center">
                        {/* 縮圖位置放類型圖示：範本不放假照片，那會讓人以為系統會
                            產生預覽圖。 */}
                        <span className="flex size-14 items-center justify-center rounded-md bg-(--fc-chip-bg)">
                          <Icon className="size-7 text-(--fc-nav-muted)" aria-hidden="true" />
                        </span>
                        <span className="flex w-full flex-col gap-1">
                          <CardTitle className="truncate text-sm/[1.2]">{f.name}</CardTitle>
                          <span className="font-sans text-xs text-(--text-secondary)">
                            {sizeOf(f)}・{f.modified}
                          </span>
                        </span>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    {/* 欄寬 = 內容需要 + 平均的一份。勾選欄與操作欄裝的是固定大小
                        的控制項，跟著一起加寬只會變成兩塊空白，所以它們留自己該有
                        的寬度，剩下的 416 由五個資料欄平分。 */}
                    <TableHead className="w-12" aria-label="選取" />
                    <TableHead className="w-62">名稱</TableHead>
                    <TableHead className="w-38">類型</TableHead>
                    <TableHead align="right" className="w-40">
                      大小
                    </TableHead>
                    <TableHead className="w-46">擁有者</TableHead>
                    <TableHead className="w-46">修改時間</TableHead>
                    <TableHead align="right" className="w-20">
                      操作
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {shown.map((f) => {
                    const Icon = KIND_ICON[f.kind];
                    return (
                      <TableRow key={f.id}>
                        <TableCell>
                          <Checkbox
                            checked={picked.includes(f.id)}
                            onCheckedChange={() => toggle(f.id)}
                            aria-label={`選取 ${f.name}`}
                          />
                        </TableCell>
                        <TableCell>
                          <span className="flex items-center gap-2">
                            <Icon className="size-4 shrink-0 text-(--fc-nav-muted)" aria-hidden="true" />
                            <span className="truncate">{f.name}</span>
                          </span>
                        </TableCell>
                        <TableCell>
                          <Chip variant="secondary" size="sm">
                            {KIND_LABEL[f.kind]}
                          </Chip>
                        </TableCell>
                        <TableCell align="right" className="tabular-nums">
                          {sizeOf(f)}
                        </TableCell>
                        <TableCell>
                          <span className="flex items-center gap-2">
                            <Avatar size="xs" initials={ownerOf(f.owner).initials} alt={ownerOf(f.owner).name} />
                            {ownerOf(f.owner).name}
                          </span>
                        </TableCell>
                        <TableCell className="text-(--text-secondary)">{f.modified}</TableCell>
                        <TableCell align="right">
                          <FileMenu
                            file={f}
                            host={host}
                            onDetail={() => openDetail(f.id)}
                            onShare={() => openShare(f.id)}
                            onRemove={() => remove([f.id])}
                          />
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </TabsContent>

      {/* ---- 上傳 --------------------------------------------------------- */}
      <TabsContent value="upload" className="flex flex-col gap-4">
        <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-4 xl:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
          <Card variant="outlined" className="gap-4 p-6">
            <CardHeader className="p-0">
              <CardTitle className="text-base/[1.2]">拖進來，或點一下選檔</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              {/* FileUpload 本身就有拖曳區、逐檔進度、成功／失敗與重試，不另外做
                  一個。accept 與 hint 寫的是同一組限制，才不會畫面說可以、選了
                  又被擋。 */}
              <FileUpload
                multiple
                accept=".pdf,.png,.jpg,.jpeg,.svg,.mp4,.xlsx"
                label="把檔案拖到這裡，或點一下選擇"
                hint="PDF、PNG、JPG、SVG、MP4、XLSX，單檔最大 200 MB"
                onFilesSelected={(list) =>
                  notify({
                    variant: "simple",
                    position: "bottom-center",
                    body: `開始上傳 ${list.length} 個檔案`,
                  })
                }
              />
            </CardContent>
          </Card>

          <Card variant="outlined" className="gap-4 p-6">
            <CardHeader className="p-0">
              <CardTitle className="text-base/[1.2]">上傳規則</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-4 p-0">
              <Alert variant="info">
                <AlertMain>
                  <AlertIcon />
                  <AlertBody>
                    <AlertTitle>失敗了可以只重試那一個</AlertTitle>
                    <AlertDescription>
                      每個檔案各自有自己的進度與結果。其中一個失敗不會影響其他檔案，那一列會出現重試。
                    </AlertDescription>
                  </AlertBody>
                </AlertMain>
              </Alert>
              <DescriptionList>
                <DescriptionItem>
                  <DescriptionTerm>可接受格式</DescriptionTerm>
                  <DescriptionDetails>PDF・PNG・JPG・SVG・MP4・XLSX</DescriptionDetails>
                </DescriptionItem>
                <DescriptionItem>
                  <DescriptionTerm>單檔上限</DescriptionTerm>
                  <DescriptionDetails>200 MB</DescriptionDetails>
                </DescriptionItem>
                <DescriptionItem>
                  <DescriptionTerm>一次可傳</DescriptionTerm>
                  <DescriptionDetails>最多 20 個檔案</DescriptionDetails>
                </DescriptionItem>
                <DescriptionItem>
                  <DescriptionTerm>資料夾</DescriptionTerm>
                  <DescriptionDetails>拖整個資料夾進來會保留層級</DescriptionDetails>
                </DescriptionItem>
              </DescriptionList>
            </CardContent>
          </Card>
        </div>
      </TabsContent>

      {/* ---- 詳情與版本 --------------------------------------------------- */}
      <TabsContent value="details" className="flex flex-col gap-4">
        <Card variant="outlined" className="gap-4 p-6">
          <CardHeader className="p-0">
            <CardTitle className="text-base/[1.2]">有版本紀錄的檔案</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <List variant="divided">
              {versionable.map((f) => {
                const Icon = KIND_ICON[f.kind];
                return (
                  <ListItem key={f.id} interactive onClick={() => setDetailId(f.id)}>
                    <ListItemContent>
                      <ListItemTitle>
                        <span className="flex items-center gap-2">
                          <Icon className="size-4 shrink-0 text-(--fc-nav-muted)" aria-hidden="true" />
                          {f.name}
                        </span>
                      </ListItemTitle>
                      <ListItemDescription>
                        {sizeOf(f)}・{VERSIONS[f.id].length} 個版本・最後修改 {f.modified}
                      </ListItemDescription>
                    </ListItemContent>
                    <ListItemTrailing>
                      <Chip variant="secondary" size="sm">
                        {VERSIONS[f.id][0].tag}
                      </Chip>
                    </ListItemTrailing>
                  </ListItem>
                );
              })}
            </List>
          </CardContent>
        </Card>
        <p className="font-sans text-sm text-(--text-secondary)">
          點一列會從右邊滑出詳細資訊。清單留在原地 —— 看完一個接著看下一個，不用每次回到列表重新找位置。
        </p>
      </TabsContent>

      {/* ---- 分享與權限 --------------------------------------------------- */}
      <TabsContent value="share" className="flex flex-col gap-4">
        <Card variant="outlined" className="gap-4 p-6">
          <CardHeader className="p-0">
            <CardTitle className="text-base/[1.2]">選一個檔案來設定分享</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <List variant="divided">
              {files.map((f) => {
                const Icon = KIND_ICON[f.kind];
                return (
                  <ListItem key={f.id} interactive onClick={() => setShareId(f.id)}>
                    <ListItemContent>
                      <ListItemTitle>
                        <span className="flex items-center gap-2">
                          <Icon className="size-4 shrink-0 text-(--fc-nav-muted)" aria-hidden="true" />
                          {f.name}
                        </span>
                      </ListItemTitle>
                      <ListItemDescription>
                        {f.shared === 0 ? "尚未分享" : `已分享給 ${f.shared} 位`}
                        {f.link ? "・有公開連結" : ""}
                      </ListItemDescription>
                    </ListItemContent>
                    <ListItemTrailing>
                      {f.link ? (
                        <Badge variant="warning" tone="soft" size="md">
                          公開
                        </Badge>
                      ) : (
                        <Badge variant="info" tone="soft" size="md">
                          僅限成員
                        </Badge>
                      )}
                    </ListItemTrailing>
                  </ListItem>
                );
              })}
            </List>
          </CardContent>
        </Card>
      </TabsContent>

      {/* ---- 詳情側邊欄（分頁三與檔案瀏覽共用） --------------------------- */}
      <Drawer open={detail !== null} onOpenChange={(next) => (next ? null : setDetailId(null))}>
        <DrawerContent side="right" size="lg">
          <DrawerHeader className="h-auto flex-col items-start justify-center gap-1 py-4">
            <DrawerTitle>{detail?.name}</DrawerTitle>
            <DrawerDescription>
              {detail ? `${KIND_LABEL[detail.kind]}・${sizeOf(detail)}` : ""}
            </DrawerDescription>
          </DrawerHeader>
          <DrawerBody className="flex flex-col gap-8">
            <div className="flex flex-col gap-3">
              <p className="font-sans text-sm font-bold text-(--fc-page-title)">檔案資訊</p>
              <DescriptionList>
                <DescriptionItem>
                  <DescriptionTerm>大小</DescriptionTerm>
                  <DescriptionDetails>{detail ? sizeOf(detail) : "—"}</DescriptionDetails>
                </DescriptionItem>
                {detail?.meta ? (
                  <DescriptionItem>
                    <DescriptionTerm>{detail.kind === "doc" ? "頁數" : detail.kind === "sheet" ? "工作表" : "規格"}</DescriptionTerm>
                    <DescriptionDetails>{detail.meta}</DescriptionDetails>
                  </DescriptionItem>
                ) : null}
                <DescriptionItem>
                  <DescriptionTerm>擁有者</DescriptionTerm>
                  <DescriptionDetails>{detail ? ownerOf(detail.owner).name : "—"}</DescriptionDetails>
                </DescriptionItem>
                <DescriptionItem>
                  <DescriptionTerm>最後修改</DescriptionTerm>
                  <DescriptionDetails>{detail?.modified ?? "—"}</DescriptionDetails>
                </DescriptionItem>
                <DescriptionItem>
                  <DescriptionTerm>建立於</DescriptionTerm>
                  <DescriptionDetails>
                    {detail && VERSIONS[detail.id] ? VERSIONS[detail.id][VERSIONS[detail.id].length - 1].when : "—"}
                  </DescriptionDetails>
                </DescriptionItem>
              </DescriptionList>
            </div>

            <div className="flex flex-col gap-3">
              <p className="flex items-center gap-2 font-sans text-sm font-bold text-(--fc-page-title)">
                <History className="size-4" aria-hidden="true" />
                版本歷史
              </p>
              <List variant="divided">
                {(detail && VERSIONS[detail.id] ? VERSIONS[detail.id] : []).map((v, i) => (
                  <ListItem key={v.tag}>
                    <ListItemContent>
                      <ListItemTitle>
                        <span className="flex items-center gap-2">
                          {v.tag}
                          {i === 0 ? (
                            <Badge variant="success" tone="soft" size="md">
                              目前
                            </Badge>
                          ) : null}
                        </span>
                      </ListItemTitle>
                      <ListItemDescription>
                        {v.when}・{ownerOf(v.who).name}・{v.note}
                      </ListItemDescription>
                    </ListItemContent>
                    <ListItemTrailing>
                      {/* 目前的版本沒有「還原成自己」這回事，所以那一列沒有按鈕，
                          而不是給一顆按了沒反應的。 */}
                      {i === 0 ? null : (
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() =>
                            notify({
                              variant: "simple",
                              position: "bottom-center",
                              body: `${detail?.name} 已還原到 ${v.tag}`,
                            })
                          }
                        >
                          <RotateCcw aria-hidden="true" />
                          還原
                        </Button>
                      )}
                    </ListItemTrailing>
                  </ListItem>
                ))}
              </List>
            </div>

            <div className="flex flex-col gap-3">
              <p className="font-sans text-sm font-bold text-(--fc-page-title)">操作日誌</p>
              <Timeline>
                {(detail && LOGS[detail.id] ? LOGS[detail.id] : []).map((e) => (
                  <TimelineItem key={e.what} status={e.status} size="compact">
                    <TimelineContent>
                      <TimelineHeader>
                        <TimelineTitle>{e.what}</TimelineTitle>
                        <TimelineTime>{e.when}</TimelineTime>
                      </TimelineHeader>
                    </TimelineContent>
                  </TimelineItem>
                ))}
              </Timeline>
            </div>
          </DrawerBody>
          <DrawerFooter>
            <Button variant="secondary" onClick={() => setDetailId(null)}>
              關閉
            </Button>
            <Button
              onClick={() => {
                if (detail) {
                  setDetailId(null);
                  openShare(detail.id);
                }
              }}
            >
              <Share2 aria-hidden="true" />
              分享
            </Button>
          </DrawerFooter>
        </DrawerContent>
      </Drawer>

      {/* ---- 分享彈窗（分頁四與檔案瀏覽共用） ----------------------------- */}
      <Dialog open={shareFile !== null} onOpenChange={(next) => (next ? null : setShareId(null))}>
        <DialogContent size="lg" container={host}>
          <DialogHeader>
            <DialogTitle>分享「{shareFile?.name}」</DialogTitle>
            <DialogDescription>邀請成員，或產生一條任何人都打得開的連結。</DialogDescription>
          </DialogHeader>
          <div className="flex flex-col gap-6 py-4">
            <form
              noValidate
              className="flex flex-wrap items-end gap-3"
              onSubmit={(event) => {
                event.preventDefault();
                const mail = invite.trim();
                if (!mail.includes("@")) return;
                setMembers((all) => [
                  ...all,
                  { id: `m${Date.now()}`, name: mail.split("@")[0], initials: mail[0].toUpperCase(), mail, role: inviteRole },
                ]);
                setInvite("");
                notify({ variant: "simple", position: "bottom-center", body: `已邀請 ${mail}` });
              }}
            >
              <Field
                id="share-mail"
                label="邀請成員"
                className="min-w-0 flex-1"
                error={invite && !invite.includes("@") ? "這不是一個 email 位址。" : undefined}
              >
                <Input
                  {...fieldControlProps("share-mail", { error: invite && !invite.includes("@") ? "x" : undefined })}
                  value={invite}
                  onChange={(e) => setInvite(e.target.value)}
                  placeholder="name@example.com"
                />
              </Field>
              <Select value={inviteRole} onValueChange={setInviteRole}>
                <SelectTrigger aria-label="邀請時給的權限" className="w-[130px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent container={host}>
                  {ROLES.map((r) => (
                    <SelectItem key={r.value} value={r.value}>
                      {r.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Button type="submit" disabled={!invite.includes("@")}>
                邀請
              </Button>
            </form>

            <div className="flex flex-col gap-3">
              <p className="font-sans text-sm font-bold text-(--fc-page-title)">有權限的人</p>
              <List variant="divided">
                {members.map((m) => (
                  <ListItem key={m.id}>
                    <ListItemContent>
                      <ListItemTitle>
                        <span className="flex items-center gap-2">
                          <Avatar size="xs" initials={m.initials} alt={m.name} />
                          {m.name}
                        </span>
                      </ListItemTitle>
                      <ListItemDescription>{m.mail}</ListItemDescription>
                    </ListItemContent>
                    <ListItemTrailing>
                      <Select
                        value={m.role}
                        onValueChange={(next) =>
                          setMembers((all) => all.map((x) => (x.id === m.id ? { ...x, role: next } : x)))
                        }
                      >
                        <SelectTrigger aria-label={`${m.name} 的權限`} className="w-[130px]">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent container={host}>
                          {ROLES.map((r) => (
                            <SelectItem key={r.value} value={r.value}>
                              {r.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </ListItemTrailing>
                  </ListItem>
                ))}
              </List>
            </div>

            <div className="flex flex-col gap-3 border-t border-(--fc-hairline) pt-4">
              <span className="flex flex-wrap items-center justify-between gap-3">
                <span className="flex flex-col gap-1">
                  <span className="flex items-center gap-2 font-sans text-sm font-bold text-(--fc-page-title)">
                    <Link2 className="size-4" aria-hidden="true" />
                    公開連結
                  </span>
                  <span className="font-sans text-xs text-(--text-secondary)">
                    {linkOn ? "任何拿到連結的人都打得開" : "關閉時，只有上面列出的人進得來"}
                  </span>
                </span>
                <Switch checked={linkOn} onCheckedChange={setLinkOn} aria-label="開啟公開連結" />
              </span>

              {/* 連結的設定只有在連結開著的時候才出現 —— 關著卻列出一排可以調的
                  選項，會讓人以為那些設定正在生效。 */}
              {linkOn ? (
                <div className="flex flex-col gap-4">
                  <div className="grid grid-cols-[minmax(0,1fr)] gap-3 sm:grid-cols-2">
                    <Field id="share-expiry" label="有效期限">
                      <Select value={expiry} onValueChange={setExpiry}>
                        <SelectTrigger {...fieldControlProps("share-expiry")} className="w-full">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent container={host}>
                          {EXPIRY.map((e) => (
                            <SelectItem key={e.value} value={e.value}>
                              {e.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </Field>
                    <Field id="share-limit" label="下載次數上限">
                      <Select value={limit} onValueChange={setLimit}>
                        <SelectTrigger {...fieldControlProps("share-limit")} className="w-full">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent container={host}>
                          {LIMITS.map((l) => (
                            <SelectItem key={l.value} value={l.value}>
                              {l.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </Field>
                  </div>

                  <span className="flex flex-wrap items-center justify-between gap-3">
                    <span className="font-sans text-sm text-(--fc-body)">密碼保護</span>
                    <Switch checked={passOn} onCheckedChange={setPassOn} aria-label="開啟密碼保護" />
                  </span>
                  {passOn ? (
                    <Field id="share-pass" label="密碼" hint="至少 6 個字元。設定後，開啟連結的人要先輸入密碼。">
                      <Input
                        {...fieldControlProps("share-pass")}
                        type="text"
                        value={pass}
                        onChange={(e) => setPass(e.target.value)}
                        placeholder="輸入密碼"
                      />
                    </Field>
                  ) : null}

                  <span className="flex flex-wrap items-center gap-3 rounded-md bg-(--fc-chip-bg) px-4 py-3">
                    <span className="min-w-0 flex-1 truncate font-mono text-xs text-(--fc-body)">
                      https://drive.syncrobotic.example/s/{shareFile?.id}
                    </span>
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => {
                        navigator.clipboard?.writeText(`https://drive.syncrobotic.example/s/${shareFile?.id}`);
                        notify({ variant: "simple", position: "bottom-center", body: "連結已複製" });
                      }}
                    >
                      複製連結
                    </Button>
                  </span>

                  {/* 目前的設定用一句話講完，而不是讓人自己把三個選單讀成一句。 */}
                  <p className="font-sans text-xs text-(--text-secondary)">
                    目前：{EXPIRY.find((e) => e.value === expiry)?.label}、
                    {LIMITS.find((l) => l.value === limit)?.label}
                    {passOn ? "、需要密碼" : "、不需要密碼"}。
                  </p>
                </div>
              ) : null}
            </div>
          </div>
          <DialogFooter>
            <Button variant="secondary" onClick={() => setShareId(null)}>
              完成
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {stack}
    </Tabs>
  );
}

/** 網格與清單兩邊的列都用同一顆選單 —— 兩邊各寫一份的話，加一個動作就會有一邊
 *  漏掉。 */
function FileMenu({
  file,
  host,
  onDetail,
  onShare,
  onRemove,
}: {
  file: FileRow;
  host: HTMLDivElement | null;
  onDetail: () => void;
  onShare: () => void;
  onRemove: () => void;
}) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          aria-label={`${file.name} 的操作`}
          className="size-7 shrink-0 rounded text-muted-foreground hover:bg-muted hover:text-foreground"
        >
          <MoreVertical aria-hidden="true" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" container={host}>
        {/* 資料夾沒有版本歷史，那一項就停用而不是點了才說沒有。 */}
        <DropdownMenuItem disabled={file.kind === "folder"} onSelect={onDetail}>
          詳細資訊與版本
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={onShare}>分享與權限</DropdownMenuItem>
        <DropdownMenuItem onSelect={() => navigator.clipboard?.writeText(file.name)}>複製名稱</DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem variant="destructive" onSelect={onRemove}>
          刪除
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
