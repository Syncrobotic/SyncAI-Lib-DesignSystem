# SyncAI Design System

The SYNCROBOTIC design system — foundations, components, and a documentation website — built as a shadcn-style registry so any product can pull source components straight from the CLI.

Built from Figma via the Figma Dev Mode MCP: tokens and pages are reproduced faithfully from the design source.

## Tech stack

- **Next.js 16** (App Router, RSC, React Compiler)
- **React 19**
- **Tailwind CSS v4** (CSS-first — tokens live in `src/app/globals.css`, no `tailwind.config`)
- **shadcn/ui** (new-york) on the unified **`radix-ui`** package
- **framer-motion** animation framework
- **TypeScript**, **pnpm**, **Vitest** + **Playwright**

## Getting started

```bash
pnpm install
pnpm dev          # http://localhost:3000
```

Other scripts:

```bash
pnpm build            # production build
pnpm test             # Vitest
pnpm typecheck        # tsc --noEmit
pnpm lint             # ESLint
pnpm registry:build   # regenerate public/r/*.json
```

## Using components (registry)

Components are distributed as a shadcn registry. Consume them from another project:

```bash
npx shadcn@latest add https://<deployed-domain>/r/button.json
```

## Project structure

```
src/
├── app/                    # docs site (App Router)
│   ├── foundations/        # Color, Typography, Spacing, Radius, Elevation, Motion, Z-index, Breakpoints, Accessibility
│   └── components/         # component documentation pages
├── registry/syncai/ui/     # distributable components (registry source)
├── components/             # docs-site-only UI (nav, sidebar, home sections)
├── lib/                    # cn(), motion tokens/variants
├── providers/              # theme + motion providers
└── app/globals.css         # design tokens (light + dark) via @theme inline
registry.json               # registry manifest → public/r/*.json
```

## Animation framework

Motion values are a single source of truth in `src/lib/motion.ts` (`EASING`, `DURATION`, shared variants), aligned to the `--duration-*` / `--easing-*` tokens in `globals.css`. Use `<Reveal>` and `<Stagger>` from `src/components/motion/`. Respects `prefers-reduced-motion`.

## Contributing

Open an issue with the templates provided, or a PR using the PR template. CI runs typecheck, lint, test, and build on every PR.
