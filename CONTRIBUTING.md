# Contributing

How to work on the design system: setup, the checks, adding a component, and how a change reaches a release. How work flows from issue to release, and what is still open, is in [ROADMAP.md](ROADMAP.md).

## Setup

```bash
npm install
npm run dev              # docs site at http://localhost:3000
npm run storybook        # http://localhost:6006; the toolbar switches dark and light
```

## Checks

`npm run ci` runs what CI runs on every pull request into `dev`. Each step on its own:

```bash
npm run format:check     # Prettier (npm run format writes it; class order sorted by its Tailwind plugin)
npm run lint:tokens      # any value outside the tokens, in the registry, the docs site and the stories
npm run lint:registry    # dependencies drifting from imports; "use client"; description and note lengths
npm run lint:rules       # focus never removed, battery thresholds, a chart's table view; comment length and history
npm run lint:numbers     # a number written with toLocaleString or its own Intl.NumberFormat instead of format-number
npm run lint:motion      # durations and easing outside the motion tokens, buttons without press feedback, an
                         # entrance with no exit (or an `enter-only-ok:` comment saying why it needs none)
npm run lint:versions    # an item changed without a version bump and changelog line
npm run lint:dtcg        # the DTCG token files out of date with the theme
npm run lint:props       # the API reference out of date with the components' types (npm run props writes it)
npm run lint:a11y        # a rendered component without its measured entry in site/a11y.json (npm run a11y writes it)
npm run lint:thumbs      # the component thumbnails out of date (the visual-baseline workflow writes them)
npm run lint             # ESLint
npm run typecheck        # the site, the registry as a strict product compiles it, and the CI scripts through their JSDoc types
npm test                 # behaviour tests (Vitest)
npx vitest run --sequence.shuffle --sequence.seed=<n>  # the same in a shuffled order; a failing seed reproduces
npm run build            # registry JSON in public/r, and the docs site
npm run lint:html-size   # after the build: a prerendered docs page's HTML over its size budget
npm run lint:js-budget   # after the build: a route's first-load JavaScript over its budget (scripts/js-budget.json)
npm run build-storybook
```

CI runs on pull requests only (a merge lands a tree its pull request already passed) and cancels a run when a newer push makes it stale. The checks above run on every pull request. The slower ones:

```bash
npm run test:stories     # every story, dark and light: screenshot against its baseline, then axe (WCAG 2.2 AA)
npm run test:registry    # every item installed into a fresh Next.js app, type-checked and built; then form on zod 3
npm run check:radius     # with the site running (npm start): nested corners follow outer = inner + padding, and no
                         # corner is square but table rows and a side on the window's edge, on the home page, the
                         # foundation pages, every component page and every block preview; also a toolbar of two
                         # heights, an edge inside an edge, a small control not rounded-2xs, an inset child with
                         # rounded-[inherit], a second pinned row, buttons butted together outside a track, anything still
                         # moving under reduced motion (the check runs with it on), and
                         # App Shell's inset panel and folded links
npm run check:wrap       # with the site running: on a 375 px phone, no row of buttons wraps with one left alone on its line,
                         # an action rail's top bar stays one row, every target in an example or block preview is
                         # 44 × 44 to a finger, the site's own targets meet WCAG 2.5.8 (24 × 24 or spaced),
                         # and no text moves when Geist replaces its fallback
node scripts/check-scroll.cjs  # with the site running: a docs link followed from far down a page opens the next at its top
npm run check:a11y       # with the site running: axe on every docs page and block preview, dark and light
```

- Story checks run on pull requests into `stage`, where a release is assembled, in Playwright's own image (`mcr.microsoft.com/playwright`), four shards. `main` receives `stage`'s tree unchanged, so they are not repeated there. Run them on any branch with Actions → `ci` → Run workflow.
- Into `main`, stage's tree arrives unchanged: only the release checks run (the CHANGELOG section for the version, nothing ahead of it), under the same `check` name. Into `dev`, the accessibility data is measured for the components the change can move (`scripts/a11y-affected.mjs`); into `stage`, for all of them.
- The registry install test runs on every pull request that touches `registry/`, `registry.json`, the package files, `components.json`, `scripts/registry*` or the TypeScript config, and is skipped otherwise.
- The site checks (`check:radius`, `check:wrap`, `check-scroll` and `check:a11y`) run in the `site-checks` job on pull requests into `dev` and `stage`, against the built site; the promotions skip them. Run them locally against `npm start`.
- Tests must pass in any order: each cleans up what it renders, mocks, stores and caches. CI runs them in file order, since a random seed per run would let an unrelated change fail on a race; run a few shuffled seeds when a test touches shared state.

Not a check, a report: `npm run adoption -- <dir …>` (or `--github <org>`, with the `gh` CLI signed in) lists the items a product has installed, from each file's version header, how far each is behind this registry and the CHANGELOG lines in between, and in a local directory the product's own look-alikes of kit items (`--json` for machines). Its logic is tested in `tests/unit/adoption.test.ts`.

### Rules the lints enforce

- No arbitrary Tailwind lengths (`h-[72px]`); use tokens (`h-(--h-stop)`, `rounded-md`).
- No raw colours; use tokens such as `bg-stop` and `text-info`.
- Spacing only 1, 2, 3, 4, 6, 8 (4, 8, 12, 16, 24, 32 px).
- Font sizes only from the scale (xs, sm, base, lg, xl, 2xl, 3xl, 4xl, 5xl); weights only 400, 500, 700.
- `rounded-full` only for what is round by nature: avatars, dots and bullets, switch and radio, tracks and thumbs (slider, progress, meter, scrollbar), count badges, step circles, grips and grabbers, bars inside a rounded row (an alarm's priority bar, a selected row's ink bar). The [Radius foundation](https://design-system.syncrobotic.me/docs/foundations/radius#full) is the source; each file that uses it is listed with its use in `scripts/check-tokens.mjs` (`ROUND`).
- Motion only marks a change of state and uses the motion tokens; in JavaScript, import `site/motion.ts`. Every duration class has `ease-(--ease-standard)` beside it (or `ease-(--ease-exit)` on an exit); overlays animate in and out; every button presses.
- Loops only while waiting: the Spinner, the skeleton's breath and the caret (no `animate-pulse`, `ping` or `bounce`).
- Icons are 16, 20 or 24 px (`size-4`, `size-5`, `size-6`) with a 2 px stroke; an icon beside a label is 8 px from it (`gap-2`), except inside a 24 px Badge.
- A registry file that uses hooks or handlers starts with `"use client"` (`lint:registry`).
- `lint:rules`: `outline-none` only with a visible focus in its place (or a `// focus-ring:` comment saying where focus shows), and never beside `focus-visible:outline-*` (Tailwind 4 cancels the ring); a battery warns below 15 % and has no `critical`; a chart block with axes has a table view, a graph block a `GraphList`, a map block its list; a registry timer keeps its handle and is cleared on unmount (or a `// timer-ok:` comment says why it outlives the component); in the kit, blue (`info`) only in the parts the design language names, no shadow but `shadow-float` and `shadow-overlay`, a ⋯ menu is `DropdownMenuMoreTrigger` (or a `more-ok:` comment above it says why not), only a `marketing-*` block acts on scrolling into view (or an `in-view-ok:` comment says why it is not an entrance), a `count` or `total` is never a list's `.length` (or a `count-ok:` comment says the list is always whole), no white or black and no solid red (`bg-stop`) outside the emergency stop, never `bg-destructive`, the focus ring only `ring`, no opacity on a disabled control, vibration only through `feedback()`, green only in a toast and Document Editor's highlighter, no hand-written `k`, no control height by number (`h-9` to `h-11`; or a `height-ok:` comment above says why), an exit on the exit curve, a `ChartConfig` of three series and Other at most with one accent (colour 1; the baseline, 5, is not a series), and a stacked `Bar` or `Area` set apart by a 2 px gap (`stroke="var(--card)"`, `strokeWidth={2}`).
- No native number input; use `NumberField`.
- Numbers go through `@syncrobotic/format-number`: `formatCount` for a count, `formatNumber` for any other number, both English when no locale is given (`lint:numbers` bans `.toLocaleString(` and a second `Intl.NumberFormat` in the registry).
- Icons only from the icon set (`site/icons.ts`, browsable at `/icons`), one meaning per icon. A new icon is a new entry there, with its meaning.

### Comments and docs

- A comment says why, not what: the code already says what it does.
- No history in source comments ("used to", "before 0.40", "the audit found"): that goes in `CHANGELOG.md`. Keep the rule, drop the story. An upstream fact ("rosbridge before 0.11") takes a `history-ok:` marker.
- A comment block is at most 8 lines. Longer is a docs page; point to it.
- A `registry.json` description is at most 200 characters; a `meta.changelog` note at most 300 (what changed and why).
- `lint:rules` checks the comments (`scripts/check-comments.mjs`, in `registry/`, `scripts/`, `site/`, `app/`, `stories/` and `.storybook/`; not in `tests/`, where a comment may tell a regression's story); `lint:registry` checks the lengths.
- What an item is is said once, in its `registry.json` description. `lint:registry` fails on a line in `site/overview.ts` or `site/catalog.ts` that repeats it, and on an item whose doc does not open with it, word for word: the JSDoc of the export named for the item, else the module's header comment, else the first documented export. A line that starts with a digit ends the summary, so wrap so none does.

## Visual baselines

Baselines live in `tests/__screenshots__/` and are written only by CI (Actions → `visual-baseline`), never locally: fonts and anti-aliasing differ between machines. A pull request into `dev` compares the stories it changes with the baselines and lists the pictures that differ in its run summary (diffs in the `visual-diff-N` artifacts); it does not fail on them, since an intended change moves pictures too. To accept a change, run `visual-baseline` on `dev` (not on `stage`: a baseline commit that exists only on `stage` conflicts with the next promotion). It opens a pull request with the new pictures and starts `ci` on it; review the changed pictures there and merge it.

## Adding a component

1. Write it in `registry/syncrobotic/ui/` (general), `registry/syncrobotic/shell/` (robot shell) or `registry/syncrobotic/blocks/` (blocks). Import from `@/lib/utils` and `@/registry/syncrobotic/...`; the shadcn CLI rewrites these to the consumer's paths on install. Keep it free of any framework: navigation goes through a callback, and every string is a prop. Its parts carry a `data-slot` (`<component>-<part>`), every button, link and field included, so a product can tell the kit's parts from its own; `tests/unit/data-slot-coverage.test.ts` checks the controls. A control's `size` takes `sm`, `md` and `lg` (plus `icon` and `icon-sm` for an icon-only control), `md` the default, each the height token of that name. A part that is not a control (a header, an empty state, an avatar, an icon) uses the same names for its own scale, may go on to `xs` and `xl`, and defaults to what fits where it is used most (a page header is `lg`). `tone` names a meaning (neutral, info, success, warning, danger), `variant` a look (outline, ghost). In a new component, or one you change, a `variant` or `size` that only swaps classes on one element is a `cva` (as Button and Badge do), and its `xxxVariants` is exported only when another part needs the same look (Alert Dialog's actions use `buttonVariants`). Classes on several elements, or a choice that changes the markup, stay a plain map.
2. Add an entry to `registry.json` with its `dependencies` (npm) and `registryDependencies` (other `@syncrobotic/...` items).
3. Write one story per state in `stories/`. The docs site, the screenshots and axe all read them.
4. Add it to `site/catalog.ts` with its usage rules, to `site/overview.ts` (when to use it, what to use instead, and agent notes only for what the rules do not already say; what it is is its `registry.json` description, which the page shows as its lead), and to `site/examples.tsx`. A block goes into `site/block-types.ts` (its type and order) and `site/blocks.tsx` (its preview) instead. Block or pattern: if it composes several components into a screen or section, it is a block: give its type the product area it serves (`blockGroups`: Shell and navigation, Identity and account, Tenancy and access, Device lifecycle, Fleet operations, Platform admin, Data and AI, Robot control), or Patterns when every area reuses it. If it is a ready-made use of one component (a chart, a dialog, a sheet, a timeline), it is a pattern: give its type `group: "Patterns"` and `home: "<component>"`, and it shows on that component's page instead of on /blocks. Either way it installs under its own name, with `meta.status` and `meta.wiring` in `registry.json` (see Controlled blocks).
5. Interaction logic gets a behaviour test in `tests/unit/`.
   Before you open it, run through the agent skill's checklist (`registry/syncrobotic/skill/references/checklist.md`), the one list of these rules. `npm run lint:rules` checks the focus, battery and chart-table rules; where `outline-none` is right because focus shows elsewhere, say where in a `// focus-ring:` comment above it.
6. Add a line to `CHANGELOG.md` under Unreleased, and open a pull request once `npm run ci` passes.

After changing an item's files, bump its `meta.version` in `registry.json`, add a `meta.changelog` line and run `npm run versions`. After changing a component's props, run `npm run props` (CI checks the API reference matches the types). After adding a component or changing its markup, run `npm run a11y` against a running site (`SITE=http://localhost:3100 npm run a11y`): it measures the roles and Tab stops the Accessibility tab shows, into `site/a11y.json`. CI measures again from the built site and fails when the committed data differs. A new item starts with `meta.status: "beta"` (lint:registry asks for it). `npm run stability` lists the items that may become stable: no Breaking entry naming them in the last ten releases or four weeks, whichever is longer, unit tests, measured a11y data (components), use and instead in `site/overview.ts`, stable dependencies, controlled (blocks, not examples), and a product that installed them (robot and AI parts only; `--product <dir>`). Promote one with `meta.status: "stable"`, a version bump and a changelog note starting `Stable:`; when in doubt, leave it beta. `lint:registry` fails when a stable item loses one of those (tests, a11y data, docs, a stable dependency). Next step, not enforced yet: a promotion will also need a recorded manual pass in `site/a11y-manual.json` (keyboard, one Windows screen reader, VoiceOver on macOS and one touch reader; [/docs/accessibility/manual-testing](https://design-system.syncrobotic.me/docs/accessibility/manual-testing)). To break a stable item, first ship a note starting `Deprecated` (the old way still works), then, in a later release, one starting `Breaking` with the migration; [/docs/upgrading#status](https://design-system.syncrobotic.me/docs/upgrading#status) is the policy. After changing the theme, run `npm run tokens`.

## Controlled blocks

Every block sets `meta.status` (`"beta"` until a product has shipped it) and `meta.wiring` in `registry.json`; `lint:registry` fails without both. Ask whether a product would render this screen from its own server data as it is:

- No, it is a pattern to copy (a chart, a card, a stat row, a dialog, a form, a landing hero): `"example"`. It keeps its sample data and needs no `…Content` export; `npm run stability` judges it without the controlled criterion, so it can still become stable.
- Yes, but it still renders sample data: `"demo"`, a product screen waiting to become controlled.
- Yes, and it takes that data as it is: `"controlled"`.

`"controlled"` means a product can render it from its API without editing the file:

- The content is its own export (`XxxContent`); no `AppShell` inside it (see Demos).
- Data and handlers come in as props. Sample data lives in the demo or the stories; a prop's default is placeholder copy at most (a label, a `#` link), never sample records.
- A list takes the page it shows plus `total` (and per-segment counts) from the server; it never counts or pages a client-side slice.
- A block that loads takes a data state (`state`: loading, ready, error, forbidden) with `onRetry`, and an error as `{ code, message }`. A block that writes takes what the viewer may do (`can`, or `readOnly`) and shows a disabled action with its reason.
- Its words are props (`labels`), so a product can translate it.

A shell, a page with nothing to load (a status page), or one surface with no frame around it to split off (the document editor) is controlled when every element comes from props; its export is the content.

## Demos

A block's installable file never imports `app-shell`: installing a block brings its content, not the shell (over 100 KB of source with its parts, and `cmdk`). A screen's demo, the content on sample data in a sample shell, is an item of its own:

- `<block>-demo` (`registry/syncrobotic/blocks/<block>-demo.tsx`), `type: "registry:block"`, `meta.wiring: "example"`, `meta.status: "beta"`. It depends on `<block>` and `app-shell`, imports `XxxContent` from the block, and exports the demo under the name the screen has (`ProjectMembers`), with the sample data and nav only it uses.
- The site folds it into its block: no page, preview, card or index line of its own; the block's section shows its install command and its file in the Code tab (`site/block-demos.ts`). Previews render the demo.
- Only a shell (`app-shell`, `app-shell-*`, `*-shell`) or a `-demo` item may import `app-shell`; `lint:registry` fails otherwise, and on a `-demo` that does not depend on its block.

## Repository layout

| Path                                  | What                                                                                                              |
| ------------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| `registry/syncrobotic/styles/`        | The theme: every token                                                                                            |
| `registry/syncrobotic/ui/`            | General components (Radix UI based)                                                                               |
| `registry/syncrobotic/shell/`         | Robot shell: emergency stop, slide to release, dock, island, status                                               |
| `registry/syncrobotic/blocks/`        | Blocks (application and robot-operations screens) and patterns (ready-made uses of one component, such as charts) |
| `registry/syncrobotic/hooks/`, `lib/` | Interaction hooks and shared code: `cn()`, number and time formats, ROS, the app metadata                         |
| `registry/syncrobotic/app-metadata/`  | The files `app-metadata` installs into a product's `app/` (tab icon, Apple touch icon)                            |
| `registry/syncrobotic/examples/`      | Examples that install as source (the form example)                                                                |
| `registry/syncrobotic/skill/`         | The agent skill (`@syncrobotic/agent-skill`)                                                                      |
| `stories/`                            | One story per state                                                                                               |
| `tests/unit/`                         | Behaviour tests                                                                                                   |
| `app/`, `site/`                       | The docs site                                                                                                     |

## Branches and releases

`feat/*` → `dev` → `stage` → `main`, each step through a pull request with CI green. Promotions into `stage` and `main` use a merge commit, never a squash.

Commit subjects and pull request titles are English [Conventional Commits](https://www.conventionalcommits.org/), as in the [engineering handbook](https://github.com/Syncrobotic/SyncAI-Docs-Handbook): `feat(data-grid): keyboard row selection`, `fix(time-picker): no NaN on a malformed time`, `chore(release): 0.27.0`. The `PR title` check enforces it. The version goes in the body or the changelog, not at the start of the title. A squash merge uses the title as the commit, so the title is what lands on `dev`.

At most one minor release a week, so a product reads one changelog per sprint week; a patch (fixes only, no API change) ships when needed. Breaking changes wait for the next minor and ship together, each with its migration line, and that release gets a page under `/docs/upgrading`. A stable item is deprecated in one release and changed in a later one, never in the same. The weekly limit starts when a product follows the releases (installs that stay on an old version do not count); until then a minor ships when it is ready.

Put the version bump (`package.json`, `package-lock.json`, the CHANGELOG heading) in the release's last pull request into `dev` rather than a pull request of its own: one CI run fewer. Run `visual-baseline` after merging into `dev` and merge the pull request it opens.

When `main` gets a `package.json` version that has no tag, the `release` workflow tags it `vX.Y.Z` and publishes a GitHub Release with that version's section of `CHANGELOG.md`. CI checks that the section exists.

## Deployment

The docs site and the registry deploy on Vercel: `main` to production, `dev` and `stage` to preview URLs. `vercel.json` pins the framework to Next.js, and `npm run build` builds the registry and the site. No environment variables are needed: the canonical URL comes from Vercel's `VERCEL_PROJECT_PRODUCTION_URL` (the custom domain once one is attached), and only the production deployment (`VERCEL_ENV=production`) is open to search engines; previews are `noindex`.

Storybook deploys to GitHub Pages, https://syncrobotic.github.io/SyncAI-Lib-DesignSystem/, from every push to `main` (the `storybook` job in `release.yml`).
