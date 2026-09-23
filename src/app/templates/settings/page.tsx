"use client";

import * as React from "react";
import { Check, Mail, Plus, Shield, Trash2, User, Users } from "lucide-react";
import { Alert, AlertActions, AlertBody, AlertDescription, AlertIcon, AlertMain, AlertTitle } from "@/registry/syncai/ui/alert";
import { AnchorNav, AnchorNavItem } from "@/registry/syncai/ui/anchor-nav";
import { Avatar } from "@/registry/syncai/ui/avatar";
import { Badge } from "@/registry/syncai/ui/badge";
import { Button } from "@/registry/syncai/ui/button";
import { Card } from "@/registry/syncai/ui/card";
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
import { Field, fieldControlProps } from "@/registry/syncai/ui/field";
import { Input, Textarea } from "@/registry/syncai/ui/input";
import {
  List,
  ListItem,
  ListItemContent,
  ListItemDescription,
  ListItemLeading,
  ListItemTitle,
  ListItemTrailing,
} from "@/registry/syncai/ui/list";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/registry/syncai/ui/select";
import { Spinner } from "@/registry/syncai/ui/spinner";
import { Switch } from "@/registry/syncai/ui/switch";
import { cn } from "@/lib/utils";

/* ---------------------------------------------------------------------------
 * Templates > 設定.
 *
 * 一整頁的設定：左邊一條錨點導覽說明這頁有幾段、現在讀到哪，右邊四段設定。
 * 這一頁沒有送出鍵 —— 文字欄位離開時存、開關與下拉切了就存，每一列自己回報
 * 存了沒；規則到最後一段為止，刪掉整個帳號要先問過，而且要把 email 打對。
 *
 * 用的都是既有的元件：AnchorNav、Field、Input、Textarea、Select、Switch、
 * List、Avatar、Badge、Dialog、Button、Spinner。
 * ------------------------------------------------------------------------- */

const SECTIONS = [
  { href: "#profile", label: "個人資料", icon: User },
  { href: "#notifications", label: "通知", icon: Mail },
  { href: "#members", label: "成員", icon: Users },
  { href: "#security", label: "安全性", icon: Shield },
];

type SaveState = "idle" | "saving" | "saved";

/** 沒有送出鍵的表單最容易讓人不確定存了沒 —— 每一列自己說。 */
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

function SettingsSection({
  id,
  title,
  description,
  children,
}: {
  id: string;
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <section id={id} className="flex scroll-mt-24 flex-col gap-4">
      <div className="flex flex-col gap-1">
        <h2 className="font-sans text-lg font-bold text-(--fc-anchor-grey)">{title}</h2>
        <p className="font-sans text-sm text-(--fc-body)">{description}</p>
      </div>
      {children}
    </section>
  );
}

function SettingsRow({
  label,
  hint,
  state = "idle",
  control,
}: {
  label: string;
  hint: string;
  state?: SaveState;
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

const MEMBERS = [
  { name: "王小明", email: "ming@example.com", role: "擁有者", tone: "info" as const },
  { name: "李佳蓉", email: "jia@example.com", role: "可編輯", tone: "success" as const },
  { name: "陳彥廷", email: "chen@example.com", role: "可檢視", tone: "info" as const },
  { name: "黃郁婷", email: "huang@example.com", role: "邀請中", tone: "warning" as const },
];

const ACCOUNT_EMAIL = "ming@example.com";

export default function SettingsTemplate() {
  const [status, setStatus] = React.useState<Record<string, SaveState>>({});
  const timers = React.useRef(new Map<string, ReturnType<typeof setTimeout>[]>());

  const [name, setName] = React.useState("王小明");
  const [nameDraft, setNameDraft] = React.useState("王小明");
  const [nameError, setNameError] = React.useState<string>();
  const [bio, setBio] = React.useState("負責產品設計，週二與週四遠端。");
  const [bioDraft, setBioDraft] = React.useState("負責產品設計，週二與週四遠端。");
  const [timezone, setTimezone] = React.useState("台北 (UTC+8)");
  const [shared, setShared] = React.useState(true);
  const [mentions, setMentions] = React.useState(true);
  const [digest, setDigest] = React.useState(false);
  const [twoFactor, setTwoFactor] = React.useState(true);
  const [timeoutMinutes, setTimeoutMinutes] = React.useState("30 分鐘");
  const [invite, setInvite] = React.useState("");
  const [inviteRole, setInviteRole] = React.useState("可檢視");
  const [invited, setInvited] = React.useState<string[]>([]);
  const [typed, setTyped] = React.useState("");
  const [deleted, setDeleted] = React.useState(false);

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
    if (!next) return setNameError("顯示名稱不能空白。");
    setNameError(undefined);
    if (next === name) return;
    setName(next);
    save("name");
  };

  const commitBio = () => {
    const next = bioDraft.trim();
    if (next === bio) return;
    setBio(next);
    save("bio");
  };

  return (
    <div className="flex flex-col gap-8 px-6 py-10 sm:px-10">
      <header className="flex flex-col gap-1">
        <h1 className="font-sans text-2xl font-bold text-(--fc-page-title)">設定</h1>
      </header>

      {/* 手機那一欄也要 minmax(0,1fr)：格線軌道的自動最小寬是 min-content，裡面
          有一個撐得開的控制項就會把整欄推寬，整頁跟著橫向溢出。 */}
      <div className="grid grid-cols-[minmax(0,1fr)] gap-8 lg:grid-cols-[152px_minmax(0,1fr)] xl:grid-cols-[152px_minmax(0,760px)]">
        {/* 左邊那條說明這頁有幾段、現在讀到哪 —— 設定頁長，捲起來很容易迷路。 */}
        <div className="hidden lg:block">
          <div className="sticky top-24">
            <AnchorNav spyHrefs={SECTIONS.map((section) => section.href)} spyOffset={120}>
              {SECTIONS.map((section) => (
                <AnchorNavItem key={section.href} href={section.href}>
                  {section.label}
                </AnchorNavItem>
              ))}
            </AnchorNav>
          </div>
        </div>

        <div className="flex flex-col gap-12">
          <SettingsSection id="profile" title="個人資料" description="別人在留言、分享與成員清單裡看到的你。">
            <Card variant="outlined" className="flex-row items-center gap-4 p-4">
              <Avatar size="lg" initials={name.slice(0, 1)} alt={name} />
              <div className="flex flex-col gap-1">
                <p className="font-sans text-sm font-bold text-(--fc-anchor-grey)">{name}</p>
                <p className="font-sans text-xs text-(--fc-body)">{ACCOUNT_EMAIL}</p>
              </div>
              <div className="ml-auto flex items-center gap-2">
                <Button variant="secondary" size="sm">
                  更換頭像
                </Button>
                <Button variant="ghost" size="sm">
                  移除
                </Button>
              </div>
            </Card>

            <List variant="divided">
              <SettingsRow
                label="顯示名稱"
                hint="會出現在留言與分享通知裡。"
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
                      onKeyDown={(event: React.KeyboardEvent<HTMLInputElement>) => {
                        if (event.key === "Enter") event.currentTarget.blur();
                      }}
                    />
                  </Field>
                }
              />
              <SettingsRow
                label="一句話介紹"
                hint="最多 140 字，只有團隊成員看得到。"
                state={status.bio ?? "idle"}
                control={
                  <Textarea
                    aria-label="一句話介紹"
                    value={bioDraft}
                    maxLength={140}
                    onChange={(event) => setBioDraft(event.target.value)}
                    onBlur={commitBio}
                  />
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
            </List>
          </SettingsSection>

          <SettingsSection id="notifications" title="通知" description="只寄真的需要你處理的事。">
            <List variant="divided">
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
                label="留言提到我"
                hint="有人在留言裡 @ 你的時候寄信。"
                state={status.mentions ?? "idle"}
                control={
                  <Switch
                    checked={mentions}
                    aria-label="留言提到我"
                    onCheckedChange={(next) => {
                      setMentions(next);
                      save("mentions");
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
            </List>
          </SettingsSection>

          <SettingsSection id="members" title="成員" description="誰看得到這個工作區，以及他們能做什麼。">
            <div className="flex flex-col gap-3">
              <div className="flex items-center justify-between gap-4">
                <p className="font-sans text-sm text-(--fc-body)">
                  4 位成員・{1 + invited.length} 位邀請中
                </p>
                {/* 邀請是一件要填東西的事，不是一個開關 —— 交給對話框，
                    清單留在原地。 */}
                <Dialog onOpenChange={(next) => { if (next) { setInvite(""); setInviteRole("可檢視"); } }}>
                  <DialogTrigger asChild>
                    <Button variant="secondary" size="sm">
                      <Plus aria-hidden="true" />
                      邀請成員
                    </Button>
                  </DialogTrigger>
                  <DialogContent size="sm">
                    <form
                      noValidate
                      onSubmit={(event) => {
                        event.preventDefault();
                        const email = invite.trim();
                        if (!email.includes("@")) return;
                        setInvited((list) => [...list, email]);
                      }}
                      className="flex flex-col gap-6"
                    >
                      <DialogHeader>
                        <DialogTitle>邀請成員</DialogTitle>
                        <DialogDescription>
                          對方會收到一封信，接受之後才會出現在成員清單裡。
                        </DialogDescription>
                      </DialogHeader>

                      <Field
                        id="invite-email"
                        label="Email"
                        hint="一次一位；之後可以再改權限。"
                        error={invite && !invite.includes("@") ? "這不是一個 email 位址。" : undefined}
                      >
                        <Input
                          {...fieldControlProps("invite-email", {
                            error: invite && !invite.includes("@") ? "x" : undefined,
                            hint: true,
                          })}
                          type="email"
                          value={invite}
                          autoFocus
                          autoComplete="off"
                          placeholder="name@example.com"
                          onChange={(event) => setInvite(event.target.value)}
                        />
                      </Field>

                      <Field id="invite-role" label="權限">
                        <Select value={inviteRole} onValueChange={setInviteRole}>
                          <SelectTrigger id="invite-role" aria-label="權限">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="可檢視">可檢視</SelectItem>
                            <SelectItem value="可編輯">可編輯</SelectItem>
                            <SelectItem value="管理員">管理員</SelectItem>
                          </SelectContent>
                        </Select>
                      </Field>

                      <DialogFooter divider>
                        <DialogClose asChild>
                          <Button type="button" variant="secondary">
                            取消
                          </Button>
                        </DialogClose>
                        <DialogClose asChild>
                          <Button type="submit" disabled={!invite.includes("@")}>
                            <Mail aria-hidden="true" />
                            寄出邀請
                          </Button>
                        </DialogClose>
                      </DialogFooter>
                    </form>
                  </DialogContent>
                </Dialog>
              </div>
              <List variant="divided">
                {MEMBERS.map((member) => (
                  <ListItem key={member.email}>
                    <ListItemLeading>
                      <Avatar size="sm" initials={member.name.slice(0, 1)} alt={member.name} />
                    </ListItemLeading>
                    <ListItemContent>
                      <ListItemTitle>{member.name}</ListItemTitle>
                      <ListItemDescription>{member.email}</ListItemDescription>
                    </ListItemContent>
                    <ListItemTrailing>
                      <Badge variant={member.tone} tone="soft" size="md">
                        {member.role}
                      </Badge>
                    </ListItemTrailing>
                  </ListItem>
                ))}
              </List>
            </div>
          </SettingsSection>

          <SettingsSection id="security" title="安全性" description="動到帳號本身的設定，最後一項會多問一次。">
            <List variant="divided">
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
                hint="超過這段時間沒有動作就自動登出。"
                state={status.timeout ?? "idle"}
                control={
                  <Select
                    value={timeoutMinutes}
                    onValueChange={(next) => {
                      setTimeoutMinutes(next);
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
            </List>

            {/* 即時儲存的規則到這裡為止：刪掉整個帳號不能是切一下開關就發生的事。 */}
            <Alert variant="error">
              <AlertMain>
                <AlertIcon />
                <AlertBody>
                  <AlertTitle>刪除帳號</AlertTitle>
                  <AlertDescription>連同雲端硬碟裡的所有檔案與分享連結一起移除，無法復原。</AlertDescription>
                </AlertBody>
              </AlertMain>
              <AlertActions>
                <Dialog
                  onOpenChange={(next) => {
                    if (next) setTyped("");
                  }}
                >
                  <DialogTrigger asChild>
                    {/* 危險區裡的那一顆自己一種顏色 —— 紫色在紅框裡讀起來像
                        「主要動作」，而它不是。 */}
                    <Button variant="destructive" disabled={deleted}>
                      <Trash2 aria-hidden="true" />
                      {deleted ? "已送出刪除申請" : "刪除帳號"}
                    </Button>
                  </DialogTrigger>
                  <DialogContent size="sm">
                    <form
                      noValidate
                      onSubmit={(event) => {
                        event.preventDefault();
                        if (typed.trim() !== ACCOUNT_EMAIL) return;
                        setDeleted(true);
                      }}
                      className="flex flex-col gap-6"
                    >
                      <DialogHeader>
                        <DialogTitle>刪除帳號</DialogTitle>
                        <DialogDescription>
                          {name}的帳號、雲端硬碟裡的所有檔案與分享連結都會被移除，這個動作無法復原。
                        </DialogDescription>
                      </DialogHeader>

                      <Field
                        id="confirm-email"
                        label={`請輸入 ${ACCOUNT_EMAIL} 以確認`}
                        hint="大小寫要完全一致。"
                        error={typed && typed.trim() !== ACCOUNT_EMAIL ? "與帳號的 email 不符。" : undefined}
                      >
                        <Input
                          {...fieldControlProps("confirm-email", {
                            error: typed && typed.trim() !== ACCOUNT_EMAIL ? "x" : undefined,
                            hint: true,
                          })}
                          value={typed}
                          autoFocus
                          autoComplete="off"
                          placeholder={ACCOUNT_EMAIL}
                          onChange={(event) => setTyped(event.target.value)}
                        />
                      </Field>

                      <DialogFooter>
                        <DialogClose asChild>
                          <Button type="button" variant="ghost">
                            取消
                          </Button>
                        </DialogClose>
                        {/* email 打對之前，主要動作按不下去。 */}
                        <Button type="submit" variant="destructive" disabled={typed.trim() !== ACCOUNT_EMAIL}>
                          永久刪除
                        </Button>
                      </DialogFooter>
                    </form>
                  </DialogContent>
                </Dialog>
              </AlertActions>
            </Alert>
          </SettingsSection>
        </div>
      </div>
    </div>
  );
}
