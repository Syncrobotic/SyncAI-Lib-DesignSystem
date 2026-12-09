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

Components ship as a shadcn registry: 51 items, each one source you own rather
than a package you depend on. Pull one into another project and its own
dependencies come with it.

```bash
npx shadcn@latest add https://<deployed-domain>/r/data-grid.json
```

That single command writes eight files — `data-grid` plus the `table`,
`checkbox`, `input`, `button`, `select`, `pagination` and `search-input` it is
built from — and installs the npm packages they need. Imports are rewritten to
your own `components` alias on the way in.

### Publishing

`registryDependencies` are written as bare names in `registry.json`, which keeps
that file readable and tied to no particular domain. The build rewrites them
into absolute URLs, so **the registry must be built with the domain it will be
served from**:

```bash
REGISTRY_URL=https://<deployed-domain> pnpm registry:build
```

Skip that and the URLs point at `localhost:3000`, which is nobody's machine but
yours. Worse, bare names resolve against shadcn's own registry, so a consumer
installing SyncAI's `breadcrumb` would receive **shadcn's** `dropdown-menu`
alongside it — a different file, silently, with no error. Every name this system
shares with shadcn behaves that way: button, input, select, table, checkbox,
pagination.

`pnpm registry:check` guards the other half of this, and runs in CI: it fails
when a component imports another one that is not listed in its
`registryDependencies`, which compiles fine here and breaks on install.

Nothing is published yet, which is why `homepage` still reads `localhost:3000`.
SyncAI is a separate kit from the one already serving `@syncrobotic`, so it will
need a domain and a namespace of its own before any of this goes out.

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
