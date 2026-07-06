# SyncAI UI Kit — 阶段 1 实施计划 (Scaffold + Button 闭环)

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 搭出 Next.js 16 + Tailwind v4 + shadcn(new-york) + registry 骨架，落地 Figma foundation token（含推导暗色主题），并跑通 Button 从组件源码 → registry 产物 → 展示站的端到端闭环。

**Architecture:** 单个 Next.js App Router 应用同时做 registry 服务端与展示/文档站。组件源码放 `src/registry/syncai/ui/`，通过根 `registry.json` + `shadcn build` 生成 `public/r/*.json` 对外分发；展示站在 `src/app/` 下渲染 Foundations 与组件预览。架构与约定严格对齐已有的 DonutMe-Frontend-Core。

**Tech Stack:** Next.js 16 · React 19 · Tailwind CSS v4 (CSS-first, 无 config) · shadcn/ui new-york · `radix-ui` 统一包 · cva/clsx/tailwind-merge · lucide-react · next-themes · next/font/google · pnpm · Vitest + Playwright。

## Global Constraints

- 包管理器 **pnpm**；Node **>=22**。所有安装用 `pnpm add`。
- **Tailwind v4，禁止创建 `tailwind.config.*`**；配置全部在 `src/app/globals.css`（`@import "tailwindcss"` + `:root`/`.dark` + `@theme inline` + `@layer base`）。
- Radix 一律走统一包：`import { X as XPrimitive } from "radix-ui"`；**禁止**安装 `@radix-ui/react-*` 分散包。
- 源码根为 `src/`；path alias `@/* → ./src/*`。
- 组件约定：`cva` + `data-slot`/`data-variant`/`data-size` 属性 + 语义 token class（`bg-primary`/`text-*-foreground`/`border`/`ring-ring`）。
- 对外分发组件放 `src/registry/syncai/ui/`；展示站自用组件放 `src/components/`；两者不混。
- foundation token 值以 `docs/superpowers/specs/2026-07-06-syncai-ui-kit-design.md` 与 `scratchpad/foundation-tokens.md` 为准，颜色用 Figma 原始 hex（暗色为授权推导值）。
- 品牌主色 `--primary = #5347A8`；`--radius` 基准 = 12px (0.75rem)。
- 字体：Smooch Sans → `--font-brand`；Roboto → `--font-sans`。
- 每个组件旁放 colocated `.test.tsx`（Vitest）。频繁提交，每个 Task 末尾提交一次。

---

### Task 1: 脚手架 Next.js 16 项目

**Files:**
- Create: 整个 Next.js 骨架（`package.json`, `src/app/layout.tsx`, `src/app/page.tsx`, `tsconfig.json`, `postcss.config.mjs`, `next.config.ts`, `src/app/globals.css` 等）

**Interfaces:**
- Produces: 可运行的 Next 16 App Router 项目；alias `@/* → ./src/*`；`src/app/globals.css` 存在。

- [ ] **Step 1: 在项目根用 create-next-app 脚手架**

当前目录已是 git 仓库且仅含 `.git`/`docs`/`.mcp.json`，用 `.` 作为目标目录。运行：

```bash
cd /Users/paul_jiang/Desktop/Sync-Robotic/SyncAI-Lib-DesignSystem
pnpm dlx create-next-app@latest . \
  --ts --app --src-dir --tailwind --eslint \
  --import-alias "@/*" --use-pnpm --turbopack --no-git --yes
```

Expected: 生成 `src/app/`, `package.json`, `tsconfig.json`, `postcss.config.mjs`；提示已存在文件时选择保留 `docs/`、`.mcp.json`。

- [ ] **Step 2: 校验版本为 Next 16 / React 19 / Tailwind v4**

Run:
```bash
node -e "const p=require('./package.json');console.log(p.dependencies.next,p.dependencies.react,p.devDependencies.tailwindcss)"
```
Expected: next 显示 `^16.x`、react `^19.x`、tailwindcss `^4.x`。若 create-next-app 装了低版本，执行 `pnpm add next@latest react@latest react-dom@latest && pnpm add -D tailwindcss@latest @tailwindcss/postcss@latest` 升级。

- [ ] **Step 3: 调整 scripts 段对齐 DonutMe**

Modify `package.json` scripts：
```json
"scripts": {
  "dev": "next dev --turbopack -p 3000",
  "build": "next build",
  "start": "next start -p 3000",
  "lint": "eslint . --max-warnings=0",
  "typecheck": "tsc --noEmit",
  "registry:build": "node scripts/build-registry.mjs && pnpm dlx shadcn@latest build"
}
```

- [ ] **Step 4: 跑通首启动**

Run: `pnpm install && pnpm dev`（起来后 Ctrl-C）
Expected: `http://localhost:3000` 返回默认页，无编译错误。

- [ ] **Step 5: Commit**

```bash
git add -A && git commit -m "chore: scaffold Next.js 16 + Tailwind v4 project"
```

---

### Task 2: 安装依赖 + shadcn 初始化 (`components.json`)

**Files:**
- Create: `components.json`
- Modify: `package.json`（依赖）

**Interfaces:**
- Produces: `radix-ui`/`cva`/`clsx`/`tailwind-merge`/`lucide-react`/`next-themes`/`tw-animate-css` 可用；`components.json` 就位；`src/lib/utils.ts` 的 `cn`。

- [ ] **Step 1: 安装运行时依赖**

```bash
pnpm add radix-ui class-variance-authority clsx tailwind-merge lucide-react next-themes
pnpm add -D tw-animate-css
```
Expected: 安装成功，**不出现**任何 `@radix-ui/react-*` 包。

- [ ] **Step 2: 安装测试依赖**

```bash
pnpm add -D vitest @vitejs/plugin-react jsdom @testing-library/react @testing-library/jest-dom @playwright/test
```

- [ ] **Step 3: 创建 `components.json`（对齐 DonutMe，registry namespace 用 `@syncai`）**

Create `components.json`:
```json
{
  "$schema": "https://ui.shadcn.com/schema.json",
  "style": "new-york",
  "rsc": true,
  "tsx": true,
  "tailwind": {
    "config": "",
    "css": "src/app/globals.css",
    "baseColor": "neutral",
    "cssVariables": true,
    "prefix": ""
  },
  "iconLibrary": "lucide",
  "aliases": {
    "components": "@/components",
    "utils": "@/lib/utils",
    "ui": "@/registry/syncai/ui",
    "lib": "@/lib",
    "hooks": "@/hooks"
  },
  "registries": {
    "@syncai": "http://localhost:3000/r/{name}.json"
  }
}
```

- [ ] **Step 4: 创建 `cn` 工具**

Create `src/lib/utils.ts`:
```ts
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
```

- [ ] **Step 5: 配置 Vitest**

Create `vitest.config.ts`:
```ts
import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import path from "node:path";

export default defineConfig({
  plugins: [react()],
  test: { environment: "jsdom", globals: true, setupFiles: ["./vitest.setup.ts"] },
  resolve: { alias: { "@": path.resolve(__dirname, "./src") } },
});
```

Create `vitest.setup.ts`:
```ts
import "@testing-library/jest-dom/vitest";
```

Add to `package.json` scripts: `"test": "vitest run"`, `"test:watch": "vitest"`.

- [ ] **Step 6: Commit**

```bash
git add -A && git commit -m "chore: install shadcn deps, add components.json + cn util + vitest"
```

---

### Task 3: Foundation token 落地到 `globals.css`

**Files:**
- Modify: `src/app/globals.css`（整体重写）

**Interfaces:**
- Produces: 语义 CSS 变量（`--background/--foreground/--card/--primary/--muted/--accent/--destructive/--border/--input/--ring/--radius` 等）light + dark 两套；`@theme inline` 桥接到 `--color-*`、`--font-*`、`--radius-*`、间距与阴影 token。

- [ ] **Step 1: 重写 `src/app/globals.css`**

Create/replace `src/app/globals.css`（颜色用 Figma 原始 hex；`.dark` 为授权推导值）:
```css
@import "tailwindcss";
@import "tw-animate-css";

@custom-variant dark (&:is(.dark *));

:root {
  /* ---- Neutral scale (Figma) ---- */
  --neutral-50: #f8fafc;
  --neutral-100: #f1f5f9;
  --neutral-200: #e2e8f0;
  --neutral-300: #cbd5e1;
  --neutral-400: #94a3b8;
  --neutral-500: #64748b;
  --neutral-600: #334155;
  --neutral-700: #1e293b;
  --neutral-800: #151d2e;
  --neutral-900: #0b1120;

  /* ---- Brand + semantic (Figma) ---- */
  --brand-syncrobotic: #5347a8;
  --brand-orbie: #0047c7;
  --brand-localmind: #5662d0;
  --semantic-success: #4f805c;
  --semantic-warning: #d4a520;
  --semantic-error: #af5a5a;
  --semantic-info: #5676ab;

  /* ---- shadcn semantic tokens (light) ---- */
  --background: var(--neutral-50);
  --foreground: var(--neutral-900);
  --card: #ffffff;
  --card-foreground: var(--neutral-900);
  --popover: #ffffff;
  --popover-foreground: var(--neutral-900);
  --primary: var(--brand-syncrobotic);
  --primary-foreground: var(--neutral-50);
  --secondary: var(--neutral-100);
  --secondary-foreground: var(--neutral-900);
  --muted: var(--neutral-100);
  --muted-foreground: var(--neutral-500);
  --accent: var(--neutral-100);
  --accent-foreground: var(--neutral-900);
  --destructive: var(--semantic-error);
  --destructive-foreground: var(--neutral-50);
  --border: var(--neutral-200);
  --input: var(--neutral-200);
  --ring: var(--brand-syncrobotic);

  /* ---- Radius (Figma; base = md 12px) ---- */
  --radius: 0.75rem;

  /* ---- Spacing (Figma 8px grid) ---- */
  --space-xs: 0.25rem;
  --space-s: 0.5rem;
  --space-m: 1rem;
  --space-l: 1.5rem;
  --space-xl: 2rem;
  --space-2xl: 4rem;
  --space-3xl: 8rem;

  /* ---- Elevation (Figma two-layer shadows) ---- */
  --elevation-0: none;
  --elevation-1: 0 2px 4px rgba(26,28,30,0.04), 0 1px 2px rgba(26,28,30,0.02);
  --elevation-2: 0 4px 12px rgba(26,28,30,0.06), 0 2px 4px rgba(26,28,30,0.04);
  --elevation-3: 0 12px 24px rgba(26,28,30,0.10), 0 8px 16px rgba(26,28,30,0.08);
  --elevation-max: 0 24px 48px rgba(26,28,30,0.15), 0 16px 32px rgba(26,28,30,0.12);
}

.dark {
  /* 授权推导的暗色主题（灰阶反转 + 品牌紫提亮，目标 WCAG AA） */
  --background: var(--neutral-900);
  --foreground: var(--neutral-100);
  --card: var(--neutral-800);
  --card-foreground: var(--neutral-100);
  --popover: var(--neutral-800);
  --popover-foreground: var(--neutral-100);
  --primary: #8d80ef;
  --primary-foreground: var(--neutral-900);
  --secondary: var(--neutral-700);
  --secondary-foreground: var(--neutral-100);
  --muted: var(--neutral-700);
  --muted-foreground: var(--neutral-400);
  --accent: var(--neutral-700);
  --accent-foreground: var(--neutral-100);
  --destructive: #c97a7a;
  --destructive-foreground: var(--neutral-900);
  --border: rgba(255,255,255,0.10);
  --input: rgba(255,255,255,0.14);
  --ring: #8d80ef;
}

@theme inline {
  --font-sans: var(--font-roboto), ui-sans-serif, system-ui, sans-serif;
  --font-brand: var(--font-smooch-sans), ui-sans-serif, system-ui, sans-serif;

  --color-background: var(--background);
  --color-foreground: var(--foreground);
  --color-card: var(--card);
  --color-card-foreground: var(--card-foreground);
  --color-popover: var(--popover);
  --color-popover-foreground: var(--popover-foreground);
  --color-primary: var(--primary);
  --color-primary-foreground: var(--primary-foreground);
  --color-secondary: var(--secondary);
  --color-secondary-foreground: var(--secondary-foreground);
  --color-muted: var(--muted);
  --color-muted-foreground: var(--muted-foreground);
  --color-accent: var(--accent);
  --color-accent-foreground: var(--accent-foreground);
  --color-destructive: var(--destructive);
  --color-destructive-foreground: var(--destructive-foreground);
  --color-border: var(--border);
  --color-input: var(--input);
  --color-ring: var(--ring);
  --color-brand-orbie: var(--brand-orbie);
  --color-brand-localmind: var(--brand-localmind);
  --color-success: var(--semantic-success);
  --color-warning: var(--semantic-warning);
  --color-info: var(--semantic-info);

  --radius-sm: calc(var(--radius) - 4px);
  --radius-md: var(--radius);
  --radius-lg: calc(var(--radius) + 12px);
  --radius-full: 9999px;

  --shadow-e1: var(--elevation-1);
  --shadow-e2: var(--elevation-2);
  --shadow-e3: var(--elevation-3);
  --shadow-emax: var(--elevation-max);
}

@layer base {
  * { @apply border-border; }
  body { @apply bg-background text-foreground antialiased; }
}
```

- [ ] **Step 2: 校验编译无错**

Run: `pnpm dev`（起来后 Ctrl-C）
Expected: 编译通过，无 "unknown utility" 报错。

- [ ] **Step 3: Commit**

```bash
git add -A && git commit -m "feat: land Figma foundation tokens (light + derived dark) in globals.css"
```

---

### Task 4: 字体 + ThemeProvider + 根 layout

**Files:**
- Create: `src/providers/theme-provider.tsx`
- Modify: `src/app/layout.tsx`

**Interfaces:**
- Consumes: `globals.css` 中 `--font-roboto` / `--font-smooch-sans` 变量名。
- Produces: `<ThemeProvider>` 客户端组件；`<html>` 挂字体变量 + `suppressHydrationWarning`。

- [ ] **Step 1: 创建 ThemeProvider**

Create `src/providers/theme-provider.tsx`:
```tsx
"use client";

import { ThemeProvider as NextThemeProvider } from "next-themes";
import type { ComponentProps } from "react";

export function ThemeProvider({ children, ...props }: ComponentProps<typeof NextThemeProvider>) {
  return (
    <NextThemeProvider attribute="class" defaultTheme="system" enableSystem {...props}>
      {children}
    </NextThemeProvider>
  );
}
```

- [ ] **Step 2: 改写根 layout 接字体 + provider**

Replace `src/app/layout.tsx`:
```tsx
import type { Metadata } from "next";
import { Roboto, Smooch_Sans } from "next/font/google";
import { ThemeProvider } from "@/providers/theme-provider";
import "./globals.css";

const roboto = Roboto({
  subsets: ["latin"],
  weight: ["400", "500", "700"],
  variable: "--font-roboto",
  display: "swap",
});

const smoochSans = Smooch_Sans({
  subsets: ["latin"],
  weight: ["700", "800", "900"],
  variable: "--font-smooch-sans",
  display: "swap",
});

export const metadata: Metadata = {
  title: "SyncAI UI Kit",
  description: "Sync-Robotic design system components",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning className={`${roboto.variable} ${smoochSans.variable}`}>
      <body>
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
```

- [ ] **Step 3: 校验字体加载**

Run: `pnpm dev`，浏览器打开 3000，DevTools 确认 `<html>` class 含 `--font-roboto`/`--font-smooch-sans` 对应类名，body 字体为 Roboto。
Expected: 无 hydration 警告，字体生效。

- [ ] **Step 4: Commit**

```bash
git add -A && git commit -m "feat: wire next/font (Roboto + Smooch Sans) and next-themes provider"
```

---

### Task 5: Button 组件（cva + data-slot，TDD）

**Files:**
- Create: `src/registry/syncai/ui/button.tsx`
- Test: `src/registry/syncai/ui/button.test.tsx`

**Interfaces:**
- Consumes: `@/lib/utils` 的 `cn`；`radix-ui` 的 `Slot`。
- Produces: `Button` 组件（props: `variant`/`size`/`asChild`/`loading` + 原生 button 属性）与 `buttonVariants`。variant: `default|destructive|outline|secondary|ghost|link`；size: `default|sm|lg|icon`。

- [ ] **Step 1: 写失败测试**

Create `src/registry/syncai/ui/button.test.tsx`:
```tsx
import { render, screen } from "@testing-library/react";
import { Button } from "./button";

describe("Button", () => {
  it("renders text and default data attributes", () => {
    render(<Button>Click</Button>);
    const btn = screen.getByRole("button", { name: "Click" });
    expect(btn).toHaveAttribute("data-slot", "button");
    expect(btn).toHaveAttribute("data-variant", "default");
    expect(btn).toHaveAttribute("data-size", "default");
  });

  it("applies destructive variant class", () => {
    render(<Button variant="destructive">Del</Button>);
    expect(screen.getByRole("button")).toHaveClass("bg-destructive");
  });

  it("disables and shows aria-busy when loading", () => {
    render(<Button loading>Save</Button>);
    const btn = screen.getByRole("button");
    expect(btn).toBeDisabled();
    expect(btn).toHaveAttribute("aria-busy", "true");
  });

  it("renders as child when asChild", () => {
    render(<Button asChild><a href="/x">Link</a></Button>);
    const link = screen.getByRole("link", { name: "Link" });
    expect(link).toHaveAttribute("data-slot", "button");
  });
});
```

- [ ] **Step 2: 跑测试确认失败**

Run: `pnpm test -- button`
Expected: FAIL（`./button` 模块不存在）。

- [ ] **Step 3: 写 Button 实现**

Create `src/registry/syncai/ui/button.tsx`:
```tsx
import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { Loader2 } from "lucide-react";
import { Slot as SlotPrimitive } from "radix-ui";

import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium cursor-pointer transition-[color,background-color,border-color,box-shadow] duration-200 ease-out disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4 shrink-0 outline-none focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px] aria-invalid:border-destructive aria-invalid:ring-destructive/20",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground shadow-e1 hover:bg-primary/90",
        destructive: "bg-destructive text-destructive-foreground shadow-e1 hover:bg-destructive/90",
        outline: "border bg-background shadow-e1 hover:bg-accent hover:text-accent-foreground",
        secondary: "bg-secondary text-secondary-foreground hover:bg-secondary/80",
        ghost: "hover:bg-accent hover:text-accent-foreground",
        link: "text-primary underline-offset-4 hover:underline",
      },
      size: {
        default: "h-9 px-4 py-2 has-[>svg]:px-3",
        sm: "h-8 rounded-md gap-1.5 px-3 has-[>svg]:px-2.5",
        lg: "h-10 rounded-md px-6 has-[>svg]:px-4",
        icon: "size-9",
      },
    },
    defaultVariants: { variant: "default", size: "default" },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
  loading?: boolean;
}

function Button({
  className,
  variant = "default",
  size = "default",
  asChild = false,
  loading = false,
  disabled,
  children,
  ...props
}: ButtonProps) {
  const classes = cn(buttonVariants({ variant, size, className }));

  if (asChild) {
    return (
      <SlotPrimitive.Root data-slot="button" data-variant={variant} data-size={size} className={classes} {...props}>
        {children}
      </SlotPrimitive.Root>
    );
  }

  return (
    <button
      data-slot="button"
      data-variant={variant}
      data-size={size}
      className={classes}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...props}
    >
      {loading ? <Loader2 className="animate-spin" /> : null}
      {children}
    </button>
  );
}

export { Button, buttonVariants };
```

- [ ] **Step 4: 跑测试确认通过**

Run: `pnpm test -- button`
Expected: PASS（4 个用例）。

- [ ] **Step 5: Commit**

```bash
git add -A && git commit -m "feat: add Button component (cva, data-slot, loading, asChild) with tests"
```

---

### Task 6: registry.json + 构建脚本 → `public/r/button.json`

**Files:**
- Create: `registry.json`
- Create: `scripts/build-registry.mjs`

**Interfaces:**
- Consumes: `src/registry/syncai/ui/button.tsx`。
- Produces: `public/r/button.json`（shadcn registry item schema），可被 `shadcn add` 消费。

- [ ] **Step 1: 创建 `registry.json`**

Create `registry.json`:
```json
{
  "$schema": "https://ui.shadcn.com/schema/registry.json",
  "name": "syncai",
  "homepage": "http://localhost:3000",
  "items": [
    {
      "name": "button",
      "type": "registry:ui",
      "title": "Button",
      "description": "SyncAI button with variants, sizes, loading and asChild.",
      "dependencies": ["radix-ui", "class-variance-authority", "lucide-react"],
      "registryDependencies": [],
      "files": [
        { "path": "src/registry/syncai/ui/button.tsx", "type": "registry:ui" }
      ]
    }
  ]
}
```

- [ ] **Step 2: 创建 build-registry 前置脚本**

`shadcn build` 直接读根 `registry.json`。当前 `registry:build` script 先跑 `scripts/build-registry.mjs`（预留给未来自动生成条目），阶段 1 让它做一次校验即可。

Create `scripts/build-registry.mjs`:
```js
import { readFileSync, existsSync } from "node:fs";

const reg = JSON.parse(readFileSync("registry.json", "utf8"));
let ok = true;
for (const item of reg.items) {
  for (const f of item.files) {
    if (!existsSync(f.path)) {
      console.error(`[registry] missing file: ${f.path} (item: ${item.name})`);
      ok = false;
    }
  }
}
if (!ok) process.exit(1);
console.log(`[registry] validated ${reg.items.length} item(s).`);
```

- [ ] **Step 3: 构建 registry 产物**

Run: `pnpm registry:build`
Expected: 打印 `validated 1 item(s).`，生成 `public/r/button.json`（以及 registry index）。

- [ ] **Step 4: 校验产物结构**

Run: `node -e "const j=require('./public/r/button.json');console.log(j.name, j.type, j.files[0].path)"`
Expected: 输出 `button registry:ui ...`，`files[0]` 含 button 源码 content。

- [ ] **Step 5: Commit**

```bash
git add -A && git commit -m "feat: add registry.json + build script, emit public/r/button.json"
```

---

### Task 7: Foundations 展示页 + Button 展示页

**Files:**
- Create: `src/components/theme-toggle.tsx`
- Create: `src/components/site-shell.tsx`
- Create: `src/app/page.tsx`（改写为首页/索引）
- Create: `src/app/foundations/page.tsx`
- Create: `src/app/components/button/page.tsx`

**Interfaces:**
- Consumes: `@/registry/syncai/ui/button` 的 `Button`；next-themes 的 `useTheme`。
- Produces: 可浏览的展示站（首页、Foundations 可视化、Button 预览），支持 light/dark 切换。

- [ ] **Step 1: 主题切换按钮**

Create `src/components/theme-toggle.tsx`:
```tsx
"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { Button } from "@/registry/syncai/ui/button";

export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  return (
    <Button
      variant="outline"
      size="icon"
      aria-label="Toggle theme"
      onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
    >
      <Sun className="hidden dark:block" />
      <Moon className="block dark:hidden" />
    </Button>
  );
}
```

- [ ] **Step 2: 站点外壳（顶栏 + 侧边导航）**

Create `src/components/site-shell.tsx`:
```tsx
import Link from "next/link";
import { ThemeToggle } from "@/components/theme-toggle";

const nav = [
  { href: "/foundations", label: "Foundations" },
  { href: "/components/button", label: "Button" },
];

export function SiteShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-10 flex h-14 items-center justify-between border-b bg-background/80 px-6 backdrop-blur">
        <Link href="/" className="font-brand text-xl font-black tracking-wide">
          SyncAI UI
        </Link>
        <ThemeToggle />
      </header>
      <div className="mx-auto flex max-w-6xl gap-8 px-6 py-8">
        <aside className="hidden w-48 shrink-0 md:block">
          <nav className="flex flex-col gap-1 text-sm">
            {nav.map((n) => (
              <Link key={n.href} href={n.href} className="rounded-md px-3 py-2 text-muted-foreground hover:bg-accent hover:text-accent-foreground">
                {n.label}
              </Link>
            ))}
          </nav>
        </aside>
        <main className="min-w-0 flex-1">{children}</main>
      </div>
    </div>
  );
}
```

- [ ] **Step 3: 首页**

Replace `src/app/page.tsx`:
```tsx
import Link from "next/link";
import { SiteShell } from "@/components/site-shell";
import { Button } from "@/registry/syncai/ui/button";

export default function Home() {
  return (
    <SiteShell>
      <h1 className="font-brand text-5xl font-black tracking-wide">SyncAI UI Kit</h1>
      <p className="mt-4 max-w-prose text-muted-foreground">
        Sync-Robotic 设计系统组件库。基于 Next.js + Tailwind v4 + shadcn，通过 registry 分发。
      </p>
      <div className="mt-8 flex gap-3">
        <Button asChild><Link href="/foundations">查看 Foundations</Link></Button>
        <Button variant="outline" asChild><Link href="/components/button">组件</Link></Button>
      </div>
    </SiteShell>
  );
}
```

- [ ] **Step 4: Foundations 可视化页**

Create `src/app/foundations/page.tsx`:
```tsx
import { SiteShell } from "@/components/site-shell";

const neutrals = ["50","100","200","300","400","500","600","700","800","900"];
const brand = [
  { name: "Primary (Syncrobotic)", cls: "bg-primary" },
  { name: "Orbie", cls: "bg-brand-orbie" },
  { name: "LocalMind", cls: "bg-brand-localmind" },
  { name: "Success", cls: "bg-success" },
  { name: "Warning", cls: "bg-warning" },
  { name: "Destructive", cls: "bg-destructive" },
  { name: "Info", cls: "bg-info" },
];
const radii = [
  { name: "sm", cls: "rounded-sm" },
  { name: "md", cls: "rounded-md" },
  { name: "lg", cls: "rounded-lg" },
  { name: "full", cls: "rounded-full" },
];
const shadows = [
  { name: "e1", cls: "shadow-e1" },
  { name: "e2", cls: "shadow-e2" },
  { name: "e3", cls: "shadow-e3" },
  { name: "emax", cls: "shadow-emax" },
];

export default function FoundationsPage() {
  return (
    <SiteShell>
      <h1 className="font-brand text-4xl font-black">Foundations</h1>

      <section className="mt-10">
        <h2 className="text-lg font-bold">Typography</h2>
        <div className="mt-4 space-y-2">
          <p className="font-brand text-6xl font-black">Display · Smooch Sans</p>
          <p className="text-2xl font-bold">Heading · Roboto Bold</p>
          <p className="text-base">Body · Roboto Regular 16px</p>
          <p className="text-xs font-bold tracking-wide">LABEL · 10px</p>
        </div>
      </section>

      <section className="mt-10">
        <h2 className="text-lg font-bold">Neutral scale</h2>
        <div className="mt-4 grid grid-cols-5 gap-2 sm:grid-cols-10">
          {neutrals.map((n) => (
            <div key={n} className="space-y-1">
              <div className="h-12 rounded-md border" style={{ background: `var(--neutral-${n})` }} />
              <div className="text-center text-xs text-muted-foreground">{n}</div>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-10">
        <h2 className="text-lg font-bold">Brand & semantic</h2>
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {brand.map((b) => (
            <div key={b.name} className="space-y-1">
              <div className={`h-16 rounded-md ${b.cls}`} />
              <div className="text-xs text-muted-foreground">{b.name}</div>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-10">
        <h2 className="text-lg font-bold">Radius</h2>
        <div className="mt-4 flex flex-wrap gap-4">
          {radii.map((r) => (
            <div key={r.name} className="space-y-1 text-center">
              <div className={`size-16 border bg-muted ${r.cls}`} />
              <div className="text-xs text-muted-foreground">{r.name}</div>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-10 mb-10">
        <h2 className="text-lg font-bold">Elevation</h2>
        <div className="mt-4 flex flex-wrap gap-6">
          {shadows.map((s) => (
            <div key={s.name} className="space-y-1 text-center">
              <div className={`size-16 rounded-md bg-card ${s.cls}`} />
              <div className="text-xs text-muted-foreground">{s.name}</div>
            </div>
          ))}
        </div>
      </section>
    </SiteShell>
  );
}
```

- [ ] **Step 5: Button 展示页**

Create `src/app/components/button/page.tsx`:
```tsx
import { SiteShell } from "@/components/site-shell";
import { Button } from "@/registry/syncai/ui/button";

export default function ButtonPage() {
  return (
    <SiteShell>
      <h1 className="font-brand text-4xl font-black">Button</h1>
      <pre className="mt-4 w-fit rounded-md bg-muted px-3 py-2 text-xs">npx shadcn@latest add http://localhost:3000/r/button.json</pre>

      <section className="mt-8">
        <h2 className="text-lg font-bold">Variants</h2>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <Button>Default</Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="outline">Outline</Button>
          <Button variant="ghost">Ghost</Button>
          <Button variant="destructive">Destructive</Button>
          <Button variant="link">Link</Button>
        </div>
      </section>

      <section className="mt-8">
        <h2 className="text-lg font-bold">Sizes</h2>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <Button size="sm">Small</Button>
          <Button size="default">Default</Button>
          <Button size="lg">Large</Button>
        </div>
      </section>

      <section className="mt-8">
        <h2 className="text-lg font-bold">States</h2>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <Button loading>Loading</Button>
          <Button disabled>Disabled</Button>
        </div>
      </section>
    </SiteShell>
  );
}
```

- [ ] **Step 6: 校验展示站运行 + 端到端**

Run: `pnpm dev`，用浏览器（webapp-testing / Playwright）打开：
- `http://localhost:3000/` → 首页渲染，品牌字 Smooch Sans 生效
- `http://localhost:3000/foundations` → 色板/字阶/圆角/阴影可视化正确
- `http://localhost:3000/components/button` → 6 variant / 3 size / loading / disabled 正确
- 点右上角切换 → light/dark 均正常，对比度可读

Expected: 全部通过，无 console error / hydration 警告。

- [ ] **Step 7: Commit**

```bash
git add -A && git commit -m "feat: add showcase site shell, foundations page, button showcase + theme toggle"
```

---

### Task 8: 阶段 1 收尾校验

**Files:** 无新增（校验为主）

- [ ] **Step 1: 类型检查 + lint + 测试全绿**

Run: `pnpm typecheck && pnpm lint && pnpm test`
Expected: 三者均通过。

- [ ] **Step 2: registry 消费冒烟测试**

在临时目录建一个空 Next 项目或用 `npx shadcn@latest add http://localhost:3000/r/button.json`（dev server 开着），确认能拉取 button 源码。
Expected: 成功写入 `button.tsx`，内容与源一致。

- [ ] **Step 3: 与 Figma 视觉对照**

用 `get_screenshot` 拉 Figma 的 `02-1-1-component-button`（node `41:848`）截图，与展示站 Button 页对照配色/圆角/间距，记录差异（若有）留待微调。

- [ ] **Step 4: 最终提交 + 标记阶段 1 完成**

```bash
git add -A && git commit -m "chore: phase 1 verification green (typecheck/lint/test + registry smoke)"
```

---

## 自查 (Self-Review)

- **Spec 覆盖**：技术栈(Task1-2)、token 落地+暗色(Task3)、字体+主题(Task4)、组件约定+Button(Task5)、registry 机制(Task6)、展示站视觉(Task7)、验证方式(Task8) —— 均有对应任务。✅
- **Placeholder**：`scripts/build-registry.mjs` 明确为校验用途（非 TODO）；无 "TBD/待补"。✅
- **类型一致**：`Button`/`buttonVariants` 命名、`variant/size/asChild/loading` props、CSS 变量名（`--font-roboto`/`--font-smooch-sans`/`--brand-orbie` 等）在 Task3/4/5/7 间一致。✅
- **顺序依赖**：Task5 依赖 Task2 的 `cn` 与 `radix-ui`；Task7 依赖 Task5 的 Button；Task6 依赖 Task5 的源码文件 —— 顺序正确。✅
