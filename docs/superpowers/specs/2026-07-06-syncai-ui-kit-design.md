# SyncAI UI Kit — 设计文档 (Design Spec)

- **日期**: 2026-07-06
- **状态**: 待用户确认
- **来源**: Figma 设计系统 (file key `8hL0MW614Bt8JxtjvHixUS`, 品牌 Sync-Robotic)

---

## 1. 目标与定位

建立一套基于 **Next.js + shadcn/ui** 的 UI Kit，把已有的 Figma 设计系统落成可复用的前端组件库。

**核心定位**（按用户明确要求）：
- **主要为展示用途，视觉质量第一优先级**。展示站要精致、对外能看，组件以"好看、可演示"为标准。
- 交付形态：**shadcn 风格 registry** —— 组件源码通过 CLI 分发（`npx shadcn add https://<域名>/r/<component>.json`），使用方拿到源码可自由改，无版本升级负担。

**非目标 (YAGNI)**：
- 不做 npm 打包发布（registry 模式即源码分发）。
- 不追求一次做完 50 个组件；分阶段、按文档顺序推进。
- 不实现 Figma 里未定义的东西（除了明确授权推导的暗色主题）。

---

## 2. 技术栈

**架构基线对齐已有的 DonutMe-Frontend-Core（用户指定为正确参考）**，采用现代 Next.js 架构（App Router + RSC），不使用 Pages Router 或旧版 shadcn 写法。

| 层 | 选型 | 确切版本/约定（照 DonutMe） |
|---|---|---|
| 框架 | **Next.js 16 (App Router, RSC)** | `next@^16`，`dev` 用 `--turbopack`，`build` 用 `--webpack`；启用 React Compiler |
| UI 库 | **React 19** | `react@^19` / `react-dom@^19` |
| 样式 | **Tailwind CSS v4 (CSS-first)** | `tailwindcss@^4` + `@tailwindcss/postcss`；**无 `tailwind.config`**，全靠 `globals.css`；`tw-animate-css` |
| 组件底座 | **shadcn/ui — new-york 风格** | `components.json`: `rsc:true / tsx:true / cssVariables:true / baseColor:neutral / iconLibrary:lucide / tailwind.config:""` |
| Radix | **`radix-ui` 统一包** | 命名空间导入 `import { Slot as SlotPrimitive } from "radix-ui"`，不用分散的 `@radix-ui/react-*` |
| 变体 | **cva + clsx + tailwind-merge** | `class-variance-authority` / `clsx` / `tailwind-merge@^3` |
| 图标 | **lucide-react** | |
| 语言 | **TypeScript (strict)** | `moduleResolution: Bundler`，alias `@/* → ./src/*`，单独 `tsconfig.typecheck.json` |
| 字体 | **next/font/google** | Smooch Sans（`--font-brand`）+ Roboto（`--font-sans`），挂 CSS 变量注入 `<html>` |
| 主题切换 | **next-themes** | 薄封装 `attribute="class"` + `defaultTheme="system"` + `enableSystem` + `suppressHydrationWarning` |
| 包管理 | **pnpm** | `packageManager: pnpm@10.x`，Node `>=22` |
| Registry | **`registry.json` + `scripts/build-registry.mjs` + `npx shadcn build`** | 输出 `public/r/*.json`，可挂 namespace（如 `@syncai`） |
| 测试 | **Vitest（单测，colocated）+ Playwright（e2e/visual）** | 组件旁放同名 `.test.tsx` |

---

## 3. 架构

单个 Next.js 应用，扮演两个角色：

### 3.1 Registry 服务端
- 根目录 `registry.json` 声明所有组件条目（name / type / files / dependencies / registryDependencies）。
- `shadcn build` 生成 `public/r/<name>.json`，通过站点 URL 对外暴露。
- 使用方：`npx shadcn@latest add https://<域名>/r/button.json`。

### 3.2 展示 / 文档站（视觉重点）
- 每个组件一个展示页：预览区（各 variant/size/state）+ 用法代码 + props 说明。
- 首页、Foundations 页（色板/字阶/间距/圆角/阴影可视化）、组件索引。
- 精致排版、暗色模式、克制的动效。参照 Figma 文档页的信息架构（侧边导航按类别分组）。

### 3.3 目录结构（初拟）
```
/
├── registry.json                      # registry 清单
├── app/
│   ├── layout.tsx                     # 字体 + ThemeProvider
│   ├── page.tsx                       # 首页
│   ├── (docs)/
│   │   ├── foundations/               # 色/字/距/圆角/阴影 可视化页
│   │   └── components/[slug]/         # 每个组件的展示页
├── registry/
│   └── syncai/
│       ├── ui/                        # 组件源码（registry item 的实体）
│       ├── lib/                       # utils (cn 等)
│       └── blocks/                    # 复合 pattern（后期）
├── components/                        # 展示站自身用的 UI（非 registry）
├── lib/
├── app/globals.css                    # Tailwind v4 @theme + CSS 变量（token 落地处）
└── public/r/*.json                    # 构建产物
```

**边界原则**：`registry/syncai/ui/*` 是对外分发的组件（干净、自包含）；`components/*` 是展示站自用外壳，两者不混。

---

## 4. Foundation Token 落地

来源见 `scratchpad/foundation-tokens.md`（已从 Figma 抽取校验）。落地策略：**Figma 原始 token → shadcn 语义层 → Tailwind v4 `@theme`**。

### 4.1 颜色
- **中性灰阶** 10 档（`#F8FAFC → #0B1120`）作为 neutral 底色，映射到 shadcn 的 `--background / --foreground / --muted / --border / --input` 等语义变量。
- **品牌主色** `--primary = #5347A8`（Syncrobotic 紫）。子品牌 Orbie `#0047C7`、LocalMind `#5662D0` 作为附加品牌 token（`--brand-orbie` / `--brand-localmind`）。
- **语义色** Success `#4F805C` / Warning `#D4A520` / Error `#AF5A5A`(→ `--destructive`) / Info `#5676AB`。
- **渐层** 保留为工具类/CSS 变量（Orbie、LocalMind、anchor header 三段紫）。

### 4.2 暗色主题（授权推导）
Figma 无暗色。基于灰阶反转 + 品牌色适配推导一套克制的 dark palette：深色背景取灰阶暗端（`#0B1120`/`#151D2E` 系），前景取亮端，品牌紫在暗底上适度提亮以保证对比度（WCAG AA）。以 `.dark` class + CSS 变量覆盖实现，next-themes 切换。

### 4.3 字体
- `--font-brand: Smooch Sans`（H1/H2、展示性标题）
- `--font-sans: Roboto`（正文、UI、H3–H6）
- 字阶 10 级按抽取表落成 Tailwind 文本工具类 / CSS 变量（64/48/32/20/18/16/14/10px，含 weight/line-height/letter-spacing）。

### 4.4 间距 / 圆角 / 阴影
- 间距：7 档 8px 网格（XS4 → 3XL128）→ `@theme` spacing。
- 圆角：6 档（none/xs4/sm8/md12/lg24/full）→ `--radius-*`，shadcn 的 `--radius` 基准取 `md=12px`。
- 阴影：5 档双层投影 → `--elevation-0..max` / `--shadow-*` 工具类。

---

## 5. 组件范围与顺序

**约 50 个组件**，按 Figma 编号分 5 类。推进顺序 = **文档从上到下依序**（用户指定）：Foundations → 02-1 基础件 → 02-2 表单 → 02-3 数据展示 → 02-4 导航 → 02-5 浮层。每类内先铺 🟢 主题化件（有 shadcn 底座）。

| 类别 | 组件 | 主题化🟢 / 定制🟠 |
|---|---|---|
| 02-1 基础/动作 | Button, Badge, Chip/Tag, Divider, Skeleton, Avatar, Link, Icon | 🟢 多；Chip 交互态🟠 |
| 02-2 表单 | Input, Select, Combobox, Checkbox, Radio, Switch, Slider, DateTime Picker, File Upload | 🟢 多；File Upload🟠 |
| 02-3 数据展示 | Table, Data Grid, List, Card, Description List, Accordion, Chart, Statistic/KPI, Timeline, Tree View, Empty State, Progress | 🟢 半；Data Grid/Timeline/Tree View/KPI/Description List/Empty State🟠 |
| 02-4 导航 | Tabs, Breadcrumbs, Pagination, Stepper, Top Bar, Sidebar, Dropdown, Menu, Anchor Nav, Segmented btn | 🟢 半；Stepper/Anchor Nav/Top Bar🟠 |
| 02-5 浮层/反馈 | Dialog, Popover, Tooltip, Toast, Drawer, Inline Alert, Loading Overlay, Notification Center, Command Palette, Spinner | 🟢 多；Loading Overlay/Notification Center🟠 |

每个组件的产出：`registry/syncai/ui/<name>.tsx` + registry 条目 + 展示页 + （对照 Figma 校验视觉）。

---

## 6. 分阶段计划

- **阶段 0 — 抽 token**：✅ 已完成（`foundation-tokens.md`）。
- **阶段 1 — 骨架 + 端到端闭环**：
  1. 脚手架 Next.js + Tailwind v4 + shadcn init + next-themes + 字体。
  2. 把 token 落进 `globals.css`（`@theme` + light/dark 变量）。
  3. 做 Foundations 展示页（色/字/距/圆角/阴影可视化）。
  4. **跑通 Button**：Figma → 组件源码 → registry 条目 → `shadcn build` → 展示页，验证全链路，用户确认视觉与流程。
- **阶段 2+ — 成批做组件**：按第 5 节顺序，一类一类推进，每类做完在展示站可见并对照 Figma 校验。

---

## 7. 验证方式

- **视觉校验**：每个组件对照 Figma 对应 frame 的截图（`get_screenshot`）逐一核对。
- **展示站运行**：本地起 dev server，用浏览器（Playwright / webapp-testing）确认组件在 light/dark 下渲染正常、可交互。
- **Registry 可用性**：`shadcn build` 通过，抽查生成的 `public/r/*.json` 结构正确、可被 `shadcn add` 消费。
- **可访问性**：沿用 Radix 的 a11y 基线；对照 Figma 的 09-Accessibility 页要求。

---

## 8. 未决 / 风险

- **Smooch Sans** 是很有个性的压缩体，用于 H1/H2 —— 忠于设计稿保留；若展示效果不佳再议。
- 暗色主题为推导值，非设计稿原生，后续可用 Figma 暗色设计替换。
- 🟠 定制件（Data Grid、Tree View、Timeline 等）工作量较大，排在各自类别内靠后，必要时可再拆子 spec。
- registry 对外域名 / 部署（Vercel）待定，不阻塞本地开发。
