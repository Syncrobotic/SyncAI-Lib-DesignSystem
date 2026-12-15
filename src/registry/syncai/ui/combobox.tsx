"use client";

import * as React from "react";
import { Check, ChevronDown, X } from "lucide-react";
import { Popover as PopoverPrimitive } from "radix-ui";

import { cn } from "@/lib/utils";

export interface ComboboxOption {
  value: string;
  label: string;
  disabled?: boolean;
}

// SyncAI Component Library › Combobox / Autocomplete
// Figma — library 229:378, as consumed by website page 335:4584.
// Colours, padding and blur all come from --cbx-* because the two modes diverge
// past what a `dark:` pair would keep readable — see the token block's note.
const triggerClass =
  "flex h-10 w-full items-center justify-between gap-2 rounded-sm border px-[var(--cbx-px)] " +
  "text-[16px]/[1.5] outline-none transition-[color,box-shadow,border-color] duration-200 ease-out " +
  "border-[color:var(--cbx-border)] bg-[image:var(--cbx-bg)] backdrop-blur-[var(--cbx-blur)] " +
  "text-[color:var(--cbx-value-fg)] [text-shadow:var(--cbx-text-shadow)] " +
  "not-data-disabled:not-aria-invalid:shadow-[var(--cbx-shadow),var(--cbx-inset)] " +
  "not-data-disabled:hover:border-[color:var(--cbx-hover-border)] not-data-disabled:hover:bg-[image:var(--cbx-hover-bg)] " +
  "not-data-disabled:hover:text-[color:var(--cbx-hover-fg)] not-data-disabled:hover:shadow-[var(--cbx-hover-shadow)] " +
  "data-[state=open]:border-[color:var(--cbx-open-border)] " +
  "data-[state=open]:shadow-[var(--cbx-open-ring)] " +
  "data-[panel-side=bottom]:data-[state=open]:rounded-b-none data-[panel-side=bottom]:data-[state=open]:border-b-0 " +
  "data-[panel-side=top]:data-[state=open]:rounded-t-none data-[panel-side=top]:data-[state=open]:border-t-0 " +
  "focus-visible:border-[color:var(--cbx-open-border)] focus-visible:shadow-[var(--cbx-open-ring)] " +
  // The trigger is a div, so `:disabled` never matches it; the flag rides on
  // data-disabled instead (Figma 226:628: fill/disabled, text/disabled).
  "data-disabled:cursor-not-allowed data-disabled:border-[color:var(--cbx-disabled-border)] " +
  "data-disabled:bg-[image:none] data-disabled:bg-[color:var(--cbx-disabled-veil)] " +
  "data-disabled:text-[color:var(--cbx-disabled-fg)] " +
  "aria-invalid:border-[color:var(--cbx-error-border)] aria-invalid:text-[color:var(--cbx-error-fg)] " +
  "aria-invalid:shadow-[var(--cbx-error-inset)]";

// The file draws the list joined to the field — square top corners, no gap — so
// the popover opens at sideOffset 0 and only rounds its bottom.
const popoverContentClass =
  "z-50 w-[var(--radix-popper-anchor-width)] overflow-hidden p-2 " +
  "border border-[color:var(--cbx-open-border)] " +
  "bg-[image:var(--cbx-list-bg)] backdrop-blur-[var(--cbx-blur)] " +
  "shadow-[var(--cbx-list-shadow)] outline-none " +
  "data-[side=bottom]:rounded-t-none data-[side=bottom]:rounded-b-sm data-[side=bottom]:border-t-0 " +
  "data-[side=top]:rounded-b-none data-[side=top]:rounded-t-sm data-[side=top]:border-b-0 " +
  "data-[state=closed]:animate-out data-[state=open]:animate-in data-[state=closed]:fade-out-0 " +
  "data-[state=open]:fade-in-0";

const listItemClass =
  "relative flex w-full cursor-pointer items-center justify-between gap-2 rounded-xs " +
  "px-4 py-3 text-[16px]/[1.2] text-[color:var(--cbx-item-fg)] select-none " +
  "unavailable:cursor-not-allowed unavailable:text-(--text-disabled) unavailable:hover:bg-transparent";

/**
 * 把面板實際開在哪一側寫回欄位上。欄位在 CSS 裡讀不到 data-side —— 那個屬性在
 * 被 portal 出去的面板上 —— 而繞一圈 React state 會讓接縫晚一幀，看起來像閃一下。
 * 直接寫 DOM 屬性，跟面板落在同一次繪製。作法與 Select 相同。
 */
function usePanelSide(
  open: boolean,
  fieldRef: React.RefObject<HTMLDivElement | null>,
  contentSlot: string,
) {
  React.useEffect(() => {
    const field = fieldRef.current;
    if (!open || !field) return;
    let observer: MutationObserver | undefined;
    let frame = 0;
    // Radix 會在這之後的幾幀才把面板掛上並量好，所以找不到就下一幀再找。
    const attach = () => {
      const panel = document.querySelector<HTMLElement>(`[data-slot="${contentSlot}"]`);
      if (!panel) {
        frame = requestAnimationFrame(attach);
        return;
      }
      const read = () => field.setAttribute("data-panel-side", panel.getAttribute("data-side") ?? "bottom");
      read();
      observer = new MutationObserver(read);
      observer.observe(panel, { attributes: true, attributeFilter: ["data-side"] });
    };
    attach();
    return () => {
      cancelAnimationFrame(frame);
      observer?.disconnect();
      field.removeAttribute("data-panel-side");
    };
  }, [open, fieldRef, contentSlot]);
}

function normalize(value: string) {
  return value.trim().toLowerCase();
}

function filterOptions(options: ComboboxOption[], query: string) {
  const q = normalize(query);
  if (!q) return options;
  return options.filter((option) => option.label.toLowerCase().includes(q));
}

function ComboboxEmpty({ children }: { children: React.ReactNode }) {
  return (
    <p data-slot="combobox-empty" className="px-3 py-6 text-center text-sm text-muted-foreground">
      {children}
    </p>
  );
}

/* --------------------------------------- Combobox --------------------------------------- */

export interface ComboboxProps
  extends Omit<React.ComponentPropsWithoutRef<"div">, "onChange" | "value" | "defaultValue"> {
  disabled?: boolean;
  options: ComboboxOption[];
  /** Controlled selected value. */
  value?: string;
  /** Uncontrolled initial selected value. */
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  placeholder?: string;
  emptyMessage?: string;
  /** Controlled popover open state. */
  open?: boolean;
  /** Uncontrolled initial popover open state. */
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Portal mount node for the popover content (defaults to `document.body`). */
  container?: HTMLElement | null;
  startAdornment?: React.ReactNode;
  endAdornment?: React.ReactNode;
}

/**
 * A searchable single-select combobox. The field itself is the text input —
 * Figma's expanded state (library 226:512) types into the field with the list
 * attached beneath it, rather than revealing a separate search row — so the
 * input shows the selected label when closed and the query while open.
 *
 * Built on Radix `Popover` rather than Radix `Select` so the listbox can be
 * arbitrary filtered content instead of a fixed set of `Select.Item`s.
 */
function Combobox({
  options,
  value,
  defaultValue,
  onValueChange,
  placeholder = "Select Parameters...",
  emptyMessage = "No results found.",
  disabled,
  open,
  defaultOpen = false,
  onOpenChange,
  container,
  startAdornment,
  endAdornment,
  className,
  id,
  "aria-invalid": ariaInvalid,
  ...props
}: ComboboxProps) {
  const generatedId = React.useId();
  const listId = `${id ?? generatedId}-listbox`;
  const [uncontrolledOpen, setUncontrolledOpen] = React.useState(defaultOpen);
  const isOpen = open ?? uncontrolledOpen;
  const [internalValue, setInternalValue] = React.useState(defaultValue);
  const selectedValue = value ?? internalValue;
  const [query, setQuery] = React.useState("");
  const [activeIndex, setActiveIndex] = React.useState(0);
  const inputRef = React.useRef<HTMLInputElement>(null);
  const fieldRef = React.useRef<HTMLDivElement>(null);
  usePanelSide(isOpen, fieldRef, "combobox-content");

  const filtered = React.useMemo(() => filterOptions(options, query), [options, query]);
  const selectedOption = options.find((option) => option.value === selectedValue);

  function handleOpenChange(next: boolean) {
    // Only clear on the closed -> open transition. Typing calls this with `true`
    // on every keystroke now that the field is the input, and clearing there
    // would wipe the query as it was being typed.
    if (next && !isOpen) {
      setQuery("");
      setActiveIndex(0);
    }
    setUncontrolledOpen(next);
    onOpenChange?.(next);
  }

  function commit(option: ComboboxOption) {
    if (option.disabled) return;
    setInternalValue(option.value);
    onValueChange?.(option.value);
    handleOpenChange(false);
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActiveIndex((index) => Math.min(index + 1, filtered.length - 1));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveIndex((index) => Math.max(index - 1, 0));
    } else if (event.key === "Enter") {
      event.preventDefault();
      const option = filtered[activeIndex];
      if (option) commit(option);
    } else if (event.key === "Escape") {
      handleOpenChange(false);
    }
  }

  return (
    <PopoverPrimitive.Root open={isOpen} onOpenChange={handleOpenChange}>
      <PopoverPrimitive.Anchor asChild>
        <div
          ref={fieldRef}
          data-slot="combobox-trigger"
          // Radix stamps data-state on a Trigger, not an Anchor; the open styling
          // (square bottom corners, brand border) hangs off this.
          data-state={isOpen ? "open" : "closed"}
          aria-invalid={ariaInvalid}
          data-disabled={disabled ? "" : undefined}
          onMouseDown={(event) => {
            if (disabled) return;
            // Let a click anywhere in the field focus the input and open the list,
            // without stealing the caret when the input itself was clicked.
            if (event.target !== inputRef.current) {
              event.preventDefault();
              inputRef.current?.focus();
            }
            handleOpenChange(true);
          }}
          className={cn(triggerClass, className)}
          {...props}
        >
          {startAdornment}
          <input
            ref={inputRef}
            role="combobox"
            aria-expanded={isOpen}
            aria-controls={listId}
            aria-autocomplete="list"
            aria-activedescendant={
              isOpen && filtered[activeIndex] ? `${listId}-opt-${activeIndex}` : undefined
            }
            aria-invalid={ariaInvalid}
            disabled={disabled}
            value={isOpen ? query : (selectedOption?.label ?? "")}
            placeholder={selectedOption ? selectedOption.label : placeholder}
            onFocus={() => handleOpenChange(true)}
            onChange={(event) => {
              setQuery(event.target.value);
              setActiveIndex(0);
              handleOpenChange(true);
            }}
            onKeyDown={handleKeyDown}
            data-slot="combobox-input"
            className="min-w-0 flex-1 bg-transparent text-[inherit] outline-none placeholder:text-[color:var(--cbx-placeholder-fg)] disabled:cursor-not-allowed disabled:placeholder:text-(--cbx-disabled-fg)"
          />
          {endAdornment}
          <ChevronDown className="size-5 shrink-0" aria-hidden="true" />
        </div>
      </PopoverPrimitive.Anchor>
      <PopoverPrimitive.Portal container={container}>
        <PopoverPrimitive.Content
          data-slot="combobox-content"
          aria-label="選項清單"
          align="start"
          sideOffset={0}
          className={popoverContentClass}
          onOpenAutoFocus={(event) => event.preventDefault()}
          onCloseAutoFocus={(event) => event.preventDefault()}
          onInteractOutside={(event) => {
            if (fieldRef.current?.contains(event.target as Node)) {
              event.preventDefault();
            }
          }}
        >
          <div id={listId} role="listbox" className="flex max-h-64 flex-col overflow-y-auto">
            {filtered.length === 0 ? (
              <ComboboxEmpty>{emptyMessage}</ComboboxEmpty>
            ) : (
              filtered.map((option, index) => {
                const selected = option.value === selectedValue;
                return (
                  <div
                    key={option.value}
                    id={`${listId}-opt-${index}`}
                    role="option"
                    aria-selected={selected}
                    aria-disabled={option.disabled}
                    data-slot="combobox-item"
                    data-disabled={option.disabled ? "" : undefined}
                    onMouseEnter={() => setActiveIndex(index)}
                    onClick={() => commit(option)}
                    className={cn(
                      listItemClass,
                      index === activeIndex &&
                        "bg-[var(--cbx-item-hover-bg)] text-[color:var(--cbx-item-hover-fg)]",
                      selected &&
                        "bg-[var(--cbx-item-selected-bg)] text-[color:var(--cbx-item-hover-fg)]",
                    )}
                  >
                    <span className="truncate">{option.label}</span>
                    {selected ? (
                      <Check className="size-[11.667px] shrink-0" aria-hidden="true" />
                    ) : null}
                  </div>
                );
              })
            )}
          </div>
        </PopoverPrimitive.Content>
      </PopoverPrimitive.Portal>
    </PopoverPrimitive.Root>
  );
}

/* -------------------------------------- Autocomplete -------------------------------------- */

export interface AutocompleteProps extends Omit<React.ComponentPropsWithoutRef<"div">, "onChange" | "defaultValue"> {
  options: ComboboxOption[];
  /** Controlled selected values (chips). */
  value?: string[];
  /** Uncontrolled initial selected values. */
  defaultValue?: string[];
  onValueChange?: (values: string[]) => void;
  placeholder?: string;
  emptyMessage?: string;
  disabled?: boolean;
  /** Controlled popover open state. */
  open?: boolean;
  /** Uncontrolled initial popover open state. */
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Portal mount node for the popover content (defaults to `document.body`). */
  container?: HTMLElement | null;
  startAdornment?: React.ReactNode;
  /** Allow committing free-text tags that aren't present in `options`. */
  creatable?: boolean;
}

/**
 * A multi-select autocomplete: selected options render as removable chips
 * inline with a filter input, matching the "collapsed / with chips" state
 * from the design. Typing filters the remaining options; when `creatable`
 * (default) the typed text can also be committed directly as a brand-new tag.
 */
function Autocomplete({
  options,
  value,
  defaultValue = [],
  onValueChange,
  placeholder = "Add...",
  emptyMessage = "No results found.",
  disabled,
  open,
  defaultOpen = false,
  onOpenChange,
  container,
  startAdornment,
  creatable = true,
  className,
  id,
  ...props
}: AutocompleteProps) {
  const generatedId = React.useId();
  const listId = `${id ?? generatedId}-listbox`;
  const [uncontrolledOpen, setUncontrolledOpen] = React.useState(defaultOpen);
  const isOpen = open ?? uncontrolledOpen;
  const [internalValues, setInternalValues] = React.useState<string[]>(defaultValue);
  const selectedValues = value ?? internalValues;
  const [query, setQuery] = React.useState("");
  const [activeIndex, setActiveIndex] = React.useState(0);
  const inputRef = React.useRef<HTMLInputElement>(null);
  const anchorRef = React.useRef<HTMLDivElement>(null);
  usePanelSide(isOpen, anchorRef, "autocomplete-content");

  const available = React.useMemo(
    () => options.filter((option) => !selectedValues.includes(option.value)),
    [options, selectedValues],
  );
  const filtered = React.useMemo(() => filterOptions(available, query), [available, query]);
  const trimmedQuery = query.trim();
  const showCreate =
    creatable &&
    trimmedQuery.length > 0 &&
    !options.some((option) => normalize(option.label) === normalize(trimmedQuery)) &&
    !selectedValues.some((v) => normalize(v) === normalize(trimmedQuery));
  const rowCount = filtered.length + (showCreate ? 1 : 0);

  const selectedOptions = selectedValues.map(
    (v) => options.find((option) => option.value === v) ?? { value: v, label: v },
  );

  function handleOpenChange(next: boolean) {
    setUncontrolledOpen(next);
    onOpenChange?.(next);
  }

  function commitValues(next: string[]) {
    setInternalValues(next);
    onValueChange?.(next);
  }

  function addValue(next: string) {
    const trimmed = next.trim();
    if (!trimmed || selectedValues.includes(trimmed)) return;
    commitValues([...selectedValues, trimmed]);
    setQuery("");
    setActiveIndex(0);
  }

  function removeValue(v: string) {
    commitValues(selectedValues.filter((item) => item !== v));
  }

  function clearAll() {
    commitValues([]);
    setQuery("");
    inputRef.current?.focus();
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (disabled) return;
    if (event.key === "ArrowDown") {
      event.preventDefault();
      handleOpenChange(true);
      setActiveIndex((index) => Math.min(index + 1, rowCount - 1));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveIndex((index) => Math.max(index - 1, 0));
    } else if (event.key === "Enter") {
      event.preventDefault();
      if (activeIndex < filtered.length) {
        const option = filtered[activeIndex];
        if (option) addValue(option.value);
      } else if (showCreate) {
        addValue(trimmedQuery);
      }
    } else if (event.key === "Backspace" && query === "" && selectedValues.length > 0) {
      removeValue(selectedValues[selectedValues.length - 1]!);
    } else if (event.key === "Escape") {
      handleOpenChange(false);
    }
  }

  return (
    <PopoverPrimitive.Root open={isOpen} onOpenChange={handleOpenChange}>
      <PopoverPrimitive.Anchor asChild>
        <div
          ref={anchorRef}
          data-slot="autocomplete"
          // Radix only stamps data-state on a Trigger; this is an Anchor, so the
          // open state is set here for the styling to hook onto.
          data-state={isOpen ? "open" : "closed"}
          data-disabled={disabled ? "" : undefined}
          aria-disabled={disabled}
          className={cn(
            // The file only ever draws two chips on one 40px row, so it says nothing
            // about overflow. min-h-10 with py-1 keeps that row exactly 40px tall
            // — the chip is 32px (7 + 16 + 7 + its 1px border) and the row adds its own
            // 1px — while letting further chips wrap onto new rows instead of being
            // clipped, which is what h-10 + overflow-hidden was doing.
            "flex min-h-10 w-full flex-wrap items-center gap-2 rounded-sm border " +
              "px-[var(--cbx-chips-px)] py-1 outline-none transition-[color,box-shadow,border-color] duration-200 ease-out " +
              "border-[color:var(--cbx-chips-border)] bg-[image:var(--cbx-chips-bg)] " +
              "backdrop-blur-[var(--cbx-chips-blur)] " +
              "not-data-disabled:not-aria-invalid:shadow-[var(--cbx-chips-shadow),var(--cbx-chips-ring)] " +
              "not-data-disabled:hover:border-[color:var(--cbx-hover-border)] " +
              "not-data-disabled:hover:shadow-[var(--cbx-hover-shadow)] " +
              "data-[state=open]:border-[color:var(--cbx-open-border)] " +
              "data-[state=open]:shadow-[var(--cbx-open-ring)] " +
              "data-[panel-side=bottom]:data-[state=open]:rounded-b-none data-[panel-side=bottom]:data-[state=open]:border-b-0 " +
              "data-[panel-side=top]:data-[state=open]:rounded-t-none data-[panel-side=top]:data-[state=open]:border-t-0 " +
              "has-[input:focus-visible]:border-[color:var(--cbx-open-border)] " +
              "has-[input:focus-visible]:shadow-[var(--cbx-open-ring)] " +
              "aria-invalid:border-[color:var(--cbx-error-border)] aria-invalid:shadow-[var(--cbx-error-inset)] " +
              "data-disabled:cursor-not-allowed data-disabled:border-[color:var(--cbx-disabled-border)] " +
              "data-disabled:bg-[image:none] data-disabled:bg-[color:var(--cbx-disabled-veil)] " +
              "data-disabled:text-(--text-disabled)",
            className,
          )}
          {...props}
        >
          {startAdornment}
          {selectedOptions.map((option) => (
            <span
              key={option.value}
              data-slot="autocomplete-chip"
              className={cn(
                "inline-flex shrink-0 items-center gap-2 rounded-md border py-2",
                "pl-[var(--cbx-chip-pl)] pr-[var(--cbx-chip-pr)] text-[12px]/[1.2]",
                "border-[color:var(--cbx-chip-border)] bg-[var(--cbx-chip-bg)] text-[color:var(--cbx-chip-fg)]",
                "backdrop-blur-[var(--cbx-chip-blur)] shadow-[var(--cbx-chip-shadow)] [text-shadow:var(--cbx-text-shadow)]",
              )}
            >
              {option.label}
              <button
                type="button"
                disabled={disabled}
                onClick={() => removeValue(option.value)}
                aria-label={`Remove ${option.label}`}
                data-slot="autocomplete-chip-remove"
                className="opacity-[var(--cbx-chip-remove-opacity)] transition-opacity not-disabled:hover:opacity-100 disabled:cursor-not-allowed"
              >
                <X className="size-3" aria-hidden="true" />
              </button>
            </span>
          ))}
          <input
            ref={inputRef}
            role="combobox"
            aria-expanded={isOpen}
            aria-controls={listId}
            aria-autocomplete="list"
            value={query}
            disabled={disabled}
            onFocus={() => handleOpenChange(true)}
            onChange={(event) => {
              setQuery(event.target.value);
              setActiveIndex(0);
              handleOpenChange(true);
            }}
            onKeyDown={handleKeyDown}
            placeholder={placeholder}
            data-slot="autocomplete-input"
            className="min-w-[60px] flex-1 bg-transparent pl-2 text-[12px]/[1.2] text-[color:var(--cbx-value-fg)] outline-none placeholder:text-[color:var(--cbx-add-fg)] disabled:cursor-not-allowed"
          />
          {selectedValues.length > 0 && !disabled ? (
            <button
              type="button"
              onClick={clearAll}
              aria-label="Clear all"
              data-slot="autocomplete-clear"
              className="ml-auto flex shrink-0 items-center justify-center text-[color:var(--cbx-value-fg)] opacity-70 transition-opacity hover:opacity-100"
            >
              <X className="size-4" aria-hidden="true" />
            </button>
          ) : null}
        </div>
      </PopoverPrimitive.Anchor>
      <PopoverPrimitive.Portal container={container}>
        <PopoverPrimitive.Content
          data-slot="autocomplete-content"
          aria-label="建議清單"
          align="start"
          sideOffset={0}
          className={popoverContentClass}
          onOpenAutoFocus={(event) => event.preventDefault()}
          onCloseAutoFocus={(event) => event.preventDefault()}
          onInteractOutside={(event) => {
            if (anchorRef.current?.contains(event.target as Node)) {
              event.preventDefault();
            }
          }}
        >
          <div id={listId} role="listbox" className="flex max-h-64 flex-col overflow-y-auto">
            {rowCount === 0 ? (
              <ComboboxEmpty>{emptyMessage}</ComboboxEmpty>
            ) : (
              <>
                {filtered.map((option, index) => (
                  <div
                    key={option.value}
                    role="option"
                    aria-selected={false}
                    data-slot="combobox-item"
                    onMouseEnter={() => setActiveIndex(index)}
                    onClick={() => addValue(option.value)}
                    className={cn(
                      listItemClass,
                      index === activeIndex &&
                        "bg-[var(--cbx-item-hover-bg)] text-[color:var(--cbx-item-hover-fg)]",
                    )}
                  >
                    {option.label}
                  </div>
                ))}
                {showCreate ? (
                  <div
                    role="option"
                    aria-selected={false}
                    data-slot="combobox-item-create"
                    onMouseEnter={() => setActiveIndex(filtered.length)}
                    onClick={() => addValue(trimmedQuery)}
                    className={cn(
                      listItemClass,
                      "text-[color:var(--cbx-item-hover-fg)]",
                      activeIndex === filtered.length && "bg-accent",
                    )}
                  >
                    Create &ldquo;{trimmedQuery}&rdquo;
                  </div>
                ) : null}
              </>
            )}
          </div>
        </PopoverPrimitive.Content>
      </PopoverPrimitive.Portal>
    </PopoverPrimitive.Root>
  );
}

export { Combobox, Autocomplete };
