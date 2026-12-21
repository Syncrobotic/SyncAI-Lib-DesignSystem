"use client";

import * as React from "react";
import { Check, ChevronDown, Search } from "lucide-react";
import { Popover as PopoverPrimitive } from "radix-ui";
import {
  AsYouType,
  getCountries,
  getCountryCallingCode,
  isValidPhoneNumber,
  parsePhoneNumberFromString,
  type CountryCode,
} from "libphonenumber-js";

import { cn } from "@/lib/utils";

// Phone Input — Figma 2720:509 (page "Phone Input").
//
// A country picker and a number box drawn as one field in Input's tokens: the
// shell takes the field's border, fill and shadow, and the focus border and
// grey outline when either part has keyboard focus. The number is formatted
// as it is typed (libphonenumber-js) and handed back as E.164, which is what
// should be stored and sent; the formatted text never leaves the component.
// Text is 16, as Input's is, so iOS does not zoom the page when the box takes
// focus; the file was moved from 14 to match.
//
// The country list opens with a search box on top, matching a name, a code
// such as JP or a dial code such as 886, because two hundred countries are too
// many to scroll. Its panel and rows wear Select's tokens.

export type { CountryCode };

export interface PhoneInputLabels {
  /** The country picker's name. */
  country: string;
  /** The number box's name when nothing else names it. */
  phoneNumber: string;
  /** The search box's name and placeholder. */
  search: string;
  /** Said when the search matches nothing. */
  noResults: string;
}

const defaultLabels: PhoneInputLabels = {
  country: "Country",
  phoneNumber: "Phone number",
  search: "Search country or code",
  noResults: "No country found",
};

type Country = { code: CountryCode; name: string; dial: string };

function CountryPicker({
  countries,
  value,
  onChange,
  disabled,
  words,
  container,
  children,
}: {
  countries: Country[];
  value: CountryCode;
  onChange: (code: CountryCode) => void;
  disabled?: boolean;
  words: PhoneInputLabels;
  container?: HTMLElement | null;
  children: React.ReactNode;
}) {
  const [open, setOpen] = React.useState(false);
  const [query, setQuery] = React.useState("");
  const [active, setActive] = React.useState(0);
  const listRef = React.useRef<HTMLDivElement>(null);
  const listId = React.useId();

  const shown = React.useMemo(() => {
    const q = query.trim().toLowerCase().replace(/^\+/, "");
    if (!q) return countries;
    return countries.filter(
      (c) => c.name.toLowerCase().includes(q) || c.code.toLowerCase() === q || c.dial.slice(1).startsWith(q),
    );
  }, [countries, query]);

  const toggle = (next: boolean) => {
    if (next) {
      setQuery("");
      setActive(Math.max(0, countries.findIndex((c) => c.code === value)));
    }
    setOpen(next);
  };

  const pick = (country: Country | undefined) => {
    if (!country) return;
    onChange(country.code);
    setOpen(false);
  };

  // Keep the active row in sight as the arrow keys move it.
  React.useEffect(() => {
    if (!open) return;
    listRef.current?.querySelector(`[data-index="${active}"]`)?.scrollIntoView({ block: "nearest" });
  }, [open, active, shown]);

  const onKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.nativeEvent.isComposing) return;
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      const step = event.key === "ArrowDown" ? 1 : -1;
      setActive((index) => Math.min(Math.max(index + step, 0), shown.length - 1));
    } else if (event.key === "Enter") {
      event.preventDefault();
      pick(shown[active]);
    }
  };

  return (
    <PopoverPrimitive.Root open={open} onOpenChange={toggle}>
      <PopoverPrimitive.Trigger
        data-slot="phone-input-country"
        aria-label={words.country}
        aria-haspopup="listbox"
        disabled={disabled}
        className="group/country flex h-full shrink-0 cursor-pointer items-center gap-1 rounded-l-sm pr-2 pl-3 outline-none disabled:cursor-not-allowed"
      >
        {children}
        <ChevronDown
          aria-hidden
          className="size-4 opacity-60 transition-transform duration-200 group-data-[state=open]/country:rotate-180"
        />
      </PopoverPrimitive.Trigger>
      <PopoverPrimitive.Portal container={container}>
        <PopoverPrimitive.Content
          data-slot="phone-input-countries"
          align="start"
          sideOffset={4}
          collisionPadding={16}
          className={cn(
            "z-50 flex w-72 max-w-[calc(100vw-2rem)] flex-col gap-2 rounded-sm border p-2 font-sans",
            "border-(--sel-border) bg-(--sel-panel-bg) bg-[image:var(--sel-panel-bg-image)] backdrop-blur-(--sel-panel-blur) shadow-(--sel-panel-shadow)",
            "data-[state=closed]:animate-out data-[state=open]:animate-in data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0",
          )}
        >
          <label className="flex h-9 items-center gap-2 rounded-sm border border-(--in-border) bg-(--in-bg) px-3 text-(--in-fg) has-focus-visible:border-(--in-focus-border) has-focus-visible:outline-2 has-focus-visible:outline-(--focus-outline) has-focus-visible:outline-solid">
            <Search aria-hidden className="size-4 shrink-0 text-(--text-tertiary)" />
            <input
              role="combobox"
              aria-label={words.search}
              aria-expanded
              aria-controls={listId}
              aria-autocomplete="list"
              aria-activedescendant={shown[active] ? `${listId}-${shown[active].code}` : undefined}
              placeholder={words.search}
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
                setActive(0);
              }}
              onKeyDown={onKeyDown}
              className="min-w-0 flex-1 bg-transparent text-[16px] outline-none placeholder:text-(--in-placeholder)"
            />
          </label>
          <div
            ref={listRef}
            id={listId}
            role="listbox"
            aria-label={words.country}
            className="flex max-h-60 flex-col overflow-y-auto"
          >
            {shown.length === 0 ? (
              <p className="px-4 py-6 text-center text-[14px] text-(--text-tertiary)">{words.noResults}</p>
            ) : (
              shown.map((c, index) => {
                const selected = c.code === value;
                return (
                  <div
                    key={c.code}
                    id={`${listId}-${c.code}`}
                    data-index={index}
                    role="option"
                    aria-selected={selected}
                    data-highlighted={index === active || undefined}
                    onMouseMove={() => setActive(index)}
                    onClick={() => pick(c)}
                    className={cn(
                      "flex shrink-0 cursor-pointer items-center gap-3 rounded-xs px-4 py-3 text-[16px]/[1.2] text-(--sel-item-fg) select-none",
                      "data-highlighted:bg-(--sel-item-hover-bg) data-highlighted:text-(--sel-item-hover-fg)",
                      "not-data-highlighted:aria-selected:bg-(--sel-item-active-bg) not-data-highlighted:aria-selected:text-(--sel-item-active-fg)",
                    )}
                  >
                    <span aria-hidden className="text-[18px]/none">
                      {flag(c.code)}
                    </span>
                    <span className="min-w-0 flex-1 truncate">{c.name}</span>
                    <span className="text-(--text-tertiary)">{c.dial}</span>
                    {selected ? <Check aria-hidden className="size-4 shrink-0" /> : null}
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

export interface PhoneInputProps {
  /** E.164, such as +886912345678. */
  value?: string;
  /** Called on every change with the E.164 number, or undefined while it is incomplete. */
  onValueChange?: (e164: string | undefined, country: CountryCode) => void;
  defaultCountry?: CountryCode;
  /** Limit the country list, such as to the countries you operate in. */
  countryOptions?: CountryCode[];
  placeholder?: string;
  disabled?: boolean;
  readOnly?: boolean;
  /** Goes on the number box, so a Field's label names it. */
  id?: string;
  /** Wins over `labels.phoneNumber` and over a Field's label. */
  "aria-label"?: string;
  "aria-invalid"?: boolean;
  "aria-describedby"?: string;
  onBlur?: React.FocusEventHandler<HTMLInputElement>;
  /** The words it says, to translate them. */
  labels?: Partial<PhoneInputLabels>;
  /** The language of the country names and their order, a BCP 47 tag such as zh-TW. */
  locale?: string;
  /** Where the country list mounts; see Select. */
  container?: HTMLElement | null;
  className?: string;
}

/** True for a complete, real number. Check on blur or submit and show the error through Field. */
function isPhoneValid(e164: string | undefined) {
  return Boolean(e164 && isValidPhoneNumber(e164));
}

// shortcut: emoji flags show as two letters on Windows, which has no flag
// glyphs; swap in SVG flags if a Windows audience needs the pictures.
function flag(country: CountryCode) {
  return String.fromCodePoint(...[...country].map((c) => 0x1f1a5 + c.charCodeAt(0)));
}

function format(digits: string, country: CountryCode) {
  const typer = new AsYouType(country);
  const text = typer.input(digits);
  return { text, e164: typer.getNumber()?.number, detected: typer.getCountry() };
}

function fromValue(value: string | undefined, fallback: CountryCode) {
  const parsed = value ? parsePhoneNumberFromString(value) : undefined;
  const country = parsed?.country ?? fallback;
  return { country, text: parsed ? parsed.formatNational() : "" };
}

function PhoneInput({
  value,
  onValueChange,
  defaultCountry = "TW",
  countryOptions,
  placeholder,
  disabled,
  readOnly,
  id,
  "aria-label": ariaLabel,
  "aria-invalid": ariaInvalid,
  "aria-describedby": ariaDescribedBy,
  onBlur,
  labels,
  locale = "en",
  container,
  className,
}: PhoneInputProps) {
  const words = { ...defaultLabels, ...labels };
  const [initial] = React.useState(() => fromValue(value, defaultCountry));
  const [country, setCountry] = React.useState<CountryCode>(initial.country);
  const [text, setText] = React.useState(initial.text);
  const emitted = React.useRef(value);

  // A value set from outside (a reset, a loaded record) replaces what is shown;
  // the one this component just reported does not.
  React.useEffect(() => {
    if (value === emitted.current) return;
    emitted.current = value;
    const next = fromValue(value, defaultCountry);
    setCountry(next.country);
    setText(next.text);
  }, [value, defaultCountry]);

  const countries = React.useMemo<Country[]>(() => {
    const names = new Intl.DisplayNames([locale], { type: "region" });
    const list = countryOptions ?? getCountries();
    return list
      .map((code) => ({ code, name: names.of(code) ?? code, dial: `+${getCountryCallingCode(code)}` }))
      .sort((a, b) => a.name.localeCompare(b.name, locale));
  }, [countryOptions, locale]);

  const report = (e164: string | undefined, next: CountryCode) => {
    emitted.current = e164;
    onValueChange?.(e164, next);
  };

  const onType = (event: React.ChangeEvent<HTMLInputElement>) => {
    const raw = event.target.value;
    let digits = raw.replace(/[^\d+]/g, "");
    // Backspace over a space or bracket the formatter put in would give back
    // the same digits, and the formatter would put it straight back: drop the
    // last digit instead.
    if (raw.length < text.length && digits === text.replace(/[^\d+]/g, "")) digits = digits.slice(0, -1);
    // shortcut: the caret goes to the end after each keystroke, so editing the
    // middle of a long number jumps; track the caret by digit count if that matters.
    const next = format(digits, country);
    // A number typed with its own +code picks its country, if the list has it.
    const picked = next.detected && countries.some((c) => c.code === next.detected) ? next.detected : country;
    if (picked !== country) setCountry(picked);
    setText(next.text);
    report(next.e164, picked);
  };

  const onCountry = (nextCountry: CountryCode) => {
    setCountry(nextCountry);
    const next = format(text.replace(/[^\d]/g, ""), nextCountry);
    setText(next.text);
    report(next.e164, nextCountry);
  };

  const current = countries.find((c) => c.code === country) ?? {
    code: country,
    dial: `+${getCountryCallingCode(country)}`,
    name: country,
  };
  const shown = (
    <span className="flex items-center gap-1">
      <span aria-hidden className="text-[18px]/none">
        {flag(country)}
      </span>
      <span>{current.dial}</span>
    </span>
  );

  return (
    <div
      data-slot="phone-input"
      data-disabled={disabled || undefined}
      data-readonly={readOnly || undefined}
      className={cn(
        "group/phone flex h-10 w-full min-w-0 items-center rounded-sm border font-sans text-[16px] leading-[1.5] transition-[color,box-shadow,border-color] duration-200 ease-out",
        "border-(--in-border) bg-(--in-bg) bg-[image:var(--in-bg-image)] text-(--in-fg) backdrop-blur-(--in-blur) shadow-[var(--in-shadow),var(--in-inset)]",
        "not-data-disabled:not-data-readonly:not-has-aria-invalid:not-has-focus-visible:hover:border-(--in-hover-border)",
        "has-focus-visible:border-(--in-focus-border) has-focus-visible:outline-2 has-focus-visible:outline-(--focus-outline) has-focus-visible:outline-solid",
        "has-focus-visible:shadow-[var(--in-focus-shadow),var(--in-inset),inset_0_0_0_1px_var(--in-focus-border)]",
        // One red edge round both parts; the picker draws no ring of its own.
        "has-aria-invalid:border-2 has-aria-invalid:border-(--in-error) has-aria-invalid:shadow-[var(--in-error-shadow),var(--in-inset)]",
        "has-aria-invalid:has-focus-visible:outline-(--in-error)/20",
        "data-disabled:cursor-not-allowed data-disabled:border-(--in-disabled-border) data-disabled:bg-(--in-disabled-overlay) data-disabled:bg-[image:none]",
        "data-disabled:text-(--in-disabled-fg) data-disabled:shadow-none",
        // Read only is one plain outline: no fill, no shadow, no chevron.
        "data-readonly:bg-transparent data-readonly:bg-[image:none] data-readonly:shadow-none",
        className,
      )}
    >
      {readOnly ? (
        <span data-slot="phone-input-country" className="flex h-full shrink-0 items-center pr-3 pl-3">
          {shown}
          <span className="sr-only">
            {words.country}: {current.name}
          </span>
        </span>
      ) : (
        <CountryPicker
          countries={countries}
          value={country}
          onChange={onCountry}
          disabled={disabled}
          words={words}
          container={container}
        >
          {shown}
        </CountryPicker>
      )}
      <span aria-hidden className="h-6 w-px shrink-0 bg-border" />
      <input
        data-slot="phone-input-number"
        id={id}
        type="tel"
        inputMode="tel"
        autoComplete="tel"
        value={text}
        onChange={onType}
        onBlur={onBlur}
        placeholder={placeholder}
        disabled={disabled}
        readOnly={readOnly}
        aria-label={ariaLabel ?? (id ? undefined : words.phoneNumber)}
        aria-invalid={ariaInvalid || undefined}
        aria-describedby={ariaDescribedBy}
        className="h-full min-w-0 flex-1 bg-transparent px-3 outline-none placeholder:text-(--in-placeholder) disabled:cursor-not-allowed"
      />
    </div>
  );
}

export { PhoneInput, isPhoneValid };
