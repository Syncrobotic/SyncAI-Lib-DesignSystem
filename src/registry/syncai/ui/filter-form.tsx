"use client";

import * as React from "react";

import { cn } from "@/lib/utils";

// Filter Form — Figma 2722:745 (page "Filter Form" 2722:522): Search and Facets.
//
// A plain GET form, so the filters live in the URL and the page works before
// any script has loaded. Once it has, typing applies a moment after the last
// key and replaces the history entry, so a word does not leave one entry per
// letter; a pick, Enter or a submit applies at once and pushes one. Empty
// fields, fields at their default and the `drop` keys stay out of the URL, and
// the page number is dropped by default, since new filters start on page one.

export type NavigateMode = "push" | "replace";
export type Navigate = (url: string, mode: NavigateMode) => void;

export const browserNavigate: Navigate = (url, mode) =>
  window.history[mode === "replace" ? "replaceState" : "pushState"](null, "", url);

/** The URL a form's fields make: `/robots?q=north+gate&status=patrolling`. */
export function filterUrl(
  path: string,
  data: FormData,
  drop: string[] = ["page"],
  defaults: Record<string, string> = {},
) {
  const params = new URLSearchParams();
  for (const [key, value] of data) {
    if (typeof value !== "string" || value === "" || drop.includes(key) || defaults[key] === value) continue;
    params.append(key, value);
  }
  const query = params.toString();
  return query ? `${path}?${query}` : path;
}

export interface FilterFormProps extends Omit<React.ComponentProps<"form">, "action" | "method" | "role"> {
  /** The path the URL points at; the current one when left out. */
  action?: string;
  /** Where the new URL goes; the browser's history by default. */
  onNavigate?: Navigate;
  /** How long after the last key typing applies, in ms. */
  delay?: number;
  /** Keys never carried into the URL. */
  drop?: string[];
  /** Values that mean "no filter", by key, so they stay out of the URL: `{ site: "any" }`. */
  defaults?: Record<string, string>;
  /** The search landmark's name. */
  label?: string;
}

const typed = (el: EventTarget) =>
  (el instanceof HTMLInputElement && !["checkbox", "radio", "range", "date", "color", "file"].includes(el.type)) ||
  el instanceof HTMLTextAreaElement;

function FilterForm({
  action,
  onNavigate = browserNavigate,
  delay = 400,
  drop = ["page"],
  defaults,
  label = "Filters",
  className,
  children,
  onSubmit,
  ...props
}: FilterFormProps) {
  const ref = React.useRef<HTMLFormElement>(null);
  const timer = React.useRef<ReturnType<typeof setTimeout>>(undefined);
  const last = React.useRef<string | null>(null);

  const urlNow = () =>
    ref.current ? filterUrl(action ?? window.location.pathname, new FormData(ref.current), drop, defaults) : null;

  const apply = (mode: NavigateMode) => {
    clearTimeout(timer.current);
    const url = urlNow();
    if (url === null || url === last.current) return;
    last.current = url;
    onNavigate(url, mode);
  };

  React.useEffect(() => () => clearTimeout(timer.current), []);

  // What the form shows when it mounts is where the page already is. After
  // that, look again after every render: a controlled field can change with no
  // input event, like a search box's clear button, and its owner re-renders.
  React.useEffect(() => {
    if (last.current === null) {
      last.current = urlNow();
      return;
    }
    clearTimeout(timer.current);
    timer.current = setTimeout(() => apply("replace"), delay);
  });

  return (
    <form
      ref={ref}
      data-slot="filter-form"
      method="get"
      action={action}
      role="search"
      aria-label={label}
      className={cn("flex flex-wrap items-center gap-2", className)}
      // Native listeners on the form see every field, the hidden select a Select
      // renders included, which dispatches its own change event.
      onInput={(event) => {
        if (!typed(event.target)) return;
        clearTimeout(timer.current);
        timer.current = setTimeout(() => apply("replace"), delay);
      }}
      onChange={(event) => {
        if (!typed(event.target)) apply("push");
      }}
      onSubmit={(event) => {
        onSubmit?.(event);
        if (event.defaultPrevented) return;
        event.preventDefault();
        apply("push");
      }}
      {...props}
    >
      {children}
    </form>
  );
}

export { FilterForm };
