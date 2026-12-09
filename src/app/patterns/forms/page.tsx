"use client";

import * as React from "react";
import { createPortal } from "react-dom";
import { Check, Pencil } from "lucide-react";
import { Badge } from "@/registry/syncai/ui/badge";
import { Button } from "@/registry/syncai/ui/button";
import { Field, fieldControlProps } from "@/registry/syncai/ui/field";
import { Input, Textarea } from "@/registry/syncai/ui/input";
import {
  List,
  ListItem,
  ListItemContent,
  ListItemDescription,
  ListItemTitle,
  ListItemTrailing,
} from "@/registry/syncai/ui/list";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/registry/syncai/ui/select";
import { Spinner } from "@/registry/syncai/ui/spinner";
import { Switch } from "@/registry/syncai/ui/switch";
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
} from "@/registry/syncai/ui/toast";
import { BrandScope, useBrand } from "@/components/components/brand-tabs";
import { PreviewPanel, ShowcaseSection } from "@/components/components/showcase-section";
import { patternPage } from "@/components/patterns/patterns";
import { Reveal } from "@/components/motion/reveal";
import { cn } from "@/lib/utils";

/* ---------------------------------------------------------------------------
 * Patterns > 表單.
 *
 * Two working features rather than a list of rules: the one that creates
 * something and then lets you rename it, and a settings page that saves as you
 * go. Both are complete enough to lift — they validate, they refuse, they say
 * what they did — because the rules a form is made of (when to validate, what
 * an error replaces, which side the primary action sits on, how a save reports
 * itself) only show their worth while something is actually being filled in.
 * ------------------------------------------------------------------------- */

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

/* ------------------------------ Shared feedback ----------------------------- */

const TOAST_DWELL = 3000;

function useConfirmations() {
  const isClient = useIsClient();
  const brandProps = useBrandProps();
  const [notes, setNotes] = React.useState<{ id: number; title: string; body: string }[]>([]);
  const next = React.useRef(0);

  const confirm = React.useCallback((title: string, body: string) => {
    const id = next.current++;
    setNotes((all) => [...all, { id, title, body }]);
  }, []);

  const stack = isClient
    ? createPortal(
        <ToastProvider duration={TOAST_DWELL} swipeDirection="right">
          {notes.map((note) => (
            <Toast
              key={note.id}
              variant="success"
              {...brandProps}
              onOpenChange={(open) => {
                if (!open) setNotes((all) => all.filter((each) => each.id !== note.id));
              }}
            >
              <ToastMain>
                <ToastIcon />
                <ToastBody>
                  <ToastTitle>{note.title}</ToastTitle>
                  <ToastDescription>{note.body}</ToastDescription>
                </ToastBody>
              </ToastMain>
              <ToastClose />
            </Toast>
          ))}
          <ToastViewport position="top-right" />
        </ToastProvider>,
        document.body,
      )
    : null;

  return { confirm, stack };
}

/* ------------------------ 01. 新增聯絡人，然後改名字 --------------------------- */

type Contact = { id: number; name: string; email: string; group: string; favorite: boolean };
type CreateErrors = { name?: string; email?: string; group?: string };

const GROUPS = ["家人", "朋友", "同事", "客戶"];

/** 看起來像 email 就好 —— 真正能不能寄到，只有寄出去才知道。 */
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function RenameDialog({
  contact,
  taken,
  onRename,
}: {
  contact: Contact;
  taken: string[];
  onRename: (name: string) => void;
}) {
  const brandProps = useBrandProps();
  const [open, setOpen] = React.useState(false);
  const [value, setValue] = React.useState(contact.name);
  const [error, setError] = React.useState<string>();

  const save = (event: React.FormEvent) => {
    event.preventDefault();
    const name = value.trim();
    if (!name) return setError("姓名不能空白。");
    if (taken.includes(name) && name !== contact.name) return setError("通訊錄裡已經有同名的聯絡人。");
    setOpen(false);
    setError(undefined);
    onRename(name);
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (next) {
          setValue(contact.name);
          setError(undefined);
        }
      }}
    >
      <DialogTrigger asChild>
        <Button variant="ghost" size="sm" aria-label={`重新命名 ${contact.name}`}>
          <Pencil aria-hidden="true" />
          重新命名
        </Button>
      </DialogTrigger>
      <DialogContent size="sm" {...brandProps}>
        {/* 一個欄位的表單也是表單：Enter 送出、Esc 取消，按鈕順序與頁面上的一致。 */}
        <form noValidate onSubmit={save} className="flex flex-col gap-6">
          <DialogHeader>
            <DialogTitle>重新命名聯絡人</DialogTitle>
            <DialogDescription>共用的群組裡看到的名字也會一起更新。</DialogDescription>
          </DialogHeader>

          <Field id={`rename-${contact.id}`} label="姓名" required error={error}>
            <Input
              {...fieldControlProps(`rename-${contact.id}`, { error })}
              value={value}
              autoFocus
              onChange={(event) => {
                setValue(event.target.value);
                if (error) setError(undefined);
              }}
            />
          </Field>

          <DialogFooter>
            <DialogClose asChild>
              <Button type="button" variant="ghost">
                取消
              </Button>
            </DialogClose>
            <Button type="submit">儲存</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function CreateAndRename() {
  const { confirm, stack } = useConfirmations();
  const [contacts, setContacts] = React.useState<Contact[]>([
    { id: 0, name: "王小明", email: "ming@example.com", group: "同事", favorite: true },
  ]);
  const [name, setName] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [group, setGroup] = React.useState("");
  const [notes, setNotes] = React.useState("");
  const [favorite, setFavorite] = React.useState(true);
  const [errors, setErrors] = React.useState<CreateErrors>({});
  const nextId = React.useRef(1);

  const taken = contacts.map((contact) => contact.name);

  const validate = (): CreateErrors => {
    const found: CreateErrors = {};
    const trimmed = name.trim();
    if (!trimmed) found.name = "姓名不能空白。";
    else if (taken.includes(trimmed)) found.name = "通訊錄裡已經有同名的聯絡人。";
    const mail = email.trim();
    if (!mail) found.email = "電子郵件不能空白。";
    else if (!EMAIL.test(mail)) found.email = "看起來不像電子郵件，例如 name@example.com。";
    if (!group) found.group = "請選擇要放進哪個群組。";
    return found;
  };

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    const found = validate();
    setErrors(found);
    // 送出時才驗證，出錯就把游標送到第一個壞掉的欄位。
    if (found.name) return document.getElementById("create-name")?.focus();
    if (found.email) return document.getElementById("create-email")?.focus();
    if (found.group) return document.getElementById("create-group")?.focus();

    const contact = { id: nextId.current++, name: name.trim(), email: email.trim(), group, favorite };
    setContacts((all) => [...all, contact]);
    confirm("聯絡人已新增", `${contact.name} 已加入「${contact.group}」。`);
    setName("");
    setEmail("");
    setGroup("");
    setNotes("");
  };

  // 已經被判定錯的欄位，一修好就要馬上收回，不要等下一次送出才承認。
  const clear = (key: keyof CreateErrors) =>
    setErrors((current) => (current[key] ? { ...current, [key]: undefined } : current));

  return (
    <>
      {/* 手機那一欄也要 minmax(0,1fr)：軌道的自動最小寬是 min-content，表單裡有一行
          擠不下的東西就會把整欄推寬，整頁跟著橫向溢出。 */}
      <div className="grid w-full grid-cols-[minmax(0,1fr)] gap-10 lg:grid-cols-[minmax(0,1fr)_320px]">
        <form noValidate onSubmit={submit} className="flex flex-col gap-6">
          <Field id="create-name" label="姓名" required error={errors.name} hint="之後隨時可以改。">
            <Input
              {...fieldControlProps("create-name", { error: errors.name, hint: true })}
              value={name}
              onChange={(event) => {
                setName(event.target.value);
                clear("name");
              }}
              placeholder="例如 陳美玲"
            />
          </Field>

          <Field id="create-email" label="電子郵件" required error={errors.email} hint="用來寄出邀請與分享通知。">
            <Input
              {...fieldControlProps("create-email", { error: errors.email, hint: true })}
              type="email"
              value={email}
              onChange={(event) => {
                setEmail(event.target.value);
                clear("email");
              }}
              placeholder="name@example.com"
            />
          </Field>

          <Field id="create-group" label="群組" required error={errors.group}>
            <Select
              value={group}
              onValueChange={(next) => {
                setGroup(next);
                clear("group");
              }}
            >
              <SelectTrigger id="create-group" aria-invalid={errors.group ? true : undefined}>
                <SelectValue placeholder="選擇群組..." />
              </SelectTrigger>
              <SelectContent>
                {GROUPS.map((option) => (
                  <SelectItem key={option} value={option}>
                    {option}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>

          <Field id="create-notes" label="備註" hint={`${notes.length}/140 字，只有你看得到。`}>
            <Textarea
              {...fieldControlProps("create-notes", { hint: true })}
              value={notes}
              maxLength={140}
              onChange={(event) => setNotes(event.target.value)}
              placeholder="怎麼認識的？下次見面要記得什麼？"
            />
          </Field>

          <List variant="divided">
            <ListItem>
              <ListItemContent>
                <ListItemTitle>加入我的最愛</ListItemTitle>
                <ListItemDescription>最愛的聯絡人會排在通訊錄最上面。</ListItemDescription>
              </ListItemContent>
              <ListItemTrailing>
                <Switch checked={favorite} onCheckedChange={setFavorite} aria-label="加入我的最愛" />
              </ListItemTrailing>
            </ListItem>
          </List>

          {/* 次要在左、主要在右 —— Dialog 的頁尾也照同一個順序。 */}
          <div className="flex items-center justify-end gap-3 border-t border-(--fc-hairline) pt-6">
            <Button
              type="button"
              variant="ghost"
              onClick={() => {
                setName("");
                setEmail("");
                setGroup("");
                setNotes("");
                setErrors({});
              }}
            >
              清空
            </Button>
            <Button type="submit">新增聯絡人</Button>
          </div>
        </form>

        {/* 建出來的東西要看得到，改名才有對象 —— 這是同一套規則的第二個尺寸。
            清單本身就是 List 元件，不是另外刻一份分隔線。 */}
        <div className="flex flex-col gap-3">
          <p className="font-sans text-[14px]/[normal] font-medium text-[color:var(--in-label-fg)]">
            聯絡人（{contacts.length}）
          </p>
          <List variant="divided">
            {contacts.map((contact) => (
              <ListItem key={contact.id} className="items-start">
                <ListItemContent>
                  <ListItemTitle>{contact.name}</ListItemTitle>
                  <ListItemDescription>
                    {contact.email}・{contact.group}
                  </ListItemDescription>
                  <div className="pt-1">
                    <RenameDialog
                      contact={contact}
                      taken={taken}
                      onRename={(next) => {
                        setContacts((all) =>
                          all.map((each) => (each.id === contact.id ? { ...each, name: next } : each)),
                        );
                        confirm("已重新命名", `這位聯絡人現在叫做 ${next}。`);
                      }}
                    />
                  </div>
                </ListItemContent>
                <ListItemTrailing>
                  <Badge variant={contact.favorite ? "warning" : "info"} tone="soft" size="md">
                    {contact.favorite ? "最愛" : "一般"}
                  </Badge>
                </ListItemTrailing>
              </ListItem>
            ))}
          </List>
        </div>
      </div>
      {stack}
    </>
  );
}

/* ---------------------------- 02. 設定頁（即時儲存） --------------------------- */

type SaveState = "idle" | "saving" | "saved";

/** 沒有送出鍵的表單，最容易讓人不確定存了沒 —— 每一列自己說。 */
function RowStatus({ state }: { state: SaveState }) {
  if (state === "idle") return null;
  return (
    <span
      role="status"
      className={cn(
        "flex items-center gap-1 font-sans text-[12px]/[20px]",
        state === "saving" ? "text-(--fc-body)" : "text-(--alert-success-fg)",
      )}
    >
      {state === "saving" ? (
        <>
          <Spinner size="xs" tone="current" aria-label="儲存中" />
          儲存中…
        </>
      ) : (
        <>
          <Check className="size-3.5" aria-hidden="true" />
          已儲存
        </>
      )}
    </span>
  );
}

function SettingsRow({
  label,
  hint,
  state,
  control,
}: {
  label: string;
  hint: string;
  state: SaveState;
  control: React.ReactNode;
}) {
  return (
    <ListItem className="items-start">
      <ListItemContent>
        <div className="flex items-center gap-3">
          <ListItemTitle>{label}</ListItemTitle>
          <RowStatus state={state} />
        </div>
        <ListItemDescription>{hint}</ListItemDescription>
      </ListItemContent>
      <ListItemTrailing className="sm:w-[240px] sm:justify-end">{control}</ListItemTrailing>
    </ListItem>
  );
}

function SettingsGroup({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <section className="flex flex-col">
      <div className="flex flex-col gap-1 pb-3">
        <h3 className="font-sans text-base font-bold text-(--fc-anchor-grey)">{title}</h3>
        <p className="text-base leading-[1.6] text-(--fc-body)">{description}</p>
      </div>
      <List variant="divided">{children}</List>
    </section>
  );
}

function SettingsScenario() {
  const { confirm, stack } = useConfirmations();
  const brandProps = useBrandProps();
  const [status, setStatus] = React.useState<Record<string, SaveState>>({});
  const timers = React.useRef(new Map<string, ReturnType<typeof setTimeout>[]>());

  const [displayName, setDisplayName] = React.useState("王小明");
  const [nameDraft, setNameDraft] = React.useState("王小明");
  const [nameError, setNameError] = React.useState<string>();
  const [timezone, setTimezone] = React.useState("台北 (UTC+8)");
  const [shared, setShared] = React.useState(true);
  const [digest, setDigest] = React.useState(false);
  const [twoFactor, setTwoFactor] = React.useState(true);
  const [timeout_, setTimeout_] = React.useState("30 分鐘");

  React.useEffect(() => {
    const pending = timers.current;
    return () => {
      pending.forEach((list) => list.forEach(clearTimeout));
      pending.clear();
    };
  }, []);

  /** 存一個欄位：先說在存，存完說存好了，兩秒後把狀態收起來。 */
  const save = React.useCallback((key: string) => {
    timers.current.get(key)?.forEach(clearTimeout);
    setStatus((current) => ({ ...current, [key]: "saving" }));
    timers.current.set(key, [
      setTimeout(() => setStatus((current) => ({ ...current, [key]: "saved" })), 600),
      setTimeout(() => setStatus((current) => ({ ...current, [key]: "idle" })), 2600),
    ]);
  }, []);

  const commitName = () => {
    const next = nameDraft.trim();
    if (!next) {
      setNameError("顯示名稱不能空白。");
      return;
    }
    setNameError(undefined);
    if (next === displayName) return;
    setDisplayName(next);
    save("name");
  };

  return (
    <>
      <div className="flex w-full max-w-[720px] flex-col gap-10">
        <SettingsGroup title="一般" description="這一頁沒有送出鍵：離開欄位或切換開關的當下就會存。">
          <SettingsRow
            label="顯示名稱"
            hint="別人在留言與分享通知裡看到的名字。"
            state={status.name ?? "idle"}
            control={
              <Field id="account-name" label="" error={nameError}>
                <Input
                  {...fieldControlProps("account-name", { error: nameError })}
                  value={nameDraft}
                  onChange={(event) => {
                    setNameDraft(event.target.value);
                    if (nameError) setNameError(undefined);
                  }}
                  onBlur={commitName}
                  onKeyDown={(event) => {
                    if (event.key === "Enter") event.currentTarget.blur();
                  }}
                />
              </Field>
            }
          />
          <SettingsRow
            label="時區"
            hint="行事曆與提醒都以這個時區顯示。"
            state={status.timezone ?? "idle"}
            control={
              <Select
                value={timezone}
                onValueChange={(next) => {
                  setTimezone(next);
                  save("timezone");
                }}
              >
                <SelectTrigger aria-label="時區">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {["台北 (UTC+8)", "東京 (UTC+9)", "柏林 (UTC+1)"].map((zone) => (
                    <SelectItem key={zone} value={zone}>
                      {zone}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            }
          />
        </SettingsGroup>

        <SettingsGroup title="通知" description="只寄真的需要你處理的事。">
          <SettingsRow
            label="有人分享檔案給我"
            hint="別人把檔案或資料夾分享給你時寄信。"
            state={status.shared ?? "idle"}
            control={
              <Switch
                  checked={shared}
                  aria-label="有人分享檔案給我"
                  onCheckedChange={(next) => {
                    setShared(next);
                    save("shared");
                  }}
              />
            }
          />
          <SettingsRow
            label="每週摘要"
            hint="每週一上午寄出上週的重點整理。"
            state={status.digest ?? "idle"}
            control={
              <Switch
                  checked={digest}
                  aria-label="每週摘要"
                  onCheckedChange={(next) => {
                    setDigest(next);
                    save("digest");
                  }}
              />
            }
          />
        </SettingsGroup>

        <SettingsGroup title="安全性" description="動到帳號本身的設定，最後一項會多問一次。">
          <SettingsRow
            label="兩步驟驗證"
            hint="登入時除了密碼，還要手機上的驗證碼。"
            state={status.twoFactor ?? "idle"}
            control={
              <Switch
                  checked={twoFactor}
                  aria-label="兩步驟驗證"
                  onCheckedChange={(next) => {
                    setTwoFactor(next);
                    save("twoFactor");
                  }}
              />
            }
          />
          <SettingsRow
            label="閒置登出"
            hint="超過這段時間沒有動作就登出。"
            state={status.timeout ?? "idle"}
            control={
              <Select
                value={timeout_}
                onValueChange={(next) => {
                  setTimeout_(next);
                  save("timeout");
                }}
              >
                <SelectTrigger aria-label="閒置登出">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {["15 分鐘", "30 分鐘", "2 小時", "永不"].map((option) => (
                    <SelectItem key={option} value={option}>
                      {option}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            }
          />
          {/* 即時儲存的規則到這裡為止：刪掉整個帳號不能是切一下開關就發生的事。 */}
          <SettingsRow
            label="刪除帳號"
            hint="連同雲端硬碟裡的所有檔案一起移除，無法復原。"
            state="idle"
            control={
              <Dialog>
                <DialogTrigger asChild>
                  <Button variant="secondary">刪除帳號</Button>
                </DialogTrigger>
                <DialogContent size="sm" showClose={false} {...brandProps}>
                  <DialogHeader>
                    <DialogTitle>刪除帳號</DialogTitle>
                    <DialogDescription>
                      {displayName}的帳號、雲端硬碟裡的所有檔案與分享連結都會被移除，這個動作無法復原。
                    </DialogDescription>
                  </DialogHeader>
                  <DialogFooter>
                    <DialogClose asChild>
                      <Button variant="ghost">取消</Button>
                    </DialogClose>
                    <DialogClose asChild>
                      <Button onClick={() => confirm("已送出刪除", "帳號會在 24 小時內移除。")}>刪除</Button>
                    </DialogClose>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            }
          />
        </SettingsGroup>
      </div>
      {stack}
    </>
  );
}

/* ---------------------------------- Code ------------------------------------ */

const createCode = `/** 標籤、控制項、一行說明。錯誤取代說明而不是加在它下面，
 *  所以欄位出錯時整份表單不會往下跳。 */
function Field({ id, label, hint, error, required, children }: FieldProps) {
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="text-[14px] font-medium text-[color:var(--in-label-fg)]">
        {label}
        {required ? <span className="ml-1 text-[color:var(--in-error)]">*</span> : null}
      </label>
      {children}
      {error || hint ? (
        <p id={\`\${id}-help\`} role={error ? "alert" : undefined}
           className={error ? "text-[12px] text-[color:var(--in-error)]" : "text-[12px] text-(--fc-body)"}>
          {error ?? hint}
        </p>
      ) : null}
    </div>
  );
}

function submit(event: React.FormEvent) {
  event.preventDefault();
  const found = validate();          // 姓名空白 / 重複，email 格式，群組未選
  setErrors(found);
  // 送出時才驗證，出錯就把游標送到第一個壞掉的欄位
  if (found.name) return document.getElementById("create-name")?.focus();
  if (found.email) return document.getElementById("create-email")?.focus();
  if (found.group) return document.getElementById("create-group")?.focus();
  setContacts((all) => [...all, contact]);
  confirm("聯絡人已新增", \`\${contact.name} 已加入「\${contact.group}」。\`);
}

<form noValidate onSubmit={submit} className="flex flex-col gap-6">
  <Field id="create-name" label="姓名" required error={errors.name} hint="之後隨時可以改。">
    {/* 改動的同時就解除錯誤，不要等下一次送出才承認被修好了 */}
    <Input id="create-name" value={name} onChange={(e) => { setName(e.target.value); clear("name"); }} />
  </Field>
  …
  <div className="flex justify-end gap-3 border-t pt-6">
    <Button type="button" variant="ghost">清空</Button>
    <Button type="submit">新增聯絡人</Button>
  </div>
</form>

{/* 建出來的東西用 List 呈現，每一列掛一個改名的 Dialog */}
<List variant="divided">
  {contacts.map((contact) => (
    <ListItem key={contact.id} className="items-start">
      <ListItemContent>
        <ListItemTitle>{contact.name}</ListItemTitle>
        <ListItemDescription>{contact.email}・{contact.group}</ListItemDescription>
        <RenameDialog contact={contact} taken={taken} onRename={…} />
      </ListItemContent>
      <ListItemTrailing>
        <Badge variant={contact.favorite ? "warning" : "info"} tone="soft">{contact.favorite ? "最愛" : "一般"}</Badge>
      </ListItemTrailing>
    </ListItem>
  ))}
</List>

{/* 同一套規則縮到一個欄位：Enter 送出、Esc 取消，頁尾按鈕順序一致 */}
<Dialog open={open} onOpenChange={setOpen}>
  <DialogTrigger asChild><Button variant="ghost" size="sm"><Pencil />重新命名</Button></DialogTrigger>
  <DialogContent size="sm">
    <form noValidate onSubmit={save} className="flex flex-col gap-6">
      <DialogHeader>
        <DialogTitle>重新命名聯絡人</DialogTitle>
        <DialogDescription>共用的群組裡看到的名字也會一起更新。</DialogDescription>
      </DialogHeader>
      <Field id="rename" label="姓名" required error={error}>
        <Input id="rename" autoFocus value={value} onChange={…} />
      </Field>
      <DialogFooter>
        <DialogClose asChild><Button type="button" variant="ghost">取消</Button></DialogClose>
        <Button type="submit">儲存</Button>
      </DialogFooter>
    </form>
  </DialogContent>
</Dialog>`;

const settingsCode = `/** 存一個欄位：先說在存，存完說存好了，兩秒後把狀態收起來。 */
function save(key: string) {
  setStatus((s) => ({ ...s, [key]: "saving" }));
  setTimeout(() => setStatus((s) => ({ ...s, [key]: "saved" })), 600);
  setTimeout(() => setStatus((s) => ({ ...s, [key]: "idle" })), 2600);
}

{/* 文字欄位在離開欄位時才存，Enter 等於離開；開關與下拉切了就存 */}
<Input value={draft} onChange={…} onBlur={commit}
       onKeyDown={(e) => { if (e.key === "Enter") e.currentTarget.blur(); }} />

<Switch checked={shared} onCheckedChange={(next) => { setShared(next); save("shared"); }} />

{/* 即時儲存的規則到此為止：刪掉整個帳號要先問 */}
<Dialog>
  <DialogTrigger asChild><Button variant="secondary">刪除帳號</Button></DialogTrigger>
  <DialogContent size="sm" showClose={false}>
    <DialogHeader>
      <DialogTitle>刪除帳號</DialogTitle>
      <DialogDescription>帳號與雲端硬碟裡的所有檔案都會被移除，無法復原。</DialogDescription>
    </DialogHeader>
    <DialogFooter>
      <DialogClose asChild><Button variant="ghost">取消</Button></DialogClose>
      <DialogClose asChild><Button onClick={…}>刪除</Button></DialogClose>
    </DialogFooter>
  </DialogContent>
</Dialog>`;

/* ---------------------------------- Page ------------------------------------ */

export default function FormsPatternPage() {
  // 名字與說明都住在 patterns.ts，側邊欄與索引卡片讀的是同一份。
  const { label, blurb } = patternPage("forms");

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
          <div id="create-rename" className="scroll-mt-24">
          <ShowcaseSection
            title="01. Create & Rename"
            uses={["Field", "Input", "Select", "Switch", "Button", "Dialog", "List", "Badge"]}
            code={createCode}
            codeFooter="直接按「新增聯絡人」會看到三個必填欄位一起亮起來、游標停在第一個；填好送出，聯絡人會出現在右邊，再用同一套規則的 Dialog 版改名（同名會被擋下來）。"
            previewClassName="sm:grid-cols-1"
          >
            <PreviewPanel className="min-h-[560px] items-start justify-center">
              <CreateAndRename />
            </PreviewPanel>
          </ShowcaseSection>
          </div>
        </Reveal>

        <Reveal>
          <div id="settings" className="scroll-mt-24">
          <ShowcaseSection
            title="02. Settings that Save Themselves"
            uses={["Switch", "Field", "Input", "Select", "List", "Button", "Dialog"]}
            code={settingsCode}
            codeFooter="三組設定、四種控制項：文字欄位離開時存、開關與下拉切了就存，每一列自己回報「儲存中…→ 已儲存」。最後一列是即時儲存的邊界 —— 刪除帳號要先問過。"
            previewClassName="sm:grid-cols-1"
          >
            <PreviewPanel className="min-h-[640px] items-start justify-center">
              <SettingsScenario />
            </PreviewPanel>
          </ShowcaseSection>
          </div>
        </Reveal>
        </div>
      </BrandScope>
    </div>
  );
}
