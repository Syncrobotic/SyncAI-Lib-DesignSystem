"use client";

import * as React from "react";
import { createPortal } from "react-dom";
import { Bell, Lock, Trash2 } from "lucide-react";
import {
  Alert,
  AlertBody,
  AlertClose,
  AlertDescription,
  AlertIcon,
  AlertMain,
  AlertTitle,
} from "@/registry/syncai/ui/alert";
import { Badge } from "@/registry/syncai/ui/badge";
import { Button } from "@/registry/syncai/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/registry/syncai/ui/dialog";
import { EmptyState } from "@/registry/syncai/ui/empty-state";
import { LoadingOverlay } from "@/registry/syncai/ui/loading-overlay";
import { Progress } from "@/registry/syncai/ui/progress";
import { Skeleton } from "@/registry/syncai/ui/skeleton";
import { Field, fieldControlProps } from "@/registry/syncai/ui/field";
import { FileUpload, FileUploadButton } from "@/registry/syncai/ui/file-upload";
import { Input } from "@/registry/syncai/ui/input";
import {
  List,
  ListItem,
  ListItemContent,
  ListItemDescription,
  ListItemTitle,
  ListItemTrailing,
} from "@/registry/syncai/ui/list";
import { Popover, PopoverContent, PopoverTrigger } from "@/registry/syncai/ui/popover";
import { Segmented } from "@/registry/syncai/ui/segmented";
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
import { TopBar, TopBarGroup, TopBarIconButton, TopBarTitle } from "@/registry/syncai/ui/top-bar";
import { BrandScope, useBrand } from "@/components/components/brand-tabs";
import { PreviewPanel, ShowcaseSection } from "@/components/components/showcase-section";
import { patternPage } from "@/components/patterns/patterns";
import { Reveal } from "@/components/motion/reveal";

/* ---------------------------------------------------------------------------
 * Patterns > 反饋與系統狀態.
 *
 * Three ranges of the same job — telling someone what the system is doing.
 * The screen with nothing on it yet, the notice that does not interrupt, and
 * the one question that has to be answered before anything happens.
 *
 * All three work on the same thing — a file upload area — so the difference
 * between the three ranges is visible rather than described: the same block
 * when it is empty, while it reports, and when it is about to lose something.
 *
 * Everything here is the shipped component: FileUpload and FileUploadButton,
 * EmptyState, Alert, Toast, Popover, List, Dialog, Field, Segmented and the
 * Top Bar the notification bell hangs in.
 * ------------------------------------------------------------------------- */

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
  position: ToastPosition;
  title?: string;
  body: string;
  undo?: () => void;
};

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

/* ----------------------------- 01. Empty States ----------------------------- */

type EmptyCase = "first-run" | "cleared" | "forbidden";

const EMPTY_CASES: { value: EmptyCase; label: string }[] = [
  { value: "first-run", label: "首次使用" },
  { value: "cleared", label: "資料已清空" },
  { value: "forbidden", label: "無權限" },
];

/** 上傳區塊的說明文字只寫一次，三個情境共用同一組字。 */
const ZONE_LABEL = "點一下上傳，或把檔案拖進來";
const ZONE_HINT = "PDF、PNG、JPG，單檔最大 10 MB";

function EmptyStatesDemo() {
  const { notify, stack } = useNotes();
  const [which, setWhich] = React.useState<EmptyCase>("first-run");

  return (
    <div className="flex w-full max-w-[560px] flex-col items-center gap-6">
      <Segmented
        aria-label="空狀態的情境"
        options={EMPTY_CASES}
        value={which}
        onValueChange={(next) => setWhich(next as EmptyCase)}
      />

      {/* 三種空不是同一種空：第一次來要邀請他開始，清空後要說清楚是他做的，
          沒有權限則不能假裝是「還沒有資料」。 */}
      {which === "first-run" ? (
        /* 第一次來的空狀態，出口就是這個區塊本身 —— 不必先讀一段說明、再去別的
           地方找按鈕。所以這裡不畫 EmptyState，直接放 File Upload 的拖放區。 */
        <FileUpload
          label={ZONE_LABEL}
          hint={ZONE_HINT}
          onFilesSelected={(files) =>
            notify({
              variant: "simple",
              position: "bottom-center",
              body: `已加入 ${files.length} 個檔案`,
            })
          }
        />
      ) : which === "cleared" ? (
        <EmptyState
          variant="no-data"
          title="這個資料夾是空的"
          description="裡面的 8 個檔案已於 3 月 12 日移到垃圾桶，30 天內都還能還原。"
          actions={
            <div className="flex flex-wrap items-center justify-center gap-3">
              {/* 空狀態的主要動作就是上傳本身，用同一顆 File Upload 的按鈕。 */}
              <FileUploadButton
                onFilesSelected={(files) =>
                  notify({
                    variant: "success",
                    position: "top-right",
                    title: `已上傳 ${files.length} 個檔案`,
                    body: files[0].name,
                  })
                }
              >
                上傳檔案
              </FileUploadButton>
              <Button variant="ghost">開啟垃圾桶</Button>
            </div>
          }
        />
      ) : (
        <div className="flex w-full flex-col items-center gap-6">
          <EmptyState
            variant="error"
            icon={<Lock />}
            title="沒有這個資料夾的上傳權限"
            description="你的角色是「檢視者」，可以看檔案但不能上傳。需要的話可以向擁有者申請。"
            actions={
              <Button
                variant="secondary"
                onClick={() =>
                  notify({
                    variant: "success",
                    position: "top-right",
                    title: "已送出申請",
                    body: "資料夾擁有者會收到通知。",
                  })
                }
              >
                申請上傳權限
              </Button>
            }
          />
          {/* 沒有權限跟沒有資料是兩件事：區塊還在原地，只是按不動 —— 這比把它
              整個藏起來誠實，使用者才知道拿到權限之後會長什麼樣子。 */}
          <FileUpload disabled label="目前無法上傳到這個資料夾" hint="取得權限後就能在這裡上傳" />
        </div>
      )}
      {stack}
    </div>
  );
}

/* -------------------------- 02. Notifications & Toasts ---------------------- */

type Inbox = { id: number; title: string; body: string; when: string; unread: boolean };

const INBOX: Inbox[] = [
  { id: 1, title: "李佳蓉 分享了一份檔案", body: "「2026 年度預算.xlsx」已加到與我共用。", when: "8 分鐘前", unread: true },
  { id: 2, title: "儲存空間快用完了", body: "已使用 92%，只剩 1.6 GB。", when: "今天 09:00", unread: true },
  { id: 3, title: "「設計稿」上傳完成", body: "42 個檔案，共 1.2 GB。", when: "昨天", unread: false },
];

function NotificationsDemo() {
  const brandProps = useBrandProps();
  const { notify, stack } = useNotes();
  const [banner, setBanner] = React.useState(true);
  const [inbox, setInbox] = React.useState(INBOX);

  const unread = inbox.filter((item) => item.unread).length;

  return (
    <div className="flex w-full flex-col gap-6">
      {/* 一個假的產品外框，因為這三種通知的差別就在它們各自待在哪裡。 */}
      <div className="flex flex-col overflow-hidden rounded-lg border border-(--fc-hairline)">
        {banner ? (
          /* 全域 Banner：影響所有人、跟單一操作無關的事，橫跨整個畫面頂端。 */
          <Alert variant="warning" className="rounded-none border-x-0 border-t-0">
            <AlertMain>
              <AlertIcon />
              <AlertBody>
                <AlertTitle>排定維護</AlertTitle>
                <AlertDescription>系統將於今晚 23:00–23:30 暫停上傳與同步，已上傳的檔案不受影響。</AlertDescription>
              </AlertBody>
            </AlertMain>
            <AlertClose onClick={() => setBanner(false)} />
          </Alert>
        ) : null}

        <TopBar size="md" surface="solid" className="rounded-none border-x-0 border-t-0">
          <TopBarGroup className="w-full justify-between">
            <TopBarTitle>Drive</TopBarTitle>
            {/* 通知中心：不急、但要留著的事，收在一個可以回頭翻的地方。 */}
            <Popover>
              <PopoverTrigger asChild>
                <TopBarIconButton aria-label={`通知（${unread} 則未讀）`} className="relative">
                  <Bell aria-hidden="true" />
                  {unread > 0 ? (
                    <span
                      aria-hidden="true"
                      className="absolute -top-0.5 -right-0.5 size-2 rounded-full bg-(--alert-error-fg)"
                    />
                  ) : null}
                </TopBarIconButton>
              </PopoverTrigger>
              <PopoverContent align="end" className="w-[360px] p-0" {...brandProps}>
                <div className="flex items-center justify-between border-b border-(--menu-separator) px-4 py-3">
                  <span className="font-sans text-sm font-bold text-(--fc-anchor-grey)">通知</span>
                  {unread > 0 ? (
                    <Button
                      variant="link"
                      size="sm"
                      onClick={() => setInbox((all) => all.map((item) => ({ ...item, unread: false })))}
                    >
                      全部標為已讀
                    </Button>
                  ) : null}
                </div>
                {inbox.length > 0 ? (
                  <List variant="divided" className="rounded-none border-0 shadow-none">
                    {inbox.map((item) => (
                      <ListItem
                        key={item.id}
                        interactive
                        onClick={() =>
                          setInbox((all) => all.map((each) => (each.id === item.id ? { ...each, unread: false } : each)))
                        }
                      >
                        <ListItemContent>
                          <ListItemTitle>{item.title}</ListItemTitle>
                          <ListItemDescription>{item.body}</ListItemDescription>
                        </ListItemContent>
                        <ListItemTrailing className="flex-col items-end gap-1">
                          <span className="font-sans text-[12px]/[20px] text-(--fc-body)">{item.when}</span>
                          {item.unread ? (
                            <Badge variant="info" tone="soft" size="md">
                              未讀
                            </Badge>
                          ) : null}
                        </ListItemTrailing>
                      </ListItem>
                    ))}
                  </List>
                ) : (
                  <EmptyState variant="no-data" size="sm" title="沒有通知" className="py-8" />
                )}
              </PopoverContent>
            </Popover>
          </TopBarGroup>
        </TopBar>

        <div className="flex flex-col gap-6 p-10">
          {/* 三種通知講的都是這一塊：Banner 說它等一下會停，Toast 說它剛剛做完
              了什麼，通知中心留著前幾次的結果。所以它要在同一個畫面裡。 */}
          <FileUpload
            // 這一段示範的是通知，不是上傳本身的進度，所以檔案直接就位，
            // 由 Toast 負責說「上傳好了」。
            simulateUpload={false}
            label={ZONE_LABEL}
            hint={ZONE_HINT}
            onFilesSelected={(files) =>
              notify({
                variant: "success",
                position: "top-right",
                title: `已上傳 ${files.length} 個檔案`,
                body: files.length > 2 ? `${files[0].name} 等 ${files.length} 個檔案` : files.map((f) => f.name).join("、"),
              })
            }
          />

          <div className="flex flex-wrap items-center justify-center gap-3">
            {/* 手邊沒有檔案也看得到另外兩種 Toast：一句話的貼片與帶標題的卡片。 */}
            <Button
              variant="secondary"
              onClick={() =>
                notify({
                  variant: "success",
                  position: "top-right",
                  title: "已建立分享連結",
                  body: "任何取得連結的人都可以檢視這個資料夾。",
                })
              }
            >
              分享資料夾
            </Button>
            <Button
              variant="secondary"
              onClick={() => notify({ variant: "simple", position: "bottom-center", body: "已複製分享連結" })}
            >
              複製連結
            </Button>
            {banner ? null : (
              <Button variant="ghost" onClick={() => setBanner(true)}>
                把 Banner 叫回來
              </Button>
            )}
          </div>
        </div>
      </div>
      {stack}
    </div>
  );
}

/* ---------------------------- 03. Loading States ---------------------------- */

/** 四種「正在忙」，差別在兩個問題：知不知道還要多久，以及這段時間裡其他地方還能
 *  不能用。最後一種是整頁阻斷 —— LoadingOverlay 會 portal 到 body、鎖住捲動、吞掉
 *  Tab，所以它是最後手段而不是預設值，而且這裡只能點開 1.6 秒，常駐會把文件頁
 *  一起鎖死。 */
function LoadingStatesDemo() {
  const [busy, setBusy] = React.useState(false);

  React.useEffect(() => {
    if (!busy) return;
    const timer = setTimeout(() => setBusy(false), 1600);
    return () => clearTimeout(timer);
  }, [busy]);

  return (
    <div className="grid w-full grid-cols-[minmax(0,1fr)] gap-x-10 gap-y-8 sm:grid-cols-2">
      <div className="flex flex-col gap-3">
        <span className="font-sans text-sm font-bold">Skeleton — 版面已知、資料未到</span>
        <div className="flex flex-col gap-2">
          <Skeleton className="h-4 w-2/3" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-1/2" />
        </div>
        <span className="font-sans text-xs text-(--text-secondary)">
          先把形狀畫出來，資料到了就填進去，畫面不會跳。不知道會載入成什麼形狀就不要用 —— 骨架等於先承諾了版面。
        </span>
      </div>

      <div className="flex flex-col gap-3">
        <span className="font-sans text-sm font-bold">Progress — 知道還剩多少</span>
        <Progress value={64} aria-label="上傳進度" />
        <span className="font-sans text-xs text-(--text-secondary)">
          有分母就把分母說出來。其實不知道進度的時候別假裝 —— 假的進度條走到 90% 卡住，比沒有更傷信任。
        </span>
      </div>

      <div className="flex flex-col gap-3">
        <span className="font-sans text-sm font-bold">Button loading — 只有那一顆在忙</span>
        <Button loading className="self-start">
          儲存中
        </Button>
        <span className="font-sans text-xs text-(--text-secondary)">
          畫面其他地方照常可用，順便擋掉連點兩次。會跑很久的事不要用 —— 按鈕轉超過幾秒，使用者會以為當掉了。
        </span>
      </div>

      <div className="flex flex-col gap-3">
        <span className="font-sans text-sm font-bold">Loading Overlay — 整頁都不能動</span>
        <Button variant="secondary" className="self-start" onClick={() => setBusy(true)}>
          產生月結報表
        </Button>
        <span className="font-sans text-xs text-(--text-secondary)">
          它鎖住捲動與 Tab，送出之後在等伺服器、期間按什麼都只會更糟的時候才用。只有一塊在重算就別用它。
        </span>
        <LoadingOverlay open={busy} label="產生中…" />
      </div>
    </div>
  );
}

/* ------------------------- 04. Confirmation Dialogs ------------------------- */

const FOLDER = "Marketing-2026";

function ConfirmationDemo() {
  const brandProps = useBrandProps();
  const { notify, stack } = useNotes();
  const [files, setFiles] = React.useState(["年度預算.xlsx", "產品說明.pdf", "團隊合照.jpg"]);
  /** 同名的檔案不是錯誤，是雲端硬碟每天在發生的事 —— 補一個序號，兩份都留著。 */
  const upload = (picked: File[]) =>
    setFiles((all) => {
      const next = [...all];
      picked.forEach((file) => {
        const dot = file.name.lastIndexOf(".");
        const stem = dot > 0 ? file.name.slice(0, dot) : file.name;
        const extension = dot > 0 ? file.name.slice(dot) : "";
        let name = file.name;
        for (let n = 1; next.includes(name); n += 1) name = `${stem} (${n})${extension}`;
        next.unshift(name);
      });
      return next;
    });
  const [open, setOpen] = React.useState(false);
  const [typed, setTyped] = React.useState("");
  const [deleted, setDeleted] = React.useState(false);

  const matches = typed.trim() === FOLDER;

  return (
    <div className="flex w-full flex-col items-center gap-6">
      <div className="flex flex-wrap items-center justify-center gap-3">
        {/* 可以復原的，就不要先問 —— 做完再給一條回頭路。 */}
        <Button
          variant="secondary"
          disabled={files.length === 0}
          onClick={() => {
            const [first, ...rest] = files;
            setFiles(rest);
            notify({
              variant: "info",
              position: "top-right",
              title: "已移到垃圾桶",
              body: first,
              undo: () => setFiles((all) => [first, ...all]),
            });
          }}
        >
          <Trash2 aria-hidden="true" />
          刪除一個檔案（可復原）
        </Button>

        {/* 不可逆的，先問 —— 而且要讓他把名字打出來，光是「確定」太容易誤按。 */}
        <Dialog
          open={open}
          onOpenChange={(next) => {
            setOpen(next);
            if (next) setTyped("");
          }}
        >
          <DialogTrigger asChild>
            <Button variant="secondary" disabled={deleted}>
              <Trash2 aria-hidden="true" />
              永久刪除資料夾
            </Button>
          </DialogTrigger>
          <DialogContent size="sm" {...brandProps}>
            <form
              noValidate
              onSubmit={(event) => {
                event.preventDefault();
                if (!matches) return;
                setOpen(false);
                setDeleted(true);
                notify({
                  variant: "error",
                  position: "top-right",
                  title: "資料夾已永久刪除",
                  body: `${FOLDER} 與其中的 ${files.length} 個檔案已不可復原。`,
                });
              }}
              className="flex flex-col gap-6"
            >
              <DialogHeader>
                <DialogTitle>永久刪除資料夾</DialogTitle>
                <DialogDescription>
                  {FOLDER} 與其中的 {files.length} 個檔案會被直接永久刪除，不會進垃圾桶。這個動作無法復原。
                </DialogDescription>
              </DialogHeader>

              <Field
                id="confirm-folder"
                label={`請輸入 ${FOLDER} 以確認`}
                hint="大小寫要完全一致。"
                error={typed && !matches ? "名稱不符。" : undefined}
              >
                <Input
                  {...fieldControlProps("confirm-folder", {
                    error: typed && !matches ? "x" : undefined,
                    hint: true,
                  })}
                  value={typed}
                  autoFocus
                  autoComplete="off"
                  placeholder={FOLDER}
                  onChange={(event) => setTyped(event.target.value)}
                />
              </Field>

              <DialogFooter>
                <DialogClose asChild>
                  <Button type="button" variant="ghost">
                    取消
                  </Button>
                </DialogClose>
                {/* 名字對上之前，主要動作按不下去。 */}
                <Button type="submit" disabled={!matches}>
                  永久刪除
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* 兩顆按鈕在動的是同一份東西，所以它要在畫面上看得見 —— 而且要補得回來，
          不然按過兩次就沒得按了。補回來的方法就是 File Upload 的那顆按鈕。 */}
      {deleted ? (
        <EmptyState
          variant="error"
          size="md"
          title="資料夾已刪除"
          description={`${FOLDER} 已不存在。這是「不可逆」的意思：畫面上沒有任何一顆按鈕能把它拿回來。`}
        />
      ) : files.length > 0 ? (
        <div className="flex w-full max-w-[420px] flex-col gap-3">
          <div className="flex items-center justify-between gap-4">
            <p className="font-sans text-[14px]/[normal] font-medium text-[color:var(--in-label-fg)]">
              已上傳的檔案（{files.length}）
            </p>
            <FileUploadButton size="sm" variant="ghost" onFilesSelected={upload}>
              上傳檔案
            </FileUploadButton>
          </div>
          <List variant="divided">
            {files.map((name) => (
              <ListItem key={name}>
                <ListItemContent>
                  <ListItemTitle>{name}</ListItemTitle>
                  <ListItemDescription>{FOLDER}</ListItemDescription>
                </ListItemContent>
                <ListItemTrailing>
                  <Badge variant="success" tone="soft" size="md">
                    已上傳
                  </Badge>
                </ListItemTrailing>
              </ListItem>
            ))}
          </List>
        </div>
      ) : (
        <EmptyState
          variant="no-data"
          size="sm"
          title="檔案都刪完了"
          description="剛才的每一次刪除都在 Toast 上留了「復原」—— 五秒內都還能拿回來。"
          actions={
            <FileUploadButton onFilesSelected={upload} variant="secondary">
              上傳檔案
            </FileUploadButton>
          }
        />
      )}
      {stack}
    </div>
  );
}

/* ---------------------------------- Code ------------------------------------ */

const loadingCode = `{/* 版面已知、資料未到 */}
<Skeleton className="h-4 w-2/3" />

{/* 知道還剩多少 —— 有分母就把分母說出來 */}
<Progress value={64} aria-label="上傳進度" />

{/* 只有那一顆在忙，其他地方照常 */}
<Button loading>儲存中</Button>

{/* 整頁都不能動：它 portal 到 body、鎖住捲動與 Tab。最後手段。 */}
<LoadingOverlay open={busy} label="產生中…" />`;

const emptyCode = `{/* 三種空不是同一種空 */}
{first ? (
  /* 第一次來的空，出口就是這個區塊本身 —— 不必先讀說明再去別的地方找按鈕 */
  <FileUpload
    label="點一下上傳，或把檔案拖進來"
    hint="PDF、PNG、JPG，單檔最大 10 MB"
    onFilesSelected={(files) => notify({ variant: "simple", body: \`已加入 \${files.length} 個檔案\` })}
  />
) : cleared ? (
  <EmptyState
    variant="no-data"
    title="這個資料夾是空的"
    description="裡面的 8 個檔案已於 3 月 12 日移到垃圾桶。"  {/* 說清楚是誰、什麼時候清掉的 */}
    {/* 空狀態的主要動作就是上傳本身 */}
    actions={<><FileUploadButton onFilesSelected={upload}>上傳檔案</FileUploadButton>
              <Button variant="ghost">開啟垃圾桶</Button></>}
  />
) : (
  <>
    <EmptyState
      variant="error" icon={<Lock />}
      title="沒有這個資料夾的上傳權限"                        {/* 不能假裝是「還沒有資料」 */}
      description="你的角色是「檢視者」。"
      actions={<Button variant="secondary">申請上傳權限</Button>}
    />
    {/* 區塊還在原地，只是按不動：使用者才知道拿到權限後會長什麼樣子 */}
    <FileUpload disabled label="目前無法上傳到這個資料夾" hint="取得權限後就能在這裡上傳" />
  </>
)}`;

const notificationCode = `{/* 影響所有人、跟單一操作無關 → 橫跨頂端的 Banner，使用者自己關 */}
<Alert variant="warning" className="rounded-none border-x-0 border-t-0">
  <AlertMain>
    <AlertIcon />
    <AlertBody>
      <AlertTitle>排定維護</AlertTitle>
      <AlertDescription>系統將於今晚 23:00–23:30 暫停上傳與同步。</AlertDescription>
    </AlertBody>
  </AlertMain>
  <AlertClose onClick={() => setBanner(false)} />
</Alert>

{/* 剛做完的事 → Toast，浮一下就走。這裡的「剛做完」就是上傳本身 */}
<FileUpload
  simulateUpload={false}                {/* 這段示範的是通知，不是進度 */}
  label="點一下上傳，或把檔案拖進來"
  onFilesSelected={(files) =>
    notify({ variant: "success", title: \`已上傳 \${files.length} 個檔案\`, body: names(files) })
  }
/>

{/* 不急但要留著 → 通知中心：鈴鐺上一顆未讀點，內容是一份可以回頭翻的清單 */}
<Popover>
  <PopoverTrigger asChild>
    <TopBarIconButton aria-label={\`通知（\${unread} 則未讀）\`}>
      <Bell />{unread > 0 ? <span className="absolute -top-0.5 -right-0.5 size-2 rounded-full bg-(--alert-error-fg)" /> : null}
    </TopBarIconButton>
  </PopoverTrigger>
  <PopoverContent align="end" className="w-[360px] p-0">
    <div className="flex items-center justify-between border-b px-4 py-3">
      <span>通知</span>
      <Button variant="link" size="sm" onClick={markAllRead}>全部標為已讀</Button>
    </div>
    <List variant="divided">{/* 每一則是一個 ListItem，未讀掛一顆 Badge */}</List>
  </PopoverContent>
</Popover>`;

const confirmCode = `{/* 清單要補得回來，不然按過兩次就沒得按了 —— 補的方法就是同一顆上傳按鈕 */}
<FileUploadButton size="sm" variant="ghost" onFilesSelected={upload}>上傳檔案</FileUploadButton>

{/* 可以復原的，做完再給一條回頭路 —— 不要先問 */}
<Button onClick={() => {
  remove(file);
  notify({ variant: "info", title: "已移到垃圾桶", body: file, undo: () => restore(file) });
}}>刪除一個檔案（可復原）</Button>

{/* 不可逆的，先問，而且要打出名字 —— 光是「確定」太容易誤按 */}
const matches = typed.trim() === FOLDER;

<DialogContent size="sm">
  <form noValidate onSubmit={submit} className="flex flex-col gap-6">
    <DialogHeader>
      <DialogTitle>永久刪除資料夾</DialogTitle>
      <DialogDescription>
        {FOLDER} 與其中的 24 個檔案會被直接永久刪除，不會進垃圾桶。這個動作無法復原。
      </DialogDescription>
    </DialogHeader>
    <Field id="confirm-folder" label={\`請輸入 \${FOLDER} 以確認\`} hint="大小寫要完全一致。"
           error={typed && !matches ? "名稱不符。" : undefined}>
      <Input id="confirm-folder" autoFocus value={typed} onChange={…} />
    </Field>
    <DialogFooter>
      <DialogClose asChild><Button type="button" variant="ghost">取消</Button></DialogClose>
      <Button type="submit" disabled={!matches}>永久刪除</Button>
    </DialogFooter>
  </form>
</DialogContent>`;

/* ---------------------------------- Page ------------------------------------ */

export default function FeedbackPatternPage() {
  // 名字與說明都住在 patterns.ts，側邊欄與索引卡片讀的是同一份。
  const { label, blurb } = patternPage("feedback");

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
            <div id="empty-states" className="scroll-mt-24">
              <ShowcaseSection
                title="01. Empty States"
                uses={["Empty State", "File Upload", "Segmented", "Button"]}
                code={emptyCode}
                codeFooter="三種空各有各的話要說：第一次來的空狀態直接就是可以拖放的上傳區，被清空要說清楚是誰什麼時候清的，沒有權限則把區塊留在原地但按不動 —— 不能假裝成「還沒有資料」。"
                previewClassName="sm:grid-cols-1"
              >
                <PreviewPanel className="min-h-[420px] items-center justify-center">
                  <EmptyStatesDemo />
                </PreviewPanel>
              </ShowcaseSection>
            </div>
          </Reveal>

          <Reveal>
            <div id="notifications" className="scroll-mt-24">
              <ShowcaseSection
                title="02. Notifications & Toasts"
                uses={["Toast", "Top Bar", "Popover", "List", "Badge", "Empty State", "Button"]}
                code={notificationCode}
                codeFooter="三種抵達方式圍著同一塊上傳區：影響所有人的用頂端 Banner，剛上傳完的事用 Toast（真的拖一個檔案進去就會看到），不急但要留著的收進鈴鐺後面的通知中心。"
                previewClassName="sm:grid-cols-1"
              >
                <PreviewPanel className="min-h-[420px] items-start justify-center">
                  <NotificationsDemo />
                </PreviewPanel>
              </ShowcaseSection>
            </div>
          </Reveal>

          <Reveal>
            <div id="loading" className="scroll-mt-24">
              <ShowcaseSection
                title="03. Loading States"
                uses={["Skeleton", "Progress", "Button", "Loading Overlay"]}
                code={loadingCode}
                codeFooter="兩個問題決定用哪一種：知不知道還要多久，以及這段時間裡其他地方還能不能用。只有最後一種是「整頁都不行」—— 它鎖住整份文件，所以是最後手段，不是預設值。"
                previewClassName="sm:grid-cols-1"
              >
                <PreviewPanel className="min-h-0 items-start py-8">
                  <LoadingStatesDemo />
                </PreviewPanel>
              </ShowcaseSection>
            </div>
          </Reveal>

          <Reveal>
            <div id="confirmation" className="scroll-mt-24">
              <ShowcaseSection
                title="04. Confirmation Dialogs"
                uses={["Dialog", "Field", "Input", "Inline Alert", "Toast", "Button"]}
                code={confirmCode}
                codeFooter="兩顆按鈕動的是同一份已上傳檔案清單，清單上方的上傳按鈕隨時把檔案補回來：可復原的直接做、Toast 附「復原」；不可逆的先問，而且要把資料夾名稱打對，主要動作才按得下去。"
                previewClassName="sm:grid-cols-1"
              >
                <PreviewPanel className="min-h-[460px] items-center justify-center">
                  <ConfirmationDemo />
                </PreviewPanel>
              </ShowcaseSection>
            </div>
          </Reveal>
        </div>
      </BrandScope>
    </div>
  );
}
