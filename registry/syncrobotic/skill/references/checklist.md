# Check after every UI change

Run through each line for the files you changed, fix what fails, then report. The rules themselves are in `design-language.md` and in each part's `.md` twin (its rules and agent notes); each line says where.

1. Values are tokens, and focus is never removed: design-language.md (its opening and › Type, › Motion, › Accessibility).
2. Durations and easing, entering and leaving: › Motion.
3. Target sizes and height tokens: › Spacing, size and density and › Accessibility; a smaller target only where the part's rules allow it.
4. Colour, status, blue, red, disabled text and battery: › Colour.
5. Charts (table view, series colour and count, words for small charts), field edges and focus rings: › Colour and › Accessibility.
6. Each registry part is used as its `.md` twin says: its rules and agent notes.
7. Entering and exiting, loops and reduced motion: › Motion.
8. Icons, accessible names, alt text, heading levels and focus: › Icons and › Accessibility, and the `as` rules in each part's `.md` twin.
9. Empty, loading and error states, EmptyState sizes and skeleton heights: › Permissions and data states and › Spacing, size and density, and EmptyState's `.md` twin.
10. Fetched regions, permissions, paged lists, limits, entitlements and scopes: › Permissions and data states, and the `.md` twins of QuotaField, AllOrSomeField and ScopePicker.
11. Light and dark: › Colour.
12. Full-screen workspaces and top bars: › Spacing, size and density, and the Rules of the app-shell blocks' `.md` pages.
13. One part per repeated look, ⋯ menus, section titles and toggle groups: › Spacing, size and density and › Type, and those parts' `.md` twins.
14. Indicators and selection inside rounded surfaces, and a state said once: › Spacing, size and density and › Colour.
15. Live data, staleness, device reports and times: › Live data, and relative-time's `.md` twin.
16. Numbers and counts: › Type.
17. States, fixed attributes and counts: › Colour.
18. A conversation with a model, and anything an agent changes: › AI agents, the `.md` twins of the conversation parts (message, message-scroller, prompt-composer, streaming-text, markdown, citations, message-actions, trace) and the Rules of the AI agent blocks' `.md` pages.
19. The root's data attributes: › Building a part.
