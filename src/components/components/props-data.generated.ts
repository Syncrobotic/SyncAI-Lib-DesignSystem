// 由 scripts/build-props.mjs 產生，不要手改。
// 來源是 src/registry/syncai/ui 裡每個元件匯出的 *Props 型別；改了元件就重跑 `pnpm props:build`。
// CI 會重跑一次並比對，所以忘了重跑會被擋下來。

export type PropRow = {
  name: string;
  type: string;
  required: boolean;
  default: string | null;
  description: string | null;
};

export type ComponentProps = { file: string; props: PropRow[] };

export const COMPONENT_PROPS: Record<string, ComponentProps> = {
  "Accordion": {
    "file": "src/registry/syncai/ui/accordion.tsx",
    "props": [
      {
        "name": "type",
        "type": "\"single\" | \"multiple\"",
        "required": true,
        "default": null,
        "description": null
      },
      {
        "name": "value",
        "type": "string | string[]",
        "required": false,
        "default": null,
        "description": "The controlled stateful value of the accordion item whose content is expanded. The controlled stateful value of the accordion items whose contents are expanded."
      },
      {
        "name": "defaultValue",
        "type": "string | string[]",
        "required": false,
        "default": null,
        "description": "The value of the item whose content is expanded when the accordion is initially rendered. Use `defaultValue` if you do not need to control the state of an accordion. The value of the items whose contents are expanded when the accordion is initially rendered. Use `defaultValue` if you do not need to control the state of an accordion."
      },
      {
        "name": "onValueChange",
        "type": "((value: string) => void) | ((value: string[]) => void)",
        "required": false,
        "default": null,
        "description": "The callback that fires when the state of the accordion changes."
      },
      {
        "name": "disabled",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": "Whether or not an accordion is disabled from user interaction."
      },
      {
        "name": "orientation",
        "type": "\"horizontal\" | \"vertical\"",
        "required": false,
        "default": null,
        "description": "The layout in which the Accordion operates."
      },
      {
        "name": "dir",
        "type": "Direction",
        "required": false,
        "default": null,
        "description": "The language read direction."
      },
      {
        "name": "asChild",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      }
    ]
  },
  "AccordionItem": {
    "file": "src/registry/syncai/ui/accordion.tsx",
    "props": [
      {
        "name": "value",
        "type": "string",
        "required": true,
        "default": null,
        "description": "A string value for the accordion item. All items within an accordion should use a unique value."
      },
      {
        "name": "disabled",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": "Whether or not an accordion item is disabled from user interaction."
      },
      {
        "name": "asChild",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      }
    ]
  },
  "AccordionTrigger": {
    "file": "src/registry/syncai/ui/accordion.tsx",
    "props": [
      {
        "name": "icon",
        "type": "\"plus\" | \"chevron\"",
        "required": false,
        "default": "\"plus\"",
        "description": "211:1506 draws the plus/minus pair; the website page's second row of each section swaps it for a chevron that turns over. Nothing else changes."
      },
      {
        "name": "asChild",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      }
    ]
  },
  "AccordionContent": {
    "file": "src/registry/syncai/ui/accordion.tsx",
    "props": [
      {
        "name": "asChild",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "forceMount",
        "type": "true",
        "required": false,
        "default": null,
        "description": "Used to force mounting when more control is needed. Useful when controlling animation with React animation libraries."
      }
    ]
  },
  "Alert": {
    "file": "src/registry/syncai/ui/alert.tsx",
    "props": [
      {
        "name": "variant",
        "type": "\"info\" | \"success\" | \"warning\" | \"error\" | \"neutral\" | null",
        "required": false,
        "default": "\"info\"",
        "description": null
      },
      {
        "name": "tone",
        "type": "\"hint\" | \"solid\" | \"soft\" | null",
        "required": false,
        "default": "\"soft\"",
        "description": null
      }
    ]
  },
  "AlertIcon": {
    "file": "src/registry/syncai/ui/alert.tsx",
    "props": [
      {
        "name": "icon",
        "type": "LucideIcon",
        "required": false,
        "default": null,
        "description": "Overrides the status glyph that would otherwise be inferred from the parent `<Alert variant>`."
      }
    ]
  },
  "AnchorNav": {
    "file": "src/registry/syncai/ui/anchor-nav.tsx",
    "props": [
      {
        "name": "activeHref",
        "type": "string",
        "required": false,
        "default": null,
        "description": "Explicit, controlled active anchor (e.g. `\"#intro\"`). Disables the built-in scrollspy."
      },
      {
        "name": "spyHrefs",
        "type": "string[]",
        "required": false,
        "default": null,
        "description": "Section hrefs to observe for automatic scrollspy highlighting; ignored once `activeHref` is set."
      },
      {
        "name": "spyOffset",
        "type": "number",
        "required": false,
        "default": "96",
        "description": "Pixels to shrink the observed viewport by from the top — offsets a sticky header."
      },
      {
        "name": "scrollRoot",
        "type": "HTMLElement | null",
        "required": false,
        "default": "null",
        "description": "The element the sections scroll inside, if not the page. Both the scrollspy and the click-to-scroll use it, so a demo or a panel can hold its own scroller."
      },
      {
        "name": "onNavigate",
        "type": "((href: string) => void)",
        "required": false,
        "default": null,
        "description": "Fires whenever an item is activated, whether by click or by the scrollspy."
      },
      {
        "name": "variant",
        "type": "\"horizontal\" | \"vertical\" | \"marketing\" | null",
        "required": false,
        "default": "\"vertical\"",
        "description": null
      }
    ]
  },
  "AnchorNavItem": {
    "file": "src/registry/syncai/ui/anchor-nav.tsx",
    "props": [
      {
        "name": "href",
        "type": "string",
        "required": true,
        "default": null,
        "description": null
      },
      {
        "name": "active",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": "Explicit active override; otherwise derived from the parent AnchorNav's `activeHref`."
      },
      {
        "name": "nested",
        "type": "boolean | null",
        "required": false,
        "default": "false",
        "description": null
      }
    ]
  },
  "Avatar": {
    "file": "src/registry/syncai/ui/avatar.tsx",
    "props": [
      {
        "name": "src",
        "type": "string",
        "required": false,
        "default": null,
        "description": "Image source. Falls back to `initials`/`icon` while loading or on error."
      },
      {
        "name": "alt",
        "type": "string",
        "required": false,
        "default": "\"\"",
        "description": null
      },
      {
        "name": "initials",
        "type": "string",
        "required": false,
        "default": null,
        "description": "Plain-text fallback (e.g. initials, 1-2 characters). Rendered uppercase."
      },
      {
        "name": "icon",
        "type": "ReactNode",
        "required": false,
        "default": null,
        "description": "Icon fallback, used when no `initials` are supplied. Defaults to a generic user icon."
      },
      {
        "name": "status",
        "type": "AvatarStatus",
        "required": false,
        "default": null,
        "description": "Presence indicator dot, positioned at the bottom-right edge."
      },
      {
        "name": "delayMs",
        "type": "number",
        "required": false,
        "default": null,
        "description": "Forwarded to Radix `Avatar.Fallback` — delay (ms) before the fallback renders."
      },
      {
        "name": "asChild",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "size",
        "type": "\"xs\" | \"sm\" | \"md\" | \"lg\" | \"xl\" | null",
        "required": false,
        "default": "\"md\"",
        "description": null
      },
      {
        "name": "shape",
        "type": "\"circle\" | \"square\" | null",
        "required": false,
        "default": "\"circle\"",
        "description": null
      }
    ]
  },
  "AvatarGroup": {
    "file": "src/registry/syncai/ui/avatar.tsx",
    "props": [
      {
        "name": "max",
        "type": "number",
        "required": false,
        "default": null,
        "description": "Maximum number of avatars to render before collapsing the rest into a \"+N\" overflow avatar."
      },
      {
        "name": "size",
        "type": "AvatarSize",
        "required": false,
        "default": "\"md\"",
        "description": "Size applied to the generated \"+N\" overflow avatar — should match the group's members."
      }
    ]
  },
  "Badge": {
    "file": "src/registry/syncai/ui/badge.tsx",
    "props": [
      {
        "name": "dot",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": "Renders a bare notification dot (no content) sized/positioned by the caller."
      },
      {
        "name": "variant",
        "type": "\"info\" | \"success\" | \"warning\" | \"error\" | \"primary\" | null",
        "required": false,
        "default": "\"primary\"",
        "description": null
      },
      {
        "name": "tone",
        "type": "\"solid\" | \"soft\" | null",
        "required": false,
        "default": "\"solid\"",
        "description": null
      },
      {
        "name": "size",
        "type": "\"sm\" | \"md\" | \"lg\" | null",
        "required": false,
        "default": "\"md\"",
        "description": null
      },
      {
        "name": "shape",
        "type": "\"circle\" | \"square\" | \"rounded\" | null",
        "required": false,
        "default": "\"square\"",
        "description": null
      }
    ]
  },
  "BreadcrumbLink": {
    "file": "src/registry/syncai/ui/breadcrumb.tsx",
    "props": [
      {
        "name": "asChild",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      }
    ]
  },
  "BreadcrumbEllipsis": {
    "file": "src/registry/syncai/ui/breadcrumb.tsx",
    "props": [
      {
        "name": "items",
        "type": "{ label: string; href?: string | undefined; onSelect?: (() => void) | undefined; }[]",
        "required": false,
        "default": null,
        "description": "Hidden ancestor crumbs, revealed in a dropdown when provided. A crumb navigates by `href`, or by `onSelect` when the move happens in the app rather than the address bar — a client router, or a file browser whose whole trail is state."
      },
      {
        "name": "container",
        "type": "HTMLElement | null",
        "required": false,
        "default": null,
        "description": "Where to portal the menu. Radix sends it to document.body by default, which escapes a scoped `.light`/`.dark` subtree and leaves the menu in the wrong palette — pass an element inside that subtree to keep it there."
      }
    ]
  },
  "Button": {
    "file": "src/registry/syncai/ui/button.tsx",
    "props": [
      {
        "name": "asChild",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "把樣式套到唯一的子元素上，而不是自己渲染一個 <button> —— 包 Link 或 a 的時候用。"
      },
      {
        "name": "loading",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "換成旋轉圖示並擋下點擊。按鈕本身不會變 disabled，所以仍然聚焦得到、讀得出來。"
      },
      {
        "name": "variant",
        "type": "\"link\" | \"default\" | \"destructive\" | \"secondary\" | \"ghost\" | null",
        "required": false,
        "default": "\"default\"",
        "description": "這顆按鈕在畫面上的份量。一個區塊裡只該有一顆 default。"
      },
      {
        "name": "size",
        "type": "\"sm\" | \"lg\" | \"default\" | \"icon\" | null",
        "required": false,
        "default": "\"default\"",
        "description": "高度與左右內距。icon 是正方形，給只有圖示沒有文字的按鈕。"
      }
    ]
  },
  "Calendar": {
    "file": "src/registry/syncai/ui/calendar.tsx",
    "props": [
      {
        "name": "mode",
        "type": "\"single\" | \"multiple\" | \"range\"",
        "required": false,
        "default": null,
        "description": "Enable the selection of a single day, multiple days, or a range of days."
      },
      {
        "name": "required",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": "Whether the selection is required."
      },
      {
        "name": "classNames",
        "type": "Partial<ClassNames>",
        "required": false,
        "default": null,
        "description": "Change the class names used by DayPicker. Use this prop when you need to change the default class names — for example, when importing the style via CSS modules or when using a CSS framework."
      },
      {
        "name": "modifiersClassNames",
        "type": "ModifiersClassNames",
        "required": false,
        "default": null,
        "description": "Change the class name for the day matching the `modifiers`."
      },
      {
        "name": "style",
        "type": "CSSProperties",
        "required": false,
        "default": null,
        "description": "Style to apply to the root element."
      },
      {
        "name": "styles",
        "type": "Partial<Styles>",
        "required": false,
        "default": null,
        "description": "Change the inline styles of the HTML elements."
      },
      {
        "name": "modifiersStyles",
        "type": "ModifiersStyles",
        "required": false,
        "default": null,
        "description": "Change the class name for the day matching the {@link modifiers}."
      },
      {
        "name": "id",
        "type": "string",
        "required": false,
        "default": null,
        "description": "A unique id to add to the root element."
      },
      {
        "name": "defaultMonth",
        "type": "Date",
        "required": false,
        "default": null,
        "description": "The initial month to show in the calendar. Use this prop to let DayPicker control the current month. If you need to set the month programmatically, use {@link month} and {@link onMonthChange}."
      },
      {
        "name": "month",
        "type": "Date",
        "required": false,
        "default": null,
        "description": "The month displayed in the calendar. As opposed to `defaultMonth`, use this prop with `onMonthChange` to change the month programmatically."
      },
      {
        "name": "numberOfMonths",
        "type": "number",
        "required": false,
        "default": null,
        "description": "The number of displayed months."
      },
      {
        "name": "startMonth",
        "type": "Date",
        "required": false,
        "default": null,
        "description": "The earliest month to start the month navigation."
      },
      {
        "name": "endMonth",
        "type": "Date",
        "required": false,
        "default": null,
        "description": "The latest month to end the month navigation."
      },
      {
        "name": "pagedNavigation",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": "Paginate the month navigation displaying the `numberOfMonths` at a time."
      },
      {
        "name": "reverseMonths",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": "Render the months in reversed order (when {@link numberOfMonths} is set) to display the most recent month first."
      },
      {
        "name": "hideNavigation",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": "Hide the navigation buttons. This prop won't disable the navigation: to disable the navigation, use {@link disableNavigation}."
      },
      {
        "name": "disableNavigation",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": "Disable the navigation between months. This prop won't hide the navigation: to hide the navigation, use {@link hideNavigation}."
      },
      {
        "name": "captionLayout",
        "type": "\"label\" | \"dropdown\" | \"dropdown-months\" | \"dropdown-years\"",
        "required": false,
        "default": null,
        "description": "Show dropdowns to navigate between months or years. - `label`: Displays the month and year as a label. Default value. - `dropdown`: Displays dropdowns for both month and year navigation. - `dropdown-months`: Displays a dropdown only for the month navigation. - `dropdown-years`: Displays a dropdown only for the year navigation. **Note:** By default, showing the dropdown will set the {@link startMonth} to 100 years ago and {@link endMonth} to the end of the current year. You can override this behavior by explicitly setting `startMonth` and `endMonth`."
      },
      {
        "name": "reverseYears",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": "Reverse the order of years in the dropdown when using `captionLayout=\"dropdown\"` or `captionLayout=\"dropdown-years\"`."
      },
      {
        "name": "navLayout",
        "type": "\"around\" | \"after\"",
        "required": false,
        "default": null,
        "description": "Adjust the positioning of the navigation buttons. - `around`: Displays the buttons on either side of the caption. - `after`: Displays the buttons after the caption. This ensures the tab order matches the visual order. If not set, DayPicker preserves its legacy layout, but the tab order may not align with the visual order when using `captionLayout=\"dropdown\"`."
      },
      {
        "name": "fixedWeeks",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": "Display always 6 weeks per each month, regardless of the month’s number of weeks. Weeks will be filled with the days from the next month."
      },
      {
        "name": "hideWeekdays",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": "Hide the row displaying the weekday row header."
      },
      {
        "name": "showOutsideDays",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": "Show the outside days (days falling in the next or the previous month). **Note:** when a {@link broadcastCalendar} is set, this prop defaults to true."
      },
      {
        "name": "showWeekNumber",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": "Show the week numbers column. Weeks are numbered according to the local week index."
      },
      {
        "name": "animate",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": "Animate navigating between months."
      },
      {
        "name": "broadcastCalendar",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": "Display the weeks in the month following the broadcast calendar. Setting this prop will ignore {@link weekStartsOn} (always Monday) and {@link showOutsideDays} will default to true."
      },
      {
        "name": "ISOWeek",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": "Use ISO week dates instead of the locale setting. Setting this prop will ignore `weekStartsOn` and `firstWeekContainsDate`."
      },
      {
        "name": "timeZone",
        "type": "string",
        "required": false,
        "default": null,
        "description": "The time zone (IANA or UTC offset) to use in the calendar (experimental). See [Wikipedia](https://en.wikipedia.org/wiki/List_of_tz_database_time_zones) for the possible values."
      },
      {
        "name": "noonSafe",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": "Keep calendar math at noon in the configured {@link timeZone} to avoid historical second-level offsets drifting dates across midnight. This prop sets the time of the dates to noon (12:00)."
      },
      {
        "name": "components",
        "type": "Partial<CustomComponents>",
        "required": false,
        "default": null,
        "description": "Change the components used for rendering the calendar elements."
      },
      {
        "name": "footer",
        "type": "ReactNode",
        "required": false,
        "default": null,
        "description": "Add a footer to the calendar, acting as a live region. Use this prop to communicate the calendar's status to screen readers. Prefer strings over complex UI elements."
      },
      {
        "name": "autoFocus",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": "When a selection mode is set, DayPicker will focus the first selected day (if set) or today's date (if not disabled). Use this prop when you need to focus DayPicker after a user action, for improved accessibility."
      },
      {
        "name": "disabled",
        "type": "Matcher | Matcher[]",
        "required": false,
        "default": null,
        "description": "Apply the `disabled` modifier to the matching days. Disabled days cannot be selected when in a selection mode is set."
      },
      {
        "name": "hidden",
        "type": "Matcher | Matcher[]",
        "required": false,
        "default": null,
        "description": "Apply the `hidden` modifier to the matching days. Will hide them from the calendar."
      },
      {
        "name": "today",
        "type": "Date",
        "required": false,
        "default": null,
        "description": "The today’s date. Default is the current date. This date will get the `today` modifier to style the day."
      },
      {
        "name": "modifiers",
        "type": "Record<string, Matcher | Matcher[] | undefined>",
        "required": false,
        "default": null,
        "description": "Add modifiers to the matching days."
      },
      {
        "name": "labels",
        "type": "Partial<Labels>",
        "required": false,
        "default": null,
        "description": "Labels creators to override the defaults. Use this prop to customize the aria-label attributes in DayPicker."
      },
      {
        "name": "formatters",
        "type": "Partial<Formatters>",
        "required": false,
        "default": null,
        "description": "Formatters used to format dates to strings. Use this prop to override the default functions."
      },
      {
        "name": "dir",
        "type": "string",
        "required": false,
        "default": null,
        "description": "The text direction of the calendar. Use `ltr` for left-to-right (default) or `rtl` for right-to-left."
      },
      {
        "name": "aria-label",
        "type": "string",
        "required": false,
        "default": null,
        "description": "The aria-label attribute to add to the container element."
      },
      {
        "name": "aria-labelledby",
        "type": "string",
        "required": false,
        "default": null,
        "description": "The aria-labelledby attribute to add to the container element."
      },
      {
        "name": "role",
        "type": "\"dialog\" | \"application\"",
        "required": false,
        "default": null,
        "description": "The role attribute to add to the container element."
      },
      {
        "name": "nonce",
        "type": "string",
        "required": false,
        "default": null,
        "description": "A cryptographic nonce (\"number used once\") which can be used by Content Security Policy for the inline `style` attributes."
      },
      {
        "name": "title",
        "type": "string",
        "required": false,
        "default": null,
        "description": "Add a `title` attribute to the container element."
      },
      {
        "name": "lang",
        "type": "string",
        "required": false,
        "default": null,
        "description": "Add the language tag to the container element. When omitted, DayPicker uses the active locale code (`locale.code`). Set this prop to override the language tag."
      },
      {
        "name": "locale",
        "type": "Partial<DayPickerLocale>",
        "required": false,
        "default": null,
        "description": "The locale object used to localize dates. Pass a locale from `react-day-picker/locale` to localize the calendar."
      },
      {
        "name": "numerals",
        "type": "Numerals",
        "required": false,
        "default": null,
        "description": "The numeral system to use when formatting dates. - `latn`: Latin (Western Arabic) - `arab`: Arabic-Indic - `arabext`: Eastern Arabic-Indic (Persian) - `deva`: Devanagari - `beng`: Bengali - `guru`: Gurmukhi - `gujr`: Gujarati - `orya`: Oriya - `tamldec`: Tamil - `telu`: Telugu - `knda`: Kannada - `mlym`: Malayalam"
      },
      {
        "name": "weekStartsOn",
        "type": "0 | 1 | 2 | 3 | 4 | 5 | 6",
        "required": false,
        "default": null,
        "description": "The index of the first day of the week (0 - Sunday). Overrides the locale's default."
      },
      {
        "name": "firstWeekContainsDate",
        "type": "1 | 4",
        "required": false,
        "default": null,
        "description": "The day of January that is always in the first week of the year."
      },
      {
        "name": "useAdditionalWeekYearTokens",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": "Enable `DD` and `DDDD` for week year tokens when formatting or parsing dates."
      },
      {
        "name": "useAdditionalDayOfYearTokens",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": "Enable `YY` and `YYYY` for day of year tokens when formatting or parsing dates."
      },
      {
        "name": "onMonthChange",
        "type": "MonthChangeEventHandler",
        "required": false,
        "default": null,
        "description": "Event fired when the user navigates between months."
      },
      {
        "name": "onNextClick",
        "type": "MonthChangeEventHandler",
        "required": false,
        "default": null,
        "description": "Event handler when the next month button is clicked."
      },
      {
        "name": "onPrevClick",
        "type": "MonthChangeEventHandler",
        "required": false,
        "default": null,
        "description": "Event handler when the previous month button is clicked."
      },
      {
        "name": "onDayClick",
        "type": "DayEventHandler<MouseEvent<Element, MouseEvent>>",
        "required": false,
        "default": null,
        "description": "Event handler when a day is clicked."
      },
      {
        "name": "onDayFocus",
        "type": "DayEventHandler<FocusEvent<Element, Element>>",
        "required": false,
        "default": null,
        "description": "Event handler when a day is focused."
      },
      {
        "name": "onDayBlur",
        "type": "DayEventHandler<FocusEvent<Element, Element>>",
        "required": false,
        "default": null,
        "description": "Event handler when a day is blurred."
      },
      {
        "name": "onDayKeyDown",
        "type": "DayEventHandler<KeyboardEvent<Element>>",
        "required": false,
        "default": null,
        "description": "Event handler when a key is pressed on a day."
      },
      {
        "name": "onDayMouseEnter",
        "type": "DayEventHandler<MouseEvent<Element, MouseEvent>>",
        "required": false,
        "default": null,
        "description": "Event handler when the mouse enters a day."
      },
      {
        "name": "onDayMouseLeave",
        "type": "DayEventHandler<MouseEvent<Element, MouseEvent>>",
        "required": false,
        "default": null,
        "description": "Event handler when the mouse leaves a day."
      },
      {
        "name": "dateLib",
        "type": "Partial<DateLib>",
        "required": false,
        "default": null,
        "description": "Replace the default date library with a custom one. Experimental: not guaranteed to be stable (may not respect semver)."
      },
      {
        "name": "cellSize",
        "type": "\"sm\" | \"lg\"",
        "required": false,
        "default": "\"sm\"",
        "description": "Cell size — `sm` (36px, single date picker) or `lg` (44px, range picker)."
      }
    ]
  },
  "Card": {
    "file": "src/registry/syncai/ui/card.tsx",
    "props": [
      {
        "name": "variant",
        "type": "\"flat\" | \"outlined\" | \"elevated\" | null",
        "required": false,
        "default": "\"elevated\"",
        "description": null
      },
      {
        "name": "hoverable",
        "type": "boolean | null",
        "required": false,
        "default": null,
        "description": null
      }
    ]
  },
  "CardMedia": {
    "file": "src/registry/syncai/ui/card.tsx",
    "props": [
      {
        "name": "status",
        "type": "\"online\" | \"busy\" | \"offline\"",
        "required": false,
        "default": null,
        "description": "Renders a small presence/status dot in the media thumbnail's corner."
      }
    ]
  },
  "ChartContainer": {
    "file": "src/registry/syncai/ui/chart.tsx",
    "props": [
      {
        "name": "config",
        "type": "ChartConfig",
        "required": true,
        "default": null,
        "description": "Maps each data series key to a label and a swatch color (see module doc above)."
      }
    ]
  },
  "ChartTooltipContent": {
    "file": "src/registry/syncai/ui/chart.tsx",
    "props": [
      {
        "name": "active",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "payload",
        "type": "readonly ChartTooltipPayloadItem[]",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "label",
        "type": "ReactNode",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "indicator",
        "type": "\"line\" | \"dot\" | \"dashed\"",
        "required": false,
        "default": "\"dot\"",
        "description": "Swatch shape rendered ahead of each row. Defaults to a solid dot (matches the Figma spec)."
      },
      {
        "name": "hideLabel",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": null
      },
      {
        "name": "hideIndicator",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": null
      },
      {
        "name": "labelFormatter",
        "type": "((label: ReactNode, payload: readonly ChartTooltipPayloadItem[]) => ReactNode)",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "nameKey",
        "type": "string",
        "required": false,
        "default": null,
        "description": "Overrides which config key each row resolves its label/color from (defaults to `dataKey`/`name`)."
      },
      {
        "name": "labelKey",
        "type": "string",
        "required": false,
        "default": null,
        "description": null
      }
    ]
  },
  "ChartLegendContent": {
    "file": "src/registry/syncai/ui/chart.tsx",
    "props": [
      {
        "name": "payload",
        "type": "readonly ChartLegendPayloadItem[]",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "hideIcon",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": null
      },
      {
        "name": "nameKey",
        "type": "string",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "layout",
        "type": "\"horizontal\" | \"vertical\"",
        "required": false,
        "default": "\"horizontal\"",
        "description": "`horizontal` (default) centers a wrapping row below the plot; `vertical` stacks entries for a side legend (e.g. pie/donut)."
      }
    ]
  },
  "Checkbox": {
    "file": "src/registry/syncai/ui/checkbox.tsx",
    "props": [
      {
        "name": "checked",
        "type": "CheckedState",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "defaultChecked",
        "type": "CheckedState",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "required",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "onCheckedChange",
        "type": "((checked: CheckedState) => void)",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "asChild",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      }
    ]
  },
  "Chip": {
    "file": "src/registry/syncai/ui/chip.tsx",
    "props": [
      {
        "name": "selected",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": "Controlled toggled/selected state. Presence of this prop (even `false`) makes the chip interactive."
      },
      {
        "name": "disabled",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Disables interaction (click, keyboard activation and dismiss)."
      },
      {
        "name": "onDismiss",
        "type": "((event: SyntheticEvent<Element, Event>) => void)",
        "required": false,
        "default": null,
        "description": "Shows a trailing dismiss (×) control; called when it's activated."
      },
      {
        "name": "dismissLabel",
        "type": "string",
        "required": false,
        "default": "\"移除\"",
        "description": "Accessible label for the dismiss control. Defaults to Traditional Chinese \"移除\"."
      },
      {
        "name": "onClick",
        "type": "MouseEventHandler<HTMLSpanElement>",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "variant",
        "type": "\"info\" | \"success\" | \"error\" | \"primary\" | \"secondary\" | null",
        "required": false,
        "default": "\"primary\"",
        "description": null
      },
      {
        "name": "size",
        "type": "\"sm\" | \"md\" | \"lg\" | null",
        "required": false,
        "default": "\"md\"",
        "description": null
      },
      {
        "name": "interactive",
        "type": "boolean | null",
        "required": false,
        "default": null,
        "description": null
      }
    ]
  },
  "Combobox": {
    "file": "src/registry/syncai/ui/combobox.tsx",
    "props": [
      {
        "name": "options",
        "type": "ComboboxOption[]",
        "required": true,
        "default": null,
        "description": null
      },
      {
        "name": "disabled",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "value",
        "type": "string",
        "required": false,
        "default": null,
        "description": "Controlled selected value."
      },
      {
        "name": "defaultValue",
        "type": "string",
        "required": false,
        "default": null,
        "description": "Uncontrolled initial selected value."
      },
      {
        "name": "onValueChange",
        "type": "((value: string) => void)",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "placeholder",
        "type": "string",
        "required": false,
        "default": "\"Select Parameters...\"",
        "description": null
      },
      {
        "name": "emptyMessage",
        "type": "string",
        "required": false,
        "default": "\"No results found.\"",
        "description": null
      },
      {
        "name": "open",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": "Controlled popover open state."
      },
      {
        "name": "defaultOpen",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Uncontrolled initial popover open state."
      },
      {
        "name": "onOpenChange",
        "type": "((open: boolean) => void)",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "container",
        "type": "HTMLElement | null",
        "required": false,
        "default": null,
        "description": "Portal mount node for the popover content (defaults to `document.body`)."
      },
      {
        "name": "startAdornment",
        "type": "ReactNode",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "endAdornment",
        "type": "ReactNode",
        "required": false,
        "default": null,
        "description": null
      }
    ]
  },
  "Autocomplete": {
    "file": "src/registry/syncai/ui/combobox.tsx",
    "props": [
      {
        "name": "options",
        "type": "ComboboxOption[]",
        "required": true,
        "default": null,
        "description": null
      },
      {
        "name": "value",
        "type": "string[]",
        "required": false,
        "default": null,
        "description": "Controlled selected values (chips)."
      },
      {
        "name": "defaultValue",
        "type": "string[]",
        "required": false,
        "default": "[]",
        "description": "Uncontrolled initial selected values."
      },
      {
        "name": "onValueChange",
        "type": "((values: string[]) => void)",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "placeholder",
        "type": "string",
        "required": false,
        "default": "\"Add...\"",
        "description": null
      },
      {
        "name": "emptyMessage",
        "type": "string",
        "required": false,
        "default": "\"No results found.\"",
        "description": null
      },
      {
        "name": "disabled",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "open",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": "Controlled popover open state."
      },
      {
        "name": "defaultOpen",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Uncontrolled initial popover open state."
      },
      {
        "name": "onOpenChange",
        "type": "((open: boolean) => void)",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "container",
        "type": "HTMLElement | null",
        "required": false,
        "default": null,
        "description": "Portal mount node for the popover content (defaults to `document.body`)."
      },
      {
        "name": "startAdornment",
        "type": "ReactNode",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "creatable",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": "Allow committing free-text tags that aren't present in `options`."
      }
    ]
  },
  "CommandPalette": {
    "file": "src/registry/syncai/ui/command-palette.tsx",
    "props": [
      {
        "name": "open",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "defaultOpen",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "onOpenChange",
        "type": "((open: boolean) => void)",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "modal",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      }
    ]
  },
  "CommandPaletteTrigger": {
    "file": "src/registry/syncai/ui/command-palette.tsx",
    "props": [
      {
        "name": "asChild",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      }
    ]
  },
  "CommandPalettePortal": {
    "file": "src/registry/syncai/ui/command-palette.tsx",
    "props": [
      {
        "name": "container",
        "type": "Element | DocumentFragment | null",
        "required": false,
        "default": null,
        "description": "Specify a container element to portal the content into."
      },
      {
        "name": "forceMount",
        "type": "true",
        "required": false,
        "default": null,
        "description": "Used to force mounting when more control is needed. Useful when controlling animation with React animation libraries."
      }
    ]
  },
  "CommandPaletteOverlay": {
    "file": "src/registry/syncai/ui/command-palette.tsx",
    "props": [
      {
        "name": "forceMount",
        "type": "true",
        "required": false,
        "default": null,
        "description": "Used to force mounting when more control is needed. Useful when controlling animation with React animation libraries."
      },
      {
        "name": "asChild",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      }
    ]
  },
  "CommandPaletteSurface": {
    "file": "src/registry/syncai/ui/command-palette.tsx",
    "props": [
      {
        "name": "groups",
        "type": "CommandPaletteGroupData[]",
        "required": true,
        "default": null,
        "description": null
      },
      {
        "name": "placeholder",
        "type": "string",
        "required": false,
        "default": "\"輸入指令或搜尋…\"",
        "description": null
      },
      {
        "name": "searchShortcut",
        "type": "string | null",
        "required": false,
        "default": "\"⌘K\"",
        "description": "Static hint chip at the right of the search row. Pass `null` to hide."
      },
      {
        "name": "emptyMessage",
        "type": "string",
        "required": false,
        "default": "\"沒有找到符合的指令\"",
        "description": null
      },
      {
        "name": "showFooter",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": null
      },
      {
        "name": "listMaxHeight",
        "type": "number",
        "required": false,
        "default": null,
        "description": "Caps the list and lets it scroll — 320 is what 870:12575 draws."
      },
      {
        "name": "defaultActiveValue",
        "type": "string",
        "required": false,
        "default": null,
        "description": "Row highlighted before the keyboard has moved. Defaults to the first."
      },
      {
        "name": "onRun",
        "type": "((item: CommandPaletteItemData) => void)",
        "required": false,
        "default": null,
        "description": "Called after an item runs, e.g. to close the dialog around the surface."
      }
    ]
  },
  "CommandPaletteContent": {
    "file": "src/registry/syncai/ui/command-palette.tsx",
    "props": [
      {
        "name": "groups",
        "type": "CommandPaletteGroupData[]",
        "required": true,
        "default": null,
        "description": null
      },
      {
        "name": "container",
        "type": "HTMLElement | null",
        "required": false,
        "default": null,
        "description": "Portal mount node (defaults to `document.body`)."
      },
      {
        "name": "overlayClassName",
        "type": "string",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "title",
        "type": "string",
        "required": false,
        "default": "\"Command Palette\"",
        "description": null
      },
      {
        "name": "asChild",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "forceMount",
        "type": "true",
        "required": false,
        "default": null,
        "description": "Used to force mounting when more control is needed. Useful when controlling animation with React animation libraries."
      },
      {
        "name": "deferPointerDownOutside",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": "When `true`, a `'pointerdown'` event outside of the layered element will wait for the interaction's click event before dispatching, allowing third-party code to stop propagation of later events and cancel dismissal."
      },
      {
        "name": "onEscapeKeyDown",
        "type": "((event: KeyboardEvent) => void)",
        "required": false,
        "default": null,
        "description": "Event handler called when the escape key is down. Can be prevented."
      },
      {
        "name": "onPointerDownOutside",
        "type": "((event: PointerDownOutsideEvent) => void)",
        "required": false,
        "default": null,
        "description": "Event handler called when the a `pointerdown` event happens outside of the `DismissableLayer`. Can be prevented."
      },
      {
        "name": "onFocusOutside",
        "type": "((event: FocusOutsideEvent) => void)",
        "required": false,
        "default": null,
        "description": "Event handler called when the focus moves outside of the `DismissableLayer`. Can be prevented."
      },
      {
        "name": "onInteractOutside",
        "type": "((event: PointerDownOutsideEvent | FocusOutsideEvent) => void)",
        "required": false,
        "default": null,
        "description": "Event handler called when an interaction happens outside the `DismissableLayer`. Specifically, when a `pointerdown` event happens outside or focus moves outside of it. Can be prevented."
      },
      {
        "name": "onOpenAutoFocus",
        "type": "((event: Event) => void)",
        "required": false,
        "default": null,
        "description": "Event handler called when auto-focusing on open. Can be prevented."
      },
      {
        "name": "onCloseAutoFocus",
        "type": "((event: Event) => void)",
        "required": false,
        "default": null,
        "description": "Event handler called when auto-focusing on close. Can be prevented."
      },
      {
        "name": "placeholder",
        "type": "string",
        "required": false,
        "default": "\"輸入指令或搜尋…\"",
        "description": null
      },
      {
        "name": "searchShortcut",
        "type": "string | null",
        "required": false,
        "default": "\"⌘K\"",
        "description": "Static hint chip at the right of the search row. Pass `null` to hide."
      },
      {
        "name": "emptyMessage",
        "type": "string",
        "required": false,
        "default": "\"沒有找到符合的指令\"",
        "description": null
      },
      {
        "name": "showFooter",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": null
      },
      {
        "name": "listMaxHeight",
        "type": "number",
        "required": false,
        "default": "320",
        "description": "Caps the list and lets it scroll — 320 is what 870:12575 draws."
      },
      {
        "name": "defaultActiveValue",
        "type": "string",
        "required": false,
        "default": null,
        "description": "Row highlighted before the keyboard has moved. Defaults to the first."
      }
    ]
  },
  "DataGrid": {
    "file": "src/registry/syncai/ui/data-grid.tsx",
    "props": [
      {
        "name": "columns",
        "type": "DataGridColumn<TData>[]",
        "required": true,
        "default": null,
        "description": null
      },
      {
        "name": "data",
        "type": "TData[]",
        "required": true,
        "default": null,
        "description": null
      },
      {
        "name": "getRowId",
        "type": "(row: TData) => string",
        "required": true,
        "default": null,
        "description": null
      },
      {
        "name": "containerClassName",
        "type": "string",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "portalContainer",
        "type": "HTMLElement | null",
        "required": false,
        "default": null,
        "description": "Portal mount node for the page-size menu. Radix portals it to document.body, which escapes a `.dark` scope — pass a node inside that scope and the menu keeps the palette its trigger is in."
      },
      {
        "name": "selectable",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Adds a checkbox column with a header select-all control."
      },
      {
        "name": "defaultSelectedIds",
        "type": "string[]",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "onSelectedIdsChange",
        "type": "((ids: string[]) => void)",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "reorderable",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Adds a leading drag-handle column for manual row reordering (\"Column Management\")."
      },
      {
        "name": "rowActions",
        "type": "((row: TData) => ReactNode)",
        "required": false,
        "default": null,
        "description": "Renders a trailing \"Actions\" column (typically a row-menu button)."
      },
      {
        "name": "rowActionsLabel",
        "type": "ReactNode",
        "required": false,
        "default": "\"Actions\"",
        "description": "The trailing column's own header. English by default, so a grid whose other headers are written in another language can say so."
      },
      {
        "name": "searchPlaceholder",
        "type": "string",
        "required": false,
        "default": "\"輸入關鍵字...\"",
        "description": null
      },
      {
        "name": "onSearchChange",
        "type": "((value: string) => void)",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "toolbarActions",
        "type": "DataGridAction[]",
        "required": false,
        "default": null,
        "description": "Default toolbar — search box + these action buttons."
      },
      {
        "name": "contextualActions",
        "type": "DataGridAction[]",
        "required": false,
        "default": null,
        "description": "Replaces the default toolbar with a selection-count bar + these actions once rows are selected."
      },
      {
        "name": "hideToolbar",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": null
      },
      {
        "name": "hidePagination",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": null
      },
      {
        "name": "pageSize",
        "type": "number",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "pageSizeOptions",
        "type": "number[]",
        "required": false,
        "default": "[4, 8, 12]",
        "description": null
      },
      {
        "name": "pageSizeSuffix",
        "type": "string",
        "required": false,
        "default": null,
        "description": "When set, the page-size control reads \"{n} items\" instead of a bare number."
      },
      {
        "name": "emptyMessage",
        "type": "string",
        "required": false,
        "default": "\"沒有符合條件的資料\"",
        "description": null
      }
    ]
  },
  "DatePicker": {
    "file": "src/registry/syncai/ui/date-picker.tsx",
    "props": [
      {
        "name": "value",
        "type": "Date",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "defaultValue",
        "type": "Date",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "onChange",
        "type": "((date: Date | undefined) => void)",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "placeholder",
        "type": "string",
        "required": false,
        "default": "\"Select date...\"",
        "description": null
      },
      {
        "name": "open",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": "Controlled popover open state."
      },
      {
        "name": "defaultOpen",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Uncontrolled initial popover open state."
      },
      {
        "name": "onOpenChange",
        "type": "((open: boolean) => void)",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "avoidCollisions",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": "Passed through to the popover: set false to keep it on `side` even when that overflows the viewport. Useful when the surrounding layout reserves the popover's space and a flip would leave that reservation empty."
      },
      {
        "name": "container",
        "type": "HTMLElement | null",
        "required": false,
        "default": null,
        "description": "Portal mount node for the popover content (defaults to `document.body`)."
      }
    ]
  },
  "DateRangePicker": {
    "file": "src/registry/syncai/ui/date-picker.tsx",
    "props": [
      {
        "name": "value",
        "type": "DateRange",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "defaultValue",
        "type": "DateRange",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "onChange",
        "type": "((range: DateRange | undefined) => void)",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "closeDelay",
        "type": "number",
        "required": false,
        "default": "700",
        "description": "How long the completed range stays visible before the popover closes."
      },
      {
        "name": "placeholder",
        "type": "string",
        "required": false,
        "default": "\"Select date range...\"",
        "description": null
      },
      {
        "name": "open",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": "Controlled popover open state."
      },
      {
        "name": "defaultOpen",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Uncontrolled initial popover open state."
      },
      {
        "name": "onOpenChange",
        "type": "((open: boolean) => void)",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "avoidCollisions",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": "Passed through to the popover: set false to keep it on `side` even when that overflows the viewport. Useful when the surrounding layout reserves the popover's space and a flip would leave that reservation empty."
      },
      {
        "name": "container",
        "type": "HTMLElement | null",
        "required": false,
        "default": null,
        "description": "Portal mount node for the popover content (defaults to `document.body`)."
      },
      {
        "name": "align",
        "type": "\"center\" | \"start\" | \"end\"",
        "required": false,
        "default": "\"start\"",
        "description": "日曆相對於欄位的對齊。預設 start（檔案畫的樣子）；兩個月的日曆有 722 寬， 欄位只有 320，所以呼叫端如果是把欄位置中擺的，center 才不會讓日曆整片往 右邊長出去。"
      }
    ]
  },
  "DescriptionList": {
    "file": "src/registry/syncai/ui/description-list.tsx",
    "props": [
      {
        "name": "variant",
        "type": "\"grid\" | \"horizontal\" | \"vertical\" | null",
        "required": false,
        "default": "\"horizontal\"",
        "description": null
      }
    ]
  },
  "DescriptionItem": {
    "file": "src/registry/syncai/ui/description-list.tsx",
    "props": [
      {
        "name": "variant",
        "type": "\"grid\" | \"horizontal\" | \"vertical\" | null",
        "required": false,
        "default": "\"horizontal\"",
        "description": null
      }
    ]
  },
  "Dialog": {
    "file": "src/registry/syncai/ui/dialog.tsx",
    "props": [
      {
        "name": "open",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "defaultOpen",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "onOpenChange",
        "type": "((open: boolean) => void)",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "modal",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      }
    ]
  },
  "DialogTrigger": {
    "file": "src/registry/syncai/ui/dialog.tsx",
    "props": [
      {
        "name": "asChild",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      }
    ]
  },
  "DialogPortal": {
    "file": "src/registry/syncai/ui/dialog.tsx",
    "props": [
      {
        "name": "container",
        "type": "Element | DocumentFragment | null",
        "required": false,
        "default": null,
        "description": "Specify a container element to portal the content into."
      },
      {
        "name": "forceMount",
        "type": "true",
        "required": false,
        "default": null,
        "description": "Used to force mounting when more control is needed. Useful when controlling animation with React animation libraries."
      }
    ]
  },
  "DialogClose": {
    "file": "src/registry/syncai/ui/dialog.tsx",
    "props": [
      {
        "name": "asChild",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      }
    ]
  },
  "DialogOverlay": {
    "file": "src/registry/syncai/ui/dialog.tsx",
    "props": [
      {
        "name": "forceMount",
        "type": "true",
        "required": false,
        "default": null,
        "description": "Used to force mounting when more control is needed. Useful when controlling animation with React animation libraries."
      },
      {
        "name": "asChild",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      }
    ]
  },
  "DialogSurface": {
    "file": "src/registry/syncai/ui/dialog.tsx",
    "props": [
      {
        "name": "standalone",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Wraps the surface in a dialog root of its own, so DialogTitle, DialogDescription and DialogClose work in a surface that is not inside a real dialog — they are Radix parts and throw without that context. `DialogContent` leaves this off: it already has a root, and a second one would swallow the close."
      },
      {
        "name": "size",
        "type": "\"sm\" | \"lg\" | \"default\" | null",
        "required": false,
        "default": "\"default\"",
        "description": null
      }
    ]
  },
  "DialogContent": {
    "file": "src/registry/syncai/ui/dialog.tsx",
    "props": [
      {
        "name": "container",
        "type": "HTMLElement | null",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "showClose",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": null
      },
      {
        "name": "overlayClassName",
        "type": "string",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "forceMount",
        "type": "true",
        "required": false,
        "default": null,
        "description": "Used to force mounting when more control is needed. Useful when controlling animation with React animation libraries."
      },
      {
        "name": "asChild",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "deferPointerDownOutside",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": "When `true`, a `'pointerdown'` event outside of the layered element will wait for the interaction's click event before dispatching, allowing third-party code to stop propagation of later events and cancel dismissal."
      },
      {
        "name": "onEscapeKeyDown",
        "type": "((event: KeyboardEvent) => void)",
        "required": false,
        "default": null,
        "description": "Event handler called when the escape key is down. Can be prevented."
      },
      {
        "name": "onPointerDownOutside",
        "type": "((event: PointerDownOutsideEvent) => void)",
        "required": false,
        "default": null,
        "description": "Event handler called when the a `pointerdown` event happens outside of the `DismissableLayer`. Can be prevented."
      },
      {
        "name": "onFocusOutside",
        "type": "((event: FocusOutsideEvent) => void)",
        "required": false,
        "default": null,
        "description": "Event handler called when the focus moves outside of the `DismissableLayer`. Can be prevented."
      },
      {
        "name": "onInteractOutside",
        "type": "((event: PointerDownOutsideEvent | FocusOutsideEvent) => void)",
        "required": false,
        "default": null,
        "description": "Event handler called when an interaction happens outside the `DismissableLayer`. Specifically, when a `pointerdown` event happens outside or focus moves outside of it. Can be prevented."
      },
      {
        "name": "onOpenAutoFocus",
        "type": "((event: Event) => void)",
        "required": false,
        "default": null,
        "description": "Event handler called when auto-focusing on open. Can be prevented."
      },
      {
        "name": "onCloseAutoFocus",
        "type": "((event: Event) => void)",
        "required": false,
        "default": null,
        "description": "Event handler called when auto-focusing on close. Can be prevented."
      },
      {
        "name": "size",
        "type": "\"sm\" | \"lg\" | \"default\" | null",
        "required": false,
        "default": "\"default\"",
        "description": null
      }
    ]
  },
  "DialogCloseButton": {
    "file": "src/registry/syncai/ui/dialog.tsx",
    "props": [
      {
        "name": "asChild",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      }
    ]
  },
  "DialogFooter": {
    "file": "src/registry/syncai/ui/dialog.tsx",
    "props": [
      {
        "name": "divider",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "293:4347 — a form's footer is fenced off by a rule and sits 25 below it; an alert's (293:4319) is neither, just 8 of air under the body. The rule carries the wider gap with it, since the two always travel together."
      }
    ]
  },
  "DialogTitle": {
    "file": "src/registry/syncai/ui/dialog.tsx",
    "props": [
      {
        "name": "asChild",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      }
    ]
  },
  "DialogDescription": {
    "file": "src/registry/syncai/ui/dialog.tsx",
    "props": [
      {
        "name": "asChild",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      }
    ]
  },
  "Divider": {
    "file": "src/registry/syncai/ui/divider.tsx",
    "props": [
      {
        "name": "decorative",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": "Purely visual (default) vs. a semantic separator exposed to assistive tech."
      },
      {
        "name": "orientation",
        "type": "\"horizontal\" | \"vertical\"",
        "required": false,
        "default": "\"horizontal\"",
        "description": "Line orientation. Defaults to horizontal."
      },
      {
        "name": "align",
        "type": "\"center\" | \"start\" | \"end\"",
        "required": false,
        "default": "\"center\"",
        "description": "Label alignment for the \"with text\" variant. Ignored when there are no children."
      },
      {
        "name": "asChild",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "weight",
        "type": "\"sm\" | \"md\" | \"lg\" | null",
        "required": false,
        "default": "\"sm\"",
        "description": null
      }
    ]
  },
  "Drawer": {
    "file": "src/registry/syncai/ui/drawer.tsx",
    "props": [
      {
        "name": "open",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "defaultOpen",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "onOpenChange",
        "type": "((open: boolean) => void)",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "modal",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      }
    ]
  },
  "DrawerTrigger": {
    "file": "src/registry/syncai/ui/drawer.tsx",
    "props": [
      {
        "name": "asChild",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      }
    ]
  },
  "DrawerPortal": {
    "file": "src/registry/syncai/ui/drawer.tsx",
    "props": [
      {
        "name": "container",
        "type": "Element | DocumentFragment | null",
        "required": false,
        "default": null,
        "description": "Specify a container element to portal the content into."
      },
      {
        "name": "forceMount",
        "type": "true",
        "required": false,
        "default": null,
        "description": "Used to force mounting when more control is needed. Useful when controlling animation with React animation libraries."
      }
    ]
  },
  "DrawerClose": {
    "file": "src/registry/syncai/ui/drawer.tsx",
    "props": [
      {
        "name": "asChild",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      }
    ]
  },
  "DrawerOverlay": {
    "file": "src/registry/syncai/ui/drawer.tsx",
    "props": [
      {
        "name": "forceMount",
        "type": "true",
        "required": false,
        "default": null,
        "description": "Used to force mounting when more control is needed. Useful when controlling animation with React animation libraries."
      },
      {
        "name": "asChild",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      }
    ]
  },
  "DrawerContent": {
    "file": "src/registry/syncai/ui/drawer.tsx",
    "props": [
      {
        "name": "container",
        "type": "HTMLElement | null",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "showClose",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": null
      },
      {
        "name": "overlayClassName",
        "type": "string",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "forceMount",
        "type": "true",
        "required": false,
        "default": null,
        "description": "Used to force mounting when more control is needed. Useful when controlling animation with React animation libraries."
      },
      {
        "name": "asChild",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "deferPointerDownOutside",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": "When `true`, a `'pointerdown'` event outside of the layered element will wait for the interaction's click event before dispatching, allowing third-party code to stop propagation of later events and cancel dismissal."
      },
      {
        "name": "onEscapeKeyDown",
        "type": "((event: KeyboardEvent) => void)",
        "required": false,
        "default": null,
        "description": "Event handler called when the escape key is down. Can be prevented."
      },
      {
        "name": "onPointerDownOutside",
        "type": "((event: PointerDownOutsideEvent) => void)",
        "required": false,
        "default": null,
        "description": "Event handler called when the a `pointerdown` event happens outside of the `DismissableLayer`. Can be prevented."
      },
      {
        "name": "onFocusOutside",
        "type": "((event: FocusOutsideEvent) => void)",
        "required": false,
        "default": null,
        "description": "Event handler called when the focus moves outside of the `DismissableLayer`. Can be prevented."
      },
      {
        "name": "onInteractOutside",
        "type": "((event: PointerDownOutsideEvent | FocusOutsideEvent) => void)",
        "required": false,
        "default": null,
        "description": "Event handler called when an interaction happens outside the `DismissableLayer`. Specifically, when a `pointerdown` event happens outside or focus moves outside of it. Can be prevented."
      },
      {
        "name": "onOpenAutoFocus",
        "type": "((event: Event) => void)",
        "required": false,
        "default": null,
        "description": "Event handler called when auto-focusing on open. Can be prevented."
      },
      {
        "name": "onCloseAutoFocus",
        "type": "((event: Event) => void)",
        "required": false,
        "default": null,
        "description": "Event handler called when auto-focusing on close. Can be prevented."
      },
      {
        "name": "size",
        "type": "\"sm\" | \"lg\" | \"default\" | null",
        "required": false,
        "default": "\"default\"",
        "description": null
      },
      {
        "name": "side",
        "type": "\"top\" | \"bottom\" | \"left\" | \"right\" | null",
        "required": false,
        "default": "\"right\"",
        "description": null
      }
    ]
  },
  "DrawerCloseButton": {
    "file": "src/registry/syncai/ui/drawer.tsx",
    "props": [
      {
        "name": "asChild",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      }
    ]
  },
  "DrawerTitle": {
    "file": "src/registry/syncai/ui/drawer.tsx",
    "props": [
      {
        "name": "asChild",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      }
    ]
  },
  "DrawerDescription": {
    "file": "src/registry/syncai/ui/drawer.tsx",
    "props": [
      {
        "name": "asChild",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      }
    ]
  },
  "DropdownMenu": {
    "file": "src/registry/syncai/ui/dropdown-menu.tsx",
    "props": [
      {
        "name": "dir",
        "type": "Direction",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "open",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "defaultOpen",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "onOpenChange",
        "type": "((open: boolean) => void)",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "modal",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      }
    ]
  },
  "DropdownMenuPortal": {
    "file": "src/registry/syncai/ui/dropdown-menu.tsx",
    "props": [
      {
        "name": "container",
        "type": "Element | DocumentFragment | null",
        "required": false,
        "default": null,
        "description": "Specify a container element to portal the content into."
      },
      {
        "name": "forceMount",
        "type": "true",
        "required": false,
        "default": null,
        "description": "Used to force mounting when more control is needed. Useful when controlling animation with React animation libraries."
      }
    ]
  },
  "DropdownMenuTrigger": {
    "file": "src/registry/syncai/ui/dropdown-menu.tsx",
    "props": [
      {
        "name": "asChild",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      }
    ]
  },
  "DropdownMenuGroup": {
    "file": "src/registry/syncai/ui/dropdown-menu.tsx",
    "props": [
      {
        "name": "asChild",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      }
    ]
  },
  "DropdownMenuContent": {
    "file": "src/registry/syncai/ui/dropdown-menu.tsx",
    "props": [
      {
        "name": "asChild",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "forceMount",
        "type": "true",
        "required": false,
        "default": null,
        "description": "Used to force mounting when more control is needed. Useful when controlling animation with React animation libraries."
      },
      {
        "name": "onEscapeKeyDown",
        "type": "((event: KeyboardEvent) => void)",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "onPointerDownOutside",
        "type": "((event: PointerDownOutsideEvent) => void)",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "onFocusOutside",
        "type": "((event: FocusOutsideEvent) => void)",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "onInteractOutside",
        "type": "((event: PointerDownOutsideEvent | FocusOutsideEvent) => void)",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "onCloseAutoFocus",
        "type": "((event: Event) => void)",
        "required": false,
        "default": null,
        "description": "Event handler called when auto-focusing on close. Can be prevented."
      },
      {
        "name": "loop",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": "Whether keyboard navigation should loop around"
      },
      {
        "name": "side",
        "type": "\"top\" | \"bottom\" | \"left\" | \"right\"",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "sideOffset",
        "type": "number",
        "required": false,
        "default": "4",
        "description": null
      },
      {
        "name": "align",
        "type": "\"center\" | \"start\" | \"end\"",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "alignOffset",
        "type": "number",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "arrowPadding",
        "type": "number",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "avoidCollisions",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "collisionBoundary",
        "type": "Boundary | Boundary[]",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "collisionPadding",
        "type": "number | Partial<Record<\"top\" | \"bottom\" | \"left\" | \"right\", number>>",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "sticky",
        "type": "\"partial\" | \"always\"",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "hideWhenDetached",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "updatePositionStrategy",
        "type": "\"always\" | \"optimized\"",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "container",
        "type": "HTMLElement | null",
        "required": false,
        "default": null,
        "description": null
      }
    ]
  },
  "DropdownMenuItem": {
    "file": "src/registry/syncai/ui/dropdown-menu.tsx",
    "props": [
      {
        "name": "onSelect",
        "type": "((event: Event) => void)",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "asChild",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "disabled",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "textValue",
        "type": "string",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "inset",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "variant",
        "type": "\"default\" | \"destructive\"",
        "required": false,
        "default": "\"default\"",
        "description": null
      }
    ]
  },
  "DropdownMenuCheckboxItem": {
    "file": "src/registry/syncai/ui/dropdown-menu.tsx",
    "props": [
      {
        "name": "onSelect",
        "type": "((event: Event) => void)",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "asChild",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "disabled",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "checked",
        "type": "CheckedState",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "textValue",
        "type": "string",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "onCheckedChange",
        "type": "((checked: boolean) => void)",
        "required": false,
        "default": null,
        "description": null
      }
    ]
  },
  "DropdownMenuRadioGroup": {
    "file": "src/registry/syncai/ui/dropdown-menu.tsx",
    "props": [
      {
        "name": "asChild",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "value",
        "type": "string",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "onValueChange",
        "type": "((value: string) => void)",
        "required": false,
        "default": null,
        "description": null
      }
    ]
  },
  "DropdownMenuRadioItem": {
    "file": "src/registry/syncai/ui/dropdown-menu.tsx",
    "props": [
      {
        "name": "value",
        "type": "string",
        "required": true,
        "default": null,
        "description": null
      },
      {
        "name": "onSelect",
        "type": "((event: Event) => void)",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "asChild",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "disabled",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "textValue",
        "type": "string",
        "required": false,
        "default": null,
        "description": null
      }
    ]
  },
  "DropdownMenuLabel": {
    "file": "src/registry/syncai/ui/dropdown-menu.tsx",
    "props": [
      {
        "name": "asChild",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "inset",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      }
    ]
  },
  "DropdownMenuSeparator": {
    "file": "src/registry/syncai/ui/dropdown-menu.tsx",
    "props": [
      {
        "name": "asChild",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      }
    ]
  },
  "DropdownMenuSub": {
    "file": "src/registry/syncai/ui/dropdown-menu.tsx",
    "props": [
      {
        "name": "open",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "defaultOpen",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "onOpenChange",
        "type": "((open: boolean) => void)",
        "required": false,
        "default": null,
        "description": null
      }
    ]
  },
  "DropdownMenuSubTrigger": {
    "file": "src/registry/syncai/ui/dropdown-menu.tsx",
    "props": [
      {
        "name": "asChild",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "disabled",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "textValue",
        "type": "string",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "inset",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      }
    ]
  },
  "DropdownMenuSubContent": {
    "file": "src/registry/syncai/ui/dropdown-menu.tsx",
    "props": [
      {
        "name": "asChild",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "forceMount",
        "type": "true",
        "required": false,
        "default": null,
        "description": "Used to force mounting when more control is needed. Useful when controlling animation with React animation libraries."
      },
      {
        "name": "onEscapeKeyDown",
        "type": "((event: KeyboardEvent) => void)",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "onPointerDownOutside",
        "type": "((event: PointerDownOutsideEvent) => void)",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "onFocusOutside",
        "type": "((event: FocusOutsideEvent) => void)",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "onInteractOutside",
        "type": "((event: PointerDownOutsideEvent | FocusOutsideEvent) => void)",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "loop",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": "Whether keyboard navigation should loop around"
      },
      {
        "name": "sideOffset",
        "type": "number",
        "required": false,
        "default": "14",
        "description": null
      },
      {
        "name": "align",
        "type": "AlignSubContent",
        "required": false,
        "default": null,
        "description": "Controls the direction the subcontent appears from its anchor menu item Default: start"
      },
      {
        "name": "alignOffset",
        "type": "number",
        "required": false,
        "default": "8",
        "description": null
      },
      {
        "name": "arrowPadding",
        "type": "number",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "avoidCollisions",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "collisionBoundary",
        "type": "Boundary | Boundary[]",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "collisionPadding",
        "type": "number | Partial<Record<\"top\" | \"bottom\" | \"left\" | \"right\", number>>",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "sticky",
        "type": "\"partial\" | \"always\"",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "hideWhenDetached",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "updatePositionStrategy",
        "type": "\"always\" | \"optimized\"",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "container",
        "type": "HTMLElement | null",
        "required": false,
        "default": null,
        "description": null
      }
    ]
  },
  "EmptyState": {
    "file": "src/registry/syncai/ui/empty-state.tsx",
    "props": [
      {
        "name": "title",
        "type": "ReactNode",
        "required": true,
        "default": null,
        "description": null
      },
      {
        "name": "variant",
        "type": "EmptyStateVariant",
        "required": false,
        "default": "\"no-data\"",
        "description": "Semantic scenario — also selects the default icon + chip tone."
      },
      {
        "name": "icon",
        "type": "ReactNode",
        "required": false,
        "default": null,
        "description": "Overrides the variant's default icon (e.g. a lucide element or custom illustration)."
      },
      {
        "name": "description",
        "type": "ReactNode",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "actions",
        "type": "ReactNode",
        "required": false,
        "default": null,
        "description": "Primary/secondary action button(s) rendered below the description."
      },
      {
        "name": "size",
        "type": "\"sm\" | \"md\" | \"lg\" | null",
        "required": false,
        "default": "\"lg\"",
        "description": null
      },
      {
        "name": "orientation",
        "type": "\"stacked\" | \"inline\" | null",
        "required": false,
        "default": null,
        "description": null
      }
    ]
  },
  "Field": {
    "file": "src/registry/syncai/ui/field.tsx",
    "props": [
      {
        "name": "id",
        "type": "string",
        "required": true,
        "default": null,
        "description": "The control's id; the message underneath takes `${id}-help`."
      },
      {
        "name": "label",
        "type": "ReactNode",
        "required": false,
        "default": null,
        "description": "Rendered above the control. Pass an empty string for a field whose label lives somewhere else (a settings row, say) and keep the aria wiring."
      },
      {
        "name": "hint",
        "type": "ReactNode",
        "required": false,
        "default": null,
        "description": "One line under the control, replaced by `error` when there is one."
      },
      {
        "name": "error",
        "type": "ReactNode",
        "required": false,
        "default": null,
        "description": "Marks the control invalid and replaces the hint."
      },
      {
        "name": "required",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": "Adds the required mark after the label."
      }
    ]
  },
  "FileUpload": {
    "file": "src/registry/syncai/ui/file-upload.tsx",
    "props": [
      {
        "name": "accept",
        "type": "string",
        "required": false,
        "default": null,
        "description": "Comma-separated MIME types / extensions accepted by the native file input."
      },
      {
        "name": "multiple",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": "Allow selecting/dropping more than one file at a time."
      },
      {
        "name": "disabled",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "label",
        "type": "string",
        "required": false,
        "default": "\"Click to upload or drag and drop\"",
        "description": "Primary dropzone label, e.g. \"Click to upload or drag and drop\"."
      },
      {
        "name": "hint",
        "type": "string",
        "required": false,
        "default": "\"SVG, PNG, JPG or GIF (max. 800x400px)\"",
        "description": "Secondary hint below the label, e.g. accepted formats + max size."
      },
      {
        "name": "onFilesSelected",
        "type": "((files: File[]) => void)",
        "required": false,
        "default": null,
        "description": "Fires with the raw `File[]` whenever new files are accepted."
      },
      {
        "name": "simulateUpload",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": "Render a fake progress → success/error transition for demo purposes."
      }
    ]
  },
  "FileUploadButton": {
    "file": "src/registry/syncai/ui/file-upload.tsx",
    "props": [
      {
        "name": "asChild",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": "把樣式套到唯一的子元素上，而不是自己渲染一個 <button> —— 包 Link 或 a 的時候用。"
      },
      {
        "name": "variant",
        "type": "\"link\" | \"default\" | \"destructive\" | \"secondary\" | \"ghost\" | null",
        "required": false,
        "default": null,
        "description": "這顆按鈕在畫面上的份量。一個區塊裡只該有一顆 default。"
      },
      {
        "name": "size",
        "type": "\"sm\" | \"lg\" | \"default\" | \"icon\" | null",
        "required": false,
        "default": null,
        "description": "高度與左右內距。icon 是正方形，給只有圖示沒有文字的按鈕。"
      },
      {
        "name": "loading",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": "換成旋轉圖示並擋下點擊。按鈕本身不會變 disabled，所以仍然聚焦得到、讀得出來。"
      },
      {
        "name": "multiple",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": "Allow selecting/dropping more than one file at a time."
      },
      {
        "name": "accept",
        "type": "string",
        "required": false,
        "default": null,
        "description": "Comma-separated MIME types / extensions accepted by the native file input."
      },
      {
        "name": "onFilesSelected",
        "type": "((files: File[]) => void)",
        "required": false,
        "default": null,
        "description": "Fires with the raw `File[]` whenever new files are accepted."
      }
    ]
  },
  "Input": {
    "file": "src/registry/syncai/ui/input.tsx",
    "props": [
      {
        "name": "inputSize",
        "type": "\"sm\" | \"lg\" | \"default\" | null",
        "required": false,
        "default": "\"default\"",
        "description": null
      }
    ]
  },
  "List": {
    "file": "src/registry/syncai/ui/list.tsx",
    "props": [
      {
        "name": "variant",
        "type": "\"divided\" | \"card\" | null",
        "required": false,
        "default": "\"divided\"",
        "description": null
      }
    ]
  },
  "ListItem": {
    "file": "src/registry/syncai/ui/list.tsx",
    "props": [
      {
        "name": "interactive",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Gives the row its hover and press treatment; with `onClick`, also makes it keyboard-actionable."
      },
      {
        "name": "selected",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Holds the pressed treatment as the row's resting state — the current/checked item."
      },
      {
        "name": "onClick",
        "type": "MouseEventHandler<HTMLLIElement>",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "variant",
        "type": "\"divided\" | \"card\" | null",
        "required": false,
        "default": "\"divided\"",
        "description": null
      }
    ]
  },
  "SuccessMark": {
    "file": "src/registry/syncai/ui/loading-overlay.tsx",
    "props": [
      {
        "name": "drawn",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": null
      }
    ]
  },
  "LoadingOverlay": {
    "file": "src/registry/syncai/ui/loading-overlay.tsx",
    "props": [
      {
        "name": "open",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": "Whether the scrim and its card are on screen."
      },
      {
        "name": "state",
        "type": "LoadingOverlayState",
        "required": false,
        "default": "\"loading\"",
        "description": "`loading` spins; `complete` ticks."
      },
      {
        "name": "label",
        "type": "ReactNode",
        "required": false,
        "default": "\"載入中...\"",
        "description": "Caption under the rings."
      },
      {
        "name": "completeLabel",
        "type": "ReactNode",
        "required": false,
        "default": "\"完成\"",
        "description": "Caption under the tick."
      },
      {
        "name": "container",
        "type": "HTMLElement | null",
        "required": false,
        "default": null,
        "description": "Portal mount node (defaults to `document.body`)."
      }
    ]
  },
  "MenuLabel": {
    "file": "src/registry/syncai/ui/menu.tsx",
    "props": [
      {
        "name": "inset",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      }
    ]
  },
  "MenuItem": {
    "file": "src/registry/syncai/ui/menu.tsx",
    "props": [
      {
        "name": "asChild",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": null
      },
      {
        "name": "inset",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "disabled",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "variant",
        "type": "\"default\" | \"destructive\"",
        "required": false,
        "default": "\"default\"",
        "description": null
      }
    ]
  },
  "MenuSub": {
    "file": "src/registry/syncai/ui/menu.tsx",
    "props": [
      {
        "name": "open",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "defaultOpen",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": null
      },
      {
        "name": "onOpenChange",
        "type": "((open: boolean) => void)",
        "required": false,
        "default": null,
        "description": null
      }
    ]
  },
  "MenuSubTrigger": {
    "file": "src/registry/syncai/ui/menu.tsx",
    "props": [
      {
        "name": "inset",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      }
    ]
  },
  "PaginationLink": {
    "file": "src/registry/syncai/ui/pagination.tsx",
    "props": [
      {
        "name": "isActive",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      }
    ]
  },
  "PaginationPageSize": {
    "file": "src/registry/syncai/ui/pagination.tsx",
    "props": [
      {
        "name": "value",
        "type": "number",
        "required": true,
        "default": null,
        "description": "Rows shown per page."
      },
      {
        "name": "onValueChange",
        "type": "(value: number) => void",
        "required": true,
        "default": null,
        "description": null
      },
      {
        "name": "options",
        "type": "number[]",
        "required": false,
        "default": "[10, 20, 50]",
        "description": "Sizes to offer; defaults to the file's 10 / 20 / 50."
      },
      {
        "name": "suffix",
        "type": "string",
        "required": false,
        "default": "\"\"",
        "description": "Appended after the number in the trigger and the rows, e.g. \" 筆\"."
      },
      {
        "name": "label",
        "type": "ReactNode",
        "required": false,
        "default": "\"Rows Per Page\"",
        "description": null
      },
      {
        "name": "container",
        "type": "HTMLElement | null",
        "required": false,
        "default": null,
        "description": "Where to portal the menu — an element inside a scoped `.light`/`.dark` subtree, or the menu lands on document.body in the wrong palette."
      }
    ]
  },
  "Popover": {
    "file": "src/registry/syncai/ui/popover.tsx",
    "props": [
      {
        "name": "open",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "defaultOpen",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "onOpenChange",
        "type": "((open: boolean) => void)",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "modal",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      }
    ]
  },
  "PopoverTrigger": {
    "file": "src/registry/syncai/ui/popover.tsx",
    "props": [
      {
        "name": "asChild",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      }
    ]
  },
  "PopoverAnchor": {
    "file": "src/registry/syncai/ui/popover.tsx",
    "props": [
      {
        "name": "asChild",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "virtualRef",
        "type": "RefObject<Measurable>",
        "required": false,
        "default": null,
        "description": null
      }
    ]
  },
  "PopoverPortal": {
    "file": "src/registry/syncai/ui/popover.tsx",
    "props": [
      {
        "name": "container",
        "type": "Element | DocumentFragment | null",
        "required": false,
        "default": null,
        "description": "Specify a container element to portal the content into."
      },
      {
        "name": "forceMount",
        "type": "true",
        "required": false,
        "default": null,
        "description": "Used to force mounting when more control is needed. Useful when controlling animation with React animation libraries."
      }
    ]
  },
  "PopoverClose": {
    "file": "src/registry/syncai/ui/popover.tsx",
    "props": [
      {
        "name": "asChild",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      }
    ]
  },
  "PopoverContent": {
    "file": "src/registry/syncai/ui/popover.tsx",
    "props": [
      {
        "name": "container",
        "type": "HTMLElement | null",
        "required": false,
        "default": null,
        "description": "Portal mount node for the popover surface (defaults to `document.body`)."
      },
      {
        "name": "showArrow",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Renders a small triangle pointing back at the trigger."
      },
      {
        "name": "forceMount",
        "type": "true",
        "required": false,
        "default": null,
        "description": "Used to force mounting when more control is needed. Useful when controlling animation with React animation libraries."
      },
      {
        "name": "asChild",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "deferPointerDownOutside",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": "When `true`, a `'pointerdown'` event outside of the layered element will wait for the interaction's click event before dispatching, allowing third-party code to stop propagation of later events and cancel dismissal."
      },
      {
        "name": "onEscapeKeyDown",
        "type": "((event: KeyboardEvent) => void)",
        "required": false,
        "default": null,
        "description": "Event handler called when the escape key is down. Can be prevented."
      },
      {
        "name": "onPointerDownOutside",
        "type": "((event: PointerDownOutsideEvent) => void)",
        "required": false,
        "default": null,
        "description": "Event handler called when the a `pointerdown` event happens outside of the `DismissableLayer`. Can be prevented."
      },
      {
        "name": "onFocusOutside",
        "type": "((event: FocusOutsideEvent) => void)",
        "required": false,
        "default": null,
        "description": "Event handler called when the focus moves outside of the `DismissableLayer`. Can be prevented."
      },
      {
        "name": "onInteractOutside",
        "type": "((event: PointerDownOutsideEvent | FocusOutsideEvent) => void)",
        "required": false,
        "default": null,
        "description": "Event handler called when an interaction happens outside the `DismissableLayer`. Specifically, when a `pointerdown` event happens outside or focus moves outside of it. Can be prevented."
      },
      {
        "name": "onOpenAutoFocus",
        "type": "((event: Event) => void)",
        "required": false,
        "default": null,
        "description": "Event handler called when auto-focusing on open. Can be prevented."
      },
      {
        "name": "onCloseAutoFocus",
        "type": "((event: Event) => void)",
        "required": false,
        "default": null,
        "description": "Event handler called when auto-focusing on close. Can be prevented."
      },
      {
        "name": "side",
        "type": "\"top\" | \"bottom\" | \"left\" | \"right\"",
        "required": false,
        "default": "\"bottom\"",
        "description": null
      },
      {
        "name": "sideOffset",
        "type": "number",
        "required": false,
        "default": "8",
        "description": null
      },
      {
        "name": "align",
        "type": "\"center\" | \"start\" | \"end\"",
        "required": false,
        "default": "\"center\"",
        "description": null
      },
      {
        "name": "alignOffset",
        "type": "number",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "arrowPadding",
        "type": "number",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "avoidCollisions",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "collisionBoundary",
        "type": "Boundary | Boundary[]",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "collisionPadding",
        "type": "number | Partial<Record<\"top\" | \"bottom\" | \"left\" | \"right\", number>>",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "sticky",
        "type": "\"partial\" | \"always\"",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "hideWhenDetached",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "updatePositionStrategy",
        "type": "\"always\" | \"optimized\"",
        "required": false,
        "default": null,
        "description": null
      }
    ]
  },
  "PopoverItem": {
    "file": "src/registry/syncai/ui/popover.tsx",
    "props": [
      {
        "name": "destructive",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "active",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": "Marks the row as the selected one, the way MenuItem's `active` does."
      }
    ]
  },
  "Progress": {
    "file": "src/registry/syncai/ui/progress.tsx",
    "props": [
      {
        "name": "value",
        "type": "number | null",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "status",
        "type": "ProgressStatus",
        "required": false,
        "default": "\"default\"",
        "description": "Flat semantic fill instead of the brand gradient."
      },
      {
        "name": "glow",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Adds a soft outer glow to the fill (used for the \"in-progress\" emphasis size in the Figma spec)."
      },
      {
        "name": "asChild",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "max",
        "type": "number",
        "required": false,
        "default": "100",
        "description": null
      },
      {
        "name": "getValueLabel",
        "type": "((value: number, max: number) => string)",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "size",
        "type": "\"sm\" | \"md\" | \"lg\" | null",
        "required": false,
        "default": null,
        "description": null
      }
    ]
  },
  "CircularProgress": {
    "file": "src/registry/syncai/ui/progress.tsx",
    "props": [
      {
        "name": "value",
        "type": "number | null",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "max",
        "type": "number",
        "required": false,
        "default": "100",
        "description": null
      },
      {
        "name": "size",
        "type": "\"sm\" | \"md\" | \"lg\"",
        "required": false,
        "default": "\"md\"",
        "description": null
      },
      {
        "name": "status",
        "type": "ProgressStatus",
        "required": false,
        "default": "\"default\"",
        "description": null
      },
      {
        "name": "showLabel",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Centers a rounded percentage readout — only really legible at `size=\"lg\"`."
      },
      {
        "name": "caption",
        "type": "ReactNode",
        "required": false,
        "default": null,
        "description": "A caption under the readout (799:11636 puts \"使用率\" there). Needs `showLabel`."
      }
    ]
  },
  "RadioGroup": {
    "file": "src/registry/syncai/ui/radio-group.tsx",
    "props": [
      {
        "name": "name",
        "type": "string",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "required",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "disabled",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "dir",
        "type": "Direction",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "orientation",
        "type": "\"horizontal\" | \"vertical\"",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "loop",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "defaultValue",
        "type": "string",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "value",
        "type": "string | null",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "onValueChange",
        "type": "((value: string) => void)",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "asChild",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      }
    ]
  },
  "RadioGroupItem": {
    "file": "src/registry/syncai/ui/radio-group.tsx",
    "props": [
      {
        "name": "value",
        "type": "string",
        "required": true,
        "default": null,
        "description": null
      },
      {
        "name": "asChild",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "checked",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "required",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      }
    ]
  },
  "SearchInput": {
    "file": "src/registry/syncai/ui/search-input.tsx",
    "props": [
      {
        "name": "value",
        "type": "string",
        "required": true,
        "default": null,
        "description": null
      },
      {
        "name": "onValueChange",
        "type": "(value: string) => void",
        "required": true,
        "default": null,
        "description": null
      },
      {
        "name": "clearLabel",
        "type": "string",
        "required": false,
        "default": "\"清除搜尋\"",
        "description": "Accessible name for the clear button."
      },
      {
        "name": "inputSize",
        "type": "\"sm\" | \"lg\" | \"default\" | null",
        "required": false,
        "default": null,
        "description": null
      }
    ]
  },
  "Segmented": {
    "file": "src/registry/syncai/ui/segmented.tsx",
    "props": [
      {
        "name": "options",
        "type": "SegmentedOption[]",
        "required": true,
        "default": null,
        "description": null
      },
      {
        "name": "value",
        "type": "string",
        "required": false,
        "default": null,
        "description": "Controlled selection. Pair with `onValueChange`."
      },
      {
        "name": "defaultValue",
        "type": "string",
        "required": false,
        "default": null,
        "description": "Uncontrolled initial selection. Defaults to the first enabled option."
      },
      {
        "name": "onValueChange",
        "type": "((value: string) => void)",
        "required": false,
        "default": null,
        "description": null
      }
    ]
  },
  "Select": {
    "file": "src/registry/syncai/ui/select.tsx",
    "props": [
      {
        "name": "open",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "defaultOpen",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "onOpenChange",
        "type": "((open: boolean) => void)",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "dir",
        "type": "Direction",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "name",
        "type": "string",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "autoComplete",
        "type": "string",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "disabled",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "required",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "form",
        "type": "string",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "value",
        "type": "string",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "defaultValue",
        "type": "string",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "onValueChange",
        "type": "((value: string) => void)",
        "required": false,
        "default": null,
        "description": null
      }
    ]
  },
  "SelectGroup": {
    "file": "src/registry/syncai/ui/select.tsx",
    "props": [
      {
        "name": "asChild",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      }
    ]
  },
  "SelectValue": {
    "file": "src/registry/syncai/ui/select.tsx",
    "props": [
      {
        "name": "placeholder",
        "type": "ReactNode",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "asChild",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      }
    ]
  },
  "SelectTrigger": {
    "file": "src/registry/syncai/ui/select.tsx",
    "props": [
      {
        "name": "asChild",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "selectSize",
        "type": "\"sm\" | \"lg\" | \"default\" | null",
        "required": false,
        "default": "\"default\"",
        "description": null
      }
    ]
  },
  "SelectContent": {
    "file": "src/registry/syncai/ui/select.tsx",
    "props": [
      {
        "name": "forceMount",
        "type": "true",
        "required": false,
        "default": null,
        "description": "Used to force mounting when more control is needed. Useful when controlling animation with React animation libraries."
      },
      {
        "name": "onCloseAutoFocus",
        "type": "((event: Event) => void)",
        "required": false,
        "default": null,
        "description": "Event handler called when auto-focusing on close. Can be prevented."
      },
      {
        "name": "onEscapeKeyDown",
        "type": "((event: KeyboardEvent) => void)",
        "required": false,
        "default": null,
        "description": "Event handler called when the escape key is down. Can be prevented."
      },
      {
        "name": "onPointerDownOutside",
        "type": "((event: PointerDownOutsideEvent) => void)",
        "required": false,
        "default": null,
        "description": "Event handler called when the a `pointerdown` event happens outside of the `DismissableLayer`. Can be prevented."
      },
      {
        "name": "position",
        "type": "\"item-aligned\" | \"popper\"",
        "required": false,
        "default": "\"popper\"",
        "description": null
      },
      {
        "name": "asChild",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "side",
        "type": "\"top\" | \"bottom\" | \"left\" | \"right\"",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "sideOffset",
        "type": "number",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "align",
        "type": "\"center\" | \"start\" | \"end\"",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "alignOffset",
        "type": "number",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "arrowPadding",
        "type": "number",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "avoidCollisions",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "collisionBoundary",
        "type": "Boundary | Boundary[]",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "collisionPadding",
        "type": "number | Partial<Record<\"top\" | \"bottom\" | \"left\" | \"right\", number>>",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "sticky",
        "type": "\"partial\" | \"always\"",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "hideWhenDetached",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "updatePositionStrategy",
        "type": "\"always\" | \"optimized\"",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "container",
        "type": "HTMLElement | null",
        "required": false,
        "default": null,
        "description": "Portal mount node (defaults to `document.body`). Pass a node inside the surrounding scope when the panel must inherit it — a body-level portal escapes `.dark` and renders the light palette."
      }
    ]
  },
  "SelectLabel": {
    "file": "src/registry/syncai/ui/select.tsx",
    "props": [
      {
        "name": "asChild",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      }
    ]
  },
  "SelectItem": {
    "file": "src/registry/syncai/ui/select.tsx",
    "props": [
      {
        "name": "value",
        "type": "string",
        "required": true,
        "default": null,
        "description": null
      },
      {
        "name": "disabled",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "textValue",
        "type": "string",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "asChild",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      }
    ]
  },
  "SelectSeparator": {
    "file": "src/registry/syncai/ui/select.tsx",
    "props": [
      {
        "name": "asChild",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      }
    ]
  },
  "SelectScrollUpButton": {
    "file": "src/registry/syncai/ui/select.tsx",
    "props": [
      {
        "name": "asChild",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      }
    ]
  },
  "SelectScrollDownButton": {
    "file": "src/registry/syncai/ui/select.tsx",
    "props": [
      {
        "name": "asChild",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      }
    ]
  },
  "Sidebar": {
    "file": "src/registry/syncai/ui/sidebar.tsx",
    "props": [
      {
        "name": "collapsed",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Renders the icon-only \"rail\" state, hiding all labels and nested lists."
      }
    ]
  },
  "SidebarBrand": {
    "file": "src/registry/syncai/ui/sidebar.tsx",
    "props": [
      {
        "name": "title",
        "type": "ReactNode",
        "required": true,
        "default": null,
        "description": null
      },
      {
        "name": "version",
        "type": "ReactNode",
        "required": false,
        "default": null,
        "description": null
      }
    ]
  },
  "SidebarSection": {
    "file": "src/registry/syncai/ui/sidebar.tsx",
    "props": [
      {
        "name": "label",
        "type": "ReactNode",
        "required": false,
        "default": null,
        "description": null
      }
    ]
  },
  "SidebarGroup": {
    "file": "src/registry/syncai/ui/sidebar.tsx",
    "props": [
      {
        "name": "label",
        "type": "ReactNode",
        "required": true,
        "default": null,
        "description": null
      },
      {
        "name": "icon",
        "type": "ComponentType<{ className?: string | undefined; \"aria-hidden\"?: boolean | \"true\" | \"false\" | undefined; }>",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "active",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": "Marks this branch as the one holding the current page — or, with no children, marks the row itself as the current page."
      },
      {
        "name": "defaultOpen",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "asChild",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "把這一列交給 children 那個元素去渲染（框架的 Link，或一個 aria-disabled 的 span）。只有「沒有子項的扁平列」用得上 —— 跟 SidebarNestedItem 同一個約定。"
      }
    ]
  },
  "SidebarNestedItem": {
    "file": "src/registry/syncai/ui/sidebar.tsx",
    "props": [
      {
        "name": "active",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "asChild",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Hands the styles to the child — a framework's own Link, typically. 跟 TopBarLink 同一個約定。"
      }
    ]
  },
  "SidebarUser": {
    "file": "src/registry/syncai/ui/sidebar.tsx",
    "props": [
      {
        "name": "name",
        "type": "ReactNode",
        "required": true,
        "default": null,
        "description": null
      },
      {
        "name": "role",
        "type": "ReactNode",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "avatar",
        "type": "ReactNode",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "action",
        "type": "ReactNode",
        "required": false,
        "default": null,
        "description": "Trailing affordance, e.g. a `MoreVertical`-triggered account menu."
      }
    ]
  },
  "Slider": {
    "file": "src/registry/syncai/ui/slider.tsx",
    "props": [
      {
        "name": "name",
        "type": "string",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "disabled",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "orientation",
        "type": "\"horizontal\" | \"vertical\"",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "dir",
        "type": "Direction",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "min",
        "type": "number",
        "required": false,
        "default": "0",
        "description": null
      },
      {
        "name": "max",
        "type": "number",
        "required": false,
        "default": "100",
        "description": null
      },
      {
        "name": "step",
        "type": "number",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "minStepsBetweenThumbs",
        "type": "number",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "value",
        "type": "number[]",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "defaultValue",
        "type": "number[]",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "onValueChange",
        "type": "((value: number[]) => void)",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "onValueCommit",
        "type": "((value: number[]) => void)",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "inverted",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "form",
        "type": "string",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "asChild",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "size",
        "type": "SliderSize",
        "required": false,
        "default": "\"default\"",
        "description": null
      },
      {
        "name": "ticks",
        "type": "number",
        "required": false,
        "default": null,
        "description": "Renders the discrete tick rail the file draws 4px above the track."
      }
    ]
  },
  "Spinner": {
    "file": "src/registry/syncai/ui/spinner.tsx",
    "props": [
      {
        "name": "size",
        "type": "\"xs\" | \"sm\" | \"md\" | \"lg\" | \"xl\"",
        "required": false,
        "default": "\"md\"",
        "description": null
      },
      {
        "name": "tone",
        "type": "\"info\" | \"success\" | \"warning\" | \"error\" | \"primary\" | \"current\" | \"muted\" | \"on-brand\" | null",
        "required": false,
        "default": "\"primary\"",
        "description": null
      },
      {
        "name": "label",
        "type": "ReactNode",
        "required": false,
        "default": null,
        "description": "Visible caption rendered next to the ring (e.g. \"Uploading…\"). When omitted, `aria-label` (defaulting to \"Loading\") carries the accessible name instead — the ring itself is always `aria-hidden`."
      },
      {
        "name": "aria-label",
        "type": "string",
        "required": false,
        "default": null,
        "description": null
      }
    ]
  },
  "Statistic": {
    "file": "src/registry/syncai/ui/statistic.tsx",
    "props": [
      {
        "name": "variant",
        "type": "\"card\" | \"plain\" | \"gradient\" | null",
        "required": false,
        "default": "\"card\"",
        "description": null
      }
    ]
  },
  "StatisticValue": {
    "file": "src/registry/syncai/ui/statistic.tsx",
    "props": [
      {
        "name": "value",
        "type": "ReactNode",
        "required": true,
        "default": null,
        "description": null
      },
      {
        "name": "prefix",
        "type": "ReactNode",
        "required": false,
        "default": null,
        "description": "Rendered before the value, e.g. a currency symbol (\"$\")."
      },
      {
        "name": "suffix",
        "type": "ReactNode",
        "required": false,
        "default": null,
        "description": "Rendered after the value, e.g. a unit or percent sign (\"%\")."
      }
    ]
  },
  "StatisticTrend": {
    "file": "src/registry/syncai/ui/statistic.tsx",
    "props": [
      {
        "name": "value",
        "type": "string",
        "required": true,
        "default": null,
        "description": "The delta label, e.g. \"+12.5%\" — sign/formatting is the caller's responsibility."
      },
      {
        "name": "icon",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Shows the up/down arrow glyph alongside the value. Off by default (matches the Figma spec's plain solid pill)."
      },
      {
        "name": "direction",
        "type": "\"up\" | \"down\" | null",
        "required": false,
        "default": "\"up\"",
        "description": null
      }
    ]
  },
  "StatisticSparkline": {
    "file": "src/registry/syncai/ui/statistic.tsx",
    "props": [
      {
        "name": "data",
        "type": "number[]",
        "required": true,
        "default": null,
        "description": "Series of numeric samples rendered left-to-right as a mini line chart."
      }
    ]
  },
  "Stepper": {
    "file": "src/registry/syncai/ui/stepper.tsx",
    "props": [
      {
        "name": "orientation",
        "type": "StepperOrientation",
        "required": false,
        "default": "\"horizontal\"",
        "description": "Layout axis — cloned onto every direct StepperItem child."
      },
      {
        "name": "labelPlacement",
        "type": "\"beside\" | \"below\"",
        "required": false,
        "default": "\"beside\"",
        "description": "Where each item's label sits relative to its node in a horizontal flow. Cloned onto the children the same way."
      }
    ]
  },
  "StepperIndicator": {
    "file": "src/registry/syncai/ui/stepper.tsx",
    "props": [
      {
        "name": "status",
        "type": "StepperStatus",
        "required": true,
        "default": null,
        "description": null
      },
      {
        "name": "onClick",
        "type": "(() => void)",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "disabled",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "selected",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": "The step being looked at — the file's \"Selected\" interaction."
      }
    ]
  },
  "StepperConnector": {
    "file": "src/registry/syncai/ui/stepper.tsx",
    "props": [
      {
        "name": "orientation",
        "type": "\"inline\" | StepperOrientation",
        "required": false,
        "default": "\"horizontal\"",
        "description": "`inline` is the horizontal flow's label-beside form, where the line is a sibling filling what is left of the row rather than an overlay."
      }
    ]
  },
  "StepperItem": {
    "file": "src/registry/syncai/ui/stepper.tsx",
    "props": [
      {
        "name": "step",
        "type": "ReactNode",
        "required": true,
        "default": null,
        "description": "Step number (or custom node) shown for `current`/`upcoming` — ignored for `completed`/`error`, which render a glyph."
      },
      {
        "name": "status",
        "type": "StepperStatus",
        "required": false,
        "default": "\"upcoming\"",
        "description": "Node fill/border/glyph — where this step stands in the flow."
      },
      {
        "name": "onClick",
        "type": "(() => void)",
        "required": false,
        "default": null,
        "description": "Presence makes the indicator a real, focusable `<button>` (jump back to a completed step)."
      },
      {
        "name": "disabled",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "selected",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": "The step being looked at. Progress is `status`; this is which one has focus of attention, and the two move independently."
      },
      {
        "name": "orientation",
        "type": "StepperOrientation",
        "required": false,
        "default": "\"horizontal\"",
        "description": "Set automatically by the parent Stepper — not meant to be passed by hand."
      },
      {
        "name": "labelPlacement",
        "type": "\"beside\" | \"below\"",
        "required": false,
        "default": "\"beside\"",
        "description": "Where the label sits relative to the node in a horizontal flow. The file draws both: beside it in \"01. Horizontal\" (1032:11695) and under it in \"02. Vertical\" (1596:11888), which names the item's own axis rather than the flow's. Ignored when the flow itself is vertical."
      }
    ]
  },
  "Switch": {
    "file": "src/registry/syncai/ui/switch.tsx",
    "props": [
      {
        "name": "checked",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "defaultChecked",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "required",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "onCheckedChange",
        "type": "((checked: boolean) => void)",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "asChild",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      }
    ]
  },
  "Table": {
    "file": "src/registry/syncai/ui/table.tsx",
    "props": [
      {
        "name": "containerClassName",
        "type": "string",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "bordered",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Wraps the table in a rounded, bordered \"card\" shell (Figma's default table chrome)."
      }
    ]
  },
  "TableBody": {
    "file": "src/registry/syncai/ui/table.tsx",
    "props": [
      {
        "name": "striped",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Tints every other row for easier horizontal tracking across wide tables."
      }
    ]
  },
  "TableRow": {
    "file": "src/registry/syncai/ui/table.tsx",
    "props": [
      {
        "name": "selected",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": "Marks the row as selected (checkbox-driven multi-select), tinting its background."
      }
    ]
  },
  "TableHead": {
    "file": "src/registry/syncai/ui/table.tsx",
    "props": [
      {
        "name": "compact",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Shrinks header height for dense/compact table layouts."
      },
      {
        "name": "sortable",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Renders a clickable header with a sort affordance icon."
      },
      {
        "name": "sorted",
        "type": "SortDirection",
        "required": false,
        "default": "false",
        "description": "Current sort state — swaps the affordance for a directional arrow."
      },
      {
        "name": "onSort",
        "type": "(() => void)",
        "required": false,
        "default": null,
        "description": "Called when the sort affordance is activated."
      }
    ]
  },
  "TableCell": {
    "file": "src/registry/syncai/ui/table.tsx",
    "props": [
      {
        "name": "compact",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Shrinks cell padding to match a compact/dense table row."
      }
    ]
  },
  "Tabs": {
    "file": "src/registry/syncai/ui/tabs.tsx",
    "props": [
      {
        "name": "value",
        "type": "string",
        "required": false,
        "default": null,
        "description": "The value for the selected tab, if controlled"
      },
      {
        "name": "defaultValue",
        "type": "string",
        "required": false,
        "default": null,
        "description": "The value of the tab to select by default, if uncontrolled"
      },
      {
        "name": "onValueChange",
        "type": "((value: string) => void)",
        "required": false,
        "default": null,
        "description": "A function called when a new tab is selected"
      },
      {
        "name": "orientation",
        "type": "\"horizontal\" | \"vertical\"",
        "required": false,
        "default": null,
        "description": "The orientation the tabs are layed out. Mainly so arrow navigation is done accordingly (left & right vs. up & down)"
      },
      {
        "name": "dir",
        "type": "Direction",
        "required": false,
        "default": null,
        "description": "The direction of navigation between toolbar items."
      },
      {
        "name": "activationMode",
        "type": "\"manual\" | \"automatic\"",
        "required": false,
        "default": null,
        "description": "Whether a tab is activated automatically or manually."
      },
      {
        "name": "asChild",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      }
    ]
  },
  "TabsList": {
    "file": "src/registry/syncai/ui/tabs.tsx",
    "props": [
      {
        "name": "size",
        "type": "TabsSize",
        "required": false,
        "default": "\"md\"",
        "description": null
      },
      {
        "name": "loop",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "asChild",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "variant",
        "type": "\"underline\" | \"capsule\" | \"enclosed\" | null",
        "required": false,
        "default": "\"underline\"",
        "description": null
      }
    ]
  },
  "TabsTrigger": {
    "file": "src/registry/syncai/ui/tabs.tsx",
    "props": [
      {
        "name": "value",
        "type": "string",
        "required": true,
        "default": null,
        "description": null
      },
      {
        "name": "asChild",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "variant",
        "type": "\"underline\" | \"capsule\" | \"enclosed\" | null",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "size",
        "type": "\"sm\" | \"md\" | \"lg\" | null",
        "required": false,
        "default": null,
        "description": null
      }
    ]
  },
  "TabsContent": {
    "file": "src/registry/syncai/ui/tabs.tsx",
    "props": [
      {
        "name": "value",
        "type": "string",
        "required": true,
        "default": null,
        "description": null
      },
      {
        "name": "forceMount",
        "type": "true",
        "required": false,
        "default": null,
        "description": "Used to force mounting when more control is needed. Useful when controlling animation with React animation libraries."
      },
      {
        "name": "asChild",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      }
    ]
  },
  "DigitalDial": {
    "file": "src/registry/syncai/ui/time-picker.tsx",
    "props": [
      {
        "name": "value",
        "type": "TimeValue",
        "required": true,
        "default": null,
        "description": null
      },
      {
        "name": "onChange",
        "type": "(value: TimeValue) => void",
        "required": true,
        "default": null,
        "description": null
      }
    ]
  },
  "TimePicker": {
    "file": "src/registry/syncai/ui/time-picker.tsx",
    "props": [
      {
        "name": "value",
        "type": "TimeValue",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "defaultValue",
        "type": "TimeValue",
        "required": false,
        "default": "DEFAULT_TIME",
        "description": null
      },
      {
        "name": "onChange",
        "type": "((value: TimeValue) => void)",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "open",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": "Controlled popover open state."
      },
      {
        "name": "defaultOpen",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Uncontrolled initial popover open state."
      },
      {
        "name": "onOpenChange",
        "type": "((open: boolean) => void)",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "avoidCollisions",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": "Passed through to the popover: set false to keep it on `side` even when that overflows the viewport. Useful when the surrounding layout reserves the popover's space and a flip would leave that reservation empty."
      },
      {
        "name": "container",
        "type": "HTMLElement | null",
        "required": false,
        "default": null,
        "description": "Portal mount node for the popover content (defaults to `document.body`)."
      }
    ]
  },
  "TimelineItem": {
    "file": "src/registry/syncai/ui/timeline.tsx",
    "props": [
      {
        "name": "status",
        "type": "TimelineStatus",
        "required": false,
        "default": "\"pending\"",
        "description": "Node fill/glyph — where this step stands relative to \"now\"."
      },
      {
        "name": "size",
        "type": "TimelineSize",
        "required": false,
        "default": "\"default\"",
        "description": "Rail scale: `default` (history) or `compact` (version feed)."
      },
      {
        "name": "label",
        "type": "ReactNode",
        "required": false,
        "default": null,
        "description": "Fixed-width leading column rendered before the rail (e.g. a version pill)."
      }
    ]
  },
  "ToastProvider": {
    "file": "src/registry/syncai/ui/toast.tsx",
    "props": [
      {
        "name": "label",
        "type": "string",
        "required": false,
        "default": null,
        "description": "An author-localized label for each toast. Used to help screen reader users associate the interruption with a toast."
      },
      {
        "name": "duration",
        "type": "number",
        "required": false,
        "default": null,
        "description": "Time in milliseconds that each toast should remain visible for."
      },
      {
        "name": "swipeDirection",
        "type": "SwipeDirection",
        "required": false,
        "default": null,
        "description": "Direction of pointer swipe that should close the toast."
      },
      {
        "name": "swipeThreshold",
        "type": "number",
        "required": false,
        "default": null,
        "description": "Distance in pixels that the swipe must pass before a close is triggered."
      },
      {
        "name": "announcerContainer",
        "type": "Element | DocumentFragment",
        "required": false,
        "default": null,
        "description": "An optional container where the toast announcements should be appended. This is useful when working with focus traps or modal dialogs that make other elements inert."
      }
    ]
  },
  "ToastViewport": {
    "file": "src/registry/syncai/ui/toast.tsx",
    "props": [
      {
        "name": "hotkey",
        "type": "string[]",
        "required": false,
        "default": null,
        "description": "The keys to use as the keyboard shortcut that will move focus to the toast viewport."
      },
      {
        "name": "label",
        "type": "string",
        "required": false,
        "default": null,
        "description": "An author-localized label for the toast viewport to provide context for screen reader users when navigating page landmarks. The available `{hotkey}` placeholder will be replaced for you."
      },
      {
        "name": "asChild",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "position",
        "type": "\"top-left\" | \"top-center\" | \"top-right\" | \"bottom-left\" | \"bottom-center\" | \"bottom-right\" | null",
        "required": false,
        "default": "\"bottom-right\"",
        "description": null
      }
    ]
  },
  "Toast": {
    "file": "src/registry/syncai/ui/toast.tsx",
    "props": [
      {
        "name": "variant",
        "type": "ToastVariant",
        "required": false,
        "default": "\"simple\"",
        "description": null
      },
      {
        "name": "open",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "defaultOpen",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "onOpenChange",
        "type": "((open: boolean) => void)",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "forceMount",
        "type": "true",
        "required": false,
        "default": null,
        "description": "Used to force mounting when more control is needed. Useful when controlling animation with React animation libraries."
      },
      {
        "name": "onPause",
        "type": "(() => void)",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "asChild",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "type",
        "type": "\"foreground\" | \"background\"",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "onEscapeKeyDown",
        "type": "((event: KeyboardEvent) => void)",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "duration",
        "type": "number",
        "required": false,
        "default": null,
        "description": "Time in milliseconds that toast should remain visible for. Overrides value given to `ToastProvider`."
      },
      {
        "name": "onResume",
        "type": "(() => void)",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "onSwipeStart",
        "type": "((event: SwipeEvent) => void)",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "onSwipeMove",
        "type": "((event: SwipeEvent) => void)",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "onSwipeCancel",
        "type": "((event: SwipeEvent) => void)",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "onSwipeEnd",
        "type": "((event: SwipeEvent) => void)",
        "required": false,
        "default": null,
        "description": null
      }
    ]
  },
  "ToastIcon": {
    "file": "src/registry/syncai/ui/toast.tsx",
    "props": [
      {
        "name": "icon",
        "type": "LucideIcon",
        "required": false,
        "default": null,
        "description": "Overrides the status glyph that would otherwise be inferred from the parent `<Alert variant>`."
      }
    ]
  },
  "ToastTitle": {
    "file": "src/registry/syncai/ui/toast.tsx",
    "props": [
      {
        "name": "asChild",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      }
    ]
  },
  "ToastDescription": {
    "file": "src/registry/syncai/ui/toast.tsx",
    "props": [
      {
        "name": "asChild",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      }
    ]
  },
  "ToastAction": {
    "file": "src/registry/syncai/ui/toast.tsx",
    "props": [
      {
        "name": "altText",
        "type": "string",
        "required": true,
        "default": null,
        "description": "A short description for an alternate way to carry out the action. For screen reader users who will not be able to navigate to the button easily/quickly."
      },
      {
        "name": "asChild",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      }
    ]
  },
  "ToastClose": {
    "file": "src/registry/syncai/ui/toast.tsx",
    "props": [
      {
        "name": "asChild",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      }
    ]
  },
  "TooltipProvider": {
    "file": "src/registry/syncai/ui/tooltip.tsx",
    "props": [
      {
        "name": "delayDuration",
        "type": "number",
        "required": false,
        "default": "300",
        "description": "The duration from when the pointer enters the trigger until the tooltip gets opened."
      },
      {
        "name": "skipDelayDuration",
        "type": "number",
        "required": false,
        "default": null,
        "description": "How much time a user has to enter another trigger without incurring a delay again."
      },
      {
        "name": "disableHoverableContent",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": "When `true`, trying to hover the content will result in the tooltip closing as the pointer leaves the trigger."
      }
    ]
  },
  "Tooltip": {
    "file": "src/registry/syncai/ui/tooltip.tsx",
    "props": [
      {
        "name": "open",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "defaultOpen",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "onOpenChange",
        "type": "((open: boolean) => void)",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "delayDuration",
        "type": "number",
        "required": false,
        "default": null,
        "description": "The duration from when the pointer enters the trigger until the tooltip gets opened. This will override the prop with the same name passed to Provider."
      },
      {
        "name": "disableHoverableContent",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": "When `true`, trying to hover the content will result in the tooltip closing as the pointer leaves the trigger."
      }
    ]
  },
  "TooltipTrigger": {
    "file": "src/registry/syncai/ui/tooltip.tsx",
    "props": [
      {
        "name": "asChild",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      }
    ]
  },
  "TooltipPortal": {
    "file": "src/registry/syncai/ui/tooltip.tsx",
    "props": [
      {
        "name": "container",
        "type": "Element | DocumentFragment | null",
        "required": false,
        "default": null,
        "description": "Specify a container element to portal the content into."
      },
      {
        "name": "forceMount",
        "type": "true",
        "required": false,
        "default": null,
        "description": "Used to force mounting when more control is needed. Useful when controlling animation with React animation libraries."
      }
    ]
  },
  "TooltipContent": {
    "file": "src/registry/syncai/ui/tooltip.tsx",
    "props": [
      {
        "name": "container",
        "type": "HTMLElement | null",
        "required": false,
        "default": null,
        "description": "Portal mount node for the tooltip surface (defaults to `document.body`)."
      },
      {
        "name": "showArrow",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Renders a small triangle pointing back at the trigger."
      },
      {
        "name": "forceMount",
        "type": "true",
        "required": false,
        "default": null,
        "description": "Used to force mounting when more control is needed. Useful when controlling animation with React animation libraries."
      },
      {
        "name": "aria-label",
        "type": "string",
        "required": false,
        "default": null,
        "description": "A more descriptive label for accessibility purpose"
      },
      {
        "name": "onEscapeKeyDown",
        "type": "((event: KeyboardEvent) => void)",
        "required": false,
        "default": null,
        "description": "Event handler called when the escape key is down. Can be prevented."
      },
      {
        "name": "onPointerDownOutside",
        "type": "((event: PointerDownOutsideEvent) => void)",
        "required": false,
        "default": null,
        "description": "Event handler called when the a `pointerdown` event happens outside of the `Tooltip`. Can be prevented."
      },
      {
        "name": "asChild",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "side",
        "type": "\"top\" | \"bottom\" | \"left\" | \"right\"",
        "required": false,
        "default": "\"top\"",
        "description": null
      },
      {
        "name": "sideOffset",
        "type": "number",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "align",
        "type": "\"center\" | \"start\" | \"end\"",
        "required": false,
        "default": "\"center\"",
        "description": null
      },
      {
        "name": "alignOffset",
        "type": "number",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "arrowPadding",
        "type": "number",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "avoidCollisions",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "collisionBoundary",
        "type": "Boundary | Boundary[]",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "collisionPadding",
        "type": "number | Partial<Record<\"top\" | \"bottom\" | \"left\" | \"right\", number>>",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "sticky",
        "type": "\"partial\" | \"always\"",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "hideWhenDetached",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "updatePositionStrategy",
        "type": "\"always\" | \"optimized\"",
        "required": false,
        "default": null,
        "description": null
      }
    ]
  },
  "TopBar": {
    "file": "src/registry/syncai/ui/top-bar.tsx",
    "props": [
      {
        "name": "size",
        "type": "\"md\" | \"lg\" | null",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "surface",
        "type": "\"solid\" | \"glass\" | \"transparent\" | null",
        "required": false,
        "default": null,
        "description": null
      }
    ]
  },
  "TopBarNav": {
    "file": "src/registry/syncai/ui/top-bar.tsx",
    "props": [
      {
        "name": "collapsible",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "窄螢幕（md 以下）把這排連結收成一顆漢堡。一條有四、五個去處的導覽在手機 寬度上排不下 —— 不收的話每一項會被壓成省略號，或整排推出畫面。 預設關著：有些呼叫端在外層就處理掉了（這個站的 SiteNav 自己有一顆漢堡， 導覽是 hidden lg:flex），再收一次會出現兩顆。"
      },
      {
        "name": "collapseAt",
        "type": "\"sm\" | \"md\" | \"lg\" | \"xl\"",
        "required": false,
        "default": "\"md\"",
        "description": "收起來的分界點，預設 md。整頁寬的頁首用 md 就好；如果這條 bar 活在一個更窄 的容器裡（例如文件站的預覽框），就往上調到容器真的裝得下整排為止。"
      },
      {
        "name": "collapseLabel",
        "type": "string",
        "required": false,
        "default": "\"開啟導覽\"",
        "description": "漢堡的可及名稱。"
      }
    ]
  },
  "TopBarLink": {
    "file": "src/registry/syncai/ui/top-bar.tsx",
    "props": [
      {
        "name": "active",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "asChild",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Hands the styles to the child — a framework's own Link, typically."
      }
    ]
  },
  "TopBarSearch": {
    "file": "src/registry/syncai/ui/top-bar.tsx",
    "props": [
      {
        "name": "open",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": "Controlled when the caller has something that must yield to the field."
      },
      {
        "name": "onOpenChange",
        "type": "((open: boolean) => void)",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "placeholder",
        "type": "string",
        "required": false,
        "default": "\"輸入關鍵字...\"",
        "description": null
      },
      {
        "name": "label",
        "type": "string",
        "required": false,
        "default": "\"搜尋\"",
        "description": null
      },
      {
        "name": "openWidth",
        "type": "number",
        "required": false,
        "default": "260",
        "description": "How wide the field sweeps out to."
      },
      {
        "name": "value",
        "type": "string",
        "required": false,
        "default": null,
        "description": "受控的輸入值。不給的話欄位自己記著（純裝飾用）。"
      },
      {
        "name": "onValueChange",
        "type": "((value: string) => void)",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "onSubmit",
        "type": "((value: string) => void)",
        "required": false,
        "default": null,
        "description": "按下 Enter。呼叫端拿它去跳轉或送查詢。"
      },
      {
        "name": "results",
        "type": "ReactNode",
        "required": false,
        "default": null,
        "description": "欄位底下的結果面板。只有欄位開著、而且有輸入時才掛上去。"
      },
      {
        "name": "onKeyDown",
        "type": "KeyboardEventHandler<HTMLInputElement>",
        "required": false,
        "default": null,
        "description": "先於元件自己的 Escape 處理跑；呼叫端 preventDefault 就由它接手。"
      }
    ]
  },
  "TreeView": {
    "file": "src/registry/syncai/ui/tree-view.tsx",
    "props": [
      {
        "name": "data",
        "type": "TreeViewNode[]",
        "required": true,
        "default": null,
        "description": null
      },
      {
        "name": "showIcons",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": "Renders a folder/file glyph per row. Defaults to true."
      },
      {
        "name": "showSize",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": "Renders the trailing byte-size label. Defaults to `showIcons`."
      },
      {
        "name": "checkable",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Renders a tri-state Checkbox per row with parent/indeterminate propagation. Defaults to false."
      },
      {
        "name": "defaultExpandedIds",
        "type": "string[]",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "defaultSelectedId",
        "type": "string",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "onSelectedIdChange",
        "type": "((id: string | undefined) => void)",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "defaultCheckedIds",
        "type": "string[]",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "onCheckedIdsChange",
        "type": "((ids: string[]) => void)",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "name": "bordered",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Wraps the tree in the rounded \"file browser\" shell shown in the Figma spec. Defaults to false."
      },
      {
        "name": "aria-label",
        "type": "string",
        "required": false,
        "default": null,
        "description": null
      }
    ]
  }
};
