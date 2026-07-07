"use client";

import * as React from "react";
import { Check, ChevronsUpDown, Search, X } from "lucide-react";
import { Popover as PopoverPrimitive } from "radix-ui";

import { cn } from "@/lib/utils";

export interface ComboboxOption {
  value: string;
  label: string;
  disabled?: boolean;
}

const triggerClass =
  "flex h-10 w-full items-center justify-between gap-2 rounded-lg border border-input bg-background/40 px-3.5 py-2 text-sm text-foreground shadow-e1 outline-none backdrop-blur-[8px] transition-[color,box-shadow,border-color] duration-200 ease-out disabled:cursor-not-allowed disabled:opacity-50 disabled:bg-muted focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 aria-invalid:border-destructive aria-invalid:ring-[3px] aria-invalid:ring-destructive/20";

const popoverContentClass =
  "z-50 w-[var(--radix-popper-anchor-width)] overflow-hidden rounded-lg border border-input bg-popover text-popover-foreground shadow-e1 outline-none data-[state=closed]:animate-out data-[state=open]:animate-in data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=top]:slide-in-from-bottom-2";

const listItemClass =
  "relative flex w-full cursor-pointer items-center gap-2 rounded-md py-2 pr-8 pl-2 text-sm select-none data-[disabled]:pointer-events-none data-[disabled]:opacity-50";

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
  extends Omit<React.ComponentPropsWithoutRef<"button">, "onChange" | "value" | "defaultValue"> {
  options: ComboboxOption[];
  /** Controlled selected value. */
  value?: string;
  /** Uncontrolled initial selected value. */
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  placeholder?: string;
  searchPlaceholder?: string;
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
 * A searchable single-select combobox: visually a Select-style trigger that,
 * once opened, reveals a text input for live filtering the option list —
 * built on Radix `Popover` rather than Radix `Select` so the listbox can be
 * arbitrary filtered content instead of a fixed set of `Select.Item`s.
 */
function Combobox({
  options,
  value,
  defaultValue,
  onValueChange,
  placeholder = "Select Parameters...",
  searchPlaceholder = "Search...",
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

  const filtered = React.useMemo(() => filterOptions(options, query), [options, query]);
  const selectedOption = options.find((option) => option.value === selectedValue);

  function handleOpenChange(next: boolean) {
    setUncontrolledOpen(next);
    onOpenChange?.(next);
    if (next) {
      setQuery("");
      setActiveIndex(0);
    }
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
      <PopoverPrimitive.Trigger asChild>
        <button
          type="button"
          role="combobox"
          aria-expanded={isOpen}
          aria-controls={listId}
          data-slot="combobox-trigger"
          disabled={disabled}
          className={cn(triggerClass, className)}
          {...props}
        >
          <span className="flex min-w-0 flex-1 items-center gap-3 truncate">
            {startAdornment}
            <span className={cn("truncate", !selectedOption && "text-muted-foreground")}>
              {selectedOption ? selectedOption.label : placeholder}
            </span>
          </span>
          {endAdornment}
          <ChevronsUpDown className="size-4 shrink-0 opacity-60" aria-hidden="true" />
        </button>
      </PopoverPrimitive.Trigger>
      <PopoverPrimitive.Portal container={container}>
        <PopoverPrimitive.Content
          data-slot="combobox-content"
          align="start"
          sideOffset={8}
          className={popoverContentClass}
          onOpenAutoFocus={(event) => {
            event.preventDefault();
            inputRef.current?.focus();
          }}
        >
          <div className="flex items-center gap-2 border-b border-border px-3">
            <Search className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
            <input
              ref={inputRef}
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
                setActiveIndex(0);
              }}
              onKeyDown={handleKeyDown}
              placeholder={searchPlaceholder}
              data-slot="combobox-search"
              className="h-10 w-full bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground"
            />
          </div>
          <div id={listId} role="listbox" className="max-h-64 overflow-y-auto p-1">
            {filtered.length === 0 ? (
              <ComboboxEmpty>{emptyMessage}</ComboboxEmpty>
            ) : (
              filtered.map((option, index) => {
                const selected = option.value === selectedValue;
                return (
                  <div
                    key={option.value}
                    role="option"
                    aria-selected={selected}
                    aria-disabled={option.disabled}
                    data-slot="combobox-item"
                    data-disabled={option.disabled ? "" : undefined}
                    onMouseEnter={() => setActiveIndex(index)}
                    onClick={() => commit(option)}
                    className={cn(listItemClass, index === activeIndex && "bg-accent text-accent-foreground")}
                  >
                    <span className="truncate">{option.label}</span>
                    {selected ? (
                      <span className="absolute right-2 flex size-3.5 items-center justify-center">
                        <Check className="size-4" aria-hidden="true" />
                      </span>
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
          data-disabled={disabled ? "" : undefined}
          aria-disabled={disabled}
          className={cn(
            "flex min-h-10 w-full flex-wrap items-center gap-1.5 rounded-lg border border-input bg-background/40 px-2.5 py-1.5 shadow-e1 outline-none backdrop-blur-[8px] transition-[color,box-shadow,border-color] duration-200 ease-out has-[input:focus-visible]:border-ring has-[input:focus-visible]:ring-[3px] has-[input:focus-visible]:ring-ring/50 aria-invalid:border-destructive aria-invalid:ring-[3px] aria-invalid:ring-destructive/20 data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50 data-[disabled]:bg-muted",
            className,
          )}
          {...props}
        >
          {startAdornment}
          {selectedOptions.map((option) => (
            <span
              key={option.value}
              data-slot="autocomplete-chip"
              className="inline-flex items-center gap-1.5 rounded-xl border border-primary/10 bg-primary/[0.06] py-1 pl-3 pr-2 text-xs text-primary"
            >
              {option.label}
              <button
                type="button"
                disabled={disabled}
                onClick={() => removeValue(option.value)}
                aria-label={`Remove ${option.label}`}
                data-slot="autocomplete-chip-remove"
                className="rounded-full p-0.5 text-primary/60 transition-colors hover:bg-primary/10 hover:text-primary disabled:pointer-events-none"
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
            className="min-w-[80px] flex-1 bg-transparent text-sm text-foreground italic outline-none placeholder:text-muted-foreground/70 placeholder:italic disabled:cursor-not-allowed"
          />
          {selectedValues.length > 0 && !disabled ? (
            <button
              type="button"
              onClick={clearAll}
              aria-label="Clear all"
              data-slot="autocomplete-clear"
              className="ml-auto flex shrink-0 items-center justify-center rounded-full p-1 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
            >
              <X className="size-3.5" aria-hidden="true" />
            </button>
          ) : null}
        </div>
      </PopoverPrimitive.Anchor>
      <PopoverPrimitive.Portal container={container}>
        <PopoverPrimitive.Content
          data-slot="autocomplete-content"
          align="start"
          sideOffset={8}
          className={popoverContentClass}
          onOpenAutoFocus={(event) => event.preventDefault()}
          onCloseAutoFocus={(event) => event.preventDefault()}
          onInteractOutside={(event) => {
            if (anchorRef.current?.contains(event.target as Node)) {
              event.preventDefault();
            }
          }}
        >
          <div id={listId} role="listbox" className="max-h-64 overflow-y-auto p-1">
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
                      "flex w-full cursor-pointer items-center gap-2 rounded-md px-2 py-2 text-sm select-none",
                      index === activeIndex && "bg-accent text-accent-foreground",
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
                      "flex w-full cursor-pointer items-center gap-2 rounded-md px-2 py-2 text-sm text-primary select-none",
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
