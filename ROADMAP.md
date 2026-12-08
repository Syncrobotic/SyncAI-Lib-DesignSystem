# Roadmap and process

How work reaches the design system, and what is still open. What shipped, and when, is in [CHANGELOG.md](CHANGELOG.md).

## How work flows

1. **Issue.** A change starts as an issue: a _Proposal_ (a new component, pattern or token, naming the product that needs it) or a _Bug_. Bugs marked _Safety_ or _Accessibility_ go first.
2. **Pull request into `dev`.** A branch off `dev`, following [Adding a component](CONTRIBUTING.md#adding-a-component); the PR template is the definition of done. It merges when [the checks](CONTRIBUTING.md#checks) are green.
3. **Release.** When a batch on `dev` is ready, `dev` → `stage` (where every story is screenshot-compared and run through axe), then `stage` → `main`, which tags the version, publishes the GitHub Release and deploys Storybook. There is no fixed schedule; safety fixes ship as soon as they are green.

## Versions

Components install as source, so a version tells a team when to re-install. How versions move (patch, minor, major) is on the [upgrading page](https://design-system.syncrobotic.me/docs/upgrading#versions). Every [CHANGELOG](CHANGELOG.md) entry names the items to re-install; breaking changes say how to migrate. `npm run adoption` reports which items and versions each product has.

## Open

- [ ] Recorded manual accessibility passes against the [test matrix](https://design-system.syncrobotic.me/docs/accessibility/manual-testing) (keyboard, screen readers, touch): none recorded yet (#36).
- [ ] Robot state machine (17 states) as full-screen stories, from the design canvas (#652).
- [ ] Figma library fed from the same tokens (Tokens Studio), so design and code share one source. The sync path is documented (#29); binding the Figma components needs a designer.
- [ ] After 1.0: docs kept for each major version (a frozen site for 1.x once 2.0 ships). Not per minor: items install as source, so a project's own copy, its version header and the CHANGELOG already say what it has and what changed.
