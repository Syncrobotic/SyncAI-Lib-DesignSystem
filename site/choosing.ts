// "Which one when" for the sets of components people most often mix up. Each page asks its questions in order (the
// rule), compares the set in one table and gives each member one line. Drives the Choosing pages, their sidebar group,
// and the link on each member's component page.

export type Choice = {
  /** The registry item; its page is linked. */
  item: string
  /** The part of it this row is about, when not the whole item (AlertDialog in `dialog`). */
  label?: string
  /** A block or pattern, not a component: linked to its place on the blocks pages, under `label`. */
  block?: boolean
  cells: string[]
  /** One line: when it is the right one. */
  rule: string
}

export type ChoosingPage = {
  slug: string
  title: string
  /** The sidebar's name for it. */
  nav: string
  lead: string
  /** The questions to ask, in order, in one line. */
  rule: string
  columns: string[]
  choices: Choice[]
}

export const choosing: ChoosingPage[] = [
  {
    slug: "messages",
    nav: "Messages and alarms",
    title: "Banner, Alert, Toast, Alarm or Dialog",
    lead: "Five ways to tell someone something. They differ in what the message is about, how long it stays, and whether it stops the work.",
    rule: "Ask in order: must someone act at a robot? Alarm. Must they decide before going on? Dialog. Did they just do it? Toast. Is the whole app affected? Banner. Otherwise: Alert.",
    columns: ["About", "Stays", "Needs action", "Stops the work"],
    choices: [
      {
        item: "alarm",
        cells: [
          "An abnormal robot or system condition",
          "Until cleared and acknowledged",
          "Yes, by priority",
          "No; critical ones lead the list",
        ],
        rule: "An operator must act: collision risk, e-stop, low battery on a mission.",
      },
      {
        item: "dialog",
        cells: ["A decision the task waits on", "Until answered", "Yes, now", "Yes"],
        rule: "A short decision before going on: rename, a choice with two or three outcomes.",
      },
      {
        item: "alert-dialog",
        label: "AlertDialog",
        cells: ["Confirming what cannot be undone", "Until answered", "Yes, now", "Yes"],
        rule: "Delete, revoke, force-remove: the confirm button names the consequence.",
      },
      {
        item: "toast",
        cells: ["What the person just did", "4 to 8 s; failures until dismissed", "No; Undo at most", "No"],
        rule: "Saved, copied, mission started, with Undo where possible.",
      },
      {
        item: "banner",
        cells: ["The whole app", "Until its condition ends", "At most one action", "No"],
        rule: "Maintenance, read-only mode, a licence about to end, no connection.",
      },
      {
        item: "alert",
        cells: ["One page, form or record", "While its condition holds", "No", "No"],
        rule: "A form that cannot be saved, a robot that is offline, beside what it is about.",
      },
    ],
  },
  {
    slug: "records-and-rows",
    nav: "Records and rows",
    title: "DescriptionList, Item, Table or DataGrid",
    lead: "Four ways to show records. They differ in how many records there are, whether people compare them across columns, and what they do with them.",
    rule: "One record? DescriptionList. Things to open, not compare? Item (List for robots with a live status). Compare across columns? Table, ResponsiveTable when phones see it, DataGrid when people sort, filter, select or hide columns.",
    columns: ["Holds", "Compare across rows", "People can", "On a phone"],
    choices: [
      {
        item: "description-list",
        cells: ["One record's fields, label above value", "No", "Read, copy a value", "Stacks"],
        rule: "A robot's site, firmware and last contact; a dataset's owner and size.",
      },
      {
        item: "item",
        cells: ["A few things, each with media and actions", "No", "Open one, act on one", "As is"],
        rule: "People, files, integrations, settings links: one row per thing.",
      },
      {
        item: "list",
        cells: ["Robots with a live status", "No", "Open one", "Made for it"],
        rule: "The robot shell's rows: status as a shape and a word, phone first.",
      },
      {
        item: "table",
        cells: ["Many records, a few columns", "Yes", "Read, sort a column", "Scrolls sideways"],
        rule: "Fleet lists, event logs and user lists read on wide screens.",
      },
      {
        item: "responsive-table",
        cells: ["The same, seen on phones too", "Yes", "Read, sort a column", "Becomes a grouped list"],
        rule: "One list of columns for both: never a second phone list written by hand.",
      },
      {
        item: "data-grid",
        cells: [
          "Many records people work on",
          "Yes",
          "Sort, filter, select, hide, pin, resize, act in bulk",
          "Scrolls; pin the name column",
        ],
        rule: "Fleets, events and datasets people sort, select and page through, thousands with virtual scrolling.",
      },
    ],
  },
  {
    slug: "choices",
    nav: "Picking an option",
    title: "Select, Autocomplete, SegmentedControl or RadioGroup",
    lead: "Ways to pick from options. They differ in how many options there are, whether all of them should be seen at once, and when the choice takes effect.",
    rule: "On or off? Switch if it applies at once, Checkbox if saved with a form. Two to four that switch a view, or two to four short words in a form? SegmentedControl. Two to five in a form whose words need reading? RadioGroup. Six or more? Select. Too many to scroll, or from the server? Autocomplete.",
    columns: ["Options", "All in view", "Takes effect", "Where"],
    choices: [
      {
        item: "segmented-control",
        cells: ["Two to four, short", "Yes", "At once, or with its form", "Toolbars, card headers, forms"],
        rule: "Views of the same data, a sort order, a time window; in a form, a few short words that need no explaining (Now / Later, Auto / Ask / Blocked).",
      },
      {
        item: "toggle-group",
        cells: ["Tools, one or several", "Yes", "At once", "Toolbars"],
        rule: "Formatting and tool modes; for views of data use SegmentedControl.",
      },
      {
        item: "radio-group",
        cells: ["Two to five, worth reading", "Yes", "On submit", "Forms"],
        rule: "Exactly one of a few options whose words need to be read side by side, or that each need a line of explaining.",
      },
      {
        item: "select",
        cells: [
          "Six or more, or long names",
          "No",
          "On submit, or at once in a toolbar",
          "Forms, table rows, toolbars",
        ],
        rule: "One of a known list too long to lay out.",
      },
      {
        item: "autocomplete",
        cells: ["Too many to scroll, or loaded by search", "No", "When an option is picked", "Forms"],
        rule: "Searching a long or server list; typing alone never sets a value.",
      },
      {
        item: "switch",
        cells: ["On or off", "Yes", "At once", "Settings"],
        rule: "A setting that applies now, with no Save button.",
      },
      {
        item: "checkbox",
        cells: ["On or off, or several of a list", "Yes", "On submit", "Forms"],
        rule: "Agreeing, or ticking several; Select all with the partly-checked state.",
      },
    ],
  },
  {
    slug: "overlays",
    nav: "Overlays",
    title: "Dialog, Sheet, Popover or Tooltip",
    lead: "Ways to show something over the page. They differ in how much they hold, whether the page behind stays usable, and whether they work on a touch screen.",
    rule: "A name or hint for a control? Tooltip. A few facts or one small control tied to a trigger? Popover. Actions on one thing? DropdownMenu. A short decision? Dialog. More than a few fields, or a record beside its list? Sheet.",
    columns: ["Holds", "Page behind", "Opens on", "Touch screens"],
    choices: [
      {
        item: "tooltip",
        cells: [
          "A control's name, a few words",
          "Usable",
          "Hover and focus",
          "Never shown: nothing needed goes in one",
        ],
        rule: "Every icon button without a visible label.",
      },
      {
        item: "hover-card",
        cells: [
          "A preview of what a link opens",
          "Usable",
          "Hover and focus on a link",
          "Never shown: the link's page has it all",
        ],
        rule: "A person's or robot's card on a link that also goes to its page.",
      },
      {
        item: "popover",
        cells: ["A few facts or one small control", "Usable; closes on a click outside", "A click", "Works"],
        rule: "A date picker, a filter, a definition with a link.",
      },
      {
        item: "dropdown-menu",
        cells: ["Actions on one thing", "Blocked until it closes", "A click", "Works"],
        rule: "Row actions, the ⋯ overflow, the user menu; picking a value is a Select.",
      },
      {
        item: "dialog",
        cells: ["A short decision or form", "Blocked", "An action", "Works; longer content is a Sheet"],
        rule: "Rename, a short form, a choice with two or three outcomes.",
      },
      {
        item: "sheet",
        cells: [
          "Longer forms, a record's detail, filters",
          "Blocked, list kept in view",
          "An action",
          "A bottom sheet",
        ],
        rule: 'Detail or a form beside the list it came from; side="end" is bottom on phones, right from 640 px.',
      },
    ],
  },
  {
    slug: "numbers",
    nav: "Numbers and trends",
    title: "MetricCard, Meter, ShareBar, BarList or Chart",
    lead: "Ways to show numbers. They differ in whether the number sits in a range or a whole, how many values there are, and whether time matters.",
    rule: "Ask in order: one headline number? MetricCard. A level in a known range? Meter. Parts of one whole? ShareBar. A few counts ranked? BarList. A trend beside every row? Sparkline. A history of states? Status tracker. Values over time to read closely? Chart.",
    columns: ["Shows", "Time", "Colour", "In words"],
    choices: [
      {
        item: "metric-card",
        cells: [
          "One headline number with its change",
          "The change against a period; a neutral sparkline at most",
          "Only a change for the worse, or a status that says why",
          "The value itself",
        ],
        rule: "Robots online, events today, items waiting for review: one row in a MetricGrid under the page header.",
      },
      {
        item: "meter",
        cells: [
          "A level within a known range",
          "Now",
          "Neutral; warning past low, danger past critical",
          "The value, always written",
        ],
        rule: "Battery, storage, signal, a quota; work that will finish is Progress.",
      },
      {
        item: "share-bar",
        cells: [
          "How one whole splits: up to three parts and Other",
          "Now",
          "The chart palette in order, never a status colour",
          "The legend, or the column header in a table",
        ],
        rule: "A dataset's tiers, images by use; a list of bars shares one ShareLegend.",
      },
      {
        item: "bar-list",
        cells: [
          "Counts per category, the top 5 to 10, ranked",
          "None",
          "One series in the accent; no status colours",
          "The value in each row",
        ],
        rule: "Items by class, files by format, inside a card or a table cell.",
      },
      {
        item: "sparkline-robot-list",
        label: "Sparkline",
        block: true,
        cells: [
          "A trend beside every row of a list",
          "A short recent window; rows compared share one scale",
          "Grey; only an abnormal value is coloured, with its word",
          "The value now, beside it",
        ],
        rule: "Each robot's battery over the last 12 hours, drawn with no chart library.",
      },
      {
        item: "status-tracker-uptime",
        label: "Status tracker",
        block: true,
        cells: [
          "A history of states, one cell per day or run",
          "Each cell a day or a run",
          "Grey when fine; colour only for degraded, failed or down",
          "A count (99.2 % up, 18/20) and a tooltip per cell",
        ],
        rule: "Uptime per robot by day, a route's last 20 runs, a rollout's stages.",
      },
      {
        item: "chart",
        cells: [
          "Values over time, or a few series compared",
          "Axes over a period",
          "Graphite and one accent, never a status colour",
          "A Chart / Table switch (ChartTable)",
        ],
        rule: "Trends people read closely: three series and Other at most, one y axis.",
      },
    ],
  },
  {
    slug: "states",
    nav: "Empty, loading and error",
    title: "DataState, EmptyState, Skeleton, Spinner, status pages or Banner",
    lead: "Ways to say there is nothing to show yet, or nothing at all. They differ in how much of the screen is affected, whether a fetch is behind it, and whether the wait has a shape.",
    rule: "Ask in order: is the whole app affected, as with no connection? Banner. Can the whole page not open? A status page. Does a region fetch? DataState, which picks the state. Nothing there, with no fetch behind it? EmptyState. Inside a region: Skeleton for content of a known shape, Spinner for an action under way.",
    columns: ["Covers", "When", "Shows", "Action"],
    choices: [
      {
        item: "banner",
        cells: [
          "The whole app, edge to edge",
          "No connection, maintenance, read-only mode",
          "The condition, with an icon that names it",
          "One at most; no close while the condition holds",
        ],
        rule: "Offline with the last data still worth reading: say so once at the top, not on every card.",
      },
      {
        item: "status-pages",
        label: "Status pages",
        block: true,
        cells: [
          "A whole page",
          "Not found, no access, an error, offline, loading",
          "What happened, why and the next step",
          "Always one: never a dead end",
        ],
        rule: "NotFoundPage for another tenant's record, NoAccessPage for a missing permission, ErrorPage, OfflinePage.",
      },
      {
        item: "data-state",
        cells: [
          "One region that fetches",
          "Loading, empty, error, forbidden, stale",
          "Words by the error's code; stale keeps the content",
          "Try again on error and stale",
        ],
        rule: "Every card, table or panel filled from a server, with `dataStateOf` picking the state.",
      },
      {
        item: "empty-state",
        cells: [
          "One empty place",
          "The server's total is 0, or a search found nothing",
          "What is missing, why",
          "The one action that fills it, or clears the search",
        ],
        rule: "A list with nothing yet, a search with no match; inside DataState when a fetch is behind it.",
      },
      {
        item: "skeleton",
        cells: [
          "Values not loaded yet",
          "The first fetch, its shape known",
          "Bones where values will be; what is known shows",
          "None",
        ],
        rule: "A card or a table loading; DataState draws it in its loading state.",
      },
      {
        item: "spinner",
        cells: [
          "One control or a short wait",
          "Work with no measurable progress",
          "A turning mark, after 300 ms",
          "None",
        ],
        rule: "Beside what is loading; a button that is busy takes `loading`, not a Spinner of your own; measurable work is Progress.",
      },
    ],
  },
]

/** The Choosing pages a component is compared on. */
export const choosingFor = (item: string) => choosing.filter((p) => p.choices.some((c) => c.item === item && !c.block))

/** The Choosing pages any of these blocks is compared on. */
export const choosingForBlocks = (names: string[]) =>
  choosing.filter((p) => p.choices.some((c) => c.block && names.includes(c.item)))
