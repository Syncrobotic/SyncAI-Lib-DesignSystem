// 由 scripts/build-props.mjs 產生，不要手改。
// 來源是 src/registry/syncai/ui 裡每個元件匯出的 *Props 型別；改了元件就重跑 `pnpm props:build`。
// CI 會重跑一次並比對，所以忘了重跑會被擋下來。

export type PropRow = {
  /** own = 這個設計系統宣告的；forwarded = 從底層套件轉發的。 */
  origin: "own" | "forwarded";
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
        "origin": "own",
        "name": "variant",
        "type": "\"boxed\" | \"divided\"",
        "required": false,
        "default": "\"boxed\"",
        "description": "`boxed` draws each panel as its own shell, which is the Figma matrix. `divided` strips the shells and separates the panels with one hairline each instead — the same object in a list that has to stay quiet inside a card or a sidebar that is already drawing its own box."
      },
      {
        "origin": "forwarded",
        "name": "type",
        "type": "\"single\" | \"multiple\"",
        "required": true,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "value",
        "type": "string | string[]",
        "required": false,
        "default": null,
        "description": "The controlled stateful value of the accordion item whose content is expanded. The controlled stateful value of the accordion items whose contents are expanded."
      },
      {
        "origin": "forwarded",
        "name": "defaultValue",
        "type": "string | string[]",
        "required": false,
        "default": null,
        "description": "The value of the item whose content is expanded when the accordion is initially rendered. Use `defaultValue` if you do not need to control the state of an accordion. The value of the items whose contents are expanded when the accordion is initially rendered. Use `defaultValue` if you do not need to control the state of an accordion."
      },
      {
        "origin": "forwarded",
        "name": "onValueChange",
        "type": "((value: string) => void) | ((value: string[]) => void)",
        "required": false,
        "default": null,
        "description": "The callback that fires when the state of the accordion changes."
      },
      {
        "origin": "forwarded",
        "name": "disabled",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": "Whether or not an accordion is disabled from user interaction."
      },
      {
        "origin": "forwarded",
        "name": "orientation",
        "type": "\"horizontal\" | \"vertical\"",
        "required": false,
        "default": null,
        "description": "The layout in which the Accordion operates."
      },
      {
        "origin": "forwarded",
        "name": "dir",
        "type": "\"ltr\" | \"rtl\"",
        "required": false,
        "default": null,
        "description": "The language read direction."
      },
      {
        "origin": "forwarded",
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
        "origin": "forwarded",
        "name": "value",
        "type": "string",
        "required": true,
        "default": null,
        "description": "A string value for the accordion item. All items within an accordion should use a unique value."
      },
      {
        "origin": "forwarded",
        "name": "disabled",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": "Whether or not an accordion item is disabled from user interaction."
      },
      {
        "origin": "forwarded",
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
        "origin": "own",
        "name": "icon",
        "type": "\"plus\" | \"chevron\"",
        "required": false,
        "default": "\"plus\"",
        "description": "211:1506 draws the plus/minus pair; the website page's second row of each section swaps it for a chevron that turns over. Nothing else changes."
      },
      {
        "origin": "own",
        "name": "iconSide",
        "type": "\"start\" | \"end\"",
        "required": false,
        "default": "\"end\"",
        "description": "Which end of the row the glyph sits on. `end` is the Figma matrix. `start` puts it in front of the label, which is what a nested or narrow list wants: the glyphs line up in a column the eye can run down, and the open panels are countable without reading a word."
      },
      {
        "origin": "forwarded",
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
        "origin": "forwarded",
        "name": "asChild",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "forceMount",
        "type": "true",
        "required": false,
        "default": null,
        "description": "Used to force mounting when more control is needed. Useful when controlling animation with React animation libraries."
      }
    ]
  },
  "AlarmSeverityPill": {
    "file": "src/registry/syncai/ui/alarm.tsx",
    "props": [
      {
        "origin": "own",
        "name": "severity",
        "type": "\"critical\" | \"warning\" | \"info\"",
        "required": true,
        "default": null,
        "description": "嚴重度，決定顏色；字預設是 Critical／Warning／Info，可以用 children 換掉。"
      }
    ]
  },
  "Alarm": {
    "file": "src/registry/syncai/ui/alarm.tsx",
    "props": [
      {
        "origin": "own",
        "name": "severity",
        "type": "\"critical\" | \"warning\" | \"info\"",
        "required": true,
        "default": null,
        "description": "嚴重度：critical、warning、info。"
      },
      {
        "origin": "own",
        "name": "time",
        "type": "ReactNode",
        "required": true,
        "default": null,
        "description": "發生時間，放在最前面，用等寬數字。"
      },
      {
        "origin": "own",
        "name": "title",
        "type": "ReactNode",
        "required": true,
        "default": null,
        "description": "發生了什麼，例如「E-stop triggered on 7F3A」。"
      },
      {
        "origin": "own",
        "name": "state",
        "type": "\"unacknowledged\" | \"cleared\" | \"acknowledged\"",
        "required": false,
        "default": "\"unacknowledged\"",
        "description": "處理進度。unacknowledged 是還沒確認；cleared 是狀況已解除但還沒確認；acknowledged 是已確認。"
      },
      {
        "origin": "own",
        "name": "meta",
        "type": "ReactNode",
        "required": false,
        "default": null,
        "description": "在哪裡，例如「Zone A · Dock 2」。"
      },
      {
        "origin": "own",
        "name": "status",
        "type": "ReactNode",
        "required": false,
        "default": null,
        "description": "右側的狀態字，例如「Cleared 14:40」或「Acknowledged 14:35」。"
      },
      {
        "origin": "own",
        "name": "onAcknowledge",
        "type": "(() => void)",
        "required": false,
        "default": null,
        "description": "按下 Acknowledge 時呼叫。已確認的列不顯示按鈕。"
      },
      {
        "origin": "own",
        "name": "acknowledgeLabel",
        "type": "string",
        "required": false,
        "default": "\"Acknowledge\"",
        "description": "Acknowledge 按鈕的字。"
      },
      {
        "origin": "own",
        "name": "severityLabel",
        "type": "ReactNode",
        "required": false,
        "default": null,
        "description": "嚴重度標籤的字，預設是英文的 Critical／Warning／Info。"
      }
    ]
  },
  "AlertDialogContent": {
    "file": "src/registry/syncai/ui/alert-dialog.tsx",
    "props": [
      {
        "origin": "own",
        "name": "overlayClassName",
        "type": "string",
        "required": false,
        "default": null,
        "description": "加在遮罩上的 class；Dialog 也有同名 prop，用來把面板的主題帶到 body 上的遮罩。"
      },
      {
        "origin": "forwarded",
        "name": "asChild",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "forceMount",
        "type": "true",
        "required": false,
        "default": null,
        "description": "Used to force mounting when more control is needed. Useful when controlling animation with React animation libraries."
      },
      {
        "origin": "forwarded",
        "name": "deferPointerDownOutside",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": "When `true`, a `'pointerdown'` event outside of the layered element will wait for the interaction's click event before dispatching, allowing third-party code to stop propagation of later events and cancel dismissal."
      },
      {
        "origin": "forwarded",
        "name": "onEscapeKeyDown",
        "type": "((event: KeyboardEvent) => void)",
        "required": false,
        "default": null,
        "description": "Event handler called when the escape key is down. Can be prevented."
      },
      {
        "origin": "forwarded",
        "name": "onFocusOutside",
        "type": "((event: FocusOutsideEvent) => void)",
        "required": false,
        "default": null,
        "description": "Event handler called when the focus moves outside of the `DismissableLayer`. Can be prevented."
      },
      {
        "origin": "forwarded",
        "name": "onOpenAutoFocus",
        "type": "((event: Event) => void)",
        "required": false,
        "default": null,
        "description": "Event handler called when auto-focusing on open. Can be prevented."
      },
      {
        "origin": "forwarded",
        "name": "onCloseAutoFocus",
        "type": "((event: Event) => void)",
        "required": false,
        "default": null,
        "description": "Event handler called when auto-focusing on close. Can be prevented."
      }
    ]
  },
  "AlertDialogHeader": {
    "file": "src/registry/syncai/ui/alert-dialog.tsx",
    "props": []
  },
  "AlertDialogTitle": {
    "file": "src/registry/syncai/ui/alert-dialog.tsx",
    "props": [
      {
        "origin": "forwarded",
        "name": "asChild",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      }
    ]
  },
  "AlertDialogDescription": {
    "file": "src/registry/syncai/ui/alert-dialog.tsx",
    "props": [
      {
        "origin": "forwarded",
        "name": "asChild",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      }
    ]
  },
  "AlertDialogCancel": {
    "file": "src/registry/syncai/ui/alert-dialog.tsx",
    "props": [
      {
        "origin": "own",
        "name": "asChild",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": "把樣式套到唯一的子元素上，而不是自己渲染一個 <button> —— 包 Link 或 a 的時候用。"
      },
      {
        "origin": "own",
        "name": "loading",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": "換成旋轉圖示並擋下點擊。按鈕本身不會變 disabled，所以仍然聚焦得到、讀得出來。"
      },
      {
        "origin": "own",
        "name": "variant",
        "type": "\"link\" | \"default\" | \"destructive\" | \"secondary\" | \"ghost\" | null",
        "required": false,
        "default": null,
        "description": "這顆按鈕在畫面上的份量。一個區塊裡只該有一顆 default。"
      },
      {
        "origin": "own",
        "name": "size",
        "type": "\"default\" | \"sm\" | \"lg\" | \"icon\" | null",
        "required": false,
        "default": null,
        "description": "高度與左右內距。icon 是正方形，給只有圖示沒有文字的按鈕。"
      }
    ]
  },
  "AlertDialogAction": {
    "file": "src/registry/syncai/ui/alert-dialog.tsx",
    "props": [
      {
        "origin": "own",
        "name": "asChild",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": "把樣式套到唯一的子元素上，而不是自己渲染一個 <button> —— 包 Link 或 a 的時候用。"
      },
      {
        "origin": "own",
        "name": "loading",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": "換成旋轉圖示並擋下點擊。按鈕本身不會變 disabled，所以仍然聚焦得到、讀得出來。"
      },
      {
        "origin": "own",
        "name": "variant",
        "type": "\"link\" | \"default\" | \"destructive\" | \"secondary\" | \"ghost\" | null",
        "required": false,
        "default": null,
        "description": "這顆按鈕在畫面上的份量。一個區塊裡只該有一顆 default。"
      },
      {
        "origin": "own",
        "name": "size",
        "type": "\"default\" | \"sm\" | \"lg\" | \"icon\" | null",
        "required": false,
        "default": null,
        "description": "高度與左右內距。icon 是正方形，給只有圖示沒有文字的按鈕。"
      }
    ]
  },
  "Alert": {
    "file": "src/registry/syncai/ui/alert.tsx",
    "props": [
      {
        "origin": "own",
        "name": "variant",
        "type": "\"warning\" | \"info\" | \"success\" | \"error\" | \"neutral\" | null",
        "required": false,
        "default": "\"info\"",
        "description": null
      },
      {
        "origin": "own",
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
        "origin": "own",
        "name": "icon",
        "type": "LucideIcon",
        "required": false,
        "default": null,
        "description": "Overrides the status glyph that would otherwise be inferred from the parent `<Alert variant>`."
      }
    ]
  },
  "AlertBody": {
    "file": "src/registry/syncai/ui/alert.tsx",
    "props": []
  },
  "AlertMain": {
    "file": "src/registry/syncai/ui/alert.tsx",
    "props": []
  },
  "AlertTitle": {
    "file": "src/registry/syncai/ui/alert.tsx",
    "props": []
  },
  "AlertDescription": {
    "file": "src/registry/syncai/ui/alert.tsx",
    "props": []
  },
  "AlertActions": {
    "file": "src/registry/syncai/ui/alert.tsx",
    "props": []
  },
  "AlertAction": {
    "file": "src/registry/syncai/ui/alert.tsx",
    "props": []
  },
  "AlertClose": {
    "file": "src/registry/syncai/ui/alert.tsx",
    "props": []
  },
  "AllOrSomeField": {
    "file": "src/registry/syncai/ui/all-or-some-field.tsx",
    "props": [
      {
        "origin": "own",
        "name": "value",
        "type": "string[] | null",
        "required": true,
        "default": null,
        "description": "`null` is all, including ones added later; an array is exactly those."
      },
      {
        "origin": "own",
        "name": "onValueChange",
        "type": "(value: string[] | null) => void",
        "required": true,
        "default": null,
        "description": null
      },
      {
        "origin": "own",
        "name": "legend",
        "type": "ReactNode",
        "required": true,
        "default": null,
        "description": null
      },
      {
        "origin": "own",
        "name": "options",
        "type": "AllOrSomeOption[]",
        "required": false,
        "default": "[]",
        "description": "The rows under \"Only these\". Leave out when `list` draws them instead."
      },
      {
        "origin": "own",
        "name": "list",
        "type": "ReactNode",
        "required": false,
        "default": null,
        "description": "Your own rows under \"Only these\", in place of `options`: Scope Picker's grouped scopes."
      },
      {
        "origin": "own",
        "name": "hint",
        "type": "ReactNode",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "own",
        "name": "error",
        "type": "ReactNode",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "own",
        "name": "allDisabledReason",
        "type": "ReactNode",
        "required": false,
        "default": null,
        "description": "When \"All\" cannot be picked: the reason under it, and the card is disabled."
      },
      {
        "origin": "own",
        "name": "disabled",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "own",
        "name": "labels",
        "type": "{ all?: ReactNode; allDescription?: ReactNode; some?: ReactNode; someDescription?: ReactNode; none?: ReactNode; }",
        "required": false,
        "default": null,
        "description": null
      }
    ]
  },
  "AnchorNav": {
    "file": "src/registry/syncai/ui/anchor-nav.tsx",
    "props": [
      {
        "origin": "own",
        "name": "activeHref",
        "type": "string",
        "required": false,
        "default": null,
        "description": "Explicit, controlled active anchor (e.g. `\"#intro\"`). Disables the built-in scrollspy."
      },
      {
        "origin": "own",
        "name": "spyHrefs",
        "type": "string[]",
        "required": false,
        "default": null,
        "description": "Section hrefs to observe for automatic scrollspy highlighting; ignored once `activeHref` is set."
      },
      {
        "origin": "own",
        "name": "spyOffset",
        "type": "number",
        "required": false,
        "default": "96",
        "description": "Pixels to shrink the observed viewport by from the top — offsets a sticky header."
      },
      {
        "origin": "own",
        "name": "scrollRoot",
        "type": "HTMLElement | null",
        "required": false,
        "default": "null",
        "description": "The element the sections scroll inside, if not the page. Both the scrollspy and the click-to-scroll use it, so a demo or a panel can hold its own scroller."
      },
      {
        "origin": "own",
        "name": "onNavigate",
        "type": "((href: string) => void)",
        "required": false,
        "default": null,
        "description": "Fires whenever an item is activated, whether by click or by the scrollspy."
      },
      {
        "origin": "own",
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
        "origin": "own",
        "name": "href",
        "type": "string",
        "required": true,
        "default": null,
        "description": null
      },
      {
        "origin": "own",
        "name": "active",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": "Explicit active override; otherwise derived from the parent AnchorNav's `activeHref`."
      },
      {
        "origin": "own",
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
        "origin": "own",
        "name": "src",
        "type": "string",
        "required": false,
        "default": null,
        "description": "Image source. Falls back to `initials`/`icon` while loading or on error."
      },
      {
        "origin": "own",
        "name": "alt",
        "type": "string",
        "required": false,
        "default": "\"\"",
        "description": null
      },
      {
        "origin": "own",
        "name": "initials",
        "type": "string",
        "required": false,
        "default": null,
        "description": "Plain-text fallback (e.g. initials, 1-2 characters). Rendered uppercase."
      },
      {
        "origin": "own",
        "name": "icon",
        "type": "ReactNode",
        "required": false,
        "default": null,
        "description": "Icon fallback, used when no `initials` are supplied. Defaults to a generic user icon."
      },
      {
        "origin": "own",
        "name": "status",
        "type": "\"online\" | \"away\" | \"busy\" | \"offline\"",
        "required": false,
        "default": null,
        "description": "Presence indicator dot, positioned at the bottom-right edge."
      },
      {
        "origin": "own",
        "name": "delayMs",
        "type": "number",
        "required": false,
        "default": null,
        "description": "Forwarded to Radix `Avatar.Fallback` — delay (ms) before the fallback renders."
      },
      {
        "origin": "own",
        "name": "size",
        "type": "\"sm\" | \"lg\" | \"xs\" | \"md\" | \"xl\" | null",
        "required": false,
        "default": "\"md\"",
        "description": null
      },
      {
        "origin": "own",
        "name": "shape",
        "type": "\"circle\" | \"square\" | null",
        "required": false,
        "default": "\"circle\"",
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "asChild",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      }
    ]
  },
  "AvatarGroup": {
    "file": "src/registry/syncai/ui/avatar.tsx",
    "props": [
      {
        "origin": "own",
        "name": "max",
        "type": "number",
        "required": false,
        "default": null,
        "description": "Maximum number of avatars to render before collapsing the rest into a \"+N\" overflow avatar."
      },
      {
        "origin": "own",
        "name": "size",
        "type": "\"sm\" | \"lg\" | \"xs\" | \"md\" | \"xl\"",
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
        "origin": "own",
        "name": "dot",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": "Renders a bare notification dot (no content) sized/positioned by the caller."
      },
      {
        "origin": "own",
        "name": "variant",
        "type": "\"warning\" | \"info\" | \"success\" | \"error\" | \"primary\" | null",
        "required": false,
        "default": "\"primary\"",
        "description": null
      },
      {
        "origin": "own",
        "name": "size",
        "type": "\"sm\" | \"lg\" | \"md\" | null",
        "required": false,
        "default": "\"md\"",
        "description": null
      },
      {
        "origin": "own",
        "name": "tone",
        "type": "\"solid\" | \"soft\" | null",
        "required": false,
        "default": "\"solid\"",
        "description": null
      },
      {
        "origin": "own",
        "name": "shape",
        "type": "\"circle\" | \"square\" | \"rounded\" | null",
        "required": false,
        "default": "\"square\"",
        "description": null
      }
    ]
  },
  "Banner": {
    "file": "src/registry/syncai/ui/banner.tsx",
    "props": [
      {
        "origin": "own",
        "name": "title",
        "type": "ReactNode",
        "required": true,
        "default": null,
        "description": "粗一點的開頭，例如 Scheduled maintenance。"
      },
      {
        "origin": "own",
        "name": "tone",
        "type": "\"warning\" | \"info\" | \"neutral\" | \"danger\"",
        "required": false,
        "default": "\"neutral\"",
        "description": "neutral 平穩告知、info 只在某個程序進行中、warning 在東西會遺失之前、danger 應用程式無法運作。"
      },
      {
        "origin": "own",
        "name": "description",
        "type": "ReactNode",
        "required": false,
        "default": null,
        "description": "接在標題後面的一句說明。"
      },
      {
        "origin": "own",
        "name": "icon",
        "type": "ReactNode",
        "required": false,
        "default": null,
        "description": "換掉預設圖示（neutral 資訊、info 重新整理、warning 三角、danger 驚嘆號）。"
      },
      {
        "origin": "own",
        "name": "action",
        "type": "ReactNode",
        "required": false,
        "default": null,
        "description": "最多一個動作，放一顆 Button variant=\"secondary\"，文字寫出結果。"
      },
      {
        "origin": "own",
        "name": "onDismiss",
        "type": "(() => void)",
        "required": false,
        "default": null,
        "description": "給了才會出現關閉鈕。會自己結束的狀況（離線、唯讀）不要給。"
      }
    ]
  },
  "BarList": {
    "file": "src/registry/syncai/ui/bar-list.tsx",
    "props": [
      {
        "origin": "own",
        "name": "items",
        "type": "BarListItem[]",
        "required": true,
        "default": null,
        "description": "會由大到小排好再畫，不用先排。"
      },
      {
        "origin": "own",
        "name": "max",
        "type": "number",
        "required": false,
        "default": null,
        "description": "最多顯示幾列，其餘以「N more」帶過；預設全部顯示。"
      },
      {
        "origin": "own",
        "name": "size",
        "type": "\"default\" | \"compact\"",
        "required": false,
        "default": "\"default\"",
        "description": "compact：12 的字、4 高的長條，給表格欄位和側欄。"
      },
      {
        "origin": "own",
        "name": "empty",
        "type": "ReactNode",
        "required": false,
        "default": null,
        "description": "沒有資料時顯示的內容，放一個 Empty State。"
      }
    ]
  },
  "Breadcrumb": {
    "file": "src/registry/syncai/ui/breadcrumb.tsx",
    "props": []
  },
  "BreadcrumbList": {
    "file": "src/registry/syncai/ui/breadcrumb.tsx",
    "props": []
  },
  "BreadcrumbItem": {
    "file": "src/registry/syncai/ui/breadcrumb.tsx",
    "props": []
  },
  "BreadcrumbLink": {
    "file": "src/registry/syncai/ui/breadcrumb.tsx",
    "props": [
      {
        "origin": "own",
        "name": "asChild",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      }
    ]
  },
  "BreadcrumbPage": {
    "file": "src/registry/syncai/ui/breadcrumb.tsx",
    "props": []
  },
  "BreadcrumbSeparator": {
    "file": "src/registry/syncai/ui/breadcrumb.tsx",
    "props": []
  },
  "BreadcrumbEllipsis": {
    "file": "src/registry/syncai/ui/breadcrumb.tsx",
    "props": [
      {
        "origin": "own",
        "name": "items",
        "type": "{ label: string; href?: string | undefined; onSelect?: (() => void) | undefined; }[]",
        "required": false,
        "default": null,
        "description": "Hidden ancestor crumbs, revealed in a dropdown when provided. A crumb navigates by `href`, or by `onSelect` when the move happens in the app rather than the address bar — a client router, or a file browser whose whole trail is state."
      },
      {
        "origin": "own",
        "name": "container",
        "type": "HTMLElement | null",
        "required": false,
        "default": null,
        "description": "Where to portal the menu. Radix sends it to document.body by default, which escapes a scoped `.light`/`.dark` subtree and leaves the menu in the wrong palette — pass an element inside that subtree to keep it there."
      }
    ]
  },
  "ButtonGroup": {
    "file": "src/registry/syncai/ui/button-group.tsx",
    "props": [
      {
        "origin": "own",
        "name": "aria-label",
        "type": "string",
        "required": true,
        "default": null,
        "description": "一定要給，說出這一組在做什麼（例如「Zoom」「Quantity」）。"
      }
    ]
  },
  "ButtonGroupText": {
    "file": "src/registry/syncai/ui/button-group.tsx",
    "props": []
  },
  "Button": {
    "file": "src/registry/syncai/ui/button.tsx",
    "props": [
      {
        "origin": "own",
        "name": "asChild",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "把樣式套到唯一的子元素上，而不是自己渲染一個 <button> —— 包 Link 或 a 的時候用。"
      },
      {
        "origin": "own",
        "name": "loading",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "換成旋轉圖示並擋下點擊。按鈕本身不會變 disabled，所以仍然聚焦得到、讀得出來。"
      },
      {
        "origin": "own",
        "name": "variant",
        "type": "\"link\" | \"default\" | \"destructive\" | \"secondary\" | \"ghost\" | null",
        "required": false,
        "default": "\"default\"",
        "description": "這顆按鈕在畫面上的份量。一個區塊裡只該有一顆 default。"
      },
      {
        "origin": "own",
        "name": "size",
        "type": "\"default\" | \"sm\" | \"lg\" | \"icon\" | null",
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
        "origin": "own",
        "name": "cellSize",
        "type": "\"sm\" | \"lg\"",
        "required": false,
        "default": "\"sm\"",
        "description": "Cell size — `sm` (36px, single date picker) or `lg` (44px, range picker)."
      },
      {
        "origin": "forwarded",
        "name": "mode",
        "type": "\"single\" | \"multiple\" | \"range\"",
        "required": false,
        "default": null,
        "description": "Enable the selection of a single day, multiple days, or a range of days."
      },
      {
        "origin": "forwarded",
        "name": "required",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": "Whether the selection is required."
      },
      {
        "origin": "forwarded",
        "name": "classNames",
        "type": "Partial<ClassNames>",
        "required": false,
        "default": null,
        "description": "Change the class names used by DayPicker. Use this prop when you need to change the default class names — for example, when importing the style via CSS modules or when using a CSS framework."
      },
      {
        "origin": "forwarded",
        "name": "modifiersClassNames",
        "type": "ModifiersClassNames",
        "required": false,
        "default": null,
        "description": "Change the class name for the day matching the `modifiers`."
      },
      {
        "origin": "forwarded",
        "name": "style",
        "type": "CSSProperties",
        "required": false,
        "default": null,
        "description": "Style to apply to the root element."
      },
      {
        "origin": "forwarded",
        "name": "styles",
        "type": "Partial<Styles>",
        "required": false,
        "default": null,
        "description": "Change the inline styles of the HTML elements."
      },
      {
        "origin": "forwarded",
        "name": "modifiersStyles",
        "type": "ModifiersStyles",
        "required": false,
        "default": null,
        "description": "Change the class name for the day matching the {@link modifiers}."
      },
      {
        "origin": "forwarded",
        "name": "id",
        "type": "string",
        "required": false,
        "default": null,
        "description": "A unique id to add to the root element."
      },
      {
        "origin": "forwarded",
        "name": "defaultMonth",
        "type": "Date",
        "required": false,
        "default": null,
        "description": "The initial month to show in the calendar. Use this prop to let DayPicker control the current month. If you need to set the month programmatically, use {@link month} and {@link onMonthChange}."
      },
      {
        "origin": "forwarded",
        "name": "month",
        "type": "Date",
        "required": false,
        "default": null,
        "description": "The month displayed in the calendar. As opposed to `defaultMonth`, use this prop with `onMonthChange` to change the month programmatically."
      },
      {
        "origin": "forwarded",
        "name": "numberOfMonths",
        "type": "number",
        "required": false,
        "default": null,
        "description": "The number of displayed months."
      },
      {
        "origin": "forwarded",
        "name": "startMonth",
        "type": "Date",
        "required": false,
        "default": null,
        "description": "The earliest month to start the month navigation."
      },
      {
        "origin": "forwarded",
        "name": "endMonth",
        "type": "Date",
        "required": false,
        "default": null,
        "description": "The latest month to end the month navigation."
      },
      {
        "origin": "forwarded",
        "name": "pagedNavigation",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": "Paginate the month navigation displaying the `numberOfMonths` at a time."
      },
      {
        "origin": "forwarded",
        "name": "reverseMonths",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": "Render the months in reversed order (when {@link numberOfMonths} is set) to display the most recent month first."
      },
      {
        "origin": "forwarded",
        "name": "hideNavigation",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": "Hide the navigation buttons. This prop won't disable the navigation: to disable the navigation, use {@link disableNavigation}."
      },
      {
        "origin": "forwarded",
        "name": "disableNavigation",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": "Disable the navigation between months. This prop won't hide the navigation: to hide the navigation, use {@link hideNavigation}."
      },
      {
        "origin": "forwarded",
        "name": "captionLayout",
        "type": "\"label\" | \"dropdown\" | \"dropdown-months\" | \"dropdown-years\"",
        "required": false,
        "default": null,
        "description": "Show dropdowns to navigate between months or years. - `label`: Displays the month and year as a label. Default value. - `dropdown`: Displays dropdowns for both month and year navigation. - `dropdown-months`: Displays a dropdown only for the month navigation. - `dropdown-years`: Displays a dropdown only for the year navigation. **Note:** By default, showing the dropdown will set the {@link startMonth} to 100 years ago and {@link endMonth} to the end of the current year. You can override this behavior by explicitly setting `startMonth` and `endMonth`."
      },
      {
        "origin": "forwarded",
        "name": "reverseYears",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": "Reverse the order of years in the dropdown when using `captionLayout=\"dropdown\"` or `captionLayout=\"dropdown-years\"`."
      },
      {
        "origin": "forwarded",
        "name": "navLayout",
        "type": "\"around\" | \"after\"",
        "required": false,
        "default": null,
        "description": "Adjust the positioning of the navigation buttons. - `around`: Displays the buttons on either side of the caption. - `after`: Displays the buttons after the caption. This ensures the tab order matches the visual order. If not set, DayPicker preserves its legacy layout, but the tab order may not align with the visual order when using `captionLayout=\"dropdown\"`."
      },
      {
        "origin": "forwarded",
        "name": "fixedWeeks",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": "Display always 6 weeks per each month, regardless of the month’s number of weeks. Weeks will be filled with the days from the next month."
      },
      {
        "origin": "forwarded",
        "name": "hideWeekdays",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": "Hide the row displaying the weekday row header."
      },
      {
        "origin": "forwarded",
        "name": "showOutsideDays",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": "Show the outside days (days falling in the next or the previous month). **Note:** when a {@link broadcastCalendar} is set, this prop defaults to true."
      },
      {
        "origin": "forwarded",
        "name": "showWeekNumber",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": "Show the week numbers column. Weeks are numbered according to the local week index."
      },
      {
        "origin": "forwarded",
        "name": "animate",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": "Animate navigating between months."
      },
      {
        "origin": "forwarded",
        "name": "broadcastCalendar",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": "Display the weeks in the month following the broadcast calendar. Setting this prop will ignore {@link weekStartsOn} (always Monday) and {@link showOutsideDays} will default to true."
      },
      {
        "origin": "forwarded",
        "name": "ISOWeek",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": "Use ISO week dates instead of the locale setting. Setting this prop will ignore `weekStartsOn` and `firstWeekContainsDate`."
      },
      {
        "origin": "forwarded",
        "name": "timeZone",
        "type": "string",
        "required": false,
        "default": null,
        "description": "The time zone (IANA or UTC offset) to use in the calendar (experimental). See [Wikipedia](https://en.wikipedia.org/wiki/List_of_tz_database_time_zones) for the possible values."
      },
      {
        "origin": "forwarded",
        "name": "noonSafe",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": "Keep calendar math at noon in the configured {@link timeZone} to avoid historical second-level offsets drifting dates across midnight. This prop sets the time of the dates to noon (12:00)."
      },
      {
        "origin": "forwarded",
        "name": "components",
        "type": "Partial<CustomComponents>",
        "required": false,
        "default": null,
        "description": "Change the components used for rendering the calendar elements."
      },
      {
        "origin": "forwarded",
        "name": "footer",
        "type": "ReactNode",
        "required": false,
        "default": null,
        "description": "Add a footer to the calendar, acting as a live region. Use this prop to communicate the calendar's status to screen readers. Prefer strings over complex UI elements."
      },
      {
        "origin": "forwarded",
        "name": "autoFocus",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": "When a selection mode is set, DayPicker will focus the first selected day (if set) or today's date (if not disabled). Use this prop when you need to focus DayPicker after a user action, for improved accessibility."
      },
      {
        "origin": "forwarded",
        "name": "disabled",
        "type": "Matcher | Matcher[]",
        "required": false,
        "default": null,
        "description": "Apply the `disabled` modifier to the matching days. Disabled days cannot be selected when in a selection mode is set."
      },
      {
        "origin": "forwarded",
        "name": "hidden",
        "type": "Matcher | Matcher[]",
        "required": false,
        "default": null,
        "description": "Apply the `hidden` modifier to the matching days. Will hide them from the calendar."
      },
      {
        "origin": "forwarded",
        "name": "today",
        "type": "Date",
        "required": false,
        "default": null,
        "description": "The today’s date. Default is the current date. This date will get the `today` modifier to style the day."
      },
      {
        "origin": "forwarded",
        "name": "modifiers",
        "type": "Record<string, Matcher | Matcher[] | undefined>",
        "required": false,
        "default": null,
        "description": "Add modifiers to the matching days."
      },
      {
        "origin": "forwarded",
        "name": "labels",
        "type": "Partial<Labels>",
        "required": false,
        "default": null,
        "description": "Labels creators to override the defaults. Use this prop to customize the aria-label attributes in DayPicker."
      },
      {
        "origin": "forwarded",
        "name": "formatters",
        "type": "Partial<Formatters>",
        "required": false,
        "default": null,
        "description": "Formatters used to format dates to strings. Use this prop to override the default functions."
      },
      {
        "origin": "forwarded",
        "name": "dir",
        "type": "string",
        "required": false,
        "default": null,
        "description": "The text direction of the calendar. Use `ltr` for left-to-right (default) or `rtl` for right-to-left."
      },
      {
        "origin": "forwarded",
        "name": "aria-label",
        "type": "string",
        "required": false,
        "default": null,
        "description": "The aria-label attribute to add to the container element."
      },
      {
        "origin": "forwarded",
        "name": "aria-labelledby",
        "type": "string",
        "required": false,
        "default": null,
        "description": "The aria-labelledby attribute to add to the container element."
      },
      {
        "origin": "forwarded",
        "name": "role",
        "type": "\"dialog\" | \"application\"",
        "required": false,
        "default": null,
        "description": "The role attribute to add to the container element."
      },
      {
        "origin": "forwarded",
        "name": "nonce",
        "type": "string",
        "required": false,
        "default": null,
        "description": "A cryptographic nonce (\"number used once\") which can be used by Content Security Policy for the inline `style` attributes."
      },
      {
        "origin": "forwarded",
        "name": "title",
        "type": "string",
        "required": false,
        "default": null,
        "description": "Add a `title` attribute to the container element."
      },
      {
        "origin": "forwarded",
        "name": "lang",
        "type": "string",
        "required": false,
        "default": null,
        "description": "Add the language tag to the container element. When omitted, DayPicker uses the active locale code (`locale.code`). Set this prop to override the language tag."
      },
      {
        "origin": "forwarded",
        "name": "locale",
        "type": "Partial<DayPickerLocale>",
        "required": false,
        "default": null,
        "description": "The locale object used to localize dates. Pass a locale from `react-day-picker/locale` to localize the calendar."
      },
      {
        "origin": "forwarded",
        "name": "numerals",
        "type": "\"latn\" | \"arab\" | \"arabext\" | \"deva\" | \"geez\" | \"beng\" | \"guru\" | \"gujr\" | \"orya\" | \"tamldec\" | \"telu\" | \"knda\" | \"mlym\" | \"thai\" | \"mymr\" | \"khmr\" | \"laoo\" | \"tibt\"",
        "required": false,
        "default": null,
        "description": "The numeral system to use when formatting dates. - `latn`: Latin (Western Arabic) - `arab`: Arabic-Indic - `arabext`: Eastern Arabic-Indic (Persian) - `deva`: Devanagari - `beng`: Bengali - `guru`: Gurmukhi - `gujr`: Gujarati - `orya`: Oriya - `tamldec`: Tamil - `telu`: Telugu - `knda`: Kannada - `mlym`: Malayalam"
      },
      {
        "origin": "forwarded",
        "name": "weekStartsOn",
        "type": "0 | 1 | 2 | 3 | 4 | 5 | 6",
        "required": false,
        "default": null,
        "description": "The index of the first day of the week (0 - Sunday). Overrides the locale's default."
      },
      {
        "origin": "forwarded",
        "name": "firstWeekContainsDate",
        "type": "1 | 4",
        "required": false,
        "default": null,
        "description": "The day of January that is always in the first week of the year."
      },
      {
        "origin": "forwarded",
        "name": "useAdditionalWeekYearTokens",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": "Enable `DD` and `DDDD` for week year tokens when formatting or parsing dates."
      },
      {
        "origin": "forwarded",
        "name": "useAdditionalDayOfYearTokens",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": "Enable `YY` and `YYYY` for day of year tokens when formatting or parsing dates."
      },
      {
        "origin": "forwarded",
        "name": "onMonthChange",
        "type": "MonthChangeEventHandler",
        "required": false,
        "default": null,
        "description": "Event fired when the user navigates between months."
      },
      {
        "origin": "forwarded",
        "name": "onNextClick",
        "type": "MonthChangeEventHandler",
        "required": false,
        "default": null,
        "description": "Event handler when the next month button is clicked."
      },
      {
        "origin": "forwarded",
        "name": "onPrevClick",
        "type": "MonthChangeEventHandler",
        "required": false,
        "default": null,
        "description": "Event handler when the previous month button is clicked."
      },
      {
        "origin": "forwarded",
        "name": "onDayClick",
        "type": "DayEventHandler<MouseEvent<Element, MouseEvent>>",
        "required": false,
        "default": null,
        "description": "Event handler when a day is clicked."
      },
      {
        "origin": "forwarded",
        "name": "onDayFocus",
        "type": "DayEventHandler<FocusEvent<Element, Element>>",
        "required": false,
        "default": null,
        "description": "Event handler when a day is focused."
      },
      {
        "origin": "forwarded",
        "name": "onDayBlur",
        "type": "DayEventHandler<FocusEvent<Element, Element>>",
        "required": false,
        "default": null,
        "description": "Event handler when a day is blurred."
      },
      {
        "origin": "forwarded",
        "name": "onDayKeyDown",
        "type": "DayEventHandler<KeyboardEvent<Element>>",
        "required": false,
        "default": null,
        "description": "Event handler when a key is pressed on a day."
      },
      {
        "origin": "forwarded",
        "name": "onDayMouseEnter",
        "type": "DayEventHandler<MouseEvent<Element, MouseEvent>>",
        "required": false,
        "default": null,
        "description": "Event handler when the mouse enters a day."
      },
      {
        "origin": "forwarded",
        "name": "onDayMouseLeave",
        "type": "DayEventHandler<MouseEvent<Element, MouseEvent>>",
        "required": false,
        "default": null,
        "description": "Event handler when the mouse leaves a day."
      },
      {
        "origin": "forwarded",
        "name": "dateLib",
        "type": "Partial<DateLib>",
        "required": false,
        "default": null,
        "description": "Replace the default date library with a custom one. Experimental: not guaranteed to be stable (may not respect semver)."
      }
    ]
  },
  "Card": {
    "file": "src/registry/syncai/ui/card.tsx",
    "props": [
      {
        "origin": "own",
        "name": "variant",
        "type": "\"flat\" | \"outlined\" | \"elevated\" | null",
        "required": false,
        "default": "\"elevated\"",
        "description": null
      },
      {
        "origin": "own",
        "name": "hoverable",
        "type": "boolean | null",
        "required": false,
        "default": null,
        "description": null
      }
    ]
  },
  "CardHeader": {
    "file": "src/registry/syncai/ui/card.tsx",
    "props": []
  },
  "CardTitle": {
    "file": "src/registry/syncai/ui/card.tsx",
    "props": []
  },
  "CardDescription": {
    "file": "src/registry/syncai/ui/card.tsx",
    "props": []
  },
  "CardAction": {
    "file": "src/registry/syncai/ui/card.tsx",
    "props": []
  },
  "CardRow": {
    "file": "src/registry/syncai/ui/card.tsx",
    "props": []
  },
  "CardMedia": {
    "file": "src/registry/syncai/ui/card.tsx",
    "props": [
      {
        "origin": "own",
        "name": "status",
        "type": "\"online\" | \"busy\" | \"offline\"",
        "required": false,
        "default": null,
        "description": "Renders a small presence/status dot in the media thumbnail's corner."
      }
    ]
  },
  "CardContent": {
    "file": "src/registry/syncai/ui/card.tsx",
    "props": []
  },
  "CardFooter": {
    "file": "src/registry/syncai/ui/card.tsx",
    "props": []
  },
  "ChartContainer": {
    "file": "src/registry/syncai/ui/chart.tsx",
    "props": [
      {
        "origin": "own",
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
        "origin": "own",
        "name": "active",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "own",
        "name": "payload",
        "type": "readonly ChartTooltipPayloadItem[]",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "own",
        "name": "label",
        "type": "ReactNode",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "own",
        "name": "indicator",
        "type": "\"line\" | \"dot\" | \"dashed\"",
        "required": false,
        "default": "\"dot\"",
        "description": "Swatch shape rendered ahead of each row. Defaults to a solid dot (matches the Figma spec)."
      },
      {
        "origin": "own",
        "name": "hideLabel",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": null
      },
      {
        "origin": "own",
        "name": "hideIndicator",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": null
      },
      {
        "origin": "own",
        "name": "labelFormatter",
        "type": "((label: ReactNode, payload: readonly ChartTooltipPayloadItem[]) => ReactNode)",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "own",
        "name": "nameKey",
        "type": "string",
        "required": false,
        "default": null,
        "description": "Overrides which config key each row resolves its label/color from (defaults to `dataKey`/`name`)."
      },
      {
        "origin": "own",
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
        "origin": "own",
        "name": "payload",
        "type": "readonly ChartLegendPayloadItem[]",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "own",
        "name": "hideIcon",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": null
      },
      {
        "origin": "own",
        "name": "nameKey",
        "type": "string",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "own",
        "name": "layout",
        "type": "\"horizontal\" | \"vertical\"",
        "required": false,
        "default": "\"horizontal\"",
        "description": "`horizontal` (default) centers a wrapping row below the plot; `vertical` stacks entries for a side legend (e.g. pie/donut)."
      }
    ]
  },
  "ChartState": {
    "file": "src/registry/syncai/ui/chart.tsx",
    "props": [
      {
        "origin": "own",
        "name": "state",
        "type": "\"error\" | \"empty\"",
        "required": true,
        "default": null,
        "description": "`empty`: nothing to plot yet. `error`: the data failed to load."
      },
      {
        "origin": "own",
        "name": "title",
        "type": "ReactNode",
        "required": true,
        "default": null,
        "description": null
      },
      {
        "origin": "own",
        "name": "description",
        "type": "ReactNode",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "own",
        "name": "action",
        "type": "ReactNode",
        "required": false,
        "default": null,
        "description": "A follow-up, e.g. a retry button. Figma 2618:2666 puts it where the description sits."
      }
    ]
  },
  "Checkbox": {
    "file": "src/registry/syncai/ui/checkbox.tsx",
    "props": [
      {
        "origin": "forwarded",
        "name": "checked",
        "type": "CheckedState",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "defaultChecked",
        "type": "CheckedState",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "required",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "onCheckedChange",
        "type": "((checked: CheckedState) => void)",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "asChild",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      }
    ]
  },
  "ChipGroup": {
    "file": "src/registry/syncai/ui/chip-group.tsx",
    "props": [
      {
        "origin": "own",
        "name": "options",
        "type": "ChipGroupOption[]",
        "required": true,
        "default": null,
        "description": null
      },
      {
        "origin": "own",
        "name": "value",
        "type": "string | string[]",
        "required": true,
        "default": null,
        "description": null
      },
      {
        "origin": "own",
        "name": "max",
        "type": "number",
        "required": false,
        "default": null,
        "description": "Show this many, then \"+N more\"."
      },
      {
        "origin": "own",
        "name": "locale",
        "type": "string",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "own",
        "name": "labels",
        "type": "{ more?: ((hidden: number) => string) | undefined; less?: string | undefined; }",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "own",
        "name": "size",
        "type": "\"sm\" | \"md\"",
        "required": false,
        "default": null,
        "description": "Size of every chip."
      },
      {
        "origin": "own",
        "name": "multiple",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "own",
        "name": "onValueChange",
        "type": "((value: string) => void) | ((value: string[]) => void)",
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
        "origin": "own",
        "name": "selected",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": "Controlled toggled/selected state. Presence of this prop (even `false`) makes the chip interactive."
      },
      {
        "origin": "own",
        "name": "disabled",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Disables interaction (click, keyboard activation and dismiss)."
      },
      {
        "origin": "own",
        "name": "onDismiss",
        "type": "((event: SyntheticEvent<Element, Event>) => void)",
        "required": false,
        "default": null,
        "description": "Shows a trailing dismiss (×) control; called when it's activated."
      },
      {
        "origin": "own",
        "name": "dismissLabel",
        "type": "string",
        "required": false,
        "default": "\"移除\"",
        "description": "Accessible label for the dismiss control. Defaults to Traditional Chinese \"移除\"."
      },
      {
        "origin": "own",
        "name": "onClick",
        "type": "MouseEventHandler<HTMLSpanElement>",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "own",
        "name": "variant",
        "type": "\"info\" | \"secondary\" | \"success\" | \"error\" | \"primary\" | null",
        "required": false,
        "default": "\"primary\"",
        "description": null
      },
      {
        "origin": "own",
        "name": "size",
        "type": "\"sm\" | \"lg\" | \"md\" | null",
        "required": false,
        "default": "\"md\"",
        "description": null
      },
      {
        "origin": "own",
        "name": "interactive",
        "type": "boolean | null",
        "required": false,
        "default": null,
        "description": null
      }
    ]
  },
  "ChoiceField": {
    "file": "src/registry/syncai/ui/choice-field.tsx",
    "props": [
      {
        "origin": "own",
        "name": "label",
        "type": "ReactNode",
        "required": true,
        "default": null,
        "description": null
      },
      {
        "origin": "own",
        "name": "control",
        "type": "ReactElement<Record<string, unknown>, string | JSXElementConstructor<any>>",
        "required": true,
        "default": null,
        "description": "A Checkbox, RadioGroupItem or Switch."
      },
      {
        "origin": "own",
        "name": "description",
        "type": "ReactNode",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "own",
        "name": "trailing",
        "type": "ReactNode",
        "required": false,
        "default": null,
        "description": "A count or a value at the end of the row."
      },
      {
        "origin": "own",
        "name": "controlAt",
        "type": "\"start\" | \"end\"",
        "required": false,
        "default": null,
        "description": "Where the control sits. Defaults to the end for a Switch, the start otherwise."
      }
    ]
  },
  "FieldSet": {
    "file": "src/registry/syncai/ui/choice-field.tsx",
    "props": [
      {
        "origin": "own",
        "name": "legend",
        "type": "ReactNode",
        "required": true,
        "default": null,
        "description": null
      },
      {
        "origin": "own",
        "name": "hint",
        "type": "ReactNode",
        "required": false,
        "default": null,
        "description": "One line under the group, replaced by `error` when there is one."
      },
      {
        "origin": "own",
        "name": "error",
        "type": "ReactNode",
        "required": false,
        "default": null,
        "description": null
      }
    ]
  },
  "CodeBlock": {
    "file": "src/registry/syncai/ui/code-block.tsx",
    "props": [
      {
        "origin": "own",
        "name": "code",
        "type": "string",
        "required": true,
        "default": null,
        "description": "程式碼、指令或密鑰的原文；複製的永遠是這一份。"
      },
      {
        "origin": "own",
        "name": "variant",
        "type": "\"code\" | \"terminal\" | \"secret\"",
        "required": false,
        "default": "\"code\"",
        "description": "code 會加行號；terminal 會把開頭的「$ 」調淡；secret 會遮住，按 Show 才顯示。"
      },
      {
        "origin": "own",
        "name": "title",
        "type": "ReactNode",
        "required": false,
        "default": null,
        "description": "標題列左邊的檔名或標題，例如 robot.yaml、Terminal、API key。"
      },
      {
        "origin": "own",
        "name": "language",
        "type": "ReactNode",
        "required": false,
        "default": null,
        "description": "標題列右邊的語言，例如 YAML、Bash。"
      },
      {
        "origin": "own",
        "name": "meta",
        "type": "ReactNode",
        "required": false,
        "default": null,
        "description": "底列左邊的版本或說明。"
      }
    ]
  },
  "Code": {
    "file": "src/registry/syncai/ui/code.tsx",
    "props": []
  },
  "CollapsibleTrigger": {
    "file": "src/registry/syncai/ui/collapsible.tsx",
    "props": [
      {
        "origin": "forwarded",
        "name": "asChild",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      }
    ]
  },
  "CollapsibleContent": {
    "file": "src/registry/syncai/ui/collapsible.tsx",
    "props": [
      {
        "origin": "forwarded",
        "name": "forceMount",
        "type": "true",
        "required": false,
        "default": null,
        "description": "Used to force mounting when more control is needed. Useful when controlling animation with React animation libraries."
      },
      {
        "origin": "forwarded",
        "name": "asChild",
        "type": "boolean",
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
        "origin": "own",
        "name": "options",
        "type": "ComboboxOption[]",
        "required": true,
        "default": null,
        "description": null
      },
      {
        "origin": "own",
        "name": "disabled",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "own",
        "name": "value",
        "type": "string",
        "required": false,
        "default": null,
        "description": "Controlled selected value."
      },
      {
        "origin": "own",
        "name": "defaultValue",
        "type": "string",
        "required": false,
        "default": null,
        "description": "Uncontrolled initial selected value."
      },
      {
        "origin": "own",
        "name": "onValueChange",
        "type": "((value: string) => void)",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "own",
        "name": "placeholder",
        "type": "string",
        "required": false,
        "default": "\"Select Parameters...\"",
        "description": null
      },
      {
        "origin": "own",
        "name": "emptyMessage",
        "type": "string",
        "required": false,
        "default": "\"No results found.\"",
        "description": null
      },
      {
        "origin": "own",
        "name": "open",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": "Controlled popover open state."
      },
      {
        "origin": "own",
        "name": "defaultOpen",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Uncontrolled initial popover open state."
      },
      {
        "origin": "own",
        "name": "onOpenChange",
        "type": "((open: boolean) => void)",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "own",
        "name": "container",
        "type": "HTMLElement | null",
        "required": false,
        "default": null,
        "description": "Portal mount node for the popover content (defaults to `document.body`)."
      },
      {
        "origin": "own",
        "name": "startAdornment",
        "type": "ReactNode",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "own",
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
        "origin": "own",
        "name": "options",
        "type": "ComboboxOption[]",
        "required": true,
        "default": null,
        "description": null
      },
      {
        "origin": "own",
        "name": "value",
        "type": "string[]",
        "required": false,
        "default": null,
        "description": "Controlled selected values (chips)."
      },
      {
        "origin": "own",
        "name": "defaultValue",
        "type": "string[]",
        "required": false,
        "default": "[]",
        "description": "Uncontrolled initial selected values."
      },
      {
        "origin": "own",
        "name": "onValueChange",
        "type": "((values: string[]) => void)",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "own",
        "name": "placeholder",
        "type": "string",
        "required": false,
        "default": "\"Add...\"",
        "description": null
      },
      {
        "origin": "own",
        "name": "emptyMessage",
        "type": "string",
        "required": false,
        "default": "\"No results found.\"",
        "description": null
      },
      {
        "origin": "own",
        "name": "disabled",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "own",
        "name": "open",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": "Controlled popover open state."
      },
      {
        "origin": "own",
        "name": "defaultOpen",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Uncontrolled initial popover open state."
      },
      {
        "origin": "own",
        "name": "onOpenChange",
        "type": "((open: boolean) => void)",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "own",
        "name": "container",
        "type": "HTMLElement | null",
        "required": false,
        "default": null,
        "description": "Portal mount node for the popover content (defaults to `document.body`)."
      },
      {
        "origin": "own",
        "name": "startAdornment",
        "type": "ReactNode",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "own",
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
        "origin": "forwarded",
        "name": "open",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "defaultOpen",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "onOpenChange",
        "type": "((open: boolean) => void)",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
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
        "origin": "forwarded",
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
        "origin": "forwarded",
        "name": "container",
        "type": "Element | DocumentFragment | null",
        "required": false,
        "default": null,
        "description": "Specify a container element to portal the content into."
      },
      {
        "origin": "forwarded",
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
        "origin": "forwarded",
        "name": "forceMount",
        "type": "true",
        "required": false,
        "default": null,
        "description": "Used to force mounting when more control is needed. Useful when controlling animation with React animation libraries."
      },
      {
        "origin": "forwarded",
        "name": "asChild",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      }
    ]
  },
  "CommandPaletteKbd": {
    "file": "src/registry/syncai/ui/command-palette.tsx",
    "props": []
  },
  "CommandPaletteFooter": {
    "file": "src/registry/syncai/ui/command-palette.tsx",
    "props": [
      {
        "origin": "own",
        "name": "count",
        "type": "number",
        "required": false,
        "default": null,
        "description": "左邊那行字。預設是「N 個指令」，搜尋中則是「N 個結果」。"
      },
      {
        "origin": "own",
        "name": "searching",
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
        "origin": "own",
        "name": "groups",
        "type": "CommandPaletteGroupData[]",
        "required": true,
        "default": null,
        "description": null
      },
      {
        "origin": "own",
        "name": "placeholder",
        "type": "string",
        "required": false,
        "default": "\"輸入指令或搜尋…\"",
        "description": null
      },
      {
        "origin": "own",
        "name": "searchShortcut",
        "type": "string | null",
        "required": false,
        "default": "\"⌘K\"",
        "description": "Static hint chip at the right of the search row. Pass `null` to hide."
      },
      {
        "origin": "own",
        "name": "emptyMessage",
        "type": "string",
        "required": false,
        "default": "\"沒有找到符合的指令\"",
        "description": null
      },
      {
        "origin": "own",
        "name": "showFooter",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": null
      },
      {
        "origin": "own",
        "name": "listMaxHeight",
        "type": "number",
        "required": false,
        "default": null,
        "description": "Caps the list and lets it scroll — 320 is what 870:12575 draws."
      },
      {
        "origin": "own",
        "name": "defaultActiveValue",
        "type": "string",
        "required": false,
        "default": null,
        "description": "Row highlighted before the keyboard has moved. Defaults to the first."
      },
      {
        "origin": "own",
        "name": "defaultQuery",
        "type": "string",
        "required": false,
        "default": "\"\"",
        "description": "一打開就帶著的查詢字。給「搜尋結果」那一型用 —— 它跟預設型態的差別就是 搜尋列裡有字，所以沒有這個就示範不出來。之後使用者照樣可以改。"
      },
      {
        "origin": "own",
        "name": "onRun",
        "type": "((item: CommandPaletteItemData) => void)",
        "required": false,
        "default": null,
        "description": "Called after an item runs, e.g. to close the dialog around the surface."
      },
      {
        "origin": "own",
        "name": "openLabel",
        "type": "ReactNode",
        "required": false,
        "default": "\"開啟\"",
        "description": "被選到那一列尾端、↵ 旁邊的動詞。2468:181 寫的是「開啟」。"
      },
      {
        "origin": "own",
        "name": "query",
        "type": "string",
        "required": false,
        "default": null,
        "description": "The query, held by the caller. With it the surface filters nothing: `groups` are shown as given."
      },
      {
        "origin": "own",
        "name": "onQueryChange",
        "type": "((query: string) => void)",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "own",
        "name": "loading",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "A search is under way elsewhere: a spinner takes the shortcut's place."
      }
    ]
  },
  "CommandPaletteContent": {
    "file": "src/registry/syncai/ui/command-palette.tsx",
    "props": [
      {
        "origin": "own",
        "name": "groups",
        "type": "CommandPaletteGroupData[]",
        "required": true,
        "default": null,
        "description": null
      },
      {
        "origin": "own",
        "name": "container",
        "type": "HTMLElement | null",
        "required": false,
        "default": null,
        "description": "Portal mount node (defaults to `document.body`)."
      },
      {
        "origin": "own",
        "name": "overlayClassName",
        "type": "string",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "own",
        "name": "title",
        "type": "string",
        "required": false,
        "default": "\"Command Palette\"",
        "description": null
      },
      {
        "origin": "own",
        "name": "placeholder",
        "type": "string",
        "required": false,
        "default": "\"輸入指令或搜尋…\"",
        "description": null
      },
      {
        "origin": "own",
        "name": "searchShortcut",
        "type": "string | null",
        "required": false,
        "default": "\"⌘K\"",
        "description": "Static hint chip at the right of the search row. Pass `null` to hide."
      },
      {
        "origin": "own",
        "name": "emptyMessage",
        "type": "string",
        "required": false,
        "default": "\"沒有找到符合的指令\"",
        "description": null
      },
      {
        "origin": "own",
        "name": "showFooter",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": null
      },
      {
        "origin": "own",
        "name": "listMaxHeight",
        "type": "number",
        "required": false,
        "default": "320",
        "description": "Caps the list and lets it scroll — 320 is what 870:12575 draws."
      },
      {
        "origin": "own",
        "name": "defaultActiveValue",
        "type": "string",
        "required": false,
        "default": null,
        "description": "Row highlighted before the keyboard has moved. Defaults to the first."
      },
      {
        "origin": "own",
        "name": "defaultQuery",
        "type": "string",
        "required": false,
        "default": null,
        "description": "一打開就帶著的查詢字。給「搜尋結果」那一型用 —— 它跟預設型態的差別就是 搜尋列裡有字，所以沒有這個就示範不出來。之後使用者照樣可以改。"
      },
      {
        "origin": "forwarded",
        "name": "asChild",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "forceMount",
        "type": "true",
        "required": false,
        "default": null,
        "description": "Used to force mounting when more control is needed. Useful when controlling animation with React animation libraries."
      },
      {
        "origin": "forwarded",
        "name": "deferPointerDownOutside",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": "When `true`, a `'pointerdown'` event outside of the layered element will wait for the interaction's click event before dispatching, allowing third-party code to stop propagation of later events and cancel dismissal."
      },
      {
        "origin": "forwarded",
        "name": "onEscapeKeyDown",
        "type": "((event: KeyboardEvent) => void)",
        "required": false,
        "default": null,
        "description": "Event handler called when the escape key is down. Can be prevented."
      },
      {
        "origin": "forwarded",
        "name": "onPointerDownOutside",
        "type": "((event: PointerDownOutsideEvent) => void)",
        "required": false,
        "default": null,
        "description": "Event handler called when the a `pointerdown` event happens outside of the `DismissableLayer`. Can be prevented."
      },
      {
        "origin": "forwarded",
        "name": "onFocusOutside",
        "type": "((event: FocusOutsideEvent) => void)",
        "required": false,
        "default": null,
        "description": "Event handler called when the focus moves outside of the `DismissableLayer`. Can be prevented."
      },
      {
        "origin": "forwarded",
        "name": "onInteractOutside",
        "type": "((event: FocusOutsideEvent | PointerDownOutsideEvent) => void)",
        "required": false,
        "default": null,
        "description": "Event handler called when an interaction happens outside the `DismissableLayer`. Specifically, when a `pointerdown` event happens outside or focus moves outside of it. Can be prevented."
      },
      {
        "origin": "forwarded",
        "name": "onOpenAutoFocus",
        "type": "((event: Event) => void)",
        "required": false,
        "default": null,
        "description": "Event handler called when auto-focusing on open. Can be prevented."
      },
      {
        "origin": "forwarded",
        "name": "onCloseAutoFocus",
        "type": "((event: Event) => void)",
        "required": false,
        "default": null,
        "description": "Event handler called when auto-focusing on close. Can be prevented."
      }
    ]
  },
  "ContextMenu": {
    "file": "src/registry/syncai/ui/context-menu.tsx",
    "props": [
      {
        "origin": "forwarded",
        "name": "open",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "onOpenChange",
        "type": "((open: boolean) => void)",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "dir",
        "type": "\"ltr\" | \"rtl\"",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "modal",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      }
    ]
  },
  "ContextMenuTrigger": {
    "file": "src/registry/syncai/ui/context-menu.tsx",
    "props": [
      {
        "origin": "forwarded",
        "name": "disabled",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "asChild",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      }
    ]
  },
  "ContextMenuGroup": {
    "file": "src/registry/syncai/ui/context-menu.tsx",
    "props": [
      {
        "origin": "forwarded",
        "name": "asChild",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      }
    ]
  },
  "ContextMenuContent": {
    "file": "src/registry/syncai/ui/context-menu.tsx",
    "props": [
      {
        "origin": "own",
        "name": "container",
        "type": "HTMLElement | null",
        "required": false,
        "default": null,
        "description": "浮層要掛到哪個元素裡。預設是 body；放在有自己主題的區塊裡時，傳一個區塊內的元素，顏色才會跟著那個區塊。"
      },
      {
        "origin": "forwarded",
        "name": "asChild",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "forceMount",
        "type": "true",
        "required": false,
        "default": null,
        "description": "Used to force mounting when more control is needed. Useful when controlling animation with React animation libraries."
      },
      {
        "origin": "forwarded",
        "name": "onEscapeKeyDown",
        "type": "((event: KeyboardEvent) => void)",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "onPointerDownOutside",
        "type": "((event: PointerDownOutsideEvent) => void)",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "onFocusOutside",
        "type": "((event: FocusOutsideEvent) => void)",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "onInteractOutside",
        "type": "((event: FocusOutsideEvent | PointerDownOutsideEvent) => void)",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "onCloseAutoFocus",
        "type": "((event: Event) => void)",
        "required": false,
        "default": null,
        "description": "Event handler called when auto-focusing on close. Can be prevented."
      },
      {
        "origin": "forwarded",
        "name": "loop",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": "Whether keyboard navigation should loop around"
      },
      {
        "origin": "forwarded",
        "name": "alignOffset",
        "type": "number",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "arrowPadding",
        "type": "number",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "avoidCollisions",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "collisionBoundary",
        "type": "Boundary | Boundary[]",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "collisionPadding",
        "type": "number | Partial<Record<\"top\" | \"right\" | \"bottom\" | \"left\", number>>",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "sticky",
        "type": "\"partial\" | \"always\"",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "hideWhenDetached",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "updatePositionStrategy",
        "type": "\"always\" | \"optimized\"",
        "required": false,
        "default": null,
        "description": null
      }
    ]
  },
  "ContextMenuItem": {
    "file": "src/registry/syncai/ui/context-menu.tsx",
    "props": [
      {
        "origin": "own",
        "name": "variant",
        "type": "\"default\" | \"destructive\"",
        "required": false,
        "default": "\"default\"",
        "description": "destructive 是刪除這類動作：紅字，放在最後、前面隔一條分隔線。"
      },
      {
        "origin": "forwarded",
        "name": "onSelect",
        "type": "((event: Event) => void)",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "asChild",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "disabled",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "textValue",
        "type": "string",
        "required": false,
        "default": null,
        "description": null
      }
    ]
  },
  "ContextMenuCheckboxItem": {
    "file": "src/registry/syncai/ui/context-menu.tsx",
    "props": [
      {
        "origin": "forwarded",
        "name": "onSelect",
        "type": "((event: Event) => void)",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "asChild",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "disabled",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "checked",
        "type": "CheckedState",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "textValue",
        "type": "string",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "onCheckedChange",
        "type": "((checked: boolean) => void)",
        "required": false,
        "default": null,
        "description": null
      }
    ]
  },
  "ContextMenuRadioGroup": {
    "file": "src/registry/syncai/ui/context-menu.tsx",
    "props": [
      {
        "origin": "forwarded",
        "name": "asChild",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "value",
        "type": "string",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "onValueChange",
        "type": "((value: string) => void)",
        "required": false,
        "default": null,
        "description": null
      }
    ]
  },
  "ContextMenuRadioItem": {
    "file": "src/registry/syncai/ui/context-menu.tsx",
    "props": [
      {
        "origin": "forwarded",
        "name": "value",
        "type": "string",
        "required": true,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "onSelect",
        "type": "((event: Event) => void)",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "asChild",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "disabled",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "textValue",
        "type": "string",
        "required": false,
        "default": null,
        "description": null
      }
    ]
  },
  "ContextMenuLabel": {
    "file": "src/registry/syncai/ui/context-menu.tsx",
    "props": [
      {
        "origin": "forwarded",
        "name": "asChild",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      }
    ]
  },
  "ContextMenuSeparator": {
    "file": "src/registry/syncai/ui/context-menu.tsx",
    "props": [
      {
        "origin": "forwarded",
        "name": "asChild",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      }
    ]
  },
  "ContextMenuShortcut": {
    "file": "src/registry/syncai/ui/context-menu.tsx",
    "props": [
      {
        "origin": "own",
        "name": "pressed",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": "The shortcut is running right now."
      },
      {
        "origin": "own",
        "name": "disabled",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": "The control this key drives is disabled."
      }
    ]
  },
  "ContextMenuSub": {
    "file": "src/registry/syncai/ui/context-menu.tsx",
    "props": [
      {
        "origin": "forwarded",
        "name": "open",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "defaultOpen",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "onOpenChange",
        "type": "((open: boolean) => void)",
        "required": false,
        "default": null,
        "description": null
      }
    ]
  },
  "ContextMenuSubTrigger": {
    "file": "src/registry/syncai/ui/context-menu.tsx",
    "props": [
      {
        "origin": "forwarded",
        "name": "asChild",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "disabled",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "textValue",
        "type": "string",
        "required": false,
        "default": null,
        "description": null
      }
    ]
  },
  "ContextMenuSubContent": {
    "file": "src/registry/syncai/ui/context-menu.tsx",
    "props": [
      {
        "origin": "own",
        "name": "container",
        "type": "HTMLElement | null",
        "required": false,
        "default": null,
        "description": "同 ContextMenuContent 的 container。"
      },
      {
        "origin": "forwarded",
        "name": "asChild",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "forceMount",
        "type": "true",
        "required": false,
        "default": null,
        "description": "Used to force mounting when more control is needed. Useful when controlling animation with React animation libraries."
      },
      {
        "origin": "forwarded",
        "name": "onEscapeKeyDown",
        "type": "((event: KeyboardEvent) => void)",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "onPointerDownOutside",
        "type": "((event: PointerDownOutsideEvent) => void)",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "onFocusOutside",
        "type": "((event: FocusOutsideEvent) => void)",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "onInteractOutside",
        "type": "((event: FocusOutsideEvent | PointerDownOutsideEvent) => void)",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "loop",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": "Whether keyboard navigation should loop around"
      },
      {
        "origin": "forwarded",
        "name": "sideOffset",
        "type": "number",
        "required": false,
        "default": "14",
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "align",
        "type": "\"start\" | \"end\"",
        "required": false,
        "default": null,
        "description": "Controls the direction the subcontent appears from its anchor menu item Default: start"
      },
      {
        "origin": "forwarded",
        "name": "alignOffset",
        "type": "number",
        "required": false,
        "default": "8",
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "arrowPadding",
        "type": "number",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "avoidCollisions",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "collisionBoundary",
        "type": "Boundary | Boundary[]",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "collisionPadding",
        "type": "number | Partial<Record<\"top\" | \"right\" | \"bottom\" | \"left\", number>>",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "sticky",
        "type": "\"partial\" | \"always\"",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "hideWhenDetached",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "updatePositionStrategy",
        "type": "\"always\" | \"optimized\"",
        "required": false,
        "default": null,
        "description": null
      }
    ]
  },
  "CopyButton": {
    "file": "src/registry/syncai/ui/copy-button.tsx",
    "props": [
      {
        "origin": "own",
        "name": "value",
        "type": "string",
        "required": true,
        "default": null,
        "description": "要複製的文字。"
      },
      {
        "origin": "own",
        "name": "iconOnly",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "只顯示圖示。這時一定要給 aria-label，說出複製的是什麼（例如「Copy reference」）。"
      },
      {
        "origin": "own",
        "name": "labels",
        "type": "Partial<Record<CopyState, string>>",
        "required": false,
        "default": null,
        "description": "三種狀態的文字，預設 Copy／Copied／Not copied。"
      },
      {
        "origin": "own",
        "name": "onCopied",
        "type": "((result: \"copied\" | \"failed\") => void)",
        "required": false,
        "default": null,
        "description": "複製之後呼叫，帶結果：copied 或 failed。"
      }
    ]
  },
  "DataGrid": {
    "file": "src/registry/syncai/ui/data-grid.tsx",
    "props": [
      {
        "origin": "own",
        "name": "columns",
        "type": "DataGridColumn<TData>[]",
        "required": true,
        "default": null,
        "description": null
      },
      {
        "origin": "own",
        "name": "data",
        "type": "TData[]",
        "required": true,
        "default": null,
        "description": null
      },
      {
        "origin": "own",
        "name": "getRowId",
        "type": "(row: TData) => string",
        "required": true,
        "default": null,
        "description": null
      },
      {
        "origin": "own",
        "name": "containerClassName",
        "type": "string",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "own",
        "name": "portalContainer",
        "type": "HTMLElement | null",
        "required": false,
        "default": null,
        "description": "Portal mount node for the page-size menu. Radix portals it to document.body, which escapes a `.dark` scope — pass a node inside that scope and the menu keeps the palette its trigger is in."
      },
      {
        "origin": "own",
        "name": "selectable",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Adds a checkbox column with a header select-all control."
      },
      {
        "origin": "own",
        "name": "defaultSelectedIds",
        "type": "string[]",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "own",
        "name": "onSelectedIdsChange",
        "type": "((ids: string[]) => void)",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "own",
        "name": "reorderable",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Adds a leading drag-handle column for manual row reordering (\"Column Management\")."
      },
      {
        "origin": "own",
        "name": "rowActions",
        "type": "((row: TData) => ReactNode)",
        "required": false,
        "default": null,
        "description": "Renders a trailing \"Actions\" column (typically a row-menu button)."
      },
      {
        "origin": "own",
        "name": "rowActionsLabel",
        "type": "ReactNode",
        "required": false,
        "default": "\"Actions\"",
        "description": "The trailing column's own header. English by default, so a grid whose other headers are written in another language can say so."
      },
      {
        "origin": "own",
        "name": "searchPlaceholder",
        "type": "string",
        "required": false,
        "default": "\"輸入關鍵字...\"",
        "description": null
      },
      {
        "origin": "own",
        "name": "onSearchChange",
        "type": "((value: string) => void)",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "own",
        "name": "toolbarActions",
        "type": "DataGridAction[]",
        "required": false,
        "default": null,
        "description": "Default toolbar — search box + these action buttons."
      },
      {
        "origin": "own",
        "name": "contextualActions",
        "type": "DataGridAction[]",
        "required": false,
        "default": null,
        "description": "Replaces the default toolbar with a selection-count bar + these actions once rows are selected."
      },
      {
        "origin": "own",
        "name": "hideToolbar",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": null
      },
      {
        "origin": "own",
        "name": "hidePagination",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": null
      },
      {
        "origin": "own",
        "name": "pageSize",
        "type": "number",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "own",
        "name": "pageSizeOptions",
        "type": "number[]",
        "required": false,
        "default": "[4, 8, 12]",
        "description": null
      },
      {
        "origin": "own",
        "name": "pageSizeSuffix",
        "type": "string",
        "required": false,
        "default": null,
        "description": "When set, the page-size control reads \"{n} items\" instead of a bare number."
      },
      {
        "origin": "own",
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
        "origin": "own",
        "name": "value",
        "type": "Date",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "own",
        "name": "defaultValue",
        "type": "Date",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "own",
        "name": "onChange",
        "type": "((date: Date | undefined) => void)",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "own",
        "name": "placeholder",
        "type": "string",
        "required": false,
        "default": "\"Select date...\"",
        "description": null
      },
      {
        "origin": "own",
        "name": "open",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": "Controlled popover open state."
      },
      {
        "origin": "own",
        "name": "defaultOpen",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Uncontrolled initial popover open state."
      },
      {
        "origin": "own",
        "name": "onOpenChange",
        "type": "((open: boolean) => void)",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "own",
        "name": "avoidCollisions",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": "Passed through to the popover: set false to keep it on `side` even when that overflows the viewport. Useful when the surrounding layout reserves the popover's space and a flip would leave that reservation empty."
      },
      {
        "origin": "own",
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
        "origin": "own",
        "name": "value",
        "type": "DateRange",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "own",
        "name": "defaultValue",
        "type": "DateRange",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "own",
        "name": "onChange",
        "type": "((range: DateRange | undefined) => void)",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "own",
        "name": "closeDelay",
        "type": "number",
        "required": false,
        "default": "700",
        "description": "How long the completed range stays visible before the popover closes."
      },
      {
        "origin": "own",
        "name": "placeholder",
        "type": "string",
        "required": false,
        "default": "\"Select date range...\"",
        "description": null
      },
      {
        "origin": "own",
        "name": "open",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": "Controlled popover open state."
      },
      {
        "origin": "own",
        "name": "defaultOpen",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Uncontrolled initial popover open state."
      },
      {
        "origin": "own",
        "name": "onOpenChange",
        "type": "((open: boolean) => void)",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "own",
        "name": "avoidCollisions",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": "Passed through to the popover: set false to keep it on `side` even when that overflows the viewport. Useful when the surrounding layout reserves the popover's space and a flip would leave that reservation empty."
      },
      {
        "origin": "own",
        "name": "container",
        "type": "HTMLElement | null",
        "required": false,
        "default": null,
        "description": "Portal mount node for the popover content (defaults to `document.body`)."
      },
      {
        "origin": "own",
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
        "origin": "own",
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
        "origin": "own",
        "name": "variant",
        "type": "\"grid\" | \"horizontal\" | \"vertical\" | null",
        "required": false,
        "default": "\"horizontal\"",
        "description": null
      }
    ]
  },
  "DescriptionTerm": {
    "file": "src/registry/syncai/ui/description-list.tsx",
    "props": []
  },
  "DescriptionDetails": {
    "file": "src/registry/syncai/ui/description-list.tsx",
    "props": []
  },
  "DescriptionDot": {
    "file": "src/registry/syncai/ui/description-list.tsx",
    "props": []
  },
  "Dialog": {
    "file": "src/registry/syncai/ui/dialog.tsx",
    "props": [
      {
        "origin": "forwarded",
        "name": "open",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "defaultOpen",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "onOpenChange",
        "type": "((open: boolean) => void)",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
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
        "origin": "forwarded",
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
        "origin": "forwarded",
        "name": "container",
        "type": "Element | DocumentFragment | null",
        "required": false,
        "default": null,
        "description": "Specify a container element to portal the content into."
      },
      {
        "origin": "forwarded",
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
        "origin": "forwarded",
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
        "origin": "forwarded",
        "name": "forceMount",
        "type": "true",
        "required": false,
        "default": null,
        "description": "Used to force mounting when more control is needed. Useful when controlling animation with React animation libraries."
      },
      {
        "origin": "forwarded",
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
        "origin": "own",
        "name": "standalone",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Wraps the surface in a dialog root of its own, so DialogTitle, DialogDescription and DialogClose work in a surface that is not inside a real dialog — they are Radix parts and throw without that context. `DialogContent` leaves this off: it already has a root, and a second one would swallow the close."
      },
      {
        "origin": "own",
        "name": "size",
        "type": "\"default\" | \"sm\" | \"lg\" | \"panel\" | null",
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
        "origin": "own",
        "name": "container",
        "type": "HTMLElement | null",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "own",
        "name": "showClose",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": null
      },
      {
        "origin": "own",
        "name": "overlayClassName",
        "type": "string",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "own",
        "name": "size",
        "type": "\"default\" | \"sm\" | \"lg\" | \"panel\" | null",
        "required": false,
        "default": "\"default\"",
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "forceMount",
        "type": "true",
        "required": false,
        "default": null,
        "description": "Used to force mounting when more control is needed. Useful when controlling animation with React animation libraries."
      },
      {
        "origin": "forwarded",
        "name": "asChild",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "deferPointerDownOutside",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": "When `true`, a `'pointerdown'` event outside of the layered element will wait for the interaction's click event before dispatching, allowing third-party code to stop propagation of later events and cancel dismissal."
      },
      {
        "origin": "forwarded",
        "name": "onEscapeKeyDown",
        "type": "((event: KeyboardEvent) => void)",
        "required": false,
        "default": null,
        "description": "Event handler called when the escape key is down. Can be prevented."
      },
      {
        "origin": "forwarded",
        "name": "onPointerDownOutside",
        "type": "((event: PointerDownOutsideEvent) => void)",
        "required": false,
        "default": null,
        "description": "Event handler called when the a `pointerdown` event happens outside of the `DismissableLayer`. Can be prevented."
      },
      {
        "origin": "forwarded",
        "name": "onFocusOutside",
        "type": "((event: FocusOutsideEvent) => void)",
        "required": false,
        "default": null,
        "description": "Event handler called when the focus moves outside of the `DismissableLayer`. Can be prevented."
      },
      {
        "origin": "forwarded",
        "name": "onInteractOutside",
        "type": "((event: FocusOutsideEvent | PointerDownOutsideEvent) => void)",
        "required": false,
        "default": null,
        "description": "Event handler called when an interaction happens outside the `DismissableLayer`. Specifically, when a `pointerdown` event happens outside or focus moves outside of it. Can be prevented."
      },
      {
        "origin": "forwarded",
        "name": "onOpenAutoFocus",
        "type": "((event: Event) => void)",
        "required": false,
        "default": null,
        "description": "Event handler called when auto-focusing on open. Can be prevented."
      },
      {
        "origin": "forwarded",
        "name": "onCloseAutoFocus",
        "type": "((event: Event) => void)",
        "required": false,
        "default": null,
        "description": "Event handler called when auto-focusing on close. Can be prevented."
      }
    ]
  },
  "DialogCloseButton": {
    "file": "src/registry/syncai/ui/dialog.tsx",
    "props": [
      {
        "origin": "forwarded",
        "name": "asChild",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      }
    ]
  },
  "DialogHeader": {
    "file": "src/registry/syncai/ui/dialog.tsx",
    "props": []
  },
  "DialogFooter": {
    "file": "src/registry/syncai/ui/dialog.tsx",
    "props": [
      {
        "origin": "own",
        "name": "divider",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "293:4347 — a form's footer is fenced off by a rule and sits 25 below it; an alert's (293:4319) is neither, just 8 of air under the body. The rule carries the wider gap with it, since the two always travel together."
      }
    ]
  },
  "DialogBody": {
    "file": "src/registry/syncai/ui/dialog.tsx",
    "props": []
  },
  "DialogTitle": {
    "file": "src/registry/syncai/ui/dialog.tsx",
    "props": [
      {
        "origin": "forwarded",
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
        "origin": "forwarded",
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
        "origin": "own",
        "name": "decorative",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": "Purely visual (default) vs. a semantic separator exposed to assistive tech."
      },
      {
        "origin": "own",
        "name": "orientation",
        "type": "\"horizontal\" | \"vertical\"",
        "required": false,
        "default": "\"horizontal\"",
        "description": "Line orientation. Defaults to horizontal."
      },
      {
        "origin": "own",
        "name": "align",
        "type": "\"center\" | \"start\" | \"end\"",
        "required": false,
        "default": "\"center\"",
        "description": "Label alignment for the \"with text\" variant. Ignored when there are no children."
      },
      {
        "origin": "own",
        "name": "weight",
        "type": "\"sm\" | \"lg\" | \"md\" | null",
        "required": false,
        "default": "\"sm\"",
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "asChild",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      }
    ]
  },
  "Drawer": {
    "file": "src/registry/syncai/ui/drawer.tsx",
    "props": [
      {
        "origin": "forwarded",
        "name": "open",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "defaultOpen",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "onOpenChange",
        "type": "((open: boolean) => void)",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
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
        "origin": "forwarded",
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
        "origin": "forwarded",
        "name": "container",
        "type": "Element | DocumentFragment | null",
        "required": false,
        "default": null,
        "description": "Specify a container element to portal the content into."
      },
      {
        "origin": "forwarded",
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
        "origin": "forwarded",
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
        "origin": "forwarded",
        "name": "forceMount",
        "type": "true",
        "required": false,
        "default": null,
        "description": "Used to force mounting when more control is needed. Useful when controlling animation with React animation libraries."
      },
      {
        "origin": "forwarded",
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
        "origin": "own",
        "name": "container",
        "type": "HTMLElement | null",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "own",
        "name": "showClose",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": null
      },
      {
        "origin": "own",
        "name": "overlayClassName",
        "type": "string",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "own",
        "name": "size",
        "type": "\"default\" | \"sm\" | \"lg\" | null",
        "required": false,
        "default": "\"default\"",
        "description": null
      },
      {
        "origin": "own",
        "name": "side",
        "type": "\"top\" | \"right\" | \"bottom\" | \"left\" | null",
        "required": false,
        "default": "\"right\"",
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "forceMount",
        "type": "true",
        "required": false,
        "default": null,
        "description": "Used to force mounting when more control is needed. Useful when controlling animation with React animation libraries."
      },
      {
        "origin": "forwarded",
        "name": "asChild",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "deferPointerDownOutside",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": "When `true`, a `'pointerdown'` event outside of the layered element will wait for the interaction's click event before dispatching, allowing third-party code to stop propagation of later events and cancel dismissal."
      },
      {
        "origin": "forwarded",
        "name": "onEscapeKeyDown",
        "type": "((event: KeyboardEvent) => void)",
        "required": false,
        "default": null,
        "description": "Event handler called when the escape key is down. Can be prevented."
      },
      {
        "origin": "forwarded",
        "name": "onPointerDownOutside",
        "type": "((event: PointerDownOutsideEvent) => void)",
        "required": false,
        "default": null,
        "description": "Event handler called when the a `pointerdown` event happens outside of the `DismissableLayer`. Can be prevented."
      },
      {
        "origin": "forwarded",
        "name": "onFocusOutside",
        "type": "((event: FocusOutsideEvent) => void)",
        "required": false,
        "default": null,
        "description": "Event handler called when the focus moves outside of the `DismissableLayer`. Can be prevented."
      },
      {
        "origin": "forwarded",
        "name": "onInteractOutside",
        "type": "((event: FocusOutsideEvent | PointerDownOutsideEvent) => void)",
        "required": false,
        "default": null,
        "description": "Event handler called when an interaction happens outside the `DismissableLayer`. Specifically, when a `pointerdown` event happens outside or focus moves outside of it. Can be prevented."
      },
      {
        "origin": "forwarded",
        "name": "onOpenAutoFocus",
        "type": "((event: Event) => void)",
        "required": false,
        "default": null,
        "description": "Event handler called when auto-focusing on open. Can be prevented."
      },
      {
        "origin": "forwarded",
        "name": "onCloseAutoFocus",
        "type": "((event: Event) => void)",
        "required": false,
        "default": null,
        "description": "Event handler called when auto-focusing on close. Can be prevented."
      }
    ]
  },
  "DrawerCloseButton": {
    "file": "src/registry/syncai/ui/drawer.tsx",
    "props": [
      {
        "origin": "forwarded",
        "name": "asChild",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      }
    ]
  },
  "DrawerHeader": {
    "file": "src/registry/syncai/ui/drawer.tsx",
    "props": []
  },
  "DrawerBody": {
    "file": "src/registry/syncai/ui/drawer.tsx",
    "props": []
  },
  "DrawerFooter": {
    "file": "src/registry/syncai/ui/drawer.tsx",
    "props": []
  },
  "DrawerTitle": {
    "file": "src/registry/syncai/ui/drawer.tsx",
    "props": [
      {
        "origin": "forwarded",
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
        "origin": "forwarded",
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
        "origin": "forwarded",
        "name": "dir",
        "type": "\"ltr\" | \"rtl\"",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "open",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "defaultOpen",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "onOpenChange",
        "type": "((open: boolean) => void)",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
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
        "origin": "forwarded",
        "name": "container",
        "type": "Element | DocumentFragment | null",
        "required": false,
        "default": null,
        "description": "Specify a container element to portal the content into."
      },
      {
        "origin": "forwarded",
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
        "origin": "forwarded",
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
        "origin": "forwarded",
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
        "origin": "own",
        "name": "container",
        "type": "HTMLElement | null",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "asChild",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "forceMount",
        "type": "true",
        "required": false,
        "default": null,
        "description": "Used to force mounting when more control is needed. Useful when controlling animation with React animation libraries."
      },
      {
        "origin": "forwarded",
        "name": "onEscapeKeyDown",
        "type": "((event: KeyboardEvent) => void)",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "onPointerDownOutside",
        "type": "((event: PointerDownOutsideEvent) => void)",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "onFocusOutside",
        "type": "((event: FocusOutsideEvent) => void)",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "onInteractOutside",
        "type": "((event: FocusOutsideEvent | PointerDownOutsideEvent) => void)",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "onCloseAutoFocus",
        "type": "((event: Event) => void)",
        "required": false,
        "default": null,
        "description": "Event handler called when auto-focusing on close. Can be prevented."
      },
      {
        "origin": "forwarded",
        "name": "loop",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": "Whether keyboard navigation should loop around"
      },
      {
        "origin": "forwarded",
        "name": "side",
        "type": "\"top\" | \"right\" | \"bottom\" | \"left\"",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "sideOffset",
        "type": "number",
        "required": false,
        "default": "4",
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "align",
        "type": "\"center\" | \"start\" | \"end\"",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "alignOffset",
        "type": "number",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "arrowPadding",
        "type": "number",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "avoidCollisions",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "collisionBoundary",
        "type": "Boundary | Boundary[]",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "collisionPadding",
        "type": "number | Partial<Record<\"top\" | \"right\" | \"bottom\" | \"left\", number>>",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "sticky",
        "type": "\"partial\" | \"always\"",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "hideWhenDetached",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "updatePositionStrategy",
        "type": "\"always\" | \"optimized\"",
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
        "origin": "own",
        "name": "inset",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "own",
        "name": "variant",
        "type": "\"default\" | \"destructive\"",
        "required": false,
        "default": "\"default\"",
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "onSelect",
        "type": "((event: Event) => void)",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "asChild",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "disabled",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "textValue",
        "type": "string",
        "required": false,
        "default": null,
        "description": null
      }
    ]
  },
  "DropdownMenuCheckboxItem": {
    "file": "src/registry/syncai/ui/dropdown-menu.tsx",
    "props": [
      {
        "origin": "forwarded",
        "name": "onSelect",
        "type": "((event: Event) => void)",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "asChild",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "disabled",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "checked",
        "type": "CheckedState",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "textValue",
        "type": "string",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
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
        "origin": "forwarded",
        "name": "asChild",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "value",
        "type": "string",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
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
        "origin": "forwarded",
        "name": "value",
        "type": "string",
        "required": true,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "onSelect",
        "type": "((event: Event) => void)",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "asChild",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "disabled",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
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
        "origin": "own",
        "name": "inset",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "asChild",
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
        "origin": "forwarded",
        "name": "asChild",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      }
    ]
  },
  "DropdownMenuShortcut": {
    "file": "src/registry/syncai/ui/dropdown-menu.tsx",
    "props": []
  },
  "DropdownMenuSub": {
    "file": "src/registry/syncai/ui/dropdown-menu.tsx",
    "props": [
      {
        "origin": "forwarded",
        "name": "open",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "defaultOpen",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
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
        "origin": "own",
        "name": "inset",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "asChild",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "disabled",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "textValue",
        "type": "string",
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
        "origin": "own",
        "name": "container",
        "type": "HTMLElement | null",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "asChild",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "forceMount",
        "type": "true",
        "required": false,
        "default": null,
        "description": "Used to force mounting when more control is needed. Useful when controlling animation with React animation libraries."
      },
      {
        "origin": "forwarded",
        "name": "onEscapeKeyDown",
        "type": "((event: KeyboardEvent) => void)",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "onPointerDownOutside",
        "type": "((event: PointerDownOutsideEvent) => void)",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "onFocusOutside",
        "type": "((event: FocusOutsideEvent) => void)",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "onInteractOutside",
        "type": "((event: FocusOutsideEvent | PointerDownOutsideEvent) => void)",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "loop",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": "Whether keyboard navigation should loop around"
      },
      {
        "origin": "forwarded",
        "name": "sideOffset",
        "type": "number",
        "required": false,
        "default": "14",
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "align",
        "type": "\"start\" | \"end\"",
        "required": false,
        "default": null,
        "description": "Controls the direction the subcontent appears from its anchor menu item Default: start"
      },
      {
        "origin": "forwarded",
        "name": "alignOffset",
        "type": "number",
        "required": false,
        "default": "8",
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "arrowPadding",
        "type": "number",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "avoidCollisions",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "collisionBoundary",
        "type": "Boundary | Boundary[]",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "collisionPadding",
        "type": "number | Partial<Record<\"top\" | \"right\" | \"bottom\" | \"left\", number>>",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "sticky",
        "type": "\"partial\" | \"always\"",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "hideWhenDetached",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "updatePositionStrategy",
        "type": "\"always\" | \"optimized\"",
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
        "origin": "own",
        "name": "title",
        "type": "ReactNode",
        "required": true,
        "default": null,
        "description": null
      },
      {
        "origin": "own",
        "name": "variant",
        "type": "\"error\" | \"no-data\" | \"no-results\" | \"onboarding\"",
        "required": false,
        "default": "\"no-data\"",
        "description": "Semantic scenario — also selects the default icon + chip tone."
      },
      {
        "origin": "own",
        "name": "icon",
        "type": "ReactNode",
        "required": false,
        "default": null,
        "description": "Overrides the variant's default icon (e.g. a lucide element or custom illustration)."
      },
      {
        "origin": "own",
        "name": "description",
        "type": "ReactNode",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "own",
        "name": "actions",
        "type": "ReactNode",
        "required": false,
        "default": null,
        "description": "Primary/secondary action button(s) rendered below the description."
      },
      {
        "origin": "own",
        "name": "size",
        "type": "\"sm\" | \"lg\" | \"md\" | null",
        "required": false,
        "default": "\"lg\"",
        "description": null
      },
      {
        "origin": "own",
        "name": "orientation",
        "type": "\"stacked\" | \"inline\" | null",
        "required": false,
        "default": null,
        "description": null
      }
    ]
  },
  "Facets": {
    "file": "src/registry/syncai/ui/facets.tsx",
    "props": [
      {
        "origin": "own",
        "name": "facets",
        "type": "Facet[]",
        "required": true,
        "default": null,
        "description": null
      },
      {
        "origin": "own",
        "name": "value",
        "type": "FacetValue",
        "required": true,
        "default": null,
        "description": null
      },
      {
        "origin": "own",
        "name": "onValueChange",
        "type": "(value: FacetValue) => void",
        "required": true,
        "default": null,
        "description": null
      },
      {
        "origin": "own",
        "name": "result",
        "type": "ReactNode",
        "required": false,
        "default": null,
        "description": "The result line in the header, like \"8 of 24 recordings\"."
      },
      {
        "origin": "own",
        "name": "max",
        "type": "number",
        "required": false,
        "default": null,
        "description": "Show this many rows per facet, then \"Show all\"."
      },
      {
        "origin": "own",
        "name": "locale",
        "type": "string",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "own",
        "name": "labels",
        "type": "FacetsLabels",
        "required": false,
        "default": null,
        "description": null
      }
    ]
  },
  "FacetsDrawer": {
    "file": "src/registry/syncai/ui/facets.tsx",
    "props": [
      {
        "origin": "own",
        "name": "facets",
        "type": "Facet[]",
        "required": true,
        "default": null,
        "description": null
      },
      {
        "origin": "own",
        "name": "value",
        "type": "FacetValue",
        "required": true,
        "default": null,
        "description": null
      },
      {
        "origin": "own",
        "name": "onValueChange",
        "type": "(value: FacetValue) => void",
        "required": true,
        "default": null,
        "description": null
      },
      {
        "origin": "own",
        "name": "open",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "own",
        "name": "defaultOpen",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": null
      },
      {
        "origin": "own",
        "name": "onOpenChange",
        "type": "((open: boolean) => void)",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "own",
        "name": "container",
        "type": "HTMLElement | null",
        "required": false,
        "default": null,
        "description": "Where the drawer portals to; keep it inside a themed scope."
      },
      {
        "origin": "own",
        "name": "modal",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "own",
        "name": "trigger",
        "type": "ReactElement<unknown, string | JSXElementConstructor<any>>",
        "required": false,
        "default": null,
        "description": "Replaces the default \"Filters\" button with its active count."
      },
      {
        "origin": "own",
        "name": "result",
        "type": "ReactNode",
        "required": false,
        "default": null,
        "description": "The result line in the header, like \"8 of 24 recordings\"."
      },
      {
        "origin": "own",
        "name": "max",
        "type": "number",
        "required": false,
        "default": null,
        "description": "Show this many rows per facet, then \"Show all\"."
      },
      {
        "origin": "own",
        "name": "locale",
        "type": "string",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "own",
        "name": "labels",
        "type": "FacetsLabels",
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
        "origin": "own",
        "name": "id",
        "type": "string",
        "required": true,
        "default": null,
        "description": "The control's id; the message underneath takes `${id}-help`."
      },
      {
        "origin": "own",
        "name": "label",
        "type": "ReactNode",
        "required": false,
        "default": null,
        "description": "Rendered above the control. Pass an empty string for a field whose label lives somewhere else (a settings row, say) and keep the aria wiring."
      },
      {
        "origin": "own",
        "name": "hint",
        "type": "ReactNode",
        "required": false,
        "default": null,
        "description": "One line under the control, replaced by `error` when there is one."
      },
      {
        "origin": "own",
        "name": "error",
        "type": "ReactNode",
        "required": false,
        "default": null,
        "description": "Marks the control invalid and replaces the hint."
      },
      {
        "origin": "own",
        "name": "required",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": "Adds the required mark after the label. Shorthand for `marker=\"required\"`."
      },
      {
        "origin": "own",
        "name": "marker",
        "type": "\"info\" | \"required\" | \"optional\"",
        "required": false,
        "default": null,
        "description": "The mark after the label. The library draws four (2681:123-2681:176) and they say different things: `required` is a rule, `optional` is permission, `info` says the hint underneath is worth reading. Only one at a time."
      },
      {
        "origin": "own",
        "name": "optionalLabel",
        "type": "ReactNode",
        "required": false,
        "default": "\"(optional)\"",
        "description": "The words the optional mark shows. The library writes \"(optional)\" because its labels are English; this file's callers are not, so it is a prop rather than a string baked into the component."
      },
      {
        "origin": "own",
        "name": "disabled",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": "Greys the label, its mark and the message with --text-disabled (2681:322). The library dims with a lower-contrast colour, never opacity. It does not disable the control: pass `disabled` to that as well."
      }
    ]
  },
  "FileUpload": {
    "file": "src/registry/syncai/ui/file-upload.tsx",
    "props": [
      {
        "origin": "own",
        "name": "accept",
        "type": "string",
        "required": false,
        "default": null,
        "description": "Comma-separated MIME types / extensions accepted by the native file input."
      },
      {
        "origin": "own",
        "name": "multiple",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": "Allow selecting/dropping more than one file at a time."
      },
      {
        "origin": "own",
        "name": "disabled",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "own",
        "name": "label",
        "type": "string",
        "required": false,
        "default": "\"Click to upload or drag and drop\"",
        "description": "Primary dropzone label, e.g. \"Click to upload or drag and drop\"."
      },
      {
        "origin": "own",
        "name": "hint",
        "type": "string",
        "required": false,
        "default": "\"SVG, PNG, JPG or GIF (max. 800x400px)\"",
        "description": "Secondary hint below the label, e.g. accepted formats + max size."
      },
      {
        "origin": "own",
        "name": "onFilesSelected",
        "type": "((files: File[]) => void)",
        "required": false,
        "default": null,
        "description": "Fires with the raw `File[]` whenever new files are accepted."
      },
      {
        "origin": "own",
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
        "origin": "own",
        "name": "asChild",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": "把樣式套到唯一的子元素上，而不是自己渲染一個 <button> —— 包 Link 或 a 的時候用。"
      },
      {
        "origin": "own",
        "name": "variant",
        "type": "\"link\" | \"default\" | \"destructive\" | \"secondary\" | \"ghost\" | null",
        "required": false,
        "default": null,
        "description": "這顆按鈕在畫面上的份量。一個區塊裡只該有一顆 default。"
      },
      {
        "origin": "own",
        "name": "size",
        "type": "\"default\" | \"sm\" | \"lg\" | \"icon\" | null",
        "required": false,
        "default": null,
        "description": "高度與左右內距。icon 是正方形，給只有圖示沒有文字的按鈕。"
      },
      {
        "origin": "own",
        "name": "loading",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": "換成旋轉圖示並擋下點擊。按鈕本身不會變 disabled，所以仍然聚焦得到、讀得出來。"
      },
      {
        "origin": "own",
        "name": "multiple",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": "Allow selecting/dropping more than one file at a time."
      },
      {
        "origin": "own",
        "name": "accept",
        "type": "string",
        "required": false,
        "default": null,
        "description": "Comma-separated MIME types / extensions accepted by the native file input."
      },
      {
        "origin": "own",
        "name": "onFilesSelected",
        "type": "((files: File[]) => void)",
        "required": false,
        "default": null,
        "description": "Fires with the raw `File[]` whenever new files are accepted."
      }
    ]
  },
  "FilterForm": {
    "file": "src/registry/syncai/ui/filter-form.tsx",
    "props": [
      {
        "origin": "own",
        "name": "action",
        "type": "string",
        "required": false,
        "default": null,
        "description": "The path the URL points at; the current one when left out."
      },
      {
        "origin": "own",
        "name": "onNavigate",
        "type": "Navigate",
        "required": false,
        "default": "browserNavigate",
        "description": "Where the new URL goes; the browser's history by default."
      },
      {
        "origin": "own",
        "name": "delay",
        "type": "number",
        "required": false,
        "default": "400",
        "description": "How long after the last key typing applies, in ms."
      },
      {
        "origin": "own",
        "name": "drop",
        "type": "string[]",
        "required": false,
        "default": "[\"page\"]",
        "description": "Keys never carried into the URL."
      },
      {
        "origin": "own",
        "name": "defaults",
        "type": "Record<string, string>",
        "required": false,
        "default": null,
        "description": "Values that mean \"no filter\", by key, so they stay out of the URL: `{ site: \"any\" }`."
      },
      {
        "origin": "own",
        "name": "label",
        "type": "string",
        "required": false,
        "default": "\"Filters\"",
        "description": "The search landmark's name."
      }
    ]
  },
  "Filters": {
    "file": "src/registry/syncai/ui/filters.tsx",
    "props": [
      {
        "origin": "own",
        "name": "fields",
        "type": "FilterField[]",
        "required": true,
        "default": null,
        "description": null
      },
      {
        "origin": "own",
        "name": "value",
        "type": "FilterRule[]",
        "required": false,
        "default": null,
        "description": "The rules, when the caller keeps them (in the URL, say)."
      },
      {
        "origin": "own",
        "name": "defaultValue",
        "type": "FilterRule[]",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "own",
        "name": "onValueChange",
        "type": "((rules: FilterRule[]) => void)",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "own",
        "name": "result",
        "type": "ReactNode",
        "required": false,
        "default": null,
        "description": "The line at the end of the bar, like \"16 of 40 robots\"."
      },
      {
        "origin": "own",
        "name": "labels",
        "type": "Partial<{ filter: string; clearAll: string; and: string; searchFields: string; noFields: string; apply: string; back: string; from: string; to: string; value: string; edit: (rule: string) => string; remove: (rule: string) => string; operators: { contains: string; not_contains: string; is: string; is_not: string; any_of: string; none_of: string; eq: string; neq: string; lt: string; gt: string; between: string; before: string; after: string; is_true: string; is_false: string; }; }>",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "own",
        "name": "locale",
        "type": "string",
        "required": false,
        "default": null,
        "description": "BCP 47 tag for numbers and dates; the browser's when left out."
      },
      {
        "origin": "own",
        "name": "container",
        "type": "HTMLElement | null",
        "required": false,
        "default": null,
        "description": "Where the picker mounts; `document.body` by default."
      }
    ]
  },
  "FilterViews": {
    "file": "src/registry/syncai/ui/filters.tsx",
    "props": [
      {
        "origin": "own",
        "name": "views",
        "type": "FilterView[]",
        "required": true,
        "default": null,
        "description": null
      },
      {
        "origin": "own",
        "name": "rules",
        "type": "FilterRule[]",
        "required": true,
        "default": null,
        "description": "The rules on the bar now; the view holding the same rules is the picked one."
      },
      {
        "origin": "own",
        "name": "onSelect",
        "type": "(view: FilterView) => void",
        "required": true,
        "default": null,
        "description": null
      },
      {
        "origin": "own",
        "name": "onSave",
        "type": "((label: string, rules: FilterRule[]) => void)",
        "required": false,
        "default": null,
        "description": "Shows Save View while the bar holds rules no view has."
      },
      {
        "origin": "own",
        "name": "labels",
        "type": "Partial<{ savedViews: string; modified: string; reset: string; saveView: string; viewName: string; save: string; }>",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "own",
        "name": "container",
        "type": "HTMLElement | null",
        "required": false,
        "default": null,
        "description": "Where the Save View box mounts; `document.body` by default."
      }
    ]
  },
  "MissionForm": {
    "file": "src/registry/syncai/ui/form.tsx",
    "props": [
      {
        "origin": "own",
        "name": "defaultValues",
        "type": "Partial<MissionValues>",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "own",
        "name": "onSave",
        "type": "((values: MissionValues) => void | Promise<void>)",
        "required": false,
        "default": null,
        "description": "Saves the values; throw a FormError to refuse them."
      },
      {
        "origin": "own",
        "name": "onCancel",
        "type": "(() => void)",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "own",
        "name": "mode",
        "type": "\"create\" | \"edit\"",
        "required": false,
        "default": "\"create\"",
        "description": "Edit keeps the button off until something changes, and says Saved after."
      },
      {
        "origin": "own",
        "name": "container",
        "type": "HTMLElement | null",
        "required": false,
        "default": null,
        "description": "Where the robot list mounts; `document.body` by default."
      }
    ]
  },
  "GroupedList": {
    "file": "src/registry/syncai/ui/grouped-list.tsx",
    "props": []
  },
  "GroupedListSection": {
    "file": "src/registry/syncai/ui/grouped-list.tsx",
    "props": [
      {
        "origin": "own",
        "name": "label",
        "type": "ReactNode",
        "required": false,
        "default": null,
        "description": "組名，以大寫小字顯示在底板上方。"
      }
    ]
  },
  "GroupedListRow": {
    "file": "src/registry/syncai/ui/grouped-list.tsx",
    "props": [
      {
        "origin": "own",
        "name": "title",
        "type": "ReactNode",
        "required": true,
        "default": null,
        "description": "標題，Medium 16。"
      },
      {
        "origin": "own",
        "name": "icon",
        "type": "ReactNode",
        "required": false,
        "default": null,
        "description": "前方圖示，20。只在它真的幫得上忙時才放；同一組裡要嘛都有、要嘛都沒有。"
      },
      {
        "origin": "own",
        "name": "meta",
        "type": "ReactNode",
        "required": false,
        "default": null,
        "description": "標題下的說明，12。"
      },
      {
        "origin": "own",
        "name": "trailing",
        "type": "ReactNode",
        "required": false,
        "default": null,
        "description": "後方：GroupedListStatus、GroupedListValue，或可點列的箭頭。"
      },
      {
        "origin": "own",
        "name": "asChild",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "整列可點時傳一個 a 或 button，才會有 hover 與聚焦框。"
      }
    ]
  },
  "GroupedListStatus": {
    "file": "src/registry/syncai/ui/grouped-list.tsx",
    "props": [
      {
        "origin": "own",
        "name": "status",
        "type": "\"none\" | \"done\" | \"warning\" | \"active\" | \"offline\" | \"danger\" | \"normal\" | \"waiting\"",
        "required": true,
        "default": null,
        "description": "狀態圖形，見 Status Glyph。"
      }
    ]
  },
  "GroupedListValue": {
    "file": "src/registry/syncai/ui/grouped-list.tsx",
    "props": []
  },
  "HoverCard": {
    "file": "src/registry/syncai/ui/hover-card.tsx",
    "props": [
      {
        "origin": "forwarded",
        "name": "open",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "defaultOpen",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "onOpenChange",
        "type": "((open: boolean) => void)",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "openDelay",
        "type": "number",
        "required": false,
        "default": "500",
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "closeDelay",
        "type": "number",
        "required": false,
        "default": "300",
        "description": null
      }
    ]
  },
  "HoverCardContent": {
    "file": "src/registry/syncai/ui/hover-card.tsx",
    "props": [
      {
        "origin": "own",
        "name": "container",
        "type": "HTMLElement | null",
        "required": false,
        "default": null,
        "description": "浮層要掛在哪個節點底下；預設是 document.body。"
      },
      {
        "origin": "forwarded",
        "name": "forceMount",
        "type": "true",
        "required": false,
        "default": null,
        "description": "Used to force mounting when more control is needed. Useful when controlling animation with React animation libraries."
      },
      {
        "origin": "forwarded",
        "name": "onEscapeKeyDown",
        "type": "((event: KeyboardEvent) => void)",
        "required": false,
        "default": null,
        "description": "Event handler called when the escape key is down. Can be prevented."
      },
      {
        "origin": "forwarded",
        "name": "onPointerDownOutside",
        "type": "((event: PointerDownOutsideEvent) => void)",
        "required": false,
        "default": null,
        "description": "Event handler called when the a `pointerdown` event happens outside of the `HoverCard`. Can be prevented."
      },
      {
        "origin": "forwarded",
        "name": "onFocusOutside",
        "type": "((event: FocusOutsideEvent) => void)",
        "required": false,
        "default": null,
        "description": "Event handler called when the focus moves outside of the `HoverCard`. Can be prevented."
      },
      {
        "origin": "forwarded",
        "name": "onInteractOutside",
        "type": "((event: FocusOutsideEvent | PointerDownOutsideEvent) => void)",
        "required": false,
        "default": null,
        "description": "Event handler called when an interaction happens outside the `HoverCard`. Specifically, when a `pointerdown` event happens outside or focus moves outside of it. Can be prevented."
      },
      {
        "origin": "forwarded",
        "name": "asChild",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "side",
        "type": "\"top\" | \"right\" | \"bottom\" | \"left\"",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "sideOffset",
        "type": "number",
        "required": false,
        "default": "8",
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "align",
        "type": "\"center\" | \"start\" | \"end\"",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "alignOffset",
        "type": "number",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "arrowPadding",
        "type": "number",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "avoidCollisions",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "collisionBoundary",
        "type": "Boundary | Boundary[]",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "collisionPadding",
        "type": "number | Partial<Record<\"top\" | \"right\" | \"bottom\" | \"left\", number>>",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "sticky",
        "type": "\"partial\" | \"always\"",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "hideWhenDetached",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "updatePositionStrategy",
        "type": "\"always\" | \"optimized\"",
        "required": false,
        "default": null,
        "description": null
      }
    ]
  },
  "IconTile": {
    "file": "src/registry/syncai/ui/icon-tile.tsx",
    "props": [
      {
        "origin": "own",
        "name": "dot",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Shows the corner status dot."
      },
      {
        "origin": "own",
        "name": "size",
        "type": "\"sm\" | \"lg\" | \"md\" | \"xl\" | null",
        "required": false,
        "default": null,
        "description": "sm 32、md 40、lg 48、xl 64；圖示依序是 16、20、24、24。xl 的圓角是 16，其餘 8。"
      },
      {
        "origin": "own",
        "name": "tone",
        "type": "\"warning\" | \"neutral\" | \"danger\" | \"muted\" | null",
        "required": false,
        "default": null,
        "description": "色調。neutral 是品牌淡色，給一般類別；muted 是灰，給 Item 與導覽選單；warning、danger 表示嚴重程度。狀態點跟著色調換色。"
      },
      {
        "origin": "own",
        "name": "shape",
        "type": "\"circle\" | \"square\" | null",
        "required": false,
        "default": null,
        "description": "square 是圓角方塊，circle 是全圓；在圓形上，狀態點會往內收到圓邊上。"
      }
    ]
  },
  "InlineEdit": {
    "file": "src/registry/syncai/ui/inline-edit.tsx",
    "props": [
      {
        "origin": "own",
        "name": "value",
        "type": "string",
        "required": true,
        "default": null,
        "description": "The saved text. The component shows it and keeps no copy once editing ends."
      },
      {
        "origin": "own",
        "name": "onChange",
        "type": "(value: string) => void",
        "required": true,
        "default": null,
        "description": "Called once per edit with the trimmed text; not when it is unchanged, and not when it is empty unless multiline (a note may be cleared, a name may not)."
      },
      {
        "origin": "own",
        "name": "label",
        "type": "string",
        "required": true,
        "default": null,
        "description": "What editing does, such as Rename dataset: the field's name, and the button's description at rest."
      },
      {
        "origin": "own",
        "name": "maxLength",
        "type": "number",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "own",
        "name": "multiline",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Wrap at rest, and edit in a Textarea that grows as it is typed into."
      },
      {
        "origin": "own",
        "name": "maxRows",
        "type": "number",
        "required": false,
        "default": null,
        "description": "With multiline, the most lines shown, at rest and while editing, before the text scrolls."
      },
      {
        "origin": "own",
        "name": "placeholder",
        "type": "string",
        "required": false,
        "default": null,
        "description": "Shown muted when the value is empty, at rest and in the empty field."
      }
    ]
  },
  "InlineStatus": {
    "file": "src/registry/syncai/ui/inline-status.tsx",
    "props": [
      {
        "origin": "own",
        "name": "status",
        "type": "\"none\" | \"done\" | \"warning\" | \"active\" | \"offline\" | \"danger\" | \"normal\" | \"waiting\"",
        "required": true,
        "default": null,
        "description": "狀態，決定圖形；只有 warning、danger 會讓文字上色。"
      },
      {
        "origin": "own",
        "name": "variant",
        "type": "\"inline\" | \"eyebrow\"",
        "required": false,
        "default": null,
        "description": "inline：14 Medium，放在句子或表格裡。eyebrow：12 粗體大寫，放在標題上方當小標。"
      }
    ]
  },
  "InputGroup": {
    "file": "src/registry/syncai/ui/input-group.tsx",
    "props": [
      {
        "origin": "own",
        "name": "inputSize",
        "type": "\"default\" | \"sm\" | \"lg\"",
        "required": false,
        "default": "\"default\"",
        "description": "高度，跟 Input 的 inputSize 一樣：sm 32、default 40、lg 48。"
      }
    ]
  },
  "InputGroupInput": {
    "file": "src/registry/syncai/ui/input-group.tsx",
    "props": []
  },
  "InputGroupAddon": {
    "file": "src/registry/syncai/ui/input-group.tsx",
    "props": []
  },
  "InputGroupButton": {
    "file": "src/registry/syncai/ui/input-group.tsx",
    "props": []
  },
  "InputOTP": {
    "file": "src/registry/syncai/ui/input-otp.tsx",
    "props": [
      {
        "origin": "own",
        "name": "mask",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Draw a dot in each filled box instead of the character, for a PIN."
      },
      {
        "origin": "forwarded",
        "name": "maxLength",
        "type": "number",
        "required": true,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "value",
        "type": "string",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "onChange",
        "type": "((newValue: string) => unknown)",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "textAlign",
        "type": "\"center\" | \"right\" | \"left\"",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "onComplete",
        "type": "((...args: any[]) => unknown)",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "pushPasswordManagerStrategy",
        "type": "\"none\" | \"increase-width\"",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "pasteTransformer",
        "type": "((pasted: string) => string)",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "containerClassName",
        "type": "string",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "noScriptCSSFallback",
        "type": "string | null",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "nonce",
        "type": "string",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "render",
        "type": "InputOTPRenderFn",
        "required": false,
        "default": null,
        "description": null
      }
    ]
  },
  "InputOTPGroup": {
    "file": "src/registry/syncai/ui/input-otp.tsx",
    "props": []
  },
  "InputOTPSlot": {
    "file": "src/registry/syncai/ui/input-otp.tsx",
    "props": [
      {
        "origin": "own",
        "name": "index",
        "type": "number",
        "required": true,
        "default": null,
        "description": null
      }
    ]
  },
  "InputOTPSeparator": {
    "file": "src/registry/syncai/ui/input-otp.tsx",
    "props": []
  },
  "Input": {
    "file": "src/registry/syncai/ui/input.tsx",
    "props": [
      {
        "origin": "own",
        "name": "inputSize",
        "type": "\"default\" | \"sm\" | \"lg\" | null",
        "required": false,
        "default": "\"default\"",
        "description": null
      }
    ]
  },
  "Textarea": {
    "file": "src/registry/syncai/ui/input.tsx",
    "props": []
  },
  "ItemStrip": {
    "file": "src/registry/syncai/ui/item-strip.tsx",
    "props": [
      {
        "origin": "own",
        "name": "items",
        "type": "ItemStripItem[]",
        "required": true,
        "default": null,
        "description": null
      },
      {
        "origin": "own",
        "name": "current",
        "type": "string",
        "required": true,
        "default": null,
        "description": "The current item's key."
      },
      {
        "origin": "own",
        "name": "onCurrentChange",
        "type": "(key: string) => void",
        "required": true,
        "default": null,
        "description": null
      },
      {
        "origin": "own",
        "name": "keys",
        "type": "{ previous: string; next: string; previousLabel?: string | undefined; nextLabel?: string | undefined; }",
        "required": false,
        "default": null,
        "description": "Page-wide keys for previous and next, quiet while someone types and shown in the arrows' tooltips. Leave out when the page binds its own."
      },
      {
        "origin": "own",
        "name": "locale",
        "type": "string",
        "required": false,
        "default": null,
        "description": "BCP 47 tag for the numbers; the browser's when left out."
      },
      {
        "origin": "own",
        "name": "labels",
        "type": "Partial<{ strip: string; previous: string; next: string; position: (n: string, total: string, item: ItemStripItem) => string; done: string; changed: string; untouched: string; }>",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "own",
        "name": "container",
        "type": "HTMLElement | null",
        "required": false,
        "default": null,
        "description": "Where the tooltips mount; `document.body` by default."
      }
    ]
  },
  "Item": {
    "file": "src/registry/syncai/ui/item.tsx",
    "props": [
      {
        "origin": "own",
        "name": "size",
        "type": "\"default\" | \"compact\"",
        "required": false,
        "default": "\"default\"",
        "description": "default 有標題和說明，高 62；compact 只有標題，高 48，右邊常放數量。"
      },
      {
        "origin": "own",
        "name": "asChild",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "把樣式套到唯一的子元素上 —— 整列可點時傳一個 a 或 button，才會有 hover 與聚焦框。"
      }
    ]
  },
  "ItemMedia": {
    "file": "src/registry/syncai/ui/item.tsx",
    "props": [
      {
        "origin": "own",
        "name": "dot",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": "Shows the corner status dot."
      },
      {
        "origin": "own",
        "name": "size",
        "type": "\"sm\" | \"lg\" | \"md\" | \"xl\" | null",
        "required": false,
        "default": null,
        "description": "sm 32、md 40、lg 48、xl 64；圖示依序是 16、20、24、24。xl 的圓角是 16，其餘 8。"
      },
      {
        "origin": "own",
        "name": "tone",
        "type": "\"warning\" | \"neutral\" | \"danger\" | \"muted\" | null",
        "required": false,
        "default": null,
        "description": "色調。neutral 是品牌淡色，給一般類別；muted 是灰，給 Item 與導覽選單；warning、danger 表示嚴重程度。狀態點跟著色調換色。"
      },
      {
        "origin": "own",
        "name": "shape",
        "type": "\"circle\" | \"square\" | null",
        "required": false,
        "default": null,
        "description": "square 是圓角方塊，circle 是全圓；在圓形上，狀態點會往內收到圓邊上。"
      }
    ]
  },
  "ItemContent": {
    "file": "src/registry/syncai/ui/item.tsx",
    "props": []
  },
  "ItemTitle": {
    "file": "src/registry/syncai/ui/item.tsx",
    "props": []
  },
  "ItemDescription": {
    "file": "src/registry/syncai/ui/item.tsx",
    "props": []
  },
  "ItemActions": {
    "file": "src/registry/syncai/ui/item.tsx",
    "props": []
  },
  "ItemMeta": {
    "file": "src/registry/syncai/ui/item.tsx",
    "props": []
  },
  "ItemCard": {
    "file": "src/registry/syncai/ui/item.tsx",
    "props": [
      {
        "origin": "own",
        "name": "asChild",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "整張卡是連結時傳一個 a 或 button，才會有 hover 與聚焦框。"
      }
    ]
  },
  "ItemCardHeader": {
    "file": "src/registry/syncai/ui/item.tsx",
    "props": []
  },
  "ItemCardBody": {
    "file": "src/registry/syncai/ui/item.tsx",
    "props": []
  },
  "ItemCardFooter": {
    "file": "src/registry/syncai/ui/item.tsx",
    "props": []
  },
  "Kbd": {
    "file": "src/registry/syncai/ui/kbd.tsx",
    "props": [
      {
        "origin": "own",
        "name": "pressed",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "The shortcut is running right now."
      },
      {
        "origin": "own",
        "name": "disabled",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "The control this key drives is disabled."
      }
    ]
  },
  "KbdGroup": {
    "file": "src/registry/syncai/ui/kbd.tsx",
    "props": []
  },
  "List": {
    "file": "src/registry/syncai/ui/list.tsx",
    "props": [
      {
        "origin": "own",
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
        "origin": "own",
        "name": "interactive",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Gives the row its hover and press treatment; with `onClick`, also makes it keyboard-actionable."
      },
      {
        "origin": "own",
        "name": "selected",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Holds the pressed treatment as the row's resting state — the current/checked item."
      },
      {
        "origin": "own",
        "name": "onClick",
        "type": "MouseEventHandler<HTMLLIElement>",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "own",
        "name": "variant",
        "type": "\"divided\" | \"card\" | null",
        "required": false,
        "default": "\"divided\"",
        "description": null
      }
    ]
  },
  "ListItemLeading": {
    "file": "src/registry/syncai/ui/list.tsx",
    "props": []
  },
  "ListItemContent": {
    "file": "src/registry/syncai/ui/list.tsx",
    "props": []
  },
  "ListItemTitle": {
    "file": "src/registry/syncai/ui/list.tsx",
    "props": []
  },
  "ListItemDescription": {
    "file": "src/registry/syncai/ui/list.tsx",
    "props": []
  },
  "ListItemMeta": {
    "file": "src/registry/syncai/ui/list.tsx",
    "props": []
  },
  "ListItemTrailing": {
    "file": "src/registry/syncai/ui/list.tsx",
    "props": []
  },
  "LoadMore": {
    "file": "src/registry/syncai/ui/load-more.tsx",
    "props": [
      {
        "origin": "own",
        "name": "shown",
        "type": "number",
        "required": true,
        "default": null,
        "description": "目前顯示幾筆。"
      },
      {
        "origin": "own",
        "name": "total",
        "type": "number",
        "required": true,
        "default": null,
        "description": "總共幾筆。"
      },
      {
        "origin": "own",
        "name": "step",
        "type": "number",
        "required": true,
        "default": null,
        "description": "每次多載幾筆。"
      },
      {
        "origin": "own",
        "name": "onLoadMore",
        "type": "() => void",
        "required": true,
        "default": null,
        "description": null
      },
      {
        "origin": "own",
        "name": "loading",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": null
      }
    ]
  },
  "OrbitalSpinner": {
    "file": "src/registry/syncai/ui/loading-overlay.tsx",
    "props": []
  },
  "SuccessMark": {
    "file": "src/registry/syncai/ui/loading-overlay.tsx",
    "props": [
      {
        "origin": "own",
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
        "origin": "own",
        "name": "open",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": "Whether the scrim and its card are on screen."
      },
      {
        "origin": "own",
        "name": "state",
        "type": "\"loading\" | \"complete\"",
        "required": false,
        "default": "\"loading\"",
        "description": "`loading` spins; `complete` ticks."
      },
      {
        "origin": "own",
        "name": "label",
        "type": "ReactNode",
        "required": false,
        "default": "\"載入中...\"",
        "description": "Caption under the rings."
      },
      {
        "origin": "own",
        "name": "completeLabel",
        "type": "ReactNode",
        "required": false,
        "default": "\"完成\"",
        "description": "Caption under the tick."
      },
      {
        "origin": "own",
        "name": "container",
        "type": "HTMLElement | null",
        "required": false,
        "default": null,
        "description": "Portal mount node (defaults to `document.body`)."
      }
    ]
  },
  "Marker": {
    "file": "src/registry/syncai/ui/marker.tsx",
    "props": [
      {
        "origin": "own",
        "name": "status",
        "type": "\"warning\" | \"default\" | \"danger\" | \"unread\"",
        "required": false,
        "default": "\"default\"",
        "description": null
      },
      {
        "origin": "own",
        "name": "align",
        "type": "\"center\" | \"start\"",
        "required": false,
        "default": "\"center\"",
        "description": "start：標籤靠左，線只在右邊。"
      }
    ]
  },
  "MarkerRow": {
    "file": "src/registry/syncai/ui/marker.tsx",
    "props": [
      {
        "origin": "own",
        "name": "status",
        "type": "\"none\" | \"done\" | \"warning\" | \"active\" | \"offline\" | \"danger\" | \"normal\" | \"waiting\"",
        "required": true,
        "default": null,
        "description": null
      },
      {
        "origin": "own",
        "name": "title",
        "type": "ReactNode",
        "required": true,
        "default": null,
        "description": null
      },
      {
        "origin": "own",
        "name": "detail",
        "type": "ReactNode",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "own",
        "name": "time",
        "type": "ReactNode",
        "required": false,
        "default": null,
        "description": "時間，例如 22:04:13；可傳 <time>。"
      }
    ]
  },
  "Menu": {
    "file": "src/registry/syncai/ui/menu.tsx",
    "props": []
  },
  "MenuGroup": {
    "file": "src/registry/syncai/ui/menu.tsx",
    "props": []
  },
  "MenuLabel": {
    "file": "src/registry/syncai/ui/menu.tsx",
    "props": [
      {
        "origin": "own",
        "name": "inset",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      }
    ]
  },
  "MenuSeparator": {
    "file": "src/registry/syncai/ui/menu.tsx",
    "props": []
  },
  "MenuShortcut": {
    "file": "src/registry/syncai/ui/menu.tsx",
    "props": []
  },
  "MenuItem": {
    "file": "src/registry/syncai/ui/menu.tsx",
    "props": [
      {
        "origin": "own",
        "name": "asChild",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": null
      },
      {
        "origin": "own",
        "name": "inset",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "own",
        "name": "disabled",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "own",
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
        "origin": "own",
        "name": "open",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "own",
        "name": "defaultOpen",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": null
      },
      {
        "origin": "own",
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
        "origin": "own",
        "name": "inset",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      }
    ]
  },
  "MenuSubContent": {
    "file": "src/registry/syncai/ui/menu.tsx",
    "props": []
  },
  "Meter": {
    "file": "src/registry/syncai/ui/meter.tsx",
    "props": [
      {
        "origin": "own",
        "name": "value",
        "type": "number",
        "required": true,
        "default": null,
        "description": "0–100。"
      },
      {
        "origin": "own",
        "name": "label",
        "type": "string",
        "required": true,
        "default": null,
        "description": "量的是什麼，例如 Battery；會以大寫顯示，也是讀屏念出的名稱。"
      },
      {
        "origin": "own",
        "name": "layout",
        "type": "\"stacked\" | \"inline\"",
        "required": false,
        "default": "\"stacked\"",
        "description": "stacked：標籤和數值在軌道上方。inline：標籤、軌道、數值排成一列。"
      },
      {
        "origin": "own",
        "name": "low",
        "type": "number",
        "required": false,
        "default": "30",
        "description": "低於這個百分比轉成 Warning 並標上 LOW，軌道上也畫在這裡。"
      },
      {
        "origin": "own",
        "name": "critical",
        "type": "number",
        "required": false,
        "default": "10",
        "description": "低於這個百分比轉成 Critical，要小於 low。"
      }
    ]
  },
  "NavigationMenu": {
    "file": "src/registry/syncai/ui/navigation-menu.tsx",
    "props": [
      {
        "origin": "own",
        "name": "viewport",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": "預設 true：所有面板共用一個框，換選單時框跟著內容改大小。false 時每個面板各自掛在自己的觸發鈕底下。"
      },
      {
        "origin": "forwarded",
        "name": "value",
        "type": "string",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "defaultValue",
        "type": "string",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "onValueChange",
        "type": "((value: string) => void)",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "dir",
        "type": "\"ltr\" | \"rtl\"",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "orientation",
        "type": "\"horizontal\" | \"vertical\"",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "delayDuration",
        "type": "number",
        "required": false,
        "default": null,
        "description": "The duration from when the pointer enters the trigger until the tooltip gets opened."
      },
      {
        "origin": "forwarded",
        "name": "skipDelayDuration",
        "type": "number",
        "required": false,
        "default": null,
        "description": "How much time a user has to enter another trigger without incurring a delay again."
      },
      {
        "origin": "forwarded",
        "name": "asChild",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      }
    ]
  },
  "NavigationMenuList": {
    "file": "src/registry/syncai/ui/navigation-menu.tsx",
    "props": [
      {
        "origin": "forwarded",
        "name": "asChild",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      }
    ]
  },
  "NavigationMenuItem": {
    "file": "src/registry/syncai/ui/navigation-menu.tsx",
    "props": [
      {
        "origin": "forwarded",
        "name": "value",
        "type": "string",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "asChild",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      }
    ]
  },
  "NavigationMenuTrigger": {
    "file": "src/registry/syncai/ui/navigation-menu.tsx",
    "props": [
      {
        "origin": "own",
        "name": "active",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": "目前的頁面在這個面板裡。觸發鈕跟著畫成選中的樣子，面板關著也看得出人在哪一區。"
      },
      {
        "origin": "forwarded",
        "name": "asChild",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      }
    ]
  },
  "NavigationMenuContent": {
    "file": "src/registry/syncai/ui/navigation-menu.tsx",
    "props": [
      {
        "origin": "forwarded",
        "name": "forceMount",
        "type": "true",
        "required": false,
        "default": null,
        "description": "Used to force mounting when more control is needed. Useful when controlling animation with React animation libraries."
      },
      {
        "origin": "forwarded",
        "name": "asChild",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "deferPointerDownOutside",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": "When `true`, a `'pointerdown'` event outside of the layered element will wait for the interaction's click event before dispatching, allowing third-party code to stop propagation of later events and cancel dismissal."
      },
      {
        "origin": "forwarded",
        "name": "onEscapeKeyDown",
        "type": "((event: KeyboardEvent) => void)",
        "required": false,
        "default": null,
        "description": "Event handler called when the escape key is down. Can be prevented."
      },
      {
        "origin": "forwarded",
        "name": "onPointerDownOutside",
        "type": "((event: PointerDownOutsideEvent) => void)",
        "required": false,
        "default": null,
        "description": "Event handler called when the a `pointerdown` event happens outside of the `DismissableLayer`. Can be prevented."
      },
      {
        "origin": "forwarded",
        "name": "onFocusOutside",
        "type": "((event: FocusOutsideEvent) => void)",
        "required": false,
        "default": null,
        "description": "Event handler called when the focus moves outside of the `DismissableLayer`. Can be prevented."
      },
      {
        "origin": "forwarded",
        "name": "onInteractOutside",
        "type": "((event: FocusOutsideEvent | PointerDownOutsideEvent) => void)",
        "required": false,
        "default": null,
        "description": "Event handler called when an interaction happens outside the `DismissableLayer`. Specifically, when a `pointerdown` event happens outside or focus moves outside of it. Can be prevented."
      }
    ]
  },
  "NavigationMenuViewport": {
    "file": "src/registry/syncai/ui/navigation-menu.tsx",
    "props": [
      {
        "origin": "forwarded",
        "name": "forceMount",
        "type": "true",
        "required": false,
        "default": null,
        "description": "Used to force mounting when more control is needed. Useful when controlling animation with React animation libraries."
      },
      {
        "origin": "forwarded",
        "name": "asChild",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      }
    ]
  },
  "NavigationMenuLink": {
    "file": "src/registry/syncai/ui/navigation-menu.tsx",
    "props": [
      {
        "origin": "forwarded",
        "name": "active",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "onSelect",
        "type": "((event: Event) => void)",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "asChild",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      }
    ]
  },
  "NavigationMenuCard": {
    "file": "src/registry/syncai/ui/navigation-menu.tsx",
    "props": [
      {
        "origin": "own",
        "name": "title",
        "type": "ReactNode",
        "required": true,
        "default": null,
        "description": null
      },
      {
        "origin": "own",
        "name": "icon",
        "type": "ReactNode",
        "required": false,
        "default": null,
        "description": "左邊的圖示，放進 sm 的 muted Icon Tile。"
      },
      {
        "origin": "own",
        "name": "description",
        "type": "ReactNode",
        "required": false,
        "default": null,
        "description": "標題底下一行說明。"
      },
      {
        "origin": "forwarded",
        "name": "onSelect",
        "type": "((event: Event) => void)",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "asChild",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "active",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      }
    ]
  },
  "NavigationMenuIndicator": {
    "file": "src/registry/syncai/ui/navigation-menu.tsx",
    "props": [
      {
        "origin": "forwarded",
        "name": "forceMount",
        "type": "true",
        "required": false,
        "default": null,
        "description": "Used to force mounting when more control is needed. Useful when controlling animation with React animation libraries."
      },
      {
        "origin": "forwarded",
        "name": "asChild",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      }
    ]
  },
  "NotificationCenter": {
    "file": "src/registry/syncai/ui/notification-center.tsx",
    "props": []
  },
  "NotificationCenterHeader": {
    "file": "src/registry/syncai/ui/notification-center.tsx",
    "props": []
  },
  "NotificationCenterTitle": {
    "file": "src/registry/syncai/ui/notification-center.tsx",
    "props": []
  },
  "NotificationCount": {
    "file": "src/registry/syncai/ui/notification-center.tsx",
    "props": [
      {
        "origin": "own",
        "name": "count",
        "type": "number",
        "required": true,
        "default": null,
        "description": "未讀數。0 的時候整顆不畫 —— 一個寫著 0 的紅點比沒有紅點更吵。"
      },
      {
        "origin": "own",
        "name": "max",
        "type": "number",
        "required": false,
        "default": "99",
        "description": "超過這個數就顯示為 `{max}+`。預設 99。"
      }
    ]
  },
  "NotificationCenterAction": {
    "file": "src/registry/syncai/ui/notification-center.tsx",
    "props": []
  },
  "NotificationFilters": {
    "file": "src/registry/syncai/ui/notification-center.tsx",
    "props": []
  },
  "NotificationFilter": {
    "file": "src/registry/syncai/ui/notification-center.tsx",
    "props": [
      {
        "origin": "own",
        "name": "active",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": null
      }
    ]
  },
  "NotificationList": {
    "file": "src/registry/syncai/ui/notification-center.tsx",
    "props": []
  },
  "NotificationCard": {
    "file": "src/registry/syncai/ui/notification-center.tsx",
    "props": [
      {
        "origin": "own",
        "name": "status",
        "type": "\"unread\" | \"read\"",
        "required": false,
        "default": "\"unread\"",
        "description": "未讀的卡帶一層品牌色的薄底；已讀退回面板色。"
      },
      {
        "origin": "own",
        "name": "interactive",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "加上滑過與按下的反應。有 `onClick` 時也讓它變成鍵盤操作得到的控制項。"
      },
      {
        "origin": "own",
        "name": "onClick",
        "type": "MouseEventHandler<HTMLLIElement>",
        "required": false,
        "default": null,
        "description": null
      }
    ]
  },
  "NotificationCardHeader": {
    "file": "src/registry/syncai/ui/notification-center.tsx",
    "props": []
  },
  "NotificationCardTitle": {
    "file": "src/registry/syncai/ui/notification-center.tsx",
    "props": []
  },
  "NotificationNew": {
    "file": "src/registry/syncai/ui/notification-center.tsx",
    "props": []
  },
  "NotificationCardDescription": {
    "file": "src/registry/syncai/ui/notification-center.tsx",
    "props": [
      {
        "origin": "own",
        "name": "muted",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "已讀的說明再淡一階。"
      }
    ]
  },
  "NotificationCardTime": {
    "file": "src/registry/syncai/ui/notification-center.tsx",
    "props": []
  },
  "NotificationCenterFooter": {
    "file": "src/registry/syncai/ui/notification-center.tsx",
    "props": []
  },
  "PageHeader": {
    "file": "src/registry/syncai/ui/page-header.tsx",
    "props": [
      {
        "origin": "own",
        "name": "title",
        "type": "ReactNode",
        "required": true,
        "default": null,
        "description": null
      },
      {
        "origin": "own",
        "name": "as",
        "type": "\"h2\" | \"h1\"",
        "required": false,
        "default": null,
        "description": "頁面只有一個 h1；放在另一個標題底下時改成 h2。"
      },
      {
        "origin": "own",
        "name": "breadcrumb",
        "type": "ReactNode",
        "required": false,
        "default": null,
        "description": "放一個 <Breadcrumb>。"
      },
      {
        "origin": "own",
        "name": "status",
        "type": "ReactNode",
        "required": false,
        "default": null,
        "description": "最多一個 <InlineStatus>。"
      },
      {
        "origin": "own",
        "name": "badges",
        "type": "ReactNode",
        "required": false,
        "default": null,
        "description": "固定屬性的 <Badge>，例如 Production、Beta、版本。"
      },
      {
        "origin": "own",
        "name": "description",
        "type": "ReactNode",
        "required": false,
        "default": null,
        "description": "一行說明。"
      },
      {
        "origin": "own",
        "name": "meta",
        "type": "ReactNode",
        "required": false,
        "default": null,
        "description": "<MetaPill> 們：筆數、負責人、更新時間。"
      },
      {
        "origin": "own",
        "name": "actions",
        "type": "ReactNode",
        "required": false,
        "default": null,
        "description": "右側的 <Button> 們，頁面唯一的 Primary 放最右邊；shell 時用 size=\"sm\"。"
      },
      {
        "origin": "own",
        "name": "size",
        "type": "\"default\" | \"shell\"",
        "required": false,
        "default": "\"default\"",
        "description": "shell：在 app shell 的 Top Bar 底下，標題 16、間距更緊。"
      }
    ]
  },
  "MetaPill": {
    "file": "src/registry/syncai/ui/page-header.tsx",
    "props": [
      {
        "origin": "own",
        "name": "href",
        "type": "string",
        "required": false,
        "default": null,
        "description": "有 href 時是一個加底線的連結。"
      }
    ]
  },
  "Pagination": {
    "file": "src/registry/syncai/ui/pagination.tsx",
    "props": []
  },
  "PaginationContent": {
    "file": "src/registry/syncai/ui/pagination.tsx",
    "props": []
  },
  "PaginationItem": {
    "file": "src/registry/syncai/ui/pagination.tsx",
    "props": []
  },
  "PaginationLink": {
    "file": "src/registry/syncai/ui/pagination.tsx",
    "props": [
      {
        "origin": "own",
        "name": "isActive",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      }
    ]
  },
  "PaginationFirst": {
    "file": "src/registry/syncai/ui/pagination.tsx",
    "props": []
  },
  "PaginationPrevious": {
    "file": "src/registry/syncai/ui/pagination.tsx",
    "props": []
  },
  "PaginationNext": {
    "file": "src/registry/syncai/ui/pagination.tsx",
    "props": []
  },
  "PaginationLast": {
    "file": "src/registry/syncai/ui/pagination.tsx",
    "props": []
  },
  "PaginationEllipsis": {
    "file": "src/registry/syncai/ui/pagination.tsx",
    "props": []
  },
  "PaginationPageSize": {
    "file": "src/registry/syncai/ui/pagination.tsx",
    "props": [
      {
        "origin": "own",
        "name": "value",
        "type": "number",
        "required": true,
        "default": null,
        "description": "Rows shown per page."
      },
      {
        "origin": "own",
        "name": "onValueChange",
        "type": "(value: number) => void",
        "required": true,
        "default": null,
        "description": null
      },
      {
        "origin": "own",
        "name": "options",
        "type": "number[]",
        "required": false,
        "default": "[10, 20, 50]",
        "description": "Sizes to offer; defaults to the file's 10 / 20 / 50."
      },
      {
        "origin": "own",
        "name": "suffix",
        "type": "string",
        "required": false,
        "default": "\"\"",
        "description": "Appended after the number in the trigger and the rows, e.g. \" 筆\"."
      },
      {
        "origin": "own",
        "name": "label",
        "type": "ReactNode",
        "required": false,
        "default": "\"Rows Per Page\"",
        "description": null
      },
      {
        "origin": "own",
        "name": "container",
        "type": "HTMLElement | null",
        "required": false,
        "default": null,
        "description": "Where to portal the menu — an element inside a scoped `.light`/`.dark` subtree, or the menu lands on document.body in the wrong palette."
      }
    ]
  },
  "PhoneInput": {
    "file": "src/registry/syncai/ui/phone-input.tsx",
    "props": [
      {
        "origin": "own",
        "name": "value",
        "type": "string",
        "required": false,
        "default": null,
        "description": "E.164, such as +886912345678."
      },
      {
        "origin": "own",
        "name": "onValueChange",
        "type": "((e164: string | undefined, country: CountryCode) => void)",
        "required": false,
        "default": null,
        "description": "Called on every change with the E.164 number, or undefined while it is incomplete."
      },
      {
        "origin": "own",
        "name": "defaultCountry",
        "type": "\"AC\" | \"AD\" | \"AE\" | \"AF\" | \"AG\" | \"AI\" | \"AL\" | \"AM\" | \"AO\" | \"AR\" | \"AS\" | \"AT\" | \"AU\" | \"AW\" | \"AX\" | \"AZ\" | \"BA\" | \"BB\" | \"BD\" | \"BE\" | \"BF\" | \"BG\" | \"BH\" | \"BI\" | \"BJ\" | \"BL\" | \"BM\" | \"BN\" | \"BO\" | \"BQ\" | \"BR\" | \"BS\" | \"BT\" | \"BW\" | \"BY\" | \"BZ\" | \"CA\" | \"CC\" | \"CD\" | \"CF\" | \"CG\" | \"CH\" | \"CI\" | \"CK\" | \"CL\" | \"CM\" | \"CN\" | \"CO\" | \"CR\" | \"CU\" | \"CV\" | \"CW\" | \"CX\" | \"CY\" | \"CZ\" | \"DE\" | \"DJ\" | \"DK\" | \"DM\" | \"DO\" | \"DZ\" | \"EC\" | \"EE\" | \"EG\" | \"EH\" | \"ER\" | \"ES\" | \"ET\" | \"FI\" | \"FJ\" | \"FK\" | \"FM\" | \"FO\" | \"FR\" | \"GA\" | \"GB\" | \"GD\" | \"GE\" | \"GF\" | \"GG\" | \"GH\" | \"GI\" | \"GL\" | \"GM\" | \"GN\" | \"GP\" | \"GQ\" | \"GR\" | \"GT\" | \"GU\" | \"GW\" | \"GY\" | \"HK\" | \"HN\" | \"HR\" | \"HT\" | \"HU\" | \"ID\" | \"IE\" | \"IL\" | \"IM\" | \"IN\" | \"IO\" | \"IQ\" | \"IR\" | \"IS\" | \"IT\" | \"JE\" | \"JM\" | \"JO\" | \"JP\" | \"KE\" | \"KG\" | \"KH\" | \"KI\" | \"KM\" | \"KN\" | \"KP\" | \"KR\" | \"KW\" | \"KY\" | \"KZ\" | \"LA\" | \"LB\" | \"LC\" | \"LI\" | \"LK\" | \"LR\" | \"LS\" | \"LT\" | \"LU\" | \"LV\" | \"LY\" | \"MA\" | \"MC\" | \"MD\" | \"ME\" | \"MF\" | \"MG\" | \"MH\" | \"MK\" | \"ML\" | \"MM\" | \"MN\" | \"MO\" | \"MP\" | \"MQ\" | \"MR\" | \"MS\" | \"MT\" | \"MU\" | \"MV\" | \"MW\" | \"MX\" | \"MY\" | \"MZ\" | \"NA\" | \"NC\" | \"NE\" | \"NF\" | \"NG\" | \"NI\" | \"NL\" | \"NO\" | \"NP\" | \"NR\" | \"NU\" | \"NZ\" | \"OM\" | \"PA\" | \"PE\" | \"PF\" | \"PG\" | \"PH\" | \"PK\" | \"PL\" | \"PM\" | \"PR\" | \"PS\" | \"PT\" | \"PW\" | \"PY\" | \"QA\" | \"RE\" | \"RO\" | \"RS\" | \"RU\" | \"RW\" | \"SA\" | \"SB\" | \"SC\" | \"SD\" | \"SE\" | \"SG\" | \"SH\" | \"SI\" | \"SJ\" | \"SK\" | \"SL\" | \"SM\" | \"SN\" | \"SO\" | \"SR\" | \"SS\" | \"ST\" | \"SV\" | \"SX\" | \"SY\" | \"SZ\" | \"TA\" | \"TC\" | \"TD\" | \"TG\" | \"TH\" | \"TJ\" | \"TK\" | \"TL\" | \"TM\" | \"TN\" | \"TO\" | \"TR\" | \"TT\" | \"TV\" | \"TW\" | \"TZ\" | \"UA\" | \"UG\" | \"US\" | \"UY\" | \"UZ\" | \"VA\" | \"VC\" | \"VE\" | \"VG\" | \"VI\" | \"VN\" | \"VU\" | \"WF\" | \"WS\" | \"XK\" | \"YE\" | \"YT\" | \"ZA\" | \"ZM\" | \"ZW\"",
        "required": false,
        "default": "\"TW\"",
        "description": null
      },
      {
        "origin": "own",
        "name": "countryOptions",
        "type": "CountryCode[]",
        "required": false,
        "default": null,
        "description": "Limit the country list, such as to the countries you operate in."
      },
      {
        "origin": "own",
        "name": "placeholder",
        "type": "string",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "own",
        "name": "disabled",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "own",
        "name": "readOnly",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "own",
        "name": "id",
        "type": "string",
        "required": false,
        "default": null,
        "description": "Goes on the number box, so a Field's label names it."
      },
      {
        "origin": "own",
        "name": "aria-label",
        "type": "string",
        "required": false,
        "default": null,
        "description": "Wins over `labels.phoneNumber` and over a Field's label."
      },
      {
        "origin": "own",
        "name": "aria-invalid",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "own",
        "name": "aria-describedby",
        "type": "string",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "own",
        "name": "onBlur",
        "type": "FocusEventHandler<HTMLInputElement>",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "own",
        "name": "labels",
        "type": "Partial<PhoneInputLabels>",
        "required": false,
        "default": null,
        "description": "The words it says, to translate them."
      },
      {
        "origin": "own",
        "name": "locale",
        "type": "string",
        "required": false,
        "default": "\"en\"",
        "description": "The language of the country names and their order, a BCP 47 tag such as zh-TW."
      },
      {
        "origin": "own",
        "name": "container",
        "type": "HTMLElement | null",
        "required": false,
        "default": null,
        "description": "Where the country list mounts; see Select."
      }
    ]
  },
  "Popover": {
    "file": "src/registry/syncai/ui/popover.tsx",
    "props": [
      {
        "origin": "forwarded",
        "name": "open",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "defaultOpen",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "onOpenChange",
        "type": "((open: boolean) => void)",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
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
        "origin": "forwarded",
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
        "origin": "forwarded",
        "name": "asChild",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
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
        "origin": "forwarded",
        "name": "container",
        "type": "Element | DocumentFragment | null",
        "required": false,
        "default": null,
        "description": "Specify a container element to portal the content into."
      },
      {
        "origin": "forwarded",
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
        "origin": "forwarded",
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
        "origin": "own",
        "name": "container",
        "type": "HTMLElement | null",
        "required": false,
        "default": null,
        "description": "Portal mount node for the popover surface (defaults to `document.body`)."
      },
      {
        "origin": "own",
        "name": "showArrow",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Renders a small triangle pointing back at the trigger."
      },
      {
        "origin": "forwarded",
        "name": "forceMount",
        "type": "true",
        "required": false,
        "default": null,
        "description": "Used to force mounting when more control is needed. Useful when controlling animation with React animation libraries."
      },
      {
        "origin": "forwarded",
        "name": "asChild",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "deferPointerDownOutside",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": "When `true`, a `'pointerdown'` event outside of the layered element will wait for the interaction's click event before dispatching, allowing third-party code to stop propagation of later events and cancel dismissal."
      },
      {
        "origin": "forwarded",
        "name": "onEscapeKeyDown",
        "type": "((event: KeyboardEvent) => void)",
        "required": false,
        "default": null,
        "description": "Event handler called when the escape key is down. Can be prevented."
      },
      {
        "origin": "forwarded",
        "name": "onPointerDownOutside",
        "type": "((event: PointerDownOutsideEvent) => void)",
        "required": false,
        "default": null,
        "description": "Event handler called when the a `pointerdown` event happens outside of the `DismissableLayer`. Can be prevented."
      },
      {
        "origin": "forwarded",
        "name": "onFocusOutside",
        "type": "((event: FocusOutsideEvent) => void)",
        "required": false,
        "default": null,
        "description": "Event handler called when the focus moves outside of the `DismissableLayer`. Can be prevented."
      },
      {
        "origin": "forwarded",
        "name": "onInteractOutside",
        "type": "((event: FocusOutsideEvent | PointerDownOutsideEvent) => void)",
        "required": false,
        "default": null,
        "description": "Event handler called when an interaction happens outside the `DismissableLayer`. Specifically, when a `pointerdown` event happens outside or focus moves outside of it. Can be prevented."
      },
      {
        "origin": "forwarded",
        "name": "onOpenAutoFocus",
        "type": "((event: Event) => void)",
        "required": false,
        "default": null,
        "description": "Event handler called when auto-focusing on open. Can be prevented."
      },
      {
        "origin": "forwarded",
        "name": "onCloseAutoFocus",
        "type": "((event: Event) => void)",
        "required": false,
        "default": null,
        "description": "Event handler called when auto-focusing on close. Can be prevented."
      },
      {
        "origin": "forwarded",
        "name": "side",
        "type": "\"top\" | \"right\" | \"bottom\" | \"left\"",
        "required": false,
        "default": "\"bottom\"",
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "sideOffset",
        "type": "number",
        "required": false,
        "default": "8",
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "align",
        "type": "\"center\" | \"start\" | \"end\"",
        "required": false,
        "default": "\"center\"",
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "alignOffset",
        "type": "number",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "arrowPadding",
        "type": "number",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "avoidCollisions",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "collisionBoundary",
        "type": "Boundary | Boundary[]",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "collisionPadding",
        "type": "number | Partial<Record<\"top\" | \"right\" | \"bottom\" | \"left\", number>>",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "sticky",
        "type": "\"partial\" | \"always\"",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "hideWhenDetached",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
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
        "origin": "own",
        "name": "destructive",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "own",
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
        "origin": "own",
        "name": "value",
        "type": "number | null",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "own",
        "name": "status",
        "type": "\"warning\" | \"default\" | \"success\" | \"error\"",
        "required": false,
        "default": "\"default\"",
        "description": "Flat semantic fill instead of the brand gradient."
      },
      {
        "origin": "own",
        "name": "glow",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Adds a soft outer glow to the fill (used for the \"in-progress\" emphasis size in the Figma spec)."
      },
      {
        "origin": "own",
        "name": "size",
        "type": "\"sm\" | \"lg\" | \"md\" | null",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "asChild",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "max",
        "type": "number",
        "required": false,
        "default": "100",
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "getValueLabel",
        "type": "((value: number, max: number) => string)",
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
        "origin": "own",
        "name": "value",
        "type": "number | null",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "own",
        "name": "max",
        "type": "number",
        "required": false,
        "default": "100",
        "description": null
      },
      {
        "origin": "own",
        "name": "size",
        "type": "\"sm\" | \"lg\" | \"md\"",
        "required": false,
        "default": "\"md\"",
        "description": null
      },
      {
        "origin": "own",
        "name": "status",
        "type": "\"warning\" | \"default\" | \"success\" | \"error\"",
        "required": false,
        "default": "\"default\"",
        "description": null
      },
      {
        "origin": "own",
        "name": "showLabel",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Centers a rounded percentage readout — only really legible at `size=\"lg\"`."
      },
      {
        "origin": "own",
        "name": "caption",
        "type": "ReactNode",
        "required": false,
        "default": null,
        "description": "A caption under the readout (799:11636 puts \"使用率\" there). Needs `showLabel`."
      }
    ]
  },
  "ProjectSwitcher": {
    "file": "src/registry/syncai/ui/project-switcher.tsx",
    "props": [
      {
        "origin": "own",
        "name": "projects",
        "type": "readonly SwitcherProject[]",
        "required": true,
        "default": null,
        "description": "The projects to list: all of them, or the server's matches for `search`."
      },
      {
        "origin": "own",
        "name": "onSelect",
        "type": "(project: SwitcherProject) => void",
        "required": true,
        "default": null,
        "description": null
      },
      {
        "origin": "own",
        "name": "current",
        "type": "SwitcherProject | null",
        "required": false,
        "default": "null",
        "description": "The project the page shows. It may be outside `projects`; it still names the trigger."
      },
      {
        "origin": "own",
        "name": "recent",
        "type": "readonly SwitcherProject[]",
        "required": false,
        "default": "[]",
        "description": "Most recent first. Shown above the list while nothing is typed."
      },
      {
        "origin": "own",
        "name": "search",
        "type": "string",
        "required": false,
        "default": null,
        "description": "With `onSearchChange`, the server searches: the list shows `projects` as given and filters nothing itself."
      },
      {
        "origin": "own",
        "name": "onSearchChange",
        "type": "((search: string) => void)",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "own",
        "name": "loading",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "A server search is under way."
      },
      {
        "origin": "own",
        "name": "onCreate",
        "type": "(() => void)",
        "required": false,
        "default": null,
        "description": "Shows New project at the end. Leave out for a viewer who may not create one."
      },
      {
        "origin": "own",
        "name": "onViewAll",
        "type": "(() => void)",
        "required": false,
        "default": null,
        "description": "Shows View all at the end."
      },
      {
        "origin": "own",
        "name": "mark",
        "type": "((project: SwitcherProject) => ReactNode)",
        "required": false,
        "default": null,
        "description": "The mark before a name, such as a logo. Defaults to the first letter on a tile."
      },
      {
        "origin": "own",
        "name": "open",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "own",
        "name": "onOpenChange",
        "type": "((open: boolean) => void)",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "own",
        "name": "defaultOpen",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": null
      },
      {
        "origin": "own",
        "name": "labels",
        "type": "Partial<ProjectSwitcherLabels>",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "own",
        "name": "container",
        "type": "HTMLElement | null",
        "required": false,
        "default": null,
        "description": "Portal mount node for the panel."
      }
    ]
  },
  "QuestionField": {
    "file": "src/registry/syncai/ui/questionnaire.tsx",
    "props": [
      {
        "origin": "own",
        "name": "question",
        "type": "Question",
        "required": true,
        "default": null,
        "description": null
      },
      {
        "origin": "own",
        "name": "value",
        "type": "Answer",
        "required": true,
        "default": null,
        "description": null
      },
      {
        "origin": "own",
        "name": "onChange",
        "type": "(value: Answer) => void",
        "required": true,
        "default": null,
        "description": null
      },
      {
        "origin": "own",
        "name": "error",
        "type": "ReactNode",
        "required": false,
        "default": null,
        "description": "Shown under the question; set when a required one is left empty."
      },
      {
        "origin": "own",
        "name": "number",
        "type": "ReactNode",
        "required": false,
        "default": null,
        "description": "Put before the title, like \"1.\"."
      },
      {
        "origin": "own",
        "name": "labels",
        "type": "Partial<{ submit: string; required: string; review: string; position: (n: number, total: number) => string; percent: (n: number) => string; progress: string; answers: string; edit: string; editQuestion: (n: number) => string; back: string; next: string; notAnswered: string; scaleAnswer: (value: number, max: number) => string; upTo: (max: number) => string; requiredMark: string; }>",
        "required": false,
        "default": null,
        "description": null
      }
    ]
  },
  "Questionnaire": {
    "file": "src/registry/syncai/ui/questionnaire.tsx",
    "props": [
      {
        "origin": "own",
        "name": "questions",
        "type": "Question[]",
        "required": true,
        "default": null,
        "description": null
      },
      {
        "origin": "own",
        "name": "onSubmit",
        "type": "(answers: Answers) => void",
        "required": true,
        "default": null,
        "description": null
      },
      {
        "origin": "own",
        "name": "mode",
        "type": "\"list\" | \"paged\"",
        "required": false,
        "default": "\"paged\"",
        "description": "One question per page, or every question on one form."
      },
      {
        "origin": "own",
        "name": "defaultAnswers",
        "type": "Answers",
        "required": false,
        "default": "{}",
        "description": null
      },
      {
        "origin": "own",
        "name": "review",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Paged only: a last page listing every answer with Edit, before sending."
      },
      {
        "origin": "own",
        "name": "defaultStep",
        "type": "number",
        "required": false,
        "default": "0",
        "description": "Paged only: the page to start on; `questions.length` is the review page."
      },
      {
        "origin": "own",
        "name": "labels",
        "type": "Partial<{ submit: string; required: string; review: string; position: (n: number, total: number) => string; percent: (n: number) => string; progress: string; answers: string; edit: string; editQuestion: (n: number) => string; back: string; next: string; notAnswered: string; scaleAnswer: (value: number, max: number) => string; upTo: (max: number) => string; requiredMark: string; }>",
        "required": false,
        "default": null,
        "description": null
      }
    ]
  },
  "QuotaField": {
    "file": "src/registry/syncai/ui/quota-field.tsx",
    "props": [
      {
        "origin": "own",
        "name": "value",
        "type": "number | null",
        "required": true,
        "default": null,
        "description": "`null` is unlimited; 0 allows none."
      },
      {
        "origin": "own",
        "name": "onValueChange",
        "type": "(value: number | null) => void",
        "required": true,
        "default": null,
        "description": null
      },
      {
        "origin": "own",
        "name": "legend",
        "type": "ReactNode",
        "required": true,
        "default": null,
        "description": null
      },
      {
        "origin": "own",
        "name": "hint",
        "type": "ReactNode",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "own",
        "name": "error",
        "type": "ReactNode",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "own",
        "name": "min",
        "type": "number",
        "required": false,
        "default": "0",
        "description": null
      },
      {
        "origin": "own",
        "name": "max",
        "type": "number",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "own",
        "name": "step",
        "type": "number",
        "required": false,
        "default": "1",
        "description": null
      },
      {
        "origin": "own",
        "name": "unit",
        "type": "string",
        "required": false,
        "default": null,
        "description": "After the number, as in \"10 devices\"."
      },
      {
        "origin": "own",
        "name": "used",
        "type": "number",
        "required": false,
        "default": null,
        "description": "How many are in use now."
      },
      {
        "origin": "own",
        "name": "initialLimit",
        "type": "number",
        "required": false,
        "default": null,
        "description": "The number the box starts at when a limit is first turned on."
      },
      {
        "origin": "own",
        "name": "disabled",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "own",
        "name": "locale",
        "type": "string",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "own",
        "name": "labels",
        "type": "{ unlimited?: ReactNode; unlimitedDescription?: ReactNode; limit?: string | undefined; decrease?: string | undefined; increase?: string | undefined; usage?: ((used: string, limit: string) => ReactNode) | undefined; over?: ((used: string, limit: string) => ReactNode) | undefined; }",
        "required": false,
        "default": null,
        "description": null
      }
    ]
  },
  "RadioGroup": {
    "file": "src/registry/syncai/ui/radio-group.tsx",
    "props": [
      {
        "origin": "forwarded",
        "name": "name",
        "type": "string",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "required",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "disabled",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "dir",
        "type": "\"ltr\" | \"rtl\"",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "orientation",
        "type": "\"horizontal\" | \"vertical\"",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "loop",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "defaultValue",
        "type": "string",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "value",
        "type": "string | null",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "onValueChange",
        "type": "((value: string) => void)",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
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
        "origin": "forwarded",
        "name": "value",
        "type": "string",
        "required": true,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "asChild",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "checked",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "required",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      }
    ]
  },
  "ResizablePanelGroup": {
    "file": "src/registry/syncai/ui/resizable.tsx",
    "props": [
      {
        "origin": "own",
        "name": "orientation",
        "type": "\"horizontal\" | \"vertical\"",
        "required": false,
        "default": null,
        "description": "horizontal 是左右並排（預設），vertical 是上下疊。"
      },
      {
        "origin": "own",
        "name": "direction",
        "type": "\"horizontal\" | \"vertical\"",
        "required": false,
        "default": null,
        "description": "跟 orientation 一樣，react-resizable-panels 3 用的名字。"
      },
      {
        "origin": "own",
        "name": "autoSaveId",
        "type": "string",
        "required": false,
        "default": null,
        "description": "用這個名字把尺寸記在這個瀏覽器裡。每個 Panel 都要有 id，記下的尺寸才找得到它。"
      },
      {
        "origin": "forwarded",
        "name": "disabled",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": "Disable resize functionality."
      },
      {
        "origin": "forwarded",
        "name": "defaultLayout",
        "type": "Layout",
        "required": false,
        "default": null,
        "description": "Default layout for the Group. ℹ️ This value allows layouts to be remembered between page reloads. ⚠️ Slight layout shift may occur when server-rendering panels with percentage-based default sizes. Refer to the documentation for suggestions on how to minimize the impact of this."
      },
      {
        "origin": "forwarded",
        "name": "disableCursor",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": "This library sets custom mouse cursor styles to indicate drag state. Use this prop to disable that behavior for Panels and Separators in this group."
      },
      {
        "origin": "forwarded",
        "name": "elementRef",
        "type": "Ref<HTMLDivElement | null>",
        "required": false,
        "default": null,
        "description": "Ref attached to the root `HTMLDivElement`."
      },
      {
        "origin": "forwarded",
        "name": "groupRef",
        "type": "Ref<GroupImperativeHandle | null>",
        "required": false,
        "default": null,
        "description": "Exposes the following imperative API: - `getLayout(): Layout` - `setLayout(layout: Layout): Layout` ℹ️ The `useGroupRef` and `useGroupCallbackRef` hooks are exported for convenience in TypeScript projects."
      },
      {
        "origin": "forwarded",
        "name": "onLayoutChange",
        "type": "((layout: Layout) => void | undefined)",
        "required": false,
        "default": null,
        "description": "Called when the Group's layout is changing. ⚠️ For layout changes caused by pointer events, this method is called each time the pointer is moved. For most cases, it is recommended to use the `onLayoutChanged` callback instead."
      },
      {
        "origin": "forwarded",
        "name": "onLayoutChanged",
        "type": "((layout: Layout, meta: LayoutChangedMeta<Layout>) => void)",
        "required": false,
        "default": null,
        "description": "Called after the Group's layout has been changed. ℹ️ For layout changes caused by pointer events, this callback is not called until the pointer has been released. This callback is recommended for saving layouts to storage. ℹ️ The second argument contains meta information about the layout change. The `isUserInteraction` attribute signals whether the resize was caused by direct user input. It is true for resizes caused by pointer or keyboard input and false for other triggers (e.g. imperative API calls, initial mount, etc.) The `requestedLayout` attribute is the layout before constraints were applied for the current Group size; prefer it when persisting layouts."
      },
      {
        "origin": "forwarded",
        "name": "resizePreviewMode",
        "type": "\"separator\" | \"panel\"",
        "required": false,
        "default": null,
        "description": "Controls whether pointer dragging updates `Panel` sizes immediately, or renders overlay separator previews until the pointer is released. Defaults to `\"panel\"` (immediate resizing); `\"separator\"` defers resizing until release. Customize previews using the `SeparatorOverlay` component."
      },
      {
        "origin": "forwarded",
        "name": "resizeTargetMinimumSize",
        "type": "{ coarse: number; fine: number; }",
        "required": false,
        "default": null,
        "description": "Minimum size of the resizable hit target area (either `Separator` or `Panel` edge). This threshold ensures targets are large enough to avoid mis-clicks. - Coarse inputs (typically a finger on a touchscreen) have reduced accuracy; to ensure accessibility and ease of use, hit targets should be larger to prevent mis-clicks. - Fine inputs (typically a mouse) can be smaller ℹ️ [Apple interface guidelines](https://developer.apple.com/design/human-interface-guidelines/accessibility) suggest `20pt` (`27px`) on desktops and `28pt` (`37px`) for touch devices. In practice this seems to be much larger than many of their own applications use though."
      },
      {
        "origin": "forwarded",
        "name": "snapBehavior",
        "type": "\"on-drag\" | \"on-release\"",
        "required": false,
        "default": null,
        "description": "When dragged separators snap to the `snapSizes` of their neighboring panels: - \"on-drag\": separators snap to the nearest snap size while they're dragged - \"on-release\": separators move freely, then snap to the nearest snap size when the pointer is released"
      }
    ]
  },
  "ResizablePanel": {
    "file": "src/registry/syncai/ui/resizable.tsx",
    "props": [
      {
        "origin": "own",
        "name": "defaultSize",
        "type": "Size",
        "required": false,
        "default": null,
        "description": "一開始的大小。數字是群組的百分比，字串帶單位。"
      },
      {
        "origin": "own",
        "name": "minSize",
        "type": "Size",
        "required": false,
        "default": null,
        "description": "拖到最小可以多小，單位同上。設了它面板才不會不小心縮到沒有。"
      },
      {
        "origin": "own",
        "name": "maxSize",
        "type": "Size",
        "required": false,
        "default": null,
        "description": "拖到最大可以多大，單位同上。"
      },
      {
        "origin": "own",
        "name": "collapsedSize",
        "type": "Size",
        "required": false,
        "default": null,
        "description": "收合後的大小（要配 collapsible），預設 0。"
      },
      {
        "origin": "own",
        "name": "collapsedThreshold",
        "type": "Size",
        "required": false,
        "default": null,
        "description": "拖過 minSize 多遠才收合。"
      },
      {
        "origin": "forwarded",
        "name": "collapsible",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": "This panel can be collapsed. ℹ️ A collapsible panel will collapse when its size is less than the specified `minSize`"
      },
      {
        "origin": "forwarded",
        "name": "disabled",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": "When disabled, a panel cannot be resized either directly or indirectly (by resizing another panel)."
      },
      {
        "origin": "forwarded",
        "name": "elementRef",
        "type": "Ref<HTMLDivElement | null>",
        "required": false,
        "default": null,
        "description": "Ref attached to the root `HTMLDivElement`."
      },
      {
        "origin": "forwarded",
        "name": "onResize",
        "type": "((panelSize: PanelSize, id: string | number | undefined, prevPanelSize: PanelSize | undefined) => void)",
        "required": false,
        "default": null,
        "description": "Called when panel sizes change."
      },
      {
        "origin": "forwarded",
        "name": "groupResizeBehavior",
        "type": "\"preserve-relative-size\" | \"preserve-pixel-size\"",
        "required": false,
        "default": null,
        "description": "How should this Panel behave if the parent Group is resized? Defaults to `preserve-relative-size`. - `preserve-relative-size`: Retain the current relative size (as a percentage of the Group) - `preserve-pixel-size`: Retain its current size (in pixels) ℹ️ Panel min/max size constraints may impact this behavior. ⚠️ A Group must contain at least one Panel with `preserve-relative-size` resize behavior."
      },
      {
        "origin": "forwarded",
        "name": "panelRef",
        "type": "Ref<PanelImperativeHandle | null>",
        "required": false,
        "default": null,
        "description": "Exposes the following imperative API: - `collapse(): void` - `expand(): void` - `getSize(): PanelSize` - `isCollapsed(): boolean` - `resize(size: number | string): void` ℹ️ The `usePanelRef` and `usePanelCallbackRef` hooks are exported for convenience in TypeScript projects."
      },
      {
        "origin": "forwarded",
        "name": "snapSizes",
        "type": "readonly (string | number)[]",
        "required": false,
        "default": null,
        "description": "Sizes this Panel can be resized to (it can also be collapsed, if it's collapsible). Dragged separators snap to the nearest one (see the parent Group's or Grid's `snapBehavior` prop), arrow keys move to the next one, and the imperative `resize` API resizes to the nearest one. A collapsed panel expands to the smallest one (unless it's restoring a previous size). ℹ️ Default layouts and layouts set with the imperative `setLayout` API are also snapped (as closely as other constraints allow), as are fixed snap sizes (e.g. pixels) when the parent is resized. ℹ️ Panels are only snapped by the separators next to them; a panel that is pushed by a separator it isn't adjacent to may be resized to any size, unless a snap size would prevent the separator from moving that far. ℹ️ Interpretation rules are the same as for `minSize` and `maxSize`; sizes outside of those constraints are ignored."
      }
    ]
  },
  "ResizableHandle": {
    "file": "src/registry/syncai/ui/resizable.tsx",
    "props": [
      {
        "origin": "own",
        "name": "withHandle",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": "線上加一個看得到的握把。觸控螢幕上細線很難找，那時候要開。"
      },
      {
        "origin": "forwarded",
        "name": "disabled",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": "When disabled, the separator cannot be used to resize its neighboring panels. ℹ️ The panels may still be resized indirectly (while other panels are being resized). To prevent a panel from being resized at all, it needs to also be disabled."
      },
      {
        "origin": "forwarded",
        "name": "disableDoubleClick",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": "When true, double-clicking this `Separator` will not reset its `Panel` to its default size."
      },
      {
        "origin": "forwarded",
        "name": "elementRef",
        "type": "Ref<HTMLDivElement>",
        "required": false,
        "default": null,
        "description": "Ref attached to the root `HTMLDivElement`."
      },
      {
        "origin": "forwarded",
        "name": "preview",
        "type": "ReactNode",
        "required": false,
        "default": null,
        "description": "Overrides the `Group` default preview for this `Separator` when `resizePreviewMode` is \"separator\"."
      }
    ]
  },
  "Reveal": {
    "file": "src/registry/syncai/ui/reveal.tsx",
    "props": [
      {
        "origin": "own",
        "name": "open",
        "type": "boolean",
        "required": true,
        "default": null,
        "description": "開或關。關的時候整段收成 0 高，裡面的東西也不能被 Tab 到。"
      }
    ]
  },
  "AnimatedHeight": {
    "file": "src/registry/syncai/ui/reveal.tsx",
    "props": []
  },
  "RouteProgress": {
    "file": "src/registry/syncai/ui/route-progress.tsx",
    "props": [
      {
        "origin": "own",
        "name": "active",
        "type": "boolean",
        "required": true,
        "default": null,
        "description": "頁面載入中為 true；到達時改回 false。"
      }
    ]
  },
  "ScopePicker": {
    "file": "src/registry/syncai/ui/scope-picker.tsx",
    "props": [
      {
        "origin": "own",
        "name": "scopes",
        "type": "readonly ScopeOption[]",
        "required": true,
        "default": null,
        "description": "Every scope a grant can hold, in the order to list them."
      },
      {
        "origin": "own",
        "name": "value",
        "type": "readonly string[] | null",
        "required": true,
        "default": null,
        "description": "The picked scopes. `null` means all, including ones added later, and only with `allowAll`."
      },
      {
        "origin": "own",
        "name": "onValueChange",
        "type": "(value: string[] | null) => void",
        "required": true,
        "default": null,
        "description": null
      },
      {
        "origin": "own",
        "name": "legend",
        "type": "ReactNode",
        "required": true,
        "default": null,
        "description": null
      },
      {
        "origin": "own",
        "name": "allowedScopes",
        "type": "readonly string[]",
        "required": false,
        "default": null,
        "description": "The scopes the viewer holds and so may grant. The rest show disabled with the reason. Defaults to all of `scopes`."
      },
      {
        "origin": "own",
        "name": "allowAll",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Offers \"All, including future ones\" beside \"Only these\"."
      },
      {
        "origin": "own",
        "name": "hint",
        "type": "ReactNode",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "own",
        "name": "error",
        "type": "ReactNode",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "own",
        "name": "resourceLabels",
        "type": "Record<string, string>",
        "required": false,
        "default": null,
        "description": "Words for a resource's heading, e.g. `{ devices: \"Devices\" }`. Defaults to the resource as written."
      },
      {
        "origin": "own",
        "name": "disabled",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "own",
        "name": "locale",
        "type": "string",
        "required": false,
        "default": null,
        "description": "Formats the counts."
      },
      {
        "origin": "own",
        "name": "labels",
        "type": "Partial<ScopePickerLabels>",
        "required": false,
        "default": null,
        "description": null
      }
    ]
  },
  "ScrollArea": {
    "file": "src/registry/syncai/ui/scroll-area.tsx",
    "props": [
      {
        "origin": "own",
        "name": "orientation",
        "type": "\"horizontal\" | \"vertical\" | \"both\"",
        "required": false,
        "default": "\"vertical\"",
        "description": "往哪個方向捲。horizontal 與 both 預設跟容器一樣寬，內容比較寬時在裡面捲，不會把區塊撐開。"
      },
      {
        "origin": "own",
        "name": "fade",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "還有內容藏在某一邊時，那一邊淡出。捲到底就不淡。"
      },
      {
        "origin": "own",
        "name": "viewportClassName",
        "type": "string",
        "required": false,
        "default": null,
        "description": "給捲動的那一層（viewport）加 class，例如內距。"
      }
    ]
  },
  "ScrollFade": {
    "file": "src/registry/syncai/ui/scroll-area.tsx",
    "props": [
      {
        "origin": "own",
        "name": "fadeSize",
        "type": "string",
        "required": false,
        "default": "\"1.5rem\"",
        "description": "每一邊淡出的距離（CSS 長度）。"
      }
    ]
  },
  "SearchInput": {
    "file": "src/registry/syncai/ui/search-input.tsx",
    "props": [
      {
        "origin": "own",
        "name": "value",
        "type": "string",
        "required": true,
        "default": null,
        "description": null
      },
      {
        "origin": "own",
        "name": "onValueChange",
        "type": "(value: string) => void",
        "required": true,
        "default": null,
        "description": null
      },
      {
        "origin": "own",
        "name": "clearLabel",
        "type": "string",
        "required": false,
        "default": "\"清除搜尋\"",
        "description": "Accessible name for the clear button."
      },
      {
        "origin": "own",
        "name": "inputSize",
        "type": "\"default\" | \"sm\" | \"lg\" | null",
        "required": false,
        "default": null,
        "description": null
      }
    ]
  },
  "SectionHeader": {
    "file": "src/registry/syncai/ui/section-header.tsx",
    "props": [
      {
        "origin": "own",
        "name": "title",
        "type": "ReactNode",
        "required": true,
        "default": null,
        "description": null
      },
      {
        "origin": "own",
        "name": "level",
        "type": "\"page\" | \"surface\"",
        "required": false,
        "default": "\"page\"",
        "description": "page：頁面上、卡片外（h2）。surface：卡片、面板裡（h3）。"
      },
      {
        "origin": "own",
        "name": "count",
        "type": "number",
        "required": false,
        "default": null,
        "description": "以千分位完整寫出，接在標題後面。"
      },
      {
        "origin": "own",
        "name": "description",
        "type": "ReactNode",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "own",
        "name": "actions",
        "type": "ReactNode",
        "required": false,
        "default": null,
        "description": "右側的 <Button> 們；surface 用 size=\"sm\"。"
      },
      {
        "origin": "own",
        "name": "line",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "標題下畫一條分隔線。"
      }
    ]
  },
  "Segmented": {
    "file": "src/registry/syncai/ui/segmented.tsx",
    "props": [
      {
        "origin": "own",
        "name": "options",
        "type": "SegmentedOption[]",
        "required": true,
        "default": null,
        "description": null
      },
      {
        "origin": "own",
        "name": "value",
        "type": "string",
        "required": false,
        "default": null,
        "description": "Controlled selection. Pair with `onValueChange`."
      },
      {
        "origin": "own",
        "name": "defaultValue",
        "type": "string",
        "required": false,
        "default": null,
        "description": "Uncontrolled initial selection. Defaults to the first enabled option."
      },
      {
        "origin": "own",
        "name": "onValueChange",
        "type": "((value: string) => void)",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "own",
        "name": "width",
        "type": "\"fill\" | \"hug\"",
        "required": false,
        "default": "\"hug\"",
        "description": "`hug` sizes each segment to its label; `fill` stretches the track to its container and splits it evenly (Figma 14:30, width=Fill)."
      },
      {
        "origin": "own",
        "name": "size",
        "type": "\"default\" | \"icon\"",
        "required": false,
        "default": "\"default\"",
        "description": "`icon`: 28×28 square segments 4 apart, radius 4 (Theme Toggle 2718:351). Give each label an sr-only name next to its icon."
      }
    ]
  },
  "Select": {
    "file": "src/registry/syncai/ui/select.tsx",
    "props": [
      {
        "origin": "forwarded",
        "name": "open",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "defaultOpen",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "onOpenChange",
        "type": "((open: boolean) => void)",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "dir",
        "type": "\"ltr\" | \"rtl\"",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "name",
        "type": "string",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "autoComplete",
        "type": "string",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "disabled",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "required",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "form",
        "type": "string",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "value",
        "type": "string",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "defaultValue",
        "type": "string",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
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
        "origin": "forwarded",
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
        "origin": "forwarded",
        "name": "placeholder",
        "type": "ReactNode",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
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
        "origin": "own",
        "name": "selectSize",
        "type": "\"default\" | \"sm\" | \"lg\" | null",
        "required": false,
        "default": "\"default\"",
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "asChild",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      }
    ]
  },
  "SelectContent": {
    "file": "src/registry/syncai/ui/select.tsx",
    "props": [
      {
        "origin": "own",
        "name": "container",
        "type": "HTMLElement | null",
        "required": false,
        "default": null,
        "description": "Portal mount node (defaults to `document.body`). Pass a node inside the surrounding scope when the panel must inherit it — a body-level portal escapes `.dark` and renders the light palette."
      },
      {
        "origin": "forwarded",
        "name": "forceMount",
        "type": "true",
        "required": false,
        "default": null,
        "description": "Used to force mounting when more control is needed. Useful when controlling animation with React animation libraries."
      },
      {
        "origin": "forwarded",
        "name": "onCloseAutoFocus",
        "type": "((event: Event) => void)",
        "required": false,
        "default": null,
        "description": "Event handler called when auto-focusing on close. Can be prevented."
      },
      {
        "origin": "forwarded",
        "name": "onEscapeKeyDown",
        "type": "((event: KeyboardEvent) => void)",
        "required": false,
        "default": null,
        "description": "Event handler called when the escape key is down. Can be prevented."
      },
      {
        "origin": "forwarded",
        "name": "onPointerDownOutside",
        "type": "((event: PointerDownOutsideEvent) => void)",
        "required": false,
        "default": null,
        "description": "Event handler called when the a `pointerdown` event happens outside of the `DismissableLayer`. Can be prevented."
      },
      {
        "origin": "forwarded",
        "name": "position",
        "type": "\"item-aligned\" | \"popper\"",
        "required": false,
        "default": "\"popper\"",
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "asChild",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "side",
        "type": "\"top\" | \"right\" | \"bottom\" | \"left\"",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "sideOffset",
        "type": "number",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "align",
        "type": "\"center\" | \"start\" | \"end\"",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "alignOffset",
        "type": "number",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "arrowPadding",
        "type": "number",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "avoidCollisions",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "collisionBoundary",
        "type": "Boundary | Boundary[]",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "collisionPadding",
        "type": "number | Partial<Record<\"top\" | \"right\" | \"bottom\" | \"left\", number>>",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "sticky",
        "type": "\"partial\" | \"always\"",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "hideWhenDetached",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "updatePositionStrategy",
        "type": "\"always\" | \"optimized\"",
        "required": false,
        "default": null,
        "description": null
      }
    ]
  },
  "SelectLabel": {
    "file": "src/registry/syncai/ui/select.tsx",
    "props": [
      {
        "origin": "forwarded",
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
        "origin": "forwarded",
        "name": "value",
        "type": "string",
        "required": true,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "disabled",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "textValue",
        "type": "string",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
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
        "origin": "forwarded",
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
        "origin": "forwarded",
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
        "origin": "forwarded",
        "name": "asChild",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      }
    ]
  },
  "ShareBar": {
    "file": "src/registry/syncai/ui/share-bar.tsx",
    "props": [
      {
        "origin": "own",
        "name": "parts",
        "type": "SharePart[]",
        "required": true,
        "default": null,
        "description": "依提供順序上色，不依大小排序。"
      },
      {
        "origin": "own",
        "name": "label",
        "type": "string",
        "required": true,
        "default": null,
        "description": "左上的標題，例如 Images by use；也是讀屏念出的名稱。"
      },
      {
        "origin": "own",
        "name": "total",
        "type": "ReactNode",
        "required": false,
        "default": null,
        "description": "右上的總數文字，例如 22,830 images。"
      },
      {
        "origin": "own",
        "name": "legend",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": "放進表格欄位時關掉，只留長條；表格外一定要有圖例。"
      }
    ]
  },
  "Sidebar": {
    "file": "src/registry/syncai/ui/sidebar.tsx",
    "props": [
      {
        "origin": "own",
        "name": "collapsed",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Renders the icon-only \"rail\" state, hiding all labels and nested lists."
      }
    ]
  },
  "SidebarHeader": {
    "file": "src/registry/syncai/ui/sidebar.tsx",
    "props": []
  },
  "SidebarBrand": {
    "file": "src/registry/syncai/ui/sidebar.tsx",
    "props": [
      {
        "origin": "own",
        "name": "title",
        "type": "ReactNode",
        "required": true,
        "default": null,
        "description": null
      },
      {
        "origin": "own",
        "name": "version",
        "type": "ReactNode",
        "required": false,
        "default": null,
        "description": null
      }
    ]
  },
  "SidebarToggle": {
    "file": "src/registry/syncai/ui/sidebar.tsx",
    "props": []
  },
  "SidebarNav": {
    "file": "src/registry/syncai/ui/sidebar.tsx",
    "props": []
  },
  "SidebarSection": {
    "file": "src/registry/syncai/ui/sidebar.tsx",
    "props": [
      {
        "origin": "own",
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
        "origin": "own",
        "name": "label",
        "type": "ReactNode",
        "required": true,
        "default": null,
        "description": null
      },
      {
        "origin": "own",
        "name": "icon",
        "type": "ComponentType<{ className?: string | undefined; \"aria-hidden\"?: boolean | \"true\" | \"false\" | undefined; }>",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "own",
        "name": "active",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": "Marks this branch as the one holding the current page — or, with no children, marks the row itself as the current page."
      },
      {
        "origin": "own",
        "name": "defaultOpen",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "own",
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
        "origin": "own",
        "name": "active",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "own",
        "name": "asChild",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Hands the styles to the child — a framework's own Link, typically. 跟 TopBarLink 同一個約定。"
      }
    ]
  },
  "SidebarFooter": {
    "file": "src/registry/syncai/ui/sidebar.tsx",
    "props": []
  },
  "SidebarAction": {
    "file": "src/registry/syncai/ui/sidebar.tsx",
    "props": []
  },
  "SidebarUser": {
    "file": "src/registry/syncai/ui/sidebar.tsx",
    "props": [
      {
        "origin": "own",
        "name": "name",
        "type": "ReactNode",
        "required": true,
        "default": null,
        "description": null
      },
      {
        "origin": "own",
        "name": "role",
        "type": "ReactNode",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "own",
        "name": "avatar",
        "type": "ReactNode",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "own",
        "name": "action",
        "type": "ReactNode",
        "required": false,
        "default": null,
        "description": "Trailing affordance, e.g. a `MoreVertical`-triggered account menu."
      }
    ]
  },
  "Skeleton": {
    "file": "src/registry/syncai/ui/skeleton.tsx",
    "props": []
  },
  "Slider": {
    "file": "src/registry/syncai/ui/slider.tsx",
    "props": [
      {
        "origin": "own",
        "name": "size",
        "type": "\"default\" | \"sm\"",
        "required": false,
        "default": "\"default\"",
        "description": null
      },
      {
        "origin": "own",
        "name": "ticks",
        "type": "number",
        "required": false,
        "default": null,
        "description": "Renders the discrete tick rail the file draws 4px above the track."
      },
      {
        "origin": "forwarded",
        "name": "name",
        "type": "string",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "disabled",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "orientation",
        "type": "\"horizontal\" | \"vertical\"",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "dir",
        "type": "\"ltr\" | \"rtl\"",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "min",
        "type": "number",
        "required": false,
        "default": "0",
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "max",
        "type": "number",
        "required": false,
        "default": "100",
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "step",
        "type": "number",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "minStepsBetweenThumbs",
        "type": "number",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "value",
        "type": "number[]",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "defaultValue",
        "type": "number[]",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "onValueChange",
        "type": "((value: number[]) => void)",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "onValueCommit",
        "type": "((value: number[]) => void)",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "inverted",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "form",
        "type": "string",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "asChild",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      }
    ]
  },
  "Spinner": {
    "file": "src/registry/syncai/ui/spinner.tsx",
    "props": [
      {
        "origin": "own",
        "name": "size",
        "type": "\"sm\" | \"lg\" | \"xs\" | \"md\" | \"xl\"",
        "required": false,
        "default": "\"md\"",
        "description": null
      },
      {
        "origin": "own",
        "name": "tone",
        "type": "\"warning\" | \"info\" | \"success\" | \"error\" | \"primary\" | \"muted\" | \"current\" | \"on-brand\" | null",
        "required": false,
        "default": "\"primary\"",
        "description": null
      },
      {
        "origin": "own",
        "name": "label",
        "type": "ReactNode",
        "required": false,
        "default": null,
        "description": "Visible caption rendered next to the ring (e.g. \"Uploading…\"). When omitted, `aria-label` (defaulting to \"Loading\") carries the accessible name instead — the ring itself is always `aria-hidden`."
      },
      {
        "origin": "own",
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
        "origin": "own",
        "name": "variant",
        "type": "\"card\" | \"plain\" | \"gradient\" | null",
        "required": false,
        "default": "\"card\"",
        "description": null
      }
    ]
  },
  "StatisticHeader": {
    "file": "src/registry/syncai/ui/statistic.tsx",
    "props": []
  },
  "StatisticIcon": {
    "file": "src/registry/syncai/ui/statistic.tsx",
    "props": []
  },
  "StatisticLabel": {
    "file": "src/registry/syncai/ui/statistic.tsx",
    "props": []
  },
  "StatisticValue": {
    "file": "src/registry/syncai/ui/statistic.tsx",
    "props": [
      {
        "origin": "own",
        "name": "value",
        "type": "ReactNode",
        "required": true,
        "default": null,
        "description": null
      },
      {
        "origin": "own",
        "name": "prefix",
        "type": "ReactNode",
        "required": false,
        "default": null,
        "description": "Rendered before the value, e.g. a currency symbol (\"$\")."
      },
      {
        "origin": "own",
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
        "origin": "own",
        "name": "value",
        "type": "string",
        "required": true,
        "default": null,
        "description": "The delta label, e.g. \"+12.5%\" — sign/formatting is the caller's responsibility."
      },
      {
        "origin": "own",
        "name": "icon",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Shows the up/down arrow glyph alongside the value. Off by default (matches the Figma spec's plain solid pill)."
      },
      {
        "origin": "own",
        "name": "direction",
        "type": "\"up\" | \"down\" | null",
        "required": false,
        "default": "\"up\"",
        "description": null
      }
    ]
  },
  "StatisticMeta": {
    "file": "src/registry/syncai/ui/statistic.tsx",
    "props": []
  },
  "StatisticSparkline": {
    "file": "src/registry/syncai/ui/statistic.tsx",
    "props": [
      {
        "origin": "own",
        "name": "data",
        "type": "number[]",
        "required": true,
        "default": null,
        "description": "Series of numeric samples rendered left-to-right as a mini line chart."
      }
    ]
  },
  "StatusGlyph": {
    "file": "src/registry/syncai/ui/status-glyph.tsx",
    "props": [
      {
        "origin": "own",
        "name": "status",
        "type": "\"none\" | \"done\" | \"warning\" | \"active\" | \"offline\" | \"danger\" | \"normal\" | \"waiting\"",
        "required": true,
        "default": null,
        "description": "要畫的狀態。機器狀態：active 實心圓、normal 空心圓、warning 三角、danger 方塊、offline 斜線灰圓、none 虛線圓（不適用，不是故障）。工作狀態：waiting 藍色時鐘、done 勾。圖形對螢幕閱讀器是隱藏的，一定要配文字。"
      }
    ]
  },
  "Stepper": {
    "file": "src/registry/syncai/ui/stepper.tsx",
    "props": [
      {
        "origin": "own",
        "name": "orientation",
        "type": "\"horizontal\" | \"vertical\"",
        "required": false,
        "default": "\"horizontal\"",
        "description": "Layout axis — cloned onto every direct StepperItem child."
      },
      {
        "origin": "own",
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
        "origin": "own",
        "name": "status",
        "type": "\"error\" | \"current\" | \"completed\" | \"upcoming\"",
        "required": true,
        "default": null,
        "description": null
      },
      {
        "origin": "own",
        "name": "onClick",
        "type": "(() => void)",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "own",
        "name": "disabled",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "own",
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
        "origin": "own",
        "name": "orientation",
        "type": "\"horizontal\" | \"vertical\" | \"inline\"",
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
        "origin": "own",
        "name": "step",
        "type": "ReactNode",
        "required": true,
        "default": null,
        "description": "Step number (or custom node) shown for `current`/`upcoming` — ignored for `completed`/`error`, which render a glyph."
      },
      {
        "origin": "own",
        "name": "status",
        "type": "\"error\" | \"current\" | \"completed\" | \"upcoming\"",
        "required": false,
        "default": "\"upcoming\"",
        "description": "Node fill/border/glyph — where this step stands in the flow."
      },
      {
        "origin": "own",
        "name": "onClick",
        "type": "(() => void)",
        "required": false,
        "default": null,
        "description": "Presence makes the indicator a real, focusable `<button>` (jump back to a completed step)."
      },
      {
        "origin": "own",
        "name": "indicatorLabel",
        "type": "string",
        "required": false,
        "default": null,
        "description": "節點按鈕的可及名稱。 completed 與 error 這兩個狀態畫的是圖示而不是 `step`，所以可點的節點會變成 一顆沒有名字的按鈕 —— 讀螢幕的人只聽得到「按鈕」。標題在隔壁的 StepperTitle 裡，元件讀不到，只能由呼叫端給。不可點的節點不需要。"
      },
      {
        "origin": "own",
        "name": "disabled",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "own",
        "name": "selected",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": "The step being looked at. Progress is `status`; this is which one has focus of attention, and the two move independently."
      },
      {
        "origin": "own",
        "name": "orientation",
        "type": "\"horizontal\" | \"vertical\"",
        "required": false,
        "default": "\"horizontal\"",
        "description": "Set automatically by the parent Stepper — not meant to be passed by hand."
      },
      {
        "origin": "own",
        "name": "labelPlacement",
        "type": "\"beside\" | \"below\"",
        "required": false,
        "default": "\"beside\"",
        "description": "Where the label sits relative to the node in a horizontal flow. The file draws both: beside it in \"01. Horizontal\" (1032:11695) and under it in \"02. Vertical\" (1596:11888), which names the item's own axis rather than the flow's. Ignored when the flow itself is vertical."
      }
    ]
  },
  "StepperContent": {
    "file": "src/registry/syncai/ui/stepper.tsx",
    "props": []
  },
  "StepperTitle": {
    "file": "src/registry/syncai/ui/stepper.tsx",
    "props": []
  },
  "StepperDescription": {
    "file": "src/registry/syncai/ui/stepper.tsx",
    "props": []
  },
  "StepProgress": {
    "file": "src/registry/syncai/ui/stepper.tsx",
    "props": [
      {
        "origin": "own",
        "name": "title",
        "type": "ReactNode",
        "required": true,
        "default": null,
        "description": "What the current step is called."
      },
      {
        "origin": "own",
        "name": "step",
        "type": "number",
        "required": true,
        "default": null,
        "description": "The current step, counted from 1."
      },
      {
        "origin": "own",
        "name": "total",
        "type": "number",
        "required": true,
        "default": null,
        "description": null
      },
      {
        "origin": "own",
        "name": "next",
        "type": "ReactNode",
        "required": false,
        "default": null,
        "description": "A hint at what comes after, on the right of the title row."
      }
    ]
  },
  "Switch": {
    "file": "src/registry/syncai/ui/switch.tsx",
    "props": [
      {
        "origin": "forwarded",
        "name": "checked",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "defaultChecked",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "required",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "onCheckedChange",
        "type": "((checked: boolean) => void)",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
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
        "origin": "own",
        "name": "containerClassName",
        "type": "string",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "own",
        "name": "bordered",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Wraps the table in a rounded, bordered \"card\" shell (Figma's default table chrome)."
      }
    ]
  },
  "TableHeader": {
    "file": "src/registry/syncai/ui/table.tsx",
    "props": []
  },
  "TableBody": {
    "file": "src/registry/syncai/ui/table.tsx",
    "props": [
      {
        "origin": "own",
        "name": "striped",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Tints every other row for easier horizontal tracking across wide tables."
      }
    ]
  },
  "TableFooter": {
    "file": "src/registry/syncai/ui/table.tsx",
    "props": []
  },
  "TableRow": {
    "file": "src/registry/syncai/ui/table.tsx",
    "props": [
      {
        "origin": "own",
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
        "origin": "own",
        "name": "compact",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Shrinks header height for dense/compact table layouts."
      },
      {
        "origin": "own",
        "name": "sortable",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Renders a clickable header with a sort affordance icon."
      },
      {
        "origin": "own",
        "name": "sorted",
        "type": "SortDirection",
        "required": false,
        "default": "false",
        "description": "Current sort state — swaps the affordance for a directional arrow."
      },
      {
        "origin": "own",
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
        "origin": "own",
        "name": "compact",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Shrinks cell padding to match a compact/dense table row."
      }
    ]
  },
  "TableCaption": {
    "file": "src/registry/syncai/ui/table.tsx",
    "props": []
  },
  "Tabs": {
    "file": "src/registry/syncai/ui/tabs.tsx",
    "props": [
      {
        "origin": "forwarded",
        "name": "value",
        "type": "string",
        "required": false,
        "default": null,
        "description": "The value for the selected tab, if controlled"
      },
      {
        "origin": "forwarded",
        "name": "defaultValue",
        "type": "string",
        "required": false,
        "default": null,
        "description": "The value of the tab to select by default, if uncontrolled"
      },
      {
        "origin": "forwarded",
        "name": "onValueChange",
        "type": "((value: string) => void)",
        "required": false,
        "default": null,
        "description": "A function called when a new tab is selected"
      },
      {
        "origin": "forwarded",
        "name": "orientation",
        "type": "\"horizontal\" | \"vertical\"",
        "required": false,
        "default": null,
        "description": "The orientation the tabs are layed out. Mainly so arrow navigation is done accordingly (left & right vs. up & down)"
      },
      {
        "origin": "forwarded",
        "name": "dir",
        "type": "\"ltr\" | \"rtl\"",
        "required": false,
        "default": null,
        "description": "The direction of navigation between toolbar items."
      },
      {
        "origin": "forwarded",
        "name": "activationMode",
        "type": "\"manual\" | \"automatic\"",
        "required": false,
        "default": null,
        "description": "Whether a tab is activated automatically or manually."
      },
      {
        "origin": "forwarded",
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
        "origin": "own",
        "name": "size",
        "type": "\"sm\" | \"lg\" | \"md\"",
        "required": false,
        "default": "\"md\"",
        "description": null
      },
      {
        "origin": "own",
        "name": "variant",
        "type": "\"underline\" | \"capsule\" | \"enclosed\" | null",
        "required": false,
        "default": "\"underline\"",
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "loop",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "asChild",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      }
    ]
  },
  "TabsTrigger": {
    "file": "src/registry/syncai/ui/tabs.tsx",
    "props": [
      {
        "origin": "own",
        "name": "variant",
        "type": "\"underline\" | \"capsule\" | \"enclosed\" | null",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "own",
        "name": "size",
        "type": "\"sm\" | \"lg\" | \"md\" | null",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "value",
        "type": "string",
        "required": true,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "asChild",
        "type": "boolean",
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
        "origin": "forwarded",
        "name": "value",
        "type": "string",
        "required": true,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "forceMount",
        "type": "true",
        "required": false,
        "default": null,
        "description": "Used to force mounting when more control is needed. Useful when controlling animation with React animation libraries."
      },
      {
        "origin": "forwarded",
        "name": "asChild",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      }
    ]
  },
  "ThemeToggle": {
    "file": "src/registry/syncai/ui/theme-toggle.tsx",
    "props": [
      {
        "origin": "own",
        "name": "value",
        "type": "\"light\" | \"system\" | \"dark\"",
        "required": true,
        "default": null,
        "description": null
      },
      {
        "origin": "own",
        "name": "onValueChange",
        "type": "(value: ThemeValue) => void",
        "required": true,
        "default": null,
        "description": null
      },
      {
        "origin": "own",
        "name": "type",
        "type": "\"menu\" | \"segmented\"",
        "required": false,
        "default": "\"segmented\"",
        "description": "segmented：三段圖示，放設定頁。menu：一顆圖示按鈕，放 Top Bar 最右側。"
      },
      {
        "origin": "own",
        "name": "container",
        "type": "HTMLElement | null",
        "required": false,
        "default": null,
        "description": "menu 的選單要掛在哪個節點底下；預設是 document.body。"
      }
    ]
  },
  "TierBadge": {
    "file": "src/registry/syncai/ui/tier-badge.tsx",
    "props": [
      {
        "origin": "own",
        "name": "tier",
        "type": "\"T0\" | \"T1\" | \"T2\" | \"T3\"",
        "required": true,
        "default": null,
        "description": "層級。T0 灰底、T1 品牌淡底、T2 灰外框、T3 深外框；刻意不用狀態色。"
      },
      {
        "origin": "own",
        "name": "compact",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "只顯示代碼。名稱仍會給螢幕閱讀器讀出，也放在滑鼠提示裡。"
      }
    ]
  },
  "DigitalDial": {
    "file": "src/registry/syncai/ui/time-picker.tsx",
    "props": [
      {
        "origin": "own",
        "name": "value",
        "type": "TimeValue",
        "required": true,
        "default": null,
        "description": null
      },
      {
        "origin": "own",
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
        "origin": "own",
        "name": "value",
        "type": "TimeValue",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "own",
        "name": "defaultValue",
        "type": "TimeValue",
        "required": false,
        "default": "DEFAULT_TIME",
        "description": null
      },
      {
        "origin": "own",
        "name": "onChange",
        "type": "((value: TimeValue) => void)",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "own",
        "name": "open",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": "Controlled popover open state."
      },
      {
        "origin": "own",
        "name": "defaultOpen",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Uncontrolled initial popover open state."
      },
      {
        "origin": "own",
        "name": "onOpenChange",
        "type": "((open: boolean) => void)",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "own",
        "name": "avoidCollisions",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": "Passed through to the popover: set false to keep it on `side` even when that overflows the viewport. Useful when the surrounding layout reserves the popover's space and a flip would leave that reservation empty."
      },
      {
        "origin": "own",
        "name": "container",
        "type": "HTMLElement | null",
        "required": false,
        "default": null,
        "description": "Portal mount node for the popover content (defaults to `document.body`)."
      }
    ]
  },
  "Timeline": {
    "file": "src/registry/syncai/ui/timeline.tsx",
    "props": []
  },
  "TimelineItem": {
    "file": "src/registry/syncai/ui/timeline.tsx",
    "props": [
      {
        "origin": "own",
        "name": "status",
        "type": "\"done\" | \"error\" | \"current\" | \"pending\"",
        "required": false,
        "default": "\"pending\"",
        "description": "Node fill/glyph — where this step stands relative to \"now\"."
      },
      {
        "origin": "own",
        "name": "size",
        "type": "\"default\" | \"compact\"",
        "required": false,
        "default": "\"default\"",
        "description": "Rail scale: `default` (history) or `compact` (version feed)."
      },
      {
        "origin": "own",
        "name": "label",
        "type": "ReactNode",
        "required": false,
        "default": null,
        "description": "Fixed-width leading column rendered before the rail (e.g. a version pill)."
      }
    ]
  },
  "TimelineItemLabel": {
    "file": "src/registry/syncai/ui/timeline.tsx",
    "props": []
  },
  "TimelineContent": {
    "file": "src/registry/syncai/ui/timeline.tsx",
    "props": []
  },
  "TimelineHeader": {
    "file": "src/registry/syncai/ui/timeline.tsx",
    "props": []
  },
  "TimelineTitle": {
    "file": "src/registry/syncai/ui/timeline.tsx",
    "props": []
  },
  "TimelineTime": {
    "file": "src/registry/syncai/ui/timeline.tsx",
    "props": []
  },
  "TimelineDescription": {
    "file": "src/registry/syncai/ui/timeline.tsx",
    "props": []
  },
  "ToastProvider": {
    "file": "src/registry/syncai/ui/toast.tsx",
    "props": [
      {
        "origin": "forwarded",
        "name": "label",
        "type": "string",
        "required": false,
        "default": null,
        "description": "An author-localized label for each toast. Used to help screen reader users associate the interruption with a toast."
      },
      {
        "origin": "forwarded",
        "name": "duration",
        "type": "number",
        "required": false,
        "default": null,
        "description": "Time in milliseconds that each toast should remain visible for."
      },
      {
        "origin": "forwarded",
        "name": "swipeDirection",
        "type": "\"right\" | \"left\" | \"up\" | \"down\"",
        "required": false,
        "default": null,
        "description": "Direction of pointer swipe that should close the toast."
      },
      {
        "origin": "forwarded",
        "name": "swipeThreshold",
        "type": "number",
        "required": false,
        "default": null,
        "description": "Distance in pixels that the swipe must pass before a close is triggered."
      },
      {
        "origin": "forwarded",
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
        "origin": "own",
        "name": "position",
        "type": "\"top-left\" | \"top-center\" | \"top-right\" | \"bottom-left\" | \"bottom-center\" | \"bottom-right\" | null",
        "required": false,
        "default": "\"bottom-right\"",
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "hotkey",
        "type": "string[]",
        "required": false,
        "default": null,
        "description": "The keys to use as the keyboard shortcut that will move focus to the toast viewport."
      },
      {
        "origin": "forwarded",
        "name": "label",
        "type": "string",
        "required": false,
        "default": null,
        "description": "An author-localized label for the toast viewport to provide context for screen reader users when navigating page landmarks. The available `{hotkey}` placeholder will be replaced for you."
      },
      {
        "origin": "forwarded",
        "name": "asChild",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      }
    ]
  },
  "Toast": {
    "file": "src/registry/syncai/ui/toast.tsx",
    "props": [
      {
        "origin": "own",
        "name": "variant",
        "type": "\"warning\" | \"info\" | \"success\" | \"error\" | \"neutral\" | \"simple\"",
        "required": false,
        "default": "\"simple\"",
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "open",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "defaultOpen",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "onOpenChange",
        "type": "((open: boolean) => void)",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "forceMount",
        "type": "true",
        "required": false,
        "default": null,
        "description": "Used to force mounting when more control is needed. Useful when controlling animation with React animation libraries."
      },
      {
        "origin": "forwarded",
        "name": "onPause",
        "type": "(() => void)",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "asChild",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "type",
        "type": "\"foreground\" | \"background\"",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "onEscapeKeyDown",
        "type": "((event: KeyboardEvent) => void)",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "duration",
        "type": "number",
        "required": false,
        "default": null,
        "description": "Time in milliseconds that toast should remain visible for. Overrides value given to `ToastProvider`."
      },
      {
        "origin": "forwarded",
        "name": "onResume",
        "type": "(() => void)",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "onSwipeStart",
        "type": "((event: SwipeEvent) => void)",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "onSwipeMove",
        "type": "((event: SwipeEvent) => void)",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "onSwipeCancel",
        "type": "((event: SwipeEvent) => void)",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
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
        "origin": "own",
        "name": "icon",
        "type": "LucideIcon",
        "required": false,
        "default": null,
        "description": "Overrides the status glyph that would otherwise be inferred from the parent `<Alert variant>`."
      }
    ]
  },
  "ToastMain": {
    "file": "src/registry/syncai/ui/toast.tsx",
    "props": []
  },
  "ToastBody": {
    "file": "src/registry/syncai/ui/toast.tsx",
    "props": []
  },
  "ToastTitle": {
    "file": "src/registry/syncai/ui/toast.tsx",
    "props": [
      {
        "origin": "forwarded",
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
        "origin": "forwarded",
        "name": "asChild",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      }
    ]
  },
  "ToastActions": {
    "file": "src/registry/syncai/ui/toast.tsx",
    "props": []
  },
  "ToastAction": {
    "file": "src/registry/syncai/ui/toast.tsx",
    "props": [
      {
        "origin": "own",
        "name": "tone",
        "type": "\"ghost\" | \"solid\" | \"outline\"",
        "required": false,
        "default": "\"outline\"",
        "description": "這顆按鈕有多重。一顆按鈕時用 `outline` 就夠；兩顆的時候把要被按的那顆給 `solid`，另一顆留 `ghost`，讓眼睛一眼知道該按哪一顆。"
      },
      {
        "origin": "forwarded",
        "name": "altText",
        "type": "string",
        "required": true,
        "default": null,
        "description": "A short description for an alternate way to carry out the action. For screen reader users who will not be able to navigate to the button easily/quickly."
      },
      {
        "origin": "forwarded",
        "name": "asChild",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      }
    ]
  },
  "ToastDismiss": {
    "file": "src/registry/syncai/ui/toast.tsx",
    "props": [
      {
        "origin": "forwarded",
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
        "origin": "forwarded",
        "name": "asChild",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      }
    ]
  },
  "Toggle": {
    "file": "src/registry/syncai/ui/toggle.tsx",
    "props": [
      {
        "origin": "own",
        "name": "variant",
        "type": "\"default\" | \"ghost\" | \"capsule\" | \"segmented\" | null",
        "required": false,
        "default": null,
        "description": "外觀。default 是單獨一顆、沒開時有外框；ghost 沒開時沒有外框，適合工具列；segmented 與 capsule 是放進 Toggle Group 軌道裡的樣子，通常由 ToggleGroup 自動帶入。"
      },
      {
        "origin": "own",
        "name": "size",
        "type": "\"default\" | \"icon\" | null",
        "required": false,
        "default": null,
        "description": "icon 是正方形，給只有圖示沒有文字的 Toggle，這時一定要給 aria-label。"
      },
      {
        "origin": "forwarded",
        "name": "pressed",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": "The controlled state of the toggle."
      },
      {
        "origin": "forwarded",
        "name": "defaultPressed",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": "The state of the toggle when initially rendered. Use `defaultPressed` if you do not need to control the state of the toggle."
      },
      {
        "origin": "forwarded",
        "name": "onPressedChange",
        "type": "((pressed: boolean) => void)",
        "required": false,
        "default": null,
        "description": "The callback that fires when the state of the toggle changes."
      },
      {
        "origin": "forwarded",
        "name": "asChild",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      }
    ]
  },
  "ToggleGroup": {
    "file": "src/registry/syncai/ui/toggle.tsx",
    "props": [
      {
        "origin": "own",
        "name": "variant",
        "type": "\"ghost\" | \"capsule\" | \"segmented\" | \"spaced\"",
        "required": false,
        "default": "\"segmented\"",
        "description": "群組的樣式。segmented 是一條有外框的軌道；capsule 跟 Tabs 的膠囊同一套，只有橫排；spaced 是分開的 Toggle，間距 8；ghost 沒有外框，間距 4。每一項會自動用對應的 Toggle 外觀。"
      },
      {
        "origin": "own",
        "name": "size",
        "type": "\"default\" | \"icon\" | null",
        "required": false,
        "default": "\"default\"",
        "description": "傳給每一項的尺寸。icon 讓每一項變成只有圖示的正方形。"
      },
      {
        "origin": "forwarded",
        "name": "type",
        "type": "\"single\" | \"multiple\"",
        "required": true,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "value",
        "type": "string | string[]",
        "required": false,
        "default": null,
        "description": "The controlled stateful value of the item that is pressed. The controlled stateful value of the items that are pressed."
      },
      {
        "origin": "forwarded",
        "name": "defaultValue",
        "type": "string | string[]",
        "required": false,
        "default": null,
        "description": "The value of the item that is pressed when initially rendered. Use `defaultValue` if you do not need to control the state of a toggle group. The value of the items that are pressed when initially rendered. Use `defaultValue` if you do not need to control the state of a toggle group."
      },
      {
        "origin": "forwarded",
        "name": "onValueChange",
        "type": "((value: string) => void) | ((value: string[]) => void)",
        "required": false,
        "default": null,
        "description": "The callback that fires when the value of the toggle group changes. The callback that fires when the state of the toggle group changes."
      },
      {
        "origin": "forwarded",
        "name": "disabled",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": "Whether the group is disabled from user interaction."
      },
      {
        "origin": "forwarded",
        "name": "rovingFocus",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": "Whether the group should maintain roving focus of its buttons."
      },
      {
        "origin": "forwarded",
        "name": "loop",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "orientation",
        "type": "\"horizontal\" | \"vertical\"",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "dir",
        "type": "\"ltr\" | \"rtl\"",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "asChild",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      }
    ]
  },
  "ToggleGroupItem": {
    "file": "src/registry/syncai/ui/toggle.tsx",
    "props": [
      {
        "origin": "forwarded",
        "name": "value",
        "type": "string",
        "required": true,
        "default": null,
        "description": "A string value for the toggle group item. All items within a toggle group should use a unique value."
      },
      {
        "origin": "forwarded",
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
        "origin": "forwarded",
        "name": "delayDuration",
        "type": "number",
        "required": false,
        "default": "300",
        "description": "The duration from when the pointer enters the trigger until the tooltip gets opened."
      },
      {
        "origin": "forwarded",
        "name": "skipDelayDuration",
        "type": "number",
        "required": false,
        "default": null,
        "description": "How much time a user has to enter another trigger without incurring a delay again."
      },
      {
        "origin": "forwarded",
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
        "origin": "forwarded",
        "name": "open",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "defaultOpen",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "onOpenChange",
        "type": "((open: boolean) => void)",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "delayDuration",
        "type": "number",
        "required": false,
        "default": null,
        "description": "The duration from when the pointer enters the trigger until the tooltip gets opened. This will override the prop with the same name passed to Provider."
      },
      {
        "origin": "forwarded",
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
        "origin": "forwarded",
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
        "origin": "forwarded",
        "name": "container",
        "type": "Element | DocumentFragment | null",
        "required": false,
        "default": null,
        "description": "Specify a container element to portal the content into."
      },
      {
        "origin": "forwarded",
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
        "origin": "own",
        "name": "container",
        "type": "HTMLElement | null",
        "required": false,
        "default": null,
        "description": "Portal mount node for the tooltip surface (defaults to `document.body`)."
      },
      {
        "origin": "own",
        "name": "showArrow",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Renders a small triangle pointing back at the trigger."
      },
      {
        "origin": "forwarded",
        "name": "forceMount",
        "type": "true",
        "required": false,
        "default": null,
        "description": "Used to force mounting when more control is needed. Useful when controlling animation with React animation libraries."
      },
      {
        "origin": "forwarded",
        "name": "aria-label",
        "type": "string",
        "required": false,
        "default": null,
        "description": "A more descriptive label for accessibility purpose"
      },
      {
        "origin": "forwarded",
        "name": "onEscapeKeyDown",
        "type": "((event: KeyboardEvent) => void)",
        "required": false,
        "default": null,
        "description": "Event handler called when the escape key is down. Can be prevented."
      },
      {
        "origin": "forwarded",
        "name": "onPointerDownOutside",
        "type": "((event: PointerDownOutsideEvent) => void)",
        "required": false,
        "default": null,
        "description": "Event handler called when the a `pointerdown` event happens outside of the `Tooltip`. Can be prevented."
      },
      {
        "origin": "forwarded",
        "name": "asChild",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "side",
        "type": "\"top\" | \"right\" | \"bottom\" | \"left\"",
        "required": false,
        "default": "\"top\"",
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "sideOffset",
        "type": "number",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "align",
        "type": "\"center\" | \"start\" | \"end\"",
        "required": false,
        "default": "\"center\"",
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "alignOffset",
        "type": "number",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "arrowPadding",
        "type": "number",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "avoidCollisions",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "collisionBoundary",
        "type": "Boundary | Boundary[]",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "collisionPadding",
        "type": "number | Partial<Record<\"top\" | \"right\" | \"bottom\" | \"left\", number>>",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "sticky",
        "type": "\"partial\" | \"always\"",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
        "name": "hideWhenDetached",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "forwarded",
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
        "origin": "own",
        "name": "size",
        "type": "\"lg\" | \"md\" | null",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "own",
        "name": "surface",
        "type": "\"solid\" | \"glass\" | \"transparent\" | null",
        "required": false,
        "default": null,
        "description": null
      }
    ]
  },
  "TopBarGroup": {
    "file": "src/registry/syncai/ui/top-bar.tsx",
    "props": []
  },
  "TopBarTitle": {
    "file": "src/registry/syncai/ui/top-bar.tsx",
    "props": []
  },
  "TopBarNav": {
    "file": "src/registry/syncai/ui/top-bar.tsx",
    "props": [
      {
        "origin": "own",
        "name": "collapsible",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "窄螢幕（md 以下）把這排連結收成一顆漢堡。一條有四、五個去處的導覽在手機 寬度上排不下 —— 不收的話每一項會被壓成省略號，或整排推出畫面。 預設關著：有些呼叫端在外層就處理掉了（這個站的 SiteNav 自己有一顆漢堡， 導覽是 hidden lg:flex），再收一次會出現兩顆。"
      },
      {
        "origin": "own",
        "name": "collapseAt",
        "type": "\"sm\" | \"lg\" | \"md\" | \"xl\"",
        "required": false,
        "default": "\"md\"",
        "description": "收起來的分界點，預設 md。整頁寬的頁首用 md 就好；如果這條 bar 活在一個更窄 的容器裡（例如文件站的預覽框），就往上調到容器真的裝得下整排為止。"
      },
      {
        "origin": "own",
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
        "origin": "own",
        "name": "active",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "own",
        "name": "asChild",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Hands the styles to the child — a framework's own Link, typically."
      }
    ]
  },
  "TopBarWorkspace": {
    "file": "src/registry/syncai/ui/top-bar.tsx",
    "props": []
  },
  "TopBarIconButton": {
    "file": "src/registry/syncai/ui/top-bar.tsx",
    "props": []
  },
  "TopBarSearch": {
    "file": "src/registry/syncai/ui/top-bar.tsx",
    "props": [
      {
        "origin": "own",
        "name": "open",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": "Controlled when the caller has something that must yield to the field."
      },
      {
        "origin": "own",
        "name": "onOpenChange",
        "type": "((open: boolean) => void)",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "own",
        "name": "placeholder",
        "type": "string",
        "required": false,
        "default": "\"輸入關鍵字...\"",
        "description": null
      },
      {
        "origin": "own",
        "name": "label",
        "type": "string",
        "required": false,
        "default": "\"搜尋\"",
        "description": null
      },
      {
        "origin": "own",
        "name": "openWidth",
        "type": "number",
        "required": false,
        "default": "260",
        "description": "How wide the field sweeps out to."
      },
      {
        "origin": "own",
        "name": "value",
        "type": "string",
        "required": false,
        "default": null,
        "description": "受控的輸入值。不給的話欄位自己記著（純裝飾用）。"
      },
      {
        "origin": "own",
        "name": "onValueChange",
        "type": "((value: string) => void)",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "own",
        "name": "onSubmit",
        "type": "((value: string) => void)",
        "required": false,
        "default": null,
        "description": "按下 Enter。呼叫端拿它去跳轉或送查詢。"
      },
      {
        "origin": "own",
        "name": "results",
        "type": "ReactNode",
        "required": false,
        "default": null,
        "description": "欄位底下的結果面板。只有欄位開著、而且有輸入時才掛上去。"
      },
      {
        "origin": "own",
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
        "origin": "own",
        "name": "data",
        "type": "TreeViewNode[]",
        "required": true,
        "default": null,
        "description": null
      },
      {
        "origin": "own",
        "name": "showIcons",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": "Renders a folder/file glyph per row. Defaults to true."
      },
      {
        "origin": "own",
        "name": "showSize",
        "type": "boolean",
        "required": false,
        "default": null,
        "description": "Renders the trailing byte-size label. Defaults to `showIcons`."
      },
      {
        "origin": "own",
        "name": "checkable",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Renders a tri-state Checkbox per row with parent/indeterminate propagation. Defaults to false."
      },
      {
        "origin": "own",
        "name": "defaultExpandedIds",
        "type": "string[]",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "own",
        "name": "defaultSelectedId",
        "type": "string",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "own",
        "name": "onSelectedIdChange",
        "type": "((id: string | undefined) => void)",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "own",
        "name": "defaultCheckedIds",
        "type": "string[]",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "own",
        "name": "onCheckedIdsChange",
        "type": "((ids: string[]) => void)",
        "required": false,
        "default": null,
        "description": null
      },
      {
        "origin": "own",
        "name": "bordered",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": "Wraps the tree in the rounded \"file browser\" shell shown in the Figma spec. Defaults to false."
      },
      {
        "origin": "own",
        "name": "aria-label",
        "type": "string",
        "required": false,
        "default": null,
        "description": null
      }
    ]
  }
};
