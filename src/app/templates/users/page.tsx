"use client";

import * as React from "react";
import { createPortal } from "react-dom";
import {
  Download,
  Eye,
  EyeOff,
  KeyRound,
  Laptop,
  Lock,
  LogOut,
  Mail,
  MoreVertical,
  Plus,
  ShieldCheck,
  Smartphone,
  Trash2,
  UserRoundCheck,
  UserRoundX,
} from "lucide-react";

import {
  Alert,
  AlertAction,
  AlertActions,
  AlertBody,
  AlertDescription,
  AlertIcon,
  AlertMain,
  AlertTitle,
} from "@/registry/syncai/ui/alert";
import { Avatar } from "@/registry/syncai/ui/avatar";
import { Badge } from "@/registry/syncai/ui/badge";
import { Button } from "@/registry/syncai/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/registry/syncai/ui/card";
import { Checkbox } from "@/registry/syncai/ui/checkbox";
import { Chip } from "@/registry/syncai/ui/chip";
import { DataGrid, type DataGridColumn } from "@/registry/syncai/ui/data-grid";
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
import { Divider } from "@/registry/syncai/ui/divider";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@/registry/syncai/ui/dropdown-menu";
import {
  Drawer,
  DrawerBody,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
} from "@/registry/syncai/ui/drawer";
import { EmptyState } from "@/registry/syncai/ui/empty-state";
import { Field, fieldControlProps } from "@/registry/syncai/ui/field";
import { Input } from "@/registry/syncai/ui/input";
import {
  List,
  ListItem,
  ListItemContent,
  ListItemDescription,
  ListItemLeading,
  ListItemMeta,
  ListItemTitle,
  ListItemTrailing,
} from "@/registry/syncai/ui/list";
import { Progress } from "@/registry/syncai/ui/progress";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/registry/syncai/ui/select";
import {
  Statistic,
  StatisticHeader,
  StatisticLabel,
  StatisticValue,
} from "@/registry/syncai/ui/statistic";
import { Switch } from "@/registry/syncai/ui/switch";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/registry/syncai/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/registry/syncai/ui/tabs";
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
 * Templates > 成員與權限。
 *
 * 一整頁，不是一段示範：一個團隊帳號的四個面 —— 誰在裡面、各自能做什麼、做過
 * 什麼、以及一個人自己的帳號安全。
 *
 * 四個分頁共用同一份成員清單與同一份權限表。停權一個人，權限頁那個角色的人數
 * 就會少一個；把某個模組的「刪除」打開，稽核日誌最上面就會多一筆，而且點開來
 * 看得到「否 → 是」。這一頁做的每一件事都會留下紀錄，這本來就是權限管理頁該
 * 有的樣子，不是裝飾。
 *
 * 每一塊都是既有的元件：DataGrid、Table、Card、Statistic、Checkbox、Switch、
 * Drawer、Dialog、Dropdown Menu、Field、Progress、Segmented、Select、Alert、
 * Badge、Chip、Avatar、Empty State、Toast。這一頁不寫尺寸、圓角或色票字面值。
 *
 * 示範資料裡的人名、信箱、IP 與裝置都是編出來的，不對應任何真實的人。
 * ------------------------------------------------------------------------- */

const VIEWS = [
  { value: "directory", tab: "成員名冊", title: "團隊成員名冊與目錄" },
  { value: "roles", tab: "角色與權限", title: "角色與權限設定 Matrix" },
  { value: "audit", tab: "稽核日誌", title: "操作歷史與資安審計日誌" },
  { value: "security", tab: "個人與安全", title: "成員個人檔案與帳號安全性" },
] as const;

type ViewValue = (typeof VIEWS)[number]["value"];

/* --- 共用：角色 --------------------------------------------------------- */

type RoleId = "owner" | "admin" | "editor" | "analyst" | "viewer" | "auditor";

const ROLES: { id: RoleId; name: string; custom: boolean; note: string }[] = [
  { id: "owner", name: "擁有者", custom: false, note: "帳號的最終持有人。權限固定為全開，不開放調整。" },
  { id: "admin", name: "管理員", custom: false, note: "日常營運的最高權限，但不能動帳號擁有權。" },
  { id: "editor", name: "編輯者", custom: false, note: "負責產出內容：建立與維護專案、整理檔案。" },
  { id: "analyst", name: "分析師", custom: false, note: "讀資料、做報表、把結果帶出去。" },
  { id: "viewer", name: "檢視者", custom: false, note: "只看不動，也不能把資料帶出系統。" },
  { id: "auditor", name: "約聘稽核", custom: true, note: "外部稽核用的自訂角色：全域唯讀，另外開匯出。" },
];

const roleOf = (id: RoleId) => ROLES.find((r) => r.id === id) ?? ROLES[ROLES.length - 1];

/* --- 共用：模組與動作 --------------------------------------------------- */

type ModuleId = "projects" | "members" | "billing" | "reports" | "files" | "keys";

const MODULES: { id: ModuleId; name: string; note: string }[] = [
  { id: "projects", name: "專案", note: "工單、排程與現場紀錄" },
  { id: "members", name: "成員", note: "名冊、邀請與角色指派" },
  { id: "billing", name: "帳務", note: "方案、發票與付款方式" },
  { id: "reports", name: "報表", note: "營運指標與自訂儀表板" },
  { id: "files", name: "檔案", note: "雲端硬碟與分享連結" },
  { id: "keys", name: "API 金鑰", note: "整合金鑰與 Webhook" },
];

type ActionId = "read" | "write" | "remove" | "export";

/** 四個動作不是平的，它們之間有先後：沒有讀取就談不上寫入，沒有寫入就談不上
 *  刪除，沒有讀取也匯不出東西。`needs` 寫的是「這個動作要先有誰」—— 畫面上的
 *  連動（勾一個自動補上前提、取消一個自動收掉後面的）全部從這張表算出來，不是
 *  在每個 onChange 裡各寫一次 if。 */
const ACTIONS: { id: ActionId; name: string; needs: ActionId | null; hint: string }[] = [
  { id: "read", name: "讀取", needs: null, hint: "看得到這個模組的資料" },
  { id: "write", name: "寫入", needs: "read", hint: "新增與修改，需要先有讀取" },
  { id: "remove", name: "刪除", needs: "write", hint: "刪掉資料，需要先有寫入" },
  { id: "export", name: "匯出", needs: "read", hint: "把資料帶出系統，需要先有讀取" },
];

const actionOf = (id: ActionId) => ACTIONS.find((a) => a.id === id)!;

/** 一個動作的前提鏈（讀取 ← 寫入 ← 刪除），由近到遠。 */
function prerequisites(id: ActionId): ActionId[] {
  const chain: ActionId[] = [];
  let step = actionOf(id).needs;
  while (step) {
    chain.push(step);
    step = actionOf(step).needs;
  }
  return chain;
}

/** 直接或間接把這個動作當前提的所有動作。 */
function dependents(id: ActionId): ActionId[] {
  return ACTIONS.filter((a) => a.id !== id && prerequisites(a.id).includes(id)).map((a) => a.id);
}

/** 權限用一張平的查表存：`角色:模組:動作` → 有或沒有。巢狀物件在切換一格的
 *  時候要複製三層，這裡只要改一個鍵。 */
type Grants = Record<string, boolean>;

const key = (role: RoleId, module: ModuleId, action: ActionId) => `${role}:${module}:${action}`;

const SEED: Record<RoleId, Partial<Record<ModuleId, ActionId[]>>> = {
  owner: {
    projects: ["read", "write", "remove", "export"],
    members: ["read", "write", "remove", "export"],
    billing: ["read", "write", "remove", "export"],
    reports: ["read", "write", "remove", "export"],
    files: ["read", "write", "remove", "export"],
    keys: ["read", "write", "remove", "export"],
  },
  admin: {
    projects: ["read", "write", "remove", "export"],
    members: ["read", "write", "remove", "export"],
    billing: ["read", "write", "export"],
    reports: ["read", "write", "export"],
    files: ["read", "write", "remove", "export"],
    keys: ["read", "write", "remove"],
  },
  editor: {
    projects: ["read", "write"],
    members: ["read"],
    reports: ["read"],
    files: ["read", "write", "remove"],
  },
  analyst: {
    projects: ["read"],
    members: ["read"],
    billing: ["read", "export"],
    reports: ["read", "write", "export"],
    files: ["read", "export"],
  },
  viewer: {
    projects: ["read"],
    members: ["read"],
    reports: ["read"],
    files: ["read"],
  },
  auditor: {
    projects: ["read", "export"],
    members: ["read", "export"],
    billing: ["read", "export"],
    reports: ["read", "export"],
    files: ["read"],
    keys: ["read"],
  },
};

const INITIAL_GRANTS: Grants = (() => {
  const out: Grants = {};
  ROLES.forEach((role) =>
    MODULES.forEach((module) => {
      const on = SEED[role.id][module.id] ?? [];
      ACTIONS.forEach((action) => {
        out[key(role.id, module.id, action.id)] = on.includes(action.id);
      });
    }),
  );
  return out;
})();

/* --- 共用：登入中的裝置與 API 金鑰 -------------------------------------- */

type Session = {
  id: string;
  device: string;
  os: string;
  browser: string;
  ip: string;
  place: string;
  at: string;
  kind: "laptop" | "phone";
  current: boolean;
};

const INITIAL_SESSIONS: Session[] = [
  { id: "s-1", device: "MacBook Pro 14", os: "macOS 27.1", browser: "Chrome 141", ip: "203.74.12.88", place: "台北市", at: "目前使用中", kind: "laptop", current: true },
  { id: "s-2", device: "iPhone 17 Pro", os: "iOS 27.0", browser: "Syncrobotic App 4.2", ip: "1.34.201.90", place: "台北市", at: "2026-09-30 12:40", kind: "phone", current: false },
  { id: "s-3", device: "iPad Pro 13", os: "iPadOS 27.0", browser: "Safari 19", ip: "203.74.12.60", place: "新北市", at: "2026-09-28 21:15", kind: "laptop", current: false },
  { id: "s-4", device: "Windows PC", os: "Windows 12", browser: "Edge 141", ip: "118.163.52.9", place: "台中市", at: "2026-09-24 09:02", kind: "laptop", current: false },
];

/* --- 共用：成員 --------------------------------------------------------- */

type Status = "active" | "pending" | "suspended";

const STATUS_LABEL: Record<Status, string> = {
  active: "啟用中",
  pending: "待接受邀請",
  suspended: "已停權",
};

const STATUS_TONE: Record<Status, "success" | "warning" | "error"> = {
  active: "success",
  pending: "warning",
  suspended: "error",
};

type Member = {
  id: string;
  name: string;
  initials: string;
  email: string;
  dept: string;
  team: string;
  title: string;
  role: RoleId;
  status: Status;
  mfa: boolean;
  /** 登入中的裝置數。停權的人會被一併登出，所以停權之後這個數字是 0。 */
  sessions: number;
  lastSeen: string;
  joined: string;
};

const DEPTS = ["工程", "設計", "產品", "行銷", "客戶成功"];

const INITIAL_MEMBERS: Member[] = [
  { id: "u-01", name: "柯宥廷", initials: "柯", email: "youting.ko@syncrobotic.dev", dept: "工程", team: "平台組", title: "技術負責人", role: "owner", status: "active", mfa: true, sessions: 3, lastSeen: "2026-09-30 18:04", joined: "2023-02-13" },
  { id: "u-02", name: "阮亭安", initials: "阮", email: "tingan.juan@syncrobotic.dev", dept: "產品", team: "核心體驗", title: "產品經理", role: "admin", status: "active", mfa: true, sessions: INITIAL_SESSIONS.length, lastSeen: "2026-09-30 17:51", joined: "2023-06-01" },
  { id: "u-03", name: "邵千茹", initials: "邵", email: "chienju.shao@syncrobotic.dev", dept: "設計", team: "設計系統", title: "資深產品設計師", role: "editor", status: "active", mfa: true, sessions: 2, lastSeen: "2026-09-30 17:12", joined: "2024-01-08" },
  { id: "u-04", name: "凌書硯", initials: "凌", email: "shuyen.ling@syncrobotic.dev", dept: "工程", team: "平台組", title: "後端工程師", role: "editor", status: "active", mfa: false, sessions: 1, lastSeen: "2026-09-30 16:38", joined: "2024-03-19" },
  { id: "u-05", name: "費奕辰", initials: "費", email: "yichen.fei@syncrobotic.dev", dept: "工程", team: "現場整合", title: "韌體工程師", role: "editor", status: "active", mfa: true, sessions: 1, lastSeen: "2026-09-30 15:20", joined: "2024-05-27" },
  { id: "u-06", name: "聶佳穎", initials: "聶", email: "chiaying.nieh@syncrobotic.dev", dept: "行銷", team: "成長", title: "成長行銷專員", role: "analyst", status: "active", mfa: true, sessions: 2, lastSeen: "2026-09-30 14:46", joined: "2024-09-02" },
  { id: "u-07", name: "藍梓芊", initials: "藍", email: "tzuchien.lan@syncrobotic.dev", dept: "客戶成功", team: "導入", title: "客戶成功經理", role: "analyst", status: "active", mfa: false, sessions: 1, lastSeen: "2026-09-30 13:55", joined: "2025-01-14" },
  { id: "u-08", name: "穆靖恩", initials: "穆", email: "chingen.mu@syncrobotic.dev", dept: "設計", team: "品牌", title: "視覺設計師", role: "viewer", status: "active", mfa: true, sessions: 1, lastSeen: "2026-09-29 19:02", joined: "2025-03-25" },
  { id: "u-09", name: "麥仲洋", initials: "麥", email: "chungyang.mai@syncrobotic.dev", dept: "產品", team: "核心體驗", title: "產品分析師", role: "analyst", status: "active", mfa: true, sessions: 1, lastSeen: "2026-09-29 11:30", joined: "2025-04-08" },
  { id: "u-10", name: "樊昱嘉", initials: "樊", email: "yuchia.fan@syncrobotic.dev", dept: "工程", team: "現場整合", title: "QA 工程師", role: "viewer", status: "active", mfa: false, sessions: 1, lastSeen: "2026-09-28 10:17", joined: "2025-06-30" },
  { id: "u-11", name: "翁可柔", initials: "翁", email: "jouju.weng@syncrobotic.dev", dept: "行銷", team: "內容", title: "內容企劃", role: "viewer", status: "pending", mfa: false, sessions: 0, lastSeen: "—", joined: "2026-09-26" },
  { id: "u-12", name: "褚念希", initials: "褚", email: "nianhsi.chu@syncrobotic.dev", dept: "客戶成功", team: "支援", title: "技術支援專員", role: "viewer", status: "pending", mfa: false, sessions: 0, lastSeen: "—", joined: "2026-09-29" },
  { id: "u-13", name: "尚惟晴", initials: "尚", email: "weiching.shang@audit-partner.example", dept: "客戶成功", team: "外部稽核", title: "約聘稽核顧問", role: "auditor", status: "active", mfa: true, sessions: 1, lastSeen: "2026-09-30 09:41", joined: "2026-08-03" },
  { id: "u-14", name: "巴思齊", initials: "巴", email: "szuchi.pa@syncrobotic.dev", dept: "行銷", team: "成長", title: "行銷主任", role: "editor", status: "suspended", mfa: true, sessions: 0, lastSeen: "2026-09-11 08:25", joined: "2024-07-15" },
];

/** 登入中的人。個人與安全那一頁預設看自己；看別人的時候，只有自己能做的事
 *  （改密碼、管自己的 API 金鑰）會換成管理員的版本（寄重設信、強制登出）。 */
const ME = "u-02";

/* --- 共用：稽核日誌 ----------------------------------------------------- */

type Change = { field: string; before: string; after: string };

type Entry = {
  id: string;
  at: string;
  actorId: string;
  ip: string;
  device: string;
  browser: string;
  action: string;
  target: string;
  tone: "info" | "success" | "warning" | "error";
  changes: Change[];
};

const INITIAL_ENTRIES: Entry[] = [
  { id: "EV-20931", at: "2026-09-30 18:12", actorId: "u-02", ip: "203.74.12.88", device: "MacBook Pro", browser: "Chrome 141", action: "指派角色", target: "巴思齊", tone: "warning", changes: [{ field: "角色", before: "分析師", after: "編輯者" }] },
  { id: "EV-20930", at: "2026-09-30 17:48", actorId: "u-01", ip: "203.74.12.41", device: "MacBook Air", browser: "Safari 19", action: "更新權限", target: "角色：約聘稽核", tone: "warning", changes: [{ field: "帳務 · 匯出", before: "否", after: "是" }, { field: "帳務 · 讀取", before: "否", after: "是" }] },
  { id: "EV-20929", at: "2026-09-30 16:22", actorId: "u-02", ip: "203.74.12.88", device: "MacBook Pro", browser: "Chrome 141", action: "邀請成員", target: "褚念希", tone: "info", changes: [{ field: "狀態", before: "—", after: "待接受邀請" }, { field: "角色", before: "—", after: "檢視者" }] },
  { id: "EV-20928", at: "2026-09-30 14:05", actorId: "u-04", ip: "118.163.52.9", device: "Windows PC", browser: "Edge 141", action: "登入失敗", target: "凌書硯", tone: "error", changes: [{ field: "連續失敗次數", before: "2", after: "3" }, { field: "鎖定狀態", before: "未鎖定", after: "暫時鎖定 15 分鐘" }] },
  { id: "EV-20927", at: "2026-09-30 11:36", actorId: "u-03", ip: "203.74.12.60", device: "iPad Pro", browser: "Safari 19", action: "建立 API 金鑰", target: "設計系統同步", tone: "warning", changes: [{ field: "金鑰前綴", before: "—", after: "sk_live_7Qd4" }, { field: "權限範圍", before: "—", after: "檔案 · 讀取" }] },
  { id: "EV-20926", at: "2026-09-30 09:41", actorId: "u-13", ip: "61.220.8.172", device: "Windows PC", browser: "Chrome 140", action: "匯出資料", target: "帳務 · 2026 Q3 發票", tone: "warning", changes: [{ field: "匯出筆數", before: "—", after: "248" }, { field: "格式", before: "—", after: "CSV" }] },
  { id: "EV-20925", at: "2026-09-29 19:02", actorId: "u-08", ip: "1.34.201.77", device: "iPhone 17", browser: "Safari 19", action: "啟用兩階段驗證", target: "穆靖恩", tone: "success", changes: [{ field: "兩階段驗證", before: "未啟用", after: "驗證器 App" }] },
  { id: "EV-20924", at: "2026-09-29 15:27", actorId: "u-01", ip: "203.74.12.41", device: "MacBook Air", browser: "Safari 19", action: "停權成員", target: "巴思齊", tone: "error", changes: [{ field: "狀態", before: "啟用中", after: "已停權" }, { field: "登入中的裝置", before: "2", after: "0" }] },
  { id: "EV-20923", at: "2026-09-29 10:14", actorId: "u-02", ip: "203.74.12.88", device: "MacBook Pro", browser: "Chrome 141", action: "更新權限", target: "角色：檢視者", tone: "warning", changes: [{ field: "檔案 · 匯出", before: "是", after: "否" }] },
  { id: "EV-20922", at: "2026-09-28 10:17", actorId: "u-10", ip: "118.163.52.44", device: "Windows PC", browser: "Chrome 141", action: "登入成功", target: "樊昱嘉", tone: "info", changes: [{ field: "來源", before: "—", after: "台北市（新裝置）" }] },
];

/* --- 共用：API 金鑰 ----------------------------------------------------- */

type ApiKey = {
  id: string;
  label: string;
  prefix: string;
  scope: string;
  created: string;
  lastUsed: string;
};

const INITIAL_KEYS: ApiKey[] = [
  { id: "k-1", label: "排程同步（正式）", prefix: "sk_live_2Af9", scope: "專案 · 讀取、寫入", created: "2025-11-04", lastUsed: "2026-09-30 17:55" },
  { id: "k-2", label: "報表匯出", prefix: "sk_live_B41c", scope: "報表 · 讀取、匯出", created: "2026-03-18", lastUsed: "2026-09-30 06:00" },
  { id: "k-3", label: "本機測試", prefix: "sk_test_9Kd0", scope: "專案 · 讀取", created: "2026-08-21", lastUsed: "從未使用" },
];

const KEY_SCOPES = [
  { value: "projects-read", label: "專案 · 讀取" },
  { value: "projects-write", label: "專案 · 讀取、寫入" },
  { value: "reports-export", label: "報表 · 讀取、匯出" },
  { value: "files-read", label: "檔案 · 讀取" },
];

/* --- 共用：密碼強度 ----------------------------------------------------- */

/** 四條規則就是畫面上列出來的那四條 —— 強度條是「過了幾條」除以四，不是另外
 *  捏一個分數。使用者看得到自己差在哪一條。 */
const PASSWORD_RULES: { label: string; ok: (value: string) => boolean }[] = [
  { label: "至少 12 個字元", ok: (v) => v.length >= 12 },
  { label: "大寫與小寫英文字母都有", ok: (v) => /[a-z]/.test(v) && /[A-Z]/.test(v) },
  { label: "至少一個數字", ok: (v) => /\d/.test(v) },
  { label: "至少一個符號", ok: (v) => /[^A-Za-z0-9]/.test(v) },
];

/* --- 共用：Toast -------------------------------------------------------- */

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

/** 新的日誌時間從示範資料的「現在」往後走，一次一分鐘。用計數器而不是
 *  `new Date()`：時間只在事件處理裡算，不會在首次渲染跟伺服器算出不同的字串。 */
function useClock() {
  const step = React.useRef(0);
  return React.useCallback(() => {
    const total = 18 * 60 + 42 + step.current++;
    const h = String(Math.floor(total / 60) % 24).padStart(2, "0");
    const m = String(total % 60).padStart(2, "0");
    return `2026-09-30 ${h}:${m}`;
  }, []);
}

/* --- 個人資料表單 ------------------------------------------------------- */

/** 自己拿著草稿，外面用 `key={member.id}` 換人就重新掛載 —— 換一個成員要把
 *  沒存的編輯丟掉，這件事交給 key 比用 effect 去同步可靠。 */
function ProfileForm({
  member,
  facts,
  onSave,
}: {
  member: Member;
  /** 不可編輯的帳號事實，由整頁共用狀態算出來。 */
  facts: React.ReactNode;
  onSave: (next: { name: string; title: string; dept: string; team: string }) => void;
}) {
  const [name, setName] = React.useState(member.name);
  const [title, setTitle] = React.useState(member.title);
  const [dept, setDept] = React.useState(member.dept);
  const [team, setTeam] = React.useState(member.team);

  const dirty = name !== member.name || title !== member.title || dept !== member.dept || team !== member.team;
  const blank = name.trim().length === 0;

  return (
    <div className="flex flex-col gap-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field id="pf-name" label="姓名" error={blank ? "姓名不能是空白。" : undefined}>
          <Input
            {...fieldControlProps("pf-name", { error: blank ? "x" : undefined })}
            value={name}
            onChange={(event) => setName(event.target.value)}
          />
        </Field>
        <Field id="pf-title" label="職稱">
          <Input
            {...fieldControlProps("pf-title")}
            value={title}
            onChange={(event) => setTitle(event.target.value)}
          />
        </Field>
        <Field id="pf-dept" label="部門">
          <Select value={dept} onValueChange={setDept}>
            <SelectTrigger {...fieldControlProps("pf-dept")} className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {DEPTS.map((d) => (
                <SelectItem key={d} value={d}>
                  {d}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Field>
        <Field id="pf-team" label="小組">
          <Input
            {...fieldControlProps("pf-team")}
            value={team}
            onChange={(event) => setTeam(event.target.value)}
          />
        </Field>
      </div>
      {/* 信箱是帳號本身，改它等於換一個人 —— 這裡只顯示，要換信箱走另一套驗證
          流程。說出來比給一個改不動的輸入框清楚。 */}
      <Field id="pf-mail" label="登入信箱" hint="信箱就是帳號，變更需要新舊兩邊都收驗證信。">
        <Input {...fieldControlProps("pf-mail")} value={member.email} readOnly />
      </Field>
      <div className="flex flex-wrap items-center gap-3">
        <Button disabled={!dirty || blank} onClick={() => onSave({ name, title, dept, team })}>
          儲存變更
        </Button>
        <span className="font-sans text-sm text-(--text-secondary)">
          {dirty ? "有尚未儲存的變更。" : "目前沒有變更。"}
        </span>
      </div>
      <Divider className="bg-(--fc-hairline)" />
      {facts}
    </div>
  );
}

/* --- 變更密碼 ----------------------------------------------------------- */

/** 密碼欄位加一顆眼睛。版面與圖示沿用 Input 文件頁（components/input）那一段
 *  示範的寫法 —— 同一件事在站上只該長一個樣子，不另外發明一種。
 *  差一點：欄位無效時那顆眼睛也留著。文件頁的示範在無效時把位置讓給錯誤圖示，
 *  但這裡的錯誤是「兩次打的不一樣」，而想知道自己到底打了什麼，正是這個時候最
 *  需要看明碼。Field 的紅框與訊息已經把錯誤講清楚了，位置也不衝突。 */
function PasswordField({
  id,
  value,
  onValueChange,
  invalid,
}: {
  id: string;
  value: string;
  onValueChange: (next: string) => void;
  invalid?: boolean;
}) {
  const [revealed, setRevealed] = React.useState(false);
  const EyeIcon = revealed ? Eye : EyeOff;

  return (
    <div className="relative">
      <Input
        {...fieldControlProps(id, { error: invalid ? "x" : undefined })}
        type={revealed ? "text" : "password"}
        value={value}
        onChange={(event) => onValueChange(event.target.value)}
        className="pr-10"
      />
      <button
        type="button"
        aria-pressed={revealed}
        aria-label={revealed ? "隱藏密碼" : "顯示密碼"}
        onClick={() => setRevealed((current) => !current)}
        className="absolute top-1/2 right-3 z-10 flex -translate-y-1/2 cursor-pointer items-center justify-center rounded-xs outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
      >
        <EyeIcon className="size-5 text-[color:var(--in-placeholder)]" aria-hidden="true" />
      </button>
    </div>
  );
}

function PasswordForm({ onDone, onCancel }: { onDone: () => void; onCancel: () => void }) {
  const [current, setCurrent] = React.useState("");
  const [next, setNext] = React.useState("");
  const [again, setAgain] = React.useState("");

  const met = PASSWORD_RULES.filter((rule) => rule.ok(next));
  const strength = (met.length / PASSWORD_RULES.length) * 100;
  const mismatch = again.length > 0 && again !== next;
  const ready = current.length > 0 && met.length === PASSWORD_RULES.length && again === next && next.length > 0;

  return (
    <div className="flex flex-col gap-4">
      <Field id="pw-now" label="目前的密碼">
        <PasswordField id="pw-now" value={current} onValueChange={setCurrent} />
      </Field>
      <Field id="pw-new" label="新密碼">
        <PasswordField id="pw-new" value={next} onValueChange={setNext} />
      </Field>
      {/* 強度條就是下面那四條規則過了幾條，沒有另外一個看不見的分數。 */}
      <div className="flex flex-col gap-2">
        <Progress
          value={strength}
          status={met.length === PASSWORD_RULES.length ? "success" : met.length >= 2 ? "warning" : "error"}
          aria-label="密碼強度"
        />
        <ul className="flex flex-col gap-1">
          {PASSWORD_RULES.map((rule) => {
            const ok = rule.ok(next);
            return (
              <li
                key={rule.label}
                className={
                  ok
                    ? "font-sans text-sm text-(--semantic-success)"
                    : "font-sans text-sm text-(--text-secondary)"
                }
              >
                {ok ? "✓" : "○"} {rule.label}
              </li>
            );
          })}
        </ul>
      </div>
      <Field id="pw-again" label="再輸入一次新密碼" error={mismatch ? "兩次輸入的密碼不一樣。" : undefined}>
        <PasswordField id="pw-again" value={again} onValueChange={setAgain} invalid={mismatch} />
      </Field>
      <DialogFooter>
        <span className="mr-auto font-sans text-sm text-(--text-secondary)">更新後其他裝置會被登出。</span>
        <Button variant="secondary" onClick={onCancel}>
          取消
        </Button>
        <Button disabled={!ready} onClick={onDone}>
          更新密碼
        </Button>
      </DialogFooter>
    </div>
  );
}

/* --- 整頁 --------------------------------------------------------------- */

export default function UsersTemplate() {
  const { notify, stack } = useNotes();
  const stamp = useClock();
  const [host, setHost] = React.useState<HTMLDivElement | null>(null);
  const [view, setView] = React.useState<ViewValue>("directory");

  // 四個分頁共用的三份資料。
  const [members, setMembers] = React.useState(INITIAL_MEMBERS);
  const [grants, setGrants] = React.useState(INITIAL_GRANTS);
  const [entries, setEntries] = React.useState(INITIAL_ENTRIES);

  // 名冊
  const [query, setQuery] = React.useState("");
  const [dept, setDept] = React.useState("any");
  const [roleFilter, setRoleFilter] = React.useState("any");
  const [statusFilter, setStatusFilter] = React.useState("any");
  const [mfaOnly, setMfaOnly] = React.useState(false);
  const [picked, setPicked] = React.useState<string[]>([]);
  const [gridKey, setGridKey] = React.useState(0);

  // 權限
  const [activeRole, setActiveRole] = React.useState<RoleId>("admin");

  // 稽核
  const [auditActor, setAuditActor] = React.useState("any");
  const [auditTone, setAuditTone] = React.useState("any");
  const [openEntry, setOpenEntry] = React.useState<string | null>(null);

  // 個人與安全
  const [profileId, setProfileId] = React.useState<string>(ME);
  const [sessions, setSessions] = React.useState(INITIAL_SESSIONS);
  const [apiKeys, setApiKeys] = React.useState(INITIAL_KEYS);
  const [passwordOpen, setPasswordOpen] = React.useState(false);
  const [newKeyOpen, setNewKeyOpen] = React.useState(false);
  const [newKeyLabel, setNewKeyLabel] = React.useState("");
  const [newKeyScope, setNewKeyScope] = React.useState(KEY_SCOPES[0].value);
  const [revokeKey, setRevokeKey] = React.useState<string | null>(null);
  const [createdKey, setCreatedKey] = React.useState<string | null>(null);

  const current = VIEWS.find((v) => v.value === view) ?? VIEWS[0];
  const memberOf = React.useCallback((id: string) => members.find((m) => m.id === id), [members]);

  /* --- 稽核日誌：這一頁做的每一件事都會多一筆 --------------------------- */

  const nextEntryId = React.useRef(20932);
  const [added, setAdded] = React.useState(0);

  /** 時間與流水號在更新函式外面先算好 —— 更新函式在 StrictMode 會被呼叫兩次，
   *  把累加放進去會跳號。 */
  const log = React.useCallback(
    (action: string, target: string, tone: Entry["tone"], changes: Change[]) => {
      const me = INITIAL_MEMBERS.find((m) => m.id === ME)!;
      const entry: Entry = {
        id: `EV-${nextEntryId.current++}`,
        at: stamp(),
        actorId: me.id,
        ip: "203.74.12.88",
        device: "MacBook Pro",
        browser: "Chrome 141",
        action,
        target,
        tone,
        changes,
      };
      setEntries((all) => [entry, ...all]);
      setAdded((n) => n + 1);
    },
    [stamp],
  );

  /* --- 名冊 ------------------------------------------------------------- */

  /** 四個條件是「而且」。關鍵字自己在這裡比，不交給 DataGrid 的工具列 —— 表格
   *  跟卡片共用同一個搜尋框，兩邊才會篩出同一批人。 */
  const shown = members.filter((m) => {
    if (dept !== "any" && m.dept !== dept) return false;
    if (roleFilter !== "any" && m.role !== roleFilter) return false;
    if (statusFilter !== "any" && m.status !== statusFilter) return false;
    if (mfaOnly && m.mfa) return false;
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return [m.name, m.email, m.title, m.dept, m.team, roleOf(m.role).name].some((text) =>
      text.toLowerCase().includes(q),
    );
  });

  const activeFilters = [
    dept !== "any" ? dept : null,
    roleFilter !== "any" ? roleOf(roleFilter as RoleId).name : null,
    statusFilter !== "any" ? STATUS_LABEL[statusFilter as Status] : null,
    mfaOnly ? "未啟用兩階段驗證" : null,
  ].filter(Boolean) as string[];

  const clearFilters = () => {
    setDept("any");
    setRoleFilter("any");
    setStatusFilter("any");
    setMfaOnly(false);
  };

  const counts = {
    all: members.length,
    active: members.filter((m) => m.status === "active").length,
    pending: members.filter((m) => m.status === "pending").length,
    suspended: members.filter((m) => m.status === "suspended").length,
  };

  /** 已停權的人本來就登不進來，沒有「還沒綁兩階段驗證」這個風險。 */
  const noMfa = members.filter((m) => !m.mfa && m.status !== "suspended");

  const pickedMembers = members.filter((m) => picked.includes(m.id));

  const clearPicked = () => {
    setPicked([]);
    setGridKey((n) => n + 1);
  };

  const setStatusFor = (ids: string[], next: Status) => {
    const targets = members.filter((m) => ids.includes(m.id) && m.status !== next);
    if (targets.length === 0) return;
    setMembers((all) =>
      all.map((m) =>
        // 停權等於把人請出去：登入中的裝置一起歸零，不然名冊會說「已停權」而
        // 裝置欄還留著兩台，兩個數字互相打架。
        ids.includes(m.id) ? { ...m, status: next, sessions: next === "active" ? Math.max(m.sessions, 1) : 0 } : m,
      ),
    );
    targets.forEach((m) =>
      log(
        next === "suspended" ? "停權成員" : "恢復成員",
        m.name,
        next === "suspended" ? "error" : "success",
        [
          { field: "狀態", before: STATUS_LABEL[m.status], after: STATUS_LABEL[next] },
          { field: "登入中的裝置", before: String(m.sessions), after: next === "active" ? "1" : "0" },
        ],
      ),
    );
    notify({
      variant: "simple",
      position: "bottom-center",
      body: `已${next === "suspended" ? "停權" : "恢復"} ${targets.length} 位成員，並寫入稽核日誌`,
    });
    clearPicked();
  };

  /** 把一個人換到另一個角色。權限矩陣改的是「這個角色能做什麼」，這裡改的是
   *  「這個人是哪個角色」—— 兩件事都要做得到，權限頁才不是一張唯讀的表。
   *  角色一換，權限頁那兩個角色的人數、名冊的角色欄、個人檔案的角色都跟著動，
   *  因為它們都是從同一份名冊算的。 */
  const setRoleFor = (id: string, next: RoleId) => {
    const m = members.find((x) => x.id === id);
    if (!m || m.role === next) return;
    setMembers((all) => all.map((x) => (x.id === id ? { ...x, role: next } : x)));
    log("指派角色", m.name, "warning", [
      { field: "角色", before: roleOf(m.role).name, after: roleOf(next).name },
    ]);
    notify({
      variant: "warning",
      position: "top-right",
      title: `${m.name} 已改為「${roleOf(next).name}」`,
      body: `這個人能做的事改成跟「${roleOf(next).name}」一樣，變更已寫入稽核日誌。`,
    });
  };

  /** 擁有者只有一位，而且換人是「移交擁有權」那條流程的事，不是從選單裡挑一個
   *  —— 挑走了就沒有人能把帳號收回來。所以這張清單不包含擁有者，而擁有者本人
   *  也不給改。 */
  const assignableRoles = ROLES.filter((r) => r.id !== "owner");

  const exportMembers = (rows: Member[]) => {
    log("匯出資料", `成員名冊 · ${rows.length} 筆`, "warning", [
      { field: "匯出筆數", before: "—", after: String(rows.length) },
      { field: "格式", before: "—", after: "CSV" },
      { field: "套用的篩選", before: "—", after: activeFilters.length ? activeFilters.join("、") : "無" },
    ]);
    notify({
      variant: "warning",
      position: "top-right",
      title: `已匯出 ${rows.length} 位成員`,
      body: "匯出動作屬於資料外流風險，已記錄在稽核日誌。",
    });
  };

  const resendInvite = (m: Member) => {
    log("重寄邀請信", m.name, "info", [{ field: "邀請信", before: "2026-09-26 寄出", after: `${stamp()} 重寄` }]);
    notify({ variant: "simple", position: "bottom-center", body: `已重寄邀請信給 ${m.name}` });
  };

  const openProfile = (id: string) => {
    setProfileId(id);
    setView("security");
  };

  const memberColumns: DataGridColumn<Member>[] = [
    // 每一欄都給寬度，而且所有欄加起來要「略大於」容器寬。表格是 auto layout，
    // 宣告的欄寬只是建議：宣告總寬小於容器時，剩下的寬度不會平均分，瀏覽器會整
    // 包塞給裝著 inline-flex（Badge、Button）的那幾欄 —— 量到的是「角色」跟
    // 「狀態」各多拿 32，其他六欄一點都沒有。宣告總寬超過容器之後，瀏覽器改成
    // 按比例壓縮，餘裕才真的平均落在每一欄裡。
    {
      id: "member",
      header: "成員",
      sortable: true,
      sortValue: (row) => row.name,
      className: "w-62",
      accessor: (row) => (
        <span className="flex min-w-0 items-center gap-3">
          <Avatar size="sm" initials={row.initials} alt={row.name} />
          {/* 這一疊要自己綁死寬度。truncate 帶的是 white-space: nowrap，儲存格的
              min-content 就變成整串信箱的寬度 —— 表格是 auto layout，一格的
              min-content 比宣告的欄寬大，宣告就整個不算數，整張表被最長的那個
              信箱撐出容器外。綁成 164（欄寬 240 扣內距與頭像）之後，欄寬才真的
              是欄寬，而且跟資料裡剛好有多長的信箱無關。 */}
          <span className="flex w-41 min-w-0 flex-col">
            <span className="truncate font-sans text-sm font-bold">{row.name}</span>
            <span className="truncate font-sans text-xs text-(--text-secondary)">{row.email}</span>
          </span>
        </span>
      ),
    },
    {
      id: "dept",
      header: "部門／小組",
      sortable: true,
      sortValue: (row) => `${row.dept} ${row.team}`,
      className: "w-34",
      accessor: (row) => (
        <span className="flex flex-col">
          <span>{row.dept}</span>
          <span className="font-sans text-xs text-(--text-secondary)">{row.team}</span>
        </span>
      ),
    },
    {
      id: "title",
      header: "職稱",
      sortable: true,
      sortValue: (row) => row.title,
      className: "w-37",
      accessor: (row) => row.title,
    },
    {
      id: "role",
      header: "角色",
      sortable: true,
      sortValue: (row) => roleOf(row.role).name,
      className: "w-24",
      accessor: (row) => (
        <Badge variant={row.role === "owner" ? "primary" : "info"} tone="soft" size="md">
          {roleOf(row.role).name}
        </Badge>
      ),
    },
    {
      id: "status",
      header: "狀態",
      align: "center",
      sortable: true,
      sortValue: (row) => STATUS_LABEL[row.status],
      className: "w-27",
      accessor: (row) => (
        <Badge variant={STATUS_TONE[row.status]} tone="soft" size="md">
          {STATUS_LABEL[row.status]}
        </Badge>
      ),
    },
    {
      id: "mfa",
      header: "2FA",
      align: "center",
      sortable: true,
      sortValue: (row) => (row.mfa ? "已啟用" : "未啟用"),
      className: "w-23",
      accessor: (row) =>
        row.mfa ? (
          <span className="font-sans text-sm text-(--semantic-success)">已啟用</span>
        ) : (
          <span className="font-sans text-sm text-(--semantic-error)">未啟用</span>
        ),
    },
    {
      id: "lastSeen",
      header: "最後登入",
      sortable: true,
      sortValue: (row) => row.lastSeen,
      className: "w-40",
      accessor: (row) =>
        row.lastSeen === "—" ? (
          <span className="text-(--text-secondary)">尚未登入</span>
        ) : (
          <span className="tabular-nums">{row.lastSeen}</span>
        ),
    },
  ];

  /* --- 權限矩陣 --------------------------------------------------------- */

  const roleCounts = React.useMemo(() => {
    const out = {} as Record<RoleId, { total: number; suspended: number }>;
    ROLES.forEach((r) => (out[r.id] = { total: 0, suspended: 0 }));
    members.forEach((m) => {
      out[m.role].total += 1;
      if (m.status === "suspended") out[m.role].suspended += 1;
    });
    return out;
  }, [members]);

  const has = (role: RoleId, module: ModuleId, action: ActionId) => grants[key(role, module, action)];

  /** 勾一個動作就自動補上它的前提，取消一個就自動收掉靠它成立的動作。相依關係
   *  寫在 ACTIONS 的 `needs` 裡，這裡只是照著走一遍，不是在這裡重寫一次規則。
   *  連帶改掉的那幾格會一起說出來，也會一起進稽核日誌 —— 使用者按了一下卻動了
   *  三格，不講的話就是畫面自己在動。 */
  const toggleGrant = (role: RoleId, module: ModuleId, action: ActionId, next: boolean) => {
    if (role === "owner") return;

    const draft = { ...grants };
    const touched: { action: ActionId; from: boolean; to: boolean }[] = [];
    const put = (a: ActionId, value: boolean) => {
      const k = key(role, module, a);
      if (draft[k] === value) return;
      touched.push({ action: a, from: draft[k], to: value });
      draft[k] = value;
    };

    put(action, next);
    if (next) prerequisites(action).forEach((a) => put(a, true));
    else dependents(action).forEach((a) => put(a, false));

    if (touched.length === 0) return;
    setGrants(draft);

    const moduleName = MODULES.find((m) => m.id === module)!.name;
    log(
      "更新權限",
      `角色：${roleOf(role).name}`,
      next ? "warning" : "info",
      touched.map((t) => ({
        field: `${moduleName} · ${actionOf(t.action).name}`,
        before: t.from ? "是" : "否",
        after: t.to ? "是" : "否",
      })),
    );

    const knockOn = touched.filter((t) => t.action !== action).map((t) => actionOf(t.action).name);
    if (knockOn.length > 0) {
      notify({
        variant: next ? "warning" : "info",
        position: "top-right",
        title: next ? `一併開啟了${knockOn.join("、")}` : `一併關閉了${knockOn.join("、")}`,
        body: next
          ? `沒有${knockOn.join("、")}就做不到「${actionOf(action).name}」，所以必須一起開。`
          : `「${knockOn.join("、")}」要先有「${actionOf(action).name}」才成立，所以一起關掉。`,
      });
    }
  };

  const resetRole = (role: RoleId) => {
    const seeded = SEED[role];
    const draft = { ...grants };
    const touched: Change[] = [];
    MODULES.forEach((module) => {
      const on = seeded[module.id] ?? [];
      ACTIONS.forEach((action) => {
        const k = key(role, module.id, action.id);
        const want = on.includes(action.id);
        if (draft[k] === want) return;
        touched.push({
          field: `${module.name} · ${action.name}`,
          before: draft[k] ? "是" : "否",
          after: want ? "是" : "否",
        });
        draft[k] = want;
      });
    });
    if (touched.length === 0) {
      notify({ variant: "simple", position: "bottom-center", body: "這個角色目前就是預設值" });
      return;
    }
    setGrants(draft);
    log("還原角色權限", `角色：${roleOf(role).name}`, "info", touched);
    notify({ variant: "simple", position: "bottom-center", body: `已還原 ${touched.length} 格權限` });
  };

  /** 「這個角色能刪掉什麼、能把什麼帶出去」是看權限表最想先知道的兩件事，
   *  所以直接從矩陣算出來寫在上面，不用讓人自己一格一格數。 */
  const roleReach = (role: RoleId) => ({
    remove: MODULES.filter((m) => has(role, m.id, "remove")),
    export: MODULES.filter((m) => has(role, m.id, "export")),
  });

  /* --- 稽核日誌 --------------------------------------------------------- */

  const auditRows = entries.filter((e) => {
    if (auditActor !== "any" && e.actorId !== auditActor) return false;
    if (auditTone !== "any" && e.tone !== auditTone) return false;
    return true;
  });

  const detail = entries.find((e) => e.id === openEntry) ?? null;

  /** 匯出日誌本身也是一次資料外流，所以它自己也會留下一筆 —— 包含當下套用的
   *  篩選條件，不然事後看不出匯出的是哪一段。 */
  const exportAudit = () => {
    log("匯出資料", `稽核日誌 · ${auditRows.length} 筆`, "warning", [
      { field: "匯出筆數", before: "—", after: String(auditRows.length) },
      { field: "格式", before: "—", after: "CSV" },
      {
        field: "套用的篩選",
        before: "—",
        after:
          [
            auditActor !== "any" ? `操作者：${memberOf(auditActor)?.name ?? auditActor}` : null,
            auditTone !== "any" ? `等級：${TONE_LABEL[auditTone as Entry["tone"]]}` : null,
          ]
            .filter(Boolean)
            .join("、") || "無",
      },
    ]);
    notify({
      variant: "warning",
      position: "top-right",
      title: `已匯出 ${auditRows.length} 筆紀錄`,
      body: "這次匯出本身也記在日誌最上面。",
    });
  };

  const TONE_LABEL: Record<Entry["tone"], string> = {
    info: "一般",
    success: "安全性提升",
    warning: "需要留意",
    error: "高風險",
  };

  /* --- 個人與安全 ------------------------------------------------------- */

  const profile = memberOf(profileId) ?? members[0];
  const isMe = profile.id === ME;
  const otherSessions = sessions.filter((s) => !s.current);

  const saveProfile = (next: { name: string; title: string; dept: string; team: string }) => {
    const changes: Change[] = [];
    if (next.name !== profile.name) changes.push({ field: "姓名", before: profile.name, after: next.name });
    if (next.title !== profile.title) changes.push({ field: "職稱", before: profile.title, after: next.title });
    if (next.dept !== profile.dept) changes.push({ field: "部門", before: profile.dept, after: next.dept });
    if (next.team !== profile.team) changes.push({ field: "小組", before: profile.team, after: next.team });
    setMembers((all) => all.map((m) => (m.id === profile.id ? { ...m, ...next } : m)));
    log("更新個人資料", profile.name, "info", changes);
    notify({ variant: "simple", position: "bottom-center", body: "已儲存，並寫入稽核日誌" });
  };

  const toggleMfa = (next: boolean) => {
    setMembers((all) => all.map((m) => (m.id === profile.id ? { ...m, mfa: next } : m)));
    log("變更兩階段驗證", profile.name, next ? "success" : "error", [
      { field: "兩階段驗證", before: profile.mfa ? "驗證器 App" : "未啟用", after: next ? "驗證器 App" : "未啟用" },
    ]);
    notify({
      variant: next ? "success" : "error",
      position: "top-right",
      title: next ? "已啟用兩階段驗證" : "已關閉兩階段驗證",
      body: next ? "下次登入會要求輸入驗證器的六位數字。" : "關閉之後只剩密碼一道，這是帳號最常見的失守點。",
    });
  };

  const revokeSession = (session: Session) => {
    const left = sessions.filter((s) => s.id !== session.id);
    setSessions(left);
    setMembers((all) => all.map((m) => (m.id === ME ? { ...m, sessions: left.length } : m)));
    log("登出裝置", `${session.device}（${session.place}）`, "warning", [
      { field: "裝置", before: `${session.os} · ${session.browser}`, after: "已登出" },
      { field: "最後活動", before: session.at, after: "—" },
    ]);
    notify({ variant: "simple", position: "bottom-center", body: `已登出 ${session.device}` });
  };

  const revokeAllSessions = () => {
    if (otherSessions.length === 0) return;
    setSessions((all) => all.filter((s) => s.current));
    setMembers((all) => all.map((m) => (m.id === ME ? { ...m, sessions: 1 } : m)));
    log("登出所有其他裝置", profile.name, "warning", [
      { field: "登入中的裝置", before: String(sessions.length), after: "1" },
      { field: "保留", before: "—", after: "目前這台" },
    ]);
    notify({
      variant: "success",
      position: "top-right",
      title: `已登出 ${otherSessions.length} 台裝置`,
      body: "目前這一台保留著，你不會被自己登出。",
    });
  };

  const forceLogout = (m: Member) => {
    if (m.sessions === 0) return;
    setMembers((all) => all.map((x) => (x.id === m.id ? { ...x, sessions: 0 } : x)));
    log("強制登出成員", m.name, "error", [{ field: "登入中的裝置", before: String(m.sessions), after: "0" }]);
    notify({ variant: "simple", position: "bottom-center", body: `已強制登出 ${m.name} 的所有裝置` });
  };

  const sendReset = (m: Member) => {
    log("寄送密碼重設信", m.name, "warning", [{ field: "重設連結", before: "—", after: "已寄出，24 小時內有效" }]);
    notify({ variant: "simple", position: "bottom-center", body: `已寄密碼重設信到 ${m.email}` });
  };

  const createKey = () => {
    const label = newKeyLabel.trim();
    if (!label) return;
    const scope = KEY_SCOPES.find((s) => s.value === newKeyScope)!;
    const prefix = `sk_live_${(apiKeys.length * 7 + 31).toString(16).toUpperCase().padStart(4, "0")}`;
    setApiKeys((all) => [
      ...all,
      { id: `k-${all.length + 1}`, label, prefix, scope: scope.label, created: "2026-09-30", lastUsed: "從未使用" },
    ]);
    log("建立 API 金鑰", label, "warning", [
      { field: "金鑰前綴", before: "—", after: prefix },
      { field: "權限範圍", before: "—", after: scope.label },
    ]);
    setCreatedKey(`${prefix}··················`);
    setNewKeyOpen(false);
    setNewKeyLabel("");
  };

  const confirmRevokeKey = () => {
    const target = apiKeys.find((k) => k.id === revokeKey);
    if (!target) return;
    setApiKeys((all) => all.filter((k) => k.id !== target.id));
    log("撤銷 API 金鑰", target.label, "error", [
      { field: "金鑰前綴", before: target.prefix, after: "已撤銷" },
      { field: "權限範圍", before: target.scope, after: "—" },
    ]);
    setRevokeKey(null);
    notify({
      variant: "error",
      position: "top-right",
      title: `已撤銷「${target.label}」`,
      body: "用這把金鑰的整合會立刻收到 401，撤銷無法還原。",
    });
  };

  return (
    // 跟其他六份範本同一套節奏：整頁一個垂直間距 16，四周留 24。
    // Tabs 的 root 就是這個外框 —— TabsList 在頁首、TabsContent 在下面，兩邊要
    // 在同一個 root 底下才連得起來。
    <Tabs
      ref={setHost}
      value={view}
      onValueChange={(next) => setView(next as ViewValue)}
      className="flex flex-col gap-4 px-6 py-6 sm:px-10"
    >
      <header className="flex flex-col gap-4">
        {/* 範本就是整頁本身，沒有可以往上走的層級 —— 頁首不放麵包屑。 */}
        <div className="-mx-6 overflow-x-auto px-6 sm:mx-0 sm:px-0">
          <TabsList variant="capsule" className="w-fit">
            {VIEWS.map((v) => (
              <TabsTrigger key={v.value} value={v.value}>
                {v.tab}
                {/* 這一頁做的每一件事都會進日誌。在分頁上掛一個數字，是讓人知道
                    「剛剛那一下真的被記下來了」，而且知道去哪裡看。 */}
                {v.value === "audit" && added > 0 ? (
                  <Badge variant="primary" tone="soft" size="sm" shape="rounded" className="ml-2">
                    +{added}
                  </Badge>
                ) : null}
              </TabsTrigger>
            ))}
          </TabsList>
        </div>
        <h1 className="font-sans text-2xl font-bold text-(--fc-page-title)">{current.title}</h1>
      </header>

      {/* ---- 成員名冊 ----------------------------------------------------- */}
      <TabsContent value="directory" className="flex flex-col gap-4">
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[
            { label: "成員總數", value: counts.all, note: `分布在 ${DEPTS.length} 個部門` },
            { label: "啟用中", value: counts.active, note: "可以正常登入" },
            { label: "待接受邀請", value: counts.pending, note: "邀請信已寄出" },
            { label: "已停權", value: counts.suspended, note: "保留資料但擋下登入" },
          ].map((stat) => (
            <Statistic key={stat.label} variant="card" className="gap-3 p-5">
              <StatisticHeader>
                <StatisticLabel className="whitespace-nowrap">{stat.label}</StatisticLabel>
              </StatisticHeader>
              <StatisticValue value={stat.value} suffix="人" />
              <p className="font-sans text-xs text-(--text-secondary)">{stat.note}</p>
            </Statistic>
          ))}
        </div>

        {noMfa.length > 0 ? (
          <Alert variant="warning">
            <AlertMain>
              <AlertIcon />
              <AlertBody>
                <AlertTitle>{noMfa.length} 位可登入的成員還沒啟用兩階段驗證</AlertTitle>
                <AlertDescription>
                  已停權的人登不進來，不算在內。密碼外洩時，兩階段驗證是最後一道。
                </AlertDescription>
                <AlertActions>
                  <AlertAction
                    onClick={() => {
                      setMfaOnly(true);
                      setStatusFilter("any");
                    }}
                  >
                    只看這 {noMfa.length} 位
                  </AlertAction>
                </AlertActions>
              </AlertBody>
            </AlertMain>
          </Alert>
        ) : null}

        <Card variant="outlined" className="gap-4 p-6">
          <CardHeader className="p-0">
            <CardTitle className="text-base/[1.2]">成員目錄</CardTitle>
          </CardHeader>

          <CardContent className="flex flex-col gap-4 p-0">
            {/* 搜尋與篩選放在卡片抬頭，不是 DataGrid 自己的工具列：工具列的搜尋
                只比對欄位算出來的值，這裡要連信箱、小組一起比，而且批次動作那一列
                要跟篩選條件待在一起。 */}
            <div className="flex flex-wrap items-center gap-3">
              <div className="min-w-0 flex-1 basis-[220px]">
                <Input
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="搜尋姓名、信箱、職稱或部門…"
                  aria-label="搜尋成員"
                />
              </div>
              <Select value={dept} onValueChange={setDept}>
                <SelectTrigger aria-label="依部門篩選" className="w-[140px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent container={host}>
                  <SelectItem value="any">所有部門</SelectItem>
                  {DEPTS.map((d) => (
                    <SelectItem key={d} value={d}>
                      {d}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select value={roleFilter} onValueChange={setRoleFilter}>
                <SelectTrigger aria-label="依角色篩選" className="w-[140px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent container={host}>
                  <SelectItem value="any">所有角色</SelectItem>
                  {ROLES.map((r) => (
                    <SelectItem key={r.id} value={r.id}>
                      {r.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                {/* 160 不是 140：「待接受邀請」六個字加上收合箭頭在 140 會被截掉。 */}
                <SelectTrigger aria-label="依狀態篩選" className="w-[160px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent container={host}>
                  <SelectItem value="any">所有狀態</SelectItem>
                  {(Object.keys(STATUS_LABEL) as Status[]).map((s) => (
                    <SelectItem key={s} value={s}>
                      {STATUS_LABEL[s]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Chip
                variant="secondary"
                selected={mfaOnly}
                onClick={() => setMfaOnly((on) => !on)}
                aria-label="只看未啟用兩階段驗證的成員"
              >
                未啟用兩階段驗證
              </Chip>
              {activeFilters.length > 0 || query.trim() ? (
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => {
                    clearFilters();
                    setQuery("");
                  }}
                >
                  清除條件
                </Button>
              ) : null}
              <span className="ml-auto font-sans text-sm text-(--text-secondary)">
                {shown.length} / {members.length} 位
              </span>
            </div>

            {/* 選取之後這一列換成批次動作。表格跟卡片共用它，兩邊勾起來的是同一
                批人。 */}
            {picked.length > 0 ? (
              <div className="flex flex-wrap items-center gap-3">
                <span className="font-sans text-sm font-bold">已選取 {picked.length} 位</span>
                <Button variant="secondary" size="sm" onClick={() => exportMembers(pickedMembers)}>
                  <Download className="size-3.5 shrink-0" aria-hidden="true" />
                  匯出 CSV
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={pickedMembers.every((m) => m.status === "suspended" || m.id === "u-01")}
                  onClick={() => setStatusFor(picked.filter((id) => id !== "u-01"), "suspended")}
                >
                  <UserRoundX className="size-3.5 shrink-0" aria-hidden="true" />
                  停權
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={pickedMembers.every((m) => m.status !== "suspended")}
                  onClick={() => setStatusFor(picked, "active")}
                >
                  <UserRoundCheck className="size-3.5 shrink-0" aria-hidden="true" />
                  恢復
                </Button>
                <button
                  type="button"
                  onClick={clearPicked}
                  className="shrink-0 px-3 font-sans text-xs font-bold tracking-[0.02em] text-primary hover:underline"
                >
                  取消
                </button>
              </div>
            ) : null}

            {shown.length === 0 ? (
              <EmptyState
                variant="no-results"
                title="沒有符合條件的成員"
                description={`目前套用了：${[query.trim() ? `關鍵字「${query.trim()}」` : null, ...activeFilters]
                  .filter(Boolean)
                  .join("、")}。`}
                actions={
                  <Button
                    variant="secondary"
                    onClick={() => {
                      clearFilters();
                      setQuery("");
                    }}
                  >
                    清除條件
                  </Button>
                }
              />
            ) : (
              <DataGrid
                key={gridKey}
                columns={memberColumns}
                data={shown}
                getRowId={(row) => row.id}
                portalContainer={host}
                selectable
                hideToolbar
                defaultSelectedIds={picked}
                onSelectedIdsChange={setPicked}
                pageSize={10}
                pageSizeSuffix="位"
                rowActionsLabel="操作"
                rowActions={(row) => (
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="sm" aria-label={`${row.name} 的操作`}>
                        <MoreVertical className="size-4" aria-hidden="true" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" container={host}>
                      <DropdownMenuItem onSelect={() => openProfile(row.id)}>
                        檢視個人檔案與安全性
                      </DropdownMenuItem>
                      <DropdownMenuSub>
                        <DropdownMenuSubTrigger disabled={row.role === "owner"}>
                          {row.role === "owner" ? "擁有者不能改角色" : "變更角色"}
                        </DropdownMenuSubTrigger>
                        <DropdownMenuSubContent container={host}>
                          {assignableRoles.map((r) => (
                            <DropdownMenuItem
                              key={r.id}
                              disabled={r.id === row.role}
                              onSelect={() => setRoleFor(row.id, r.id)}
                            >
                              {r.name}
                              {r.id === row.role ? "（目前）" : ""}
                            </DropdownMenuItem>
                          ))}
                        </DropdownMenuSubContent>
                      </DropdownMenuSub>
                      <DropdownMenuItem
                        onSelect={() => {
                          setActiveRole(row.role);
                          setView("roles");
                        }}
                      >
                        檢視「{roleOf(row.role).name}」的權限
                      </DropdownMenuItem>
                      {row.status === "pending" ? (
                        <DropdownMenuItem onSelect={() => resendInvite(row)}>重寄邀請信</DropdownMenuItem>
                      ) : null}
                      <DropdownMenuSeparator />
                      {row.status === "suspended" ? (
                        <DropdownMenuItem onSelect={() => setStatusFor([row.id], "active")}>
                          恢復權限
                        </DropdownMenuItem>
                      ) : (
                        <DropdownMenuItem
                          // 擁有者停權自己就沒有人能把帳號收回來了，這一項從選單
                          // 裡拿掉而不是點了才說不行。
                          disabled={row.role === "owner"}
                          onSelect={() => setStatusFor([row.id], "suspended")}
                        >
                          {row.role === "owner" ? "擁有者不能停權" : "停權"}
                        </DropdownMenuItem>
                      )}
                    </DropdownMenuContent>
                  </DropdownMenu>
                )}
              />
            )}
          </CardContent>
        </Card>
      </TabsContent>

      {/* ---- 角色與權限 --------------------------------------------------- */}
      <TabsContent value="roles" className="flex flex-col gap-4">
        {/* 單欄的時候也要 minmax(0,1fr)：預設的 auto 欄會被右邊那張權限表撐到
            max-content，兩張卡片在 390 都跟著變 533 寬，整頁往右漏。
            items-start 是不要把兩張卡拉成等高 —— 角色清單比權限表短，拉齊只會在
            它下面留一塊空的卡片底色。 */}
        <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-4 lg:grid-cols-[260px_minmax(0,1fr)]">
          <Card variant="outlined" className="gap-4 p-6">
            <CardHeader className="p-0">
              <CardTitle className="text-base/[1.2]">角色</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <List>
                {ROLES.map((r) => {
                  const count = roleCounts[r.id];
                  return (
                    <ListItem
                      key={r.id}
                      interactive
                      selected={activeRole === r.id}
                      onClick={() => setActiveRole(r.id)}
                      aria-current={activeRole === r.id ? "true" : undefined}
                    >
                      <ListItemContent>
                        <ListItemTitle>
                          {r.name}
                          {r.custom ? (
                            <Badge variant="info" tone="soft" size="sm" shape="rounded" className="ml-2">
                              自訂
                            </Badge>
                          ) : null}
                        </ListItemTitle>
                        {/* 人數是從名冊算出來的，不是另外寫死的數字 —— 在名冊頁
                            停權一個人，這裡立刻跟著改。 */}
                        <ListItemDescription>
                          {count.total} 位成員
                          {count.suspended > 0 ? `（含 ${count.suspended} 位已停權）` : ""}
                        </ListItemDescription>
                      </ListItemContent>
                    </ListItem>
                  );
                })}
              </List>
            </CardContent>
          </Card>

          <Card variant="outlined" className="gap-4 p-6">
            <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-3 p-0">
              <div className="flex min-w-0 flex-col gap-1">
                <CardTitle className="text-base/[1.2]">{roleOf(activeRole).name}</CardTitle>
                <p className="font-sans text-sm text-(--text-secondary)">{roleOf(activeRole).note}</p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => {
                    setRoleFilter(activeRole);
                    setQuery("");
                    setView("directory");
                  }}
                >
                  看這 {roleCounts[activeRole].total} 位成員
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={activeRole === "owner"}
                  onClick={() => resetRole(activeRole)}
                >
                  還原預設
                </Button>
              </div>
            </CardHeader>

            <CardContent className="flex flex-col gap-4 p-0">
              {activeRole === "owner" ? (
                <Alert variant="neutral">
                  <AlertMain>
                    <AlertIcon />
                    <AlertBody>
                      <AlertTitle>擁有者的權限固定為全開</AlertTitle>
                      <AlertDescription>
                        把它改小會做出一個沒有人能收回帳號的狀態，所以這張表是唯讀的。要換人就轉移擁有權。
                      </AlertDescription>
                    </AlertBody>
                  </AlertMain>
                </Alert>
              ) : (
                (() => {
                  const reach = roleReach(activeRole);
                  return (
                    <div className="flex flex-wrap items-center gap-2">
                      {/* 看權限表最想先知道的兩件事，直接算出來寫在上面，不用一格
                          一格數。 */}
                      <Badge variant={reach.remove.length > 0 ? "error" : "success"} tone="soft" size="md">
                        可刪除 {reach.remove.length} 個模組
                      </Badge>
                      <Badge variant={reach.export.length > 0 ? "warning" : "success"} tone="soft" size="md">
                        可匯出 {reach.export.length} 個模組
                      </Badge>
                      <span className="font-sans text-sm text-(--text-secondary)">
                        {reach.remove.length > 0
                          ? `刪除：${reach.remove.map((m) => m.name).join("、")}`
                          : "這個角色刪不掉任何東西"}
                      </span>
                    </div>
                  );
                })()
              )}

              <div className="-mx-6 overflow-x-auto px-6 sm:mx-0 sm:px-0">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-57">模組</TableHead>
                      {ACTIONS.map((a) => (
                        <TableHead key={a.id} className="w-34 text-center">
                          {a.name}
                        </TableHead>
                      ))}
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {MODULES.map((module) => (
                      <TableRow key={module.id}>
                        <TableCell className="w-57">
                          <span className="flex flex-col">
                            <span className="font-sans text-sm font-bold">{module.name}</span>
                            <span className="font-sans text-xs text-(--text-secondary)">{module.note}</span>
                          </span>
                        </TableCell>
                        {ACTIONS.map((action) => (
                          <TableCell
                            key={action.id}
                            className="w-34 text-center [&:has([role=checkbox])]:w-34 [&:has([role=checkbox])]:px-4"
                          >
                            <span className="flex justify-center">
                              <Checkbox
                                checked={has(activeRole, module.id, action.id)}
                                disabled={activeRole === "owner"}
                                onCheckedChange={(next) =>
                                  toggleGrant(activeRole, module.id, action.id, next === true)
                                }
                                aria-label={`${roleOf(activeRole).name}：${module.name} · ${action.name}`}
                              />
                            </span>
                          </TableCell>
                        ))}
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>

              {/* 四個動作的意思與先後關係只講一次，就在這裡。
                  它是註腳不是資料：上面那張表每列都有底線、粗體名稱、text-base
                  的內文，所以這裡要反過來 —— 沒有底線、兩欄、整塊降到 text-xs
                  的次要色。同樣的左對齊排版只要變這三件事，就不會再被當成表格
                  多出來的四列。 */}
              <Divider className="bg-(--fc-hairline)" />
              <DescriptionList className="grid grid-cols-1 gap-x-10 gap-y-2 sm:grid-cols-2">
                {ACTIONS.map((a) => (
                  <DescriptionItem key={a.id} className="justify-start gap-3 border-b-0 pb-0">
                    <DescriptionTerm className="w-12 shrink-0 text-xs tracking-[0.5px] text-(--text-secondary)">
                      {a.name}
                    </DescriptionTerm>
                    <DescriptionDetails className="text-left text-xs text-(--text-secondary)">
                      {a.hint}
                    </DescriptionDetails>
                  </DescriptionItem>
                ))}
              </DescriptionList>
            </CardContent>
          </Card>
        </div>
      </TabsContent>

      {/* ---- 稽核日誌 ----------------------------------------------------- */}
      <TabsContent value="audit" className="flex flex-col gap-4">
        <Card variant="outlined" className="gap-4 p-6">
          <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-3 p-0">
            <CardTitle className="text-base/[1.2]">操作歷史</CardTitle>
            <div className="flex flex-wrap items-center gap-3">
              <Select value={auditActor} onValueChange={setAuditActor}>
                <SelectTrigger aria-label="依操作者篩選" className="w-[160px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent container={host}>
                  <SelectItem value="any">所有操作者</SelectItem>
                  {members
                    .filter((m) => entries.some((e) => e.actorId === m.id))
                    .map((m) => (
                      <SelectItem key={m.id} value={m.id}>
                        {m.name}
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
              <Select value={auditTone} onValueChange={setAuditTone}>
                <SelectTrigger aria-label="依風險等級篩選" className="w-[160px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent container={host}>
                  <SelectItem value="any">所有等級</SelectItem>
                  {(Object.keys(TONE_LABEL) as Entry["tone"][]).map((t) => (
                    <SelectItem key={t} value={t}>
                      {TONE_LABEL[t]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Button variant="secondary" size="sm" onClick={exportAudit}>
                <Download className="size-3.5 shrink-0" aria-hidden="true" />
                匯出日誌
              </Button>
            </div>
          </CardHeader>

          <CardContent className="flex flex-col gap-4 p-0">
            {auditRows.length === 0 ? (
              <EmptyState
                variant="no-results"
                title="這段條件下沒有紀錄"
                description="換一個操作者或風險等級看看。"
                actions={
                  <Button
                    variant="secondary"
                    onClick={() => {
                      setAuditActor("any");
                      setAuditTone("any");
                    }}
                  >
                    清除條件
                  </Button>
                }
              />
            ) : (
              // 密集表格：一列一件事，寬度都寫死，多出來的寬度分進這幾個數字裡。
              <div className="-mx-6 overflow-x-auto px-6 sm:mx-0 sm:px-0">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-39">時間</TableHead>
                      <TableHead className="w-28">操作者</TableHead>
                      <TableHead className="w-36">動作</TableHead>
                      <TableHead className="w-42">對象</TableHead>
                      <TableHead className="w-39">來源 IP</TableHead>
                      <TableHead className="w-33">裝置與瀏覽器</TableHead>
                      <TableHead className="w-26 text-center">等級</TableHead>
                      <TableHead className="w-24 text-right">變更</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {auditRows.map((e) => {
                      const actor = memberOf(e.actorId);
                      return (
                        <TableRow key={e.id}>
                          <TableCell className="w-39">
                            <span className="tabular-nums">{e.at}</span>
                          </TableCell>
                          <TableCell className="w-28">
                            <span className="flex min-w-0 items-center gap-2">
                              <Avatar size="xs" initials={actor?.initials ?? "?"} alt={actor?.name ?? e.actorId} />
                              <span className="truncate">{actor?.name ?? e.actorId}</span>
                            </span>
                          </TableCell>
                          <TableCell className="w-36">{e.action}</TableCell>
                          <TableCell className="w-42">
                            {/* 同理：truncate 要有一個綁死寬度的容器才截得掉。 */}
                            <span className="block w-33 truncate">{e.target}</span>
                          </TableCell>
                          <TableCell className="w-39">
                            <span className="font-mono text-sm tabular-nums">{e.ip}</span>
                          </TableCell>
                          <TableCell className="w-33">
                            <span className="flex flex-col">
                              <span>{e.device}</span>
                              <span className="font-sans text-xs text-(--text-secondary)">{e.browser}</span>
                            </span>
                          </TableCell>
                          <TableCell className="w-26 text-center">
                            <Badge variant={e.tone === "info" ? "info" : e.tone} tone="soft" size="md">
                              {TONE_LABEL[e.tone]}
                            </Badge>
                          </TableCell>
                          <TableCell className="w-24 text-right">
                            <Button variant="ghost" size="sm" onClick={() => setOpenEntry(e.id)}>
                              前後對照
                            </Button>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>
      </TabsContent>

      {/* ---- 個人與安全 --------------------------------------------------- */}
      <TabsContent value="security" className="flex flex-col gap-4">
        <Card variant="outlined" className="gap-4 p-6">
          <CardContent className="flex flex-wrap items-center gap-4 p-0">
            <Avatar size="xl" initials={profile.initials} alt={profile.name} />
            <div className="flex min-w-0 flex-col gap-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-sans text-xl font-bold">{profile.name}</span>
                {isMe ? (
                  <Badge variant="primary" tone="soft" size="md">
                    這是你
                  </Badge>
                ) : null}
                <Badge variant={STATUS_TONE[profile.status]} tone="soft" size="md">
                  {STATUS_LABEL[profile.status]}
                </Badge>
                <Badge variant={profile.role === "owner" ? "primary" : "info"} tone="soft" size="md">
                  {roleOf(profile.role).name}
                </Badge>
              </div>
              <span className="font-sans text-sm text-(--text-secondary)">
                {profile.email} · {profile.dept} {profile.team} · 加入於 {profile.joined}
              </span>
            </div>
            <div className="ml-auto flex flex-wrap items-center gap-3">
              {/* 這一頁可以看任何一個成員。看別人的時候，只有自己能做的事會換成
                  管理員的版本 —— 管理員不該直接幫別人設密碼。 */}
              <Select value={profileId} onValueChange={setProfileId}>
                <SelectTrigger aria-label="選擇成員" className="w-[200px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent container={host}>
                  {members.map((m) => (
                    <SelectItem key={m.id} value={m.id}>
                      {m.name}
                      {m.id === ME ? "（你）" : ""}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* 單欄的時候也要 minmax(0,1fr)：預設的 auto 欄會被右欄裝置清單那行
            「IP（地點）· 時間」撐到 max-content，兩張卡在 390 都跟著變 405 寬。 */}
        <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-4 lg:grid-cols-2">
          <Card variant="outlined" className="gap-4 p-6">
            <CardHeader className="p-0">
              <CardTitle className="text-base/[1.2]">個人資料</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              {/* key 換人就重新掛載，沒存的編輯不會跟著跑到下一個人身上。 */}
              <ProfileForm
                key={profile.id}
                member={profile}
                onSave={saveProfile}
                facts={
                  <div className="flex flex-col gap-3">
                    <DescriptionList>
                      <DescriptionItem>
                        <DescriptionTerm>角色</DescriptionTerm>
                        <DescriptionDetails>
                          {profile.role === "owner" ? (
                            roleOf(profile.role).name
                          ) : (
                            <Select
                              value={profile.role}
                              onValueChange={(next) => setRoleFor(profile.id, next as RoleId)}
                            >
                              <SelectTrigger aria-label={`${profile.name} 的角色`} className="w-[160px]">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent container={host}>
                                {assignableRoles.map((r) => (
                                  <SelectItem key={r.id} value={r.id}>
                                    {r.name}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          )}
                        </DescriptionDetails>
                      </DescriptionItem>
                      <DescriptionItem>
                        <DescriptionTerm>加入日期</DescriptionTerm>
                        <DescriptionDetails>{profile.joined}</DescriptionDetails>
                      </DescriptionItem>
                      <DescriptionItem>
                        <DescriptionTerm>最後登入</DescriptionTerm>
                        <DescriptionDetails>
                          {profile.lastSeen === "—" ? "尚未登入" : profile.lastSeen}
                        </DescriptionDetails>
                      </DescriptionItem>
                      <DescriptionItem>
                        <DescriptionTerm>登入中的裝置</DescriptionTerm>
                        {/* 看自己的時候數的是下面那份清單本身 —— 在那裡登出一台，
                            這個數字立刻跟著少一台。 */}
                        <DescriptionDetails>{isMe ? sessions.length : profile.sessions} 台</DescriptionDetails>
                      </DescriptionItem>
                    </DescriptionList>
                    {/* 角色不在這裡改：一個人的權限是整個角色的事，要改就去那張表上
                        改，順便看得到會連帶影響誰。 */}
                    <Button
                      variant="secondary"
                      size="sm"
                      className="self-start"
                      onClick={() => {
                        setActiveRole(profile.role);
                        setView("roles");
                      }}
                    >
                      檢視「{roleOf(profile.role).name}」的權限
                    </Button>
                  </div>
                }
              />
            </CardContent>
          </Card>

          {/* 右欄兩張疊著：個人資料那張本來就比帳號安全高出一截，密碼搬進對話
              框之後差更多。把裝置清單從整頁寬移上來，兩欄的高度才接得上，下面也
              不會留一條橫跨整頁的空白。 */}
          <div className="flex flex-col gap-4">
            <Card variant="outlined" className="gap-4 p-6">
              <CardHeader className="p-0">
                <CardTitle className="text-base/[1.2]">帳號安全</CardTitle>
              </CardHeader>
              <CardContent className="flex flex-col gap-4 p-0">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex min-w-0 flex-col gap-1">
                    <span className="flex items-center gap-2 font-sans text-sm font-bold">
                      <ShieldCheck className="size-4 shrink-0" aria-hidden="true" />
                      兩階段驗證（TOTP）
                    </span>
                    <span className="font-sans text-sm text-(--text-secondary)">
                      {profile.mfa
                        ? "已綁定驗證器 App，登入時需要六位數字。"
                        : "尚未綁定。目前只有密碼一道，是帳號最常見的失守點。"}
                    </span>
                  </div>
                  {isMe ? (
                    <Switch
                      checked={profile.mfa}
                      onCheckedChange={(next) => toggleMfa(next)}
                      aria-label="兩階段驗證"
                    />
                  ) : (
                    <Badge variant={profile.mfa ? "success" : "error"} tone="soft" size="md">
                      {profile.mfa ? "已啟用" : "未啟用"}
                    </Badge>
                  )}
                </div>

                {profile.mfa ? (
                  <DescriptionList>
                    <DescriptionItem>
                      <DescriptionTerm>備援方式</DescriptionTerm>
                      <DescriptionDetails>簡訊（末三碼 ···417）</DescriptionDetails>
                    </DescriptionItem>
                    <DescriptionItem>
                      <DescriptionTerm>尚未使用的備援碼</DescriptionTerm>
                      <DescriptionDetails>8 / 10 組</DescriptionDetails>
                    </DescriptionItem>
                  </DescriptionList>
                ) : null}

                <Divider className="bg-(--fc-hairline)" />

                {/* 密碼。「強制登出」不放這裡 —— 它已經在下面那張裝置卡的抬頭上，
                    同一個動作出現兩次只會讓人懷疑兩顆是不是做不同的事。 */}
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex min-w-0 flex-col gap-1">
                    <span className="flex items-center gap-2 font-sans text-sm font-bold">
                      <Lock className="size-4 shrink-0" aria-hidden="true" />
                      密碼
                    </span>
                    <span className="font-sans text-sm text-(--text-secondary)">
                      {isMe ? "上次更新於 2026-04-02。" : "管理員不能代設密碼，只能寄一封重設信給本人。"}
                    </span>
                  </div>
                  {isMe ? (
                    <Button variant="secondary" size="sm" onClick={() => setPasswordOpen(true)}>
                      變更密碼
                    </Button>
                  ) : (
                    <Button variant="secondary" size="sm" onClick={() => sendReset(profile)}>
                      <Mail className="size-3.5 shrink-0" aria-hidden="true" />
                      寄送重設信
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>

            <Card variant="outlined" className="gap-4 p-6">
              <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-3 p-0">
                <CardTitle className="text-base/[1.2]">登入中的裝置</CardTitle>
              {isMe ? (
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={otherSessions.length === 0}
                  onClick={revokeAllSessions}
                >
                  <LogOut className="size-3.5 shrink-0" aria-hidden="true" />
                  登出其他 {otherSessions.length} 台
                </Button>
              ) : (
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={profile.sessions === 0}
                  onClick={() => forceLogout(profile)}
                >
                  <LogOut className="size-3.5 shrink-0" aria-hidden="true" />
                  強制登出所有裝置
                </Button>
              )}
            </CardHeader>
            <CardContent className="p-0">
              {isMe ? (
                <List>
                  {sessions.map((s) => (
                    <ListItem key={s.id}>
                      <ListItemLeading>
                        {s.kind === "phone" ? (
                          <Smartphone className="size-5" aria-hidden="true" />
                        ) : (
                          <Laptop className="size-5" aria-hidden="true" />
                        )}
                      </ListItemLeading>
                      <ListItemContent>
                        <ListItemTitle>
                          {s.device}
                          {s.current ? (
                            <Badge variant="success" tone="soft" size="sm" shape="rounded" className="ml-2">
                              目前這一台
                            </Badge>
                          ) : null}
                        </ListItemTitle>
                        {/* 兩行不是一行：半欄寬裝不下「系統・瀏覽器・IP・地點・
                            時間」，擠成一行就會被截掉後半，而被截掉的正好是認得
                            出這台裝置是不是自己的那幾個欄位。 */}
                        <ListItemDescription>
                          {s.os} · {s.browser}
                        </ListItemDescription>
                        <ListItemMeta>
                          {s.ip}（{s.place}）· {s.at}
                        </ListItemMeta>
                      </ListItemContent>
                      <ListItemTrailing>
                        {/* 不給「登出目前這一台」—— 按了會把自己踢出去，而使用者想
                            做的是登出別的裝置。 */}
                        <Button
                          variant="ghost"
                          size="sm"
                          disabled={s.current}
                          onClick={() => revokeSession(s)}
                        >
                          {s.current ? "使用中" : "登出"}
                        </Button>
                      </ListItemTrailing>
                    </ListItem>
                  ))}
                </List>
              ) : (
                <EmptyState
                  variant="no-data"
                  size="md"
                  title={
                    profile.sessions > 0
                      ? `${profile.name} 目前有 ${profile.sessions} 台裝置登入中`
                      : `${profile.name} 目前沒有裝置登入`
                  }
                  description="裝置的詳細資訊只有本人看得到；管理員能做的是把它們全部登出。"
                />
              )}
              </CardContent>
            </Card>
          </div>
        </div>

        <Card variant="outlined" className="gap-4 p-6">
          <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-3 p-0">
            <CardTitle className="text-base/[1.2]">API 金鑰</CardTitle>
            {isMe ? (
              <Button variant="secondary" size="sm" onClick={() => setNewKeyOpen(true)}>
                <Plus className="size-3.5 shrink-0" aria-hidden="true" />
                建立金鑰
              </Button>
            ) : null}
          </CardHeader>
          <CardContent className="p-0">
            {!isMe ? (
              <EmptyState
                variant="no-data"
                size="md"
                title="API 金鑰只有本人看得到"
                description="金鑰的明文連管理員也看不到。要停用別人的整合，請本人撤銷或改走組織層級的金鑰。"
              />
            ) : apiKeys.length === 0 ? (
              <EmptyState
                variant="onboarding"
                size="md"
                title="目前沒有任何金鑰"
                description="建立一把新的金鑰來串接外部整合。"
                actions={<Button onClick={() => setNewKeyOpen(true)}>建立金鑰</Button>}
              />
            ) : (
              <div className="-mx-6 overflow-x-auto px-6 sm:mx-0 sm:px-0">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-50">名稱</TableHead>
                      <TableHead className="w-62">金鑰前綴</TableHead>
                      <TableHead className="w-44">權限範圍</TableHead>
                      <TableHead className="w-34">建立日期</TableHead>
                      <TableHead className="w-44">最後使用</TableHead>
                      <TableHead className="w-32 text-right">操作</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {apiKeys.map((k) => (
                      <TableRow key={k.id}>
                        <TableCell className="w-50">
                          <span className="flex items-center gap-2">
                            <KeyRound className="size-4 shrink-0" aria-hidden="true" />
                            {k.label}
                          </span>
                        </TableCell>
                        <TableCell className="w-62">
                          <span className="font-mono text-sm">{k.prefix}··········</span>
                        </TableCell>
                        <TableCell className="w-44">{k.scope}</TableCell>
                        <TableCell className="w-34">
                          <span className="tabular-nums">{k.created}</span>
                        </TableCell>
                        <TableCell className="w-44">
                          {k.lastUsed === "從未使用" ? (
                            <span className="text-(--text-secondary)">從未使用</span>
                          ) : (
                            <span className="tabular-nums">{k.lastUsed}</span>
                          )}
                        </TableCell>
                        <TableCell className="w-32 text-right">
                          <Button variant="ghost" size="sm" onClick={() => setRevokeKey(k.id)}>
                            <Trash2 className="size-3.5 shrink-0" aria-hidden="true" />
                            撤銷
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>
      </TabsContent>

      {/* ---- 前後對照 ----------------------------------------------------- */}
      <Drawer open={detail !== null} onOpenChange={(next) => (next ? null : setOpenEntry(null))}>
        <DrawerContent side="right" size="lg">
          <DrawerHeader className="h-auto flex-col items-start justify-center gap-1 py-4">
            <DrawerTitle className="font-mono">{detail?.id}</DrawerTitle>
            <DrawerDescription>
              {detail ? `${detail.action} · ${detail.target}` : ""}
            </DrawerDescription>
          </DrawerHeader>
          <DrawerBody className="flex flex-col gap-8">
            <DescriptionList>
              <DescriptionItem>
                <DescriptionTerm>時間</DescriptionTerm>
                <DescriptionDetails>{detail?.at}</DescriptionDetails>
              </DescriptionItem>
              <DescriptionItem>
                <DescriptionTerm>操作者</DescriptionTerm>
                <DescriptionDetails>
                  {detail ? (memberOf(detail.actorId)?.name ?? detail.actorId) : ""}
                  {detail && memberOf(detail.actorId)
                    ? `（${roleOf(memberOf(detail.actorId)!.role).name}）`
                    : ""}
                </DescriptionDetails>
              </DescriptionItem>
              <DescriptionItem>
                <DescriptionTerm>來源 IP</DescriptionTerm>
                <DescriptionDetails>{detail?.ip}</DescriptionDetails>
              </DescriptionItem>
              <DescriptionItem>
                <DescriptionTerm>裝置與瀏覽器</DescriptionTerm>
                <DescriptionDetails>
                  {detail ? `${detail.device} · ${detail.browser}` : ""}
                </DescriptionDetails>
              </DescriptionItem>
              <DescriptionItem>
                <DescriptionTerm>風險等級</DescriptionTerm>
                <DescriptionDetails>
                  {detail ? (
                    <Badge variant={detail.tone === "info" ? "info" : detail.tone} tone="soft" size="md">
                      {TONE_LABEL[detail.tone]}
                    </Badge>
                  ) : null}
                </DescriptionDetails>
              </DescriptionItem>
            </DescriptionList>

            <div className="flex flex-col gap-3">
              <span className="font-sans text-sm font-bold">變更前後</span>
              {detail && detail.changes.length > 0 ? (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-44">欄位</TableHead>
                      <TableHead className="w-40">變更前</TableHead>
                      <TableHead className="w-40">變更後</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {detail.changes.map((c) => (
                      <TableRow key={c.field}>
                        <TableCell className="w-44">{c.field}</TableCell>
                        {/* 前用刪除線、後用粗體：不靠顏色單獨分辨，色盲也看得出
                            哪一欄是舊的。 */}
                        <TableCell className="w-40">
                          <span className="text-(--text-secondary) line-through">{c.before}</span>
                        </TableCell>
                        <TableCell className="w-40">
                          <span className="font-bold">{c.after}</span>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              ) : (
                <p className="font-sans text-sm text-(--text-secondary)">這筆紀錄沒有欄位變更。</p>
              )}
            </div>
          </DrawerBody>
          <DrawerFooter>
            <Button variant="secondary" onClick={() => setOpenEntry(null)}>
              關閉
            </Button>
          </DrawerFooter>
        </DrawerContent>
      </Drawer>

      {/* ---- 變更密碼 ----------------------------------------------------- */}
      {/* 對話框關掉就整個卸載，草稿不會留到下一次打開。 */}
      <Dialog open={passwordOpen} onOpenChange={setPasswordOpen}>
        <DialogContent container={host}>
          <DialogHeader>
            <DialogTitle>變更密碼</DialogTitle>
            <DialogDescription>上次更新於 2026-04-02。</DialogDescription>
          </DialogHeader>
          <PasswordForm
            onCancel={() => setPasswordOpen(false)}
            onDone={() => {
              log("變更密碼", profile.name, "success", [
                { field: "密碼", before: "上次更新 2026-04-02", after: `更新於 ${stamp()}` },
                { field: "其他裝置", before: String(otherSessions.length), after: "0（已登出）" },
              ]);
              setSessions((all) => all.filter((s) => s.current));
              setMembers((all) => all.map((m) => (m.id === ME ? { ...m, sessions: 1 } : m)));
              setPasswordOpen(false);
              notify({
                variant: "success",
                position: "top-right",
                title: "密碼已更新",
                body: "其他裝置都已登出，目前這一台保留著。",
              });
            }}
          />
        </DialogContent>
      </Dialog>

      {/* ---- 建立 API 金鑰 ------------------------------------------------ */}
      <Dialog open={newKeyOpen} onOpenChange={setNewKeyOpen}>
        <DialogContent container={host}>
          <DialogHeader>
            <DialogTitle>建立 API 金鑰</DialogTitle>
            <DialogDescription>
              金鑰的明文只會在建立完成時出現一次，關掉之後連你自己也看不到。
            </DialogDescription>
          </DialogHeader>
          <div className="flex flex-col gap-4">
            <Field id="key-label" label="名稱" hint="之後只能用名稱認出這把金鑰，寫清楚它是給誰用的。">
              <Input
                {...fieldControlProps("key-label")}
                value={newKeyLabel}
                onChange={(event) => setNewKeyLabel(event.target.value)}
                placeholder="例如：排程同步（正式）"
              />
            </Field>
            <Field id="key-scope" label="權限範圍">
              <Select value={newKeyScope} onValueChange={setNewKeyScope}>
                <SelectTrigger {...fieldControlProps("key-scope")} className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent container={host}>
                  {KEY_SCOPES.map((s) => (
                    <SelectItem key={s.value} value={s.value}>
                      {s.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>
          </div>
          <DialogFooter>
            <Button variant="secondary" onClick={() => setNewKeyOpen(false)}>
              取消
            </Button>
            <Button disabled={!newKeyLabel.trim()} onClick={createKey}>
              建立
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ---- 新金鑰只出現一次 --------------------------------------------- */}
      <Dialog open={createdKey !== null} onOpenChange={(next) => (next ? null : setCreatedKey(null))}>
        <DialogContent container={host}>
          <DialogHeader>
            <DialogTitle>金鑰已建立</DialogTitle>
            <DialogDescription>現在複製它。關掉這個視窗之後就看不到了。</DialogDescription>
          </DialogHeader>
          <div className="flex flex-col gap-4">
            <Field id="key-plain" label="金鑰">
              <Input {...fieldControlProps("key-plain")} value={createdKey ?? ""} readOnly className="font-mono" />
            </Field>
            <Alert variant="warning">
              <AlertMain>
                <AlertIcon />
                <AlertBody>
                  <AlertTitle>這把金鑰可以跳過兩階段驗證</AlertTitle>
                  <AlertDescription>
                    不要放進版本控制或貼進聊天室。外流的時候，撤銷它比改密碼更要緊。
                  </AlertDescription>
                </AlertBody>
              </AlertMain>
            </Alert>
          </div>
          <DialogFooter>
            <Button onClick={() => setCreatedKey(null)}>我已經複製好了</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ---- 撤銷金鑰 ----------------------------------------------------- */}
      <Dialog open={revokeKey !== null} onOpenChange={(next) => (next ? null : setRevokeKey(null))}>
        <DialogContent size="sm" container={host}>
          <DialogHeader>
            <DialogTitle>撤銷「{apiKeys.find((k) => k.id === revokeKey)?.label}」？</DialogTitle>
            <DialogDescription>
              用這把金鑰的整合會立刻收到 401。撤銷無法還原，需要的話只能建一把新的。
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="secondary" onClick={() => setRevokeKey(null)}>
              取消
            </Button>
            <Button variant="destructive" onClick={confirmRevokeKey}>
              撤銷
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {stack}
    </Tabs>
  );
}
