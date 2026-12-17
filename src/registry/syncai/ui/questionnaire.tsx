"use client";

import * as React from "react";

import { cn } from "@/lib/utils";
import { Button } from "./button";
import { Checkbox } from "./checkbox";
import { ChoiceField } from "./choice-field";
import { Textarea } from "./input";
import { Progress } from "./progress";
import { RadioGroup, RadioGroupItem } from "./radio-group";
import { ToggleGroup, ToggleGroupItem } from "./toggle";

// Questionnaire — Figma 2911:579 (page "Questionnaire" 2911:34), drawn back from this code.
//
// A short set of questions, one per page or all on one form. Single and
// multiple choice are Choice Field rows, a scale is a Toggle Group of numbered boxes,
// text is a Textarea. A required question that is left empty blocks Next with
// a message under it and takes the focus back to it; nothing shakes. Paged
// mode can end on a review page that lists every answer with Edit. After a
// page change the focus moves to the new question's heading, so a screen
// reader announces where it landed.
// shortcut: pages swap without Reveal's height animation — add it once #690 lands on syncai/dev.

export interface QuestionOption {
  value: string;
  label: React.ReactNode;
  description?: React.ReactNode;
}

interface QuestionBase {
  id: string;
  title: React.ReactNode;
  description?: React.ReactNode;
  required?: boolean;
}

export type Question =
  | (QuestionBase & { type: "single"; options: QuestionOption[] })
  | (QuestionBase & { type: "multiple"; options: QuestionOption[]; max?: number })
  | (QuestionBase & { type: "scale"; min?: number; max?: number; minLabel?: React.ReactNode; maxLabel?: React.ReactNode })
  | (QuestionBase & { type: "text"; placeholder?: string });

export type Answer = string | string[] | number | undefined;
export type Answers = Record<string, Answer>;

export const defaultQuestionnaireLabels = {
  submit: "Send answers",
  required: "Answer this question to continue.",
  review: "Review",
  position: (n: number, total: number) => `Question ${n} of ${total}`,
  percent: (n: number) => `${n} %`,
  progress: "Progress",
  answers: "Your answers",
  edit: "Edit",
  editQuestion: (n: number) => `, question ${n}`,
  back: "Back",
  next: "Next",
  notAnswered: "Not answered",
  scaleAnswer: (value: number, max: number) => `${value} of ${max}`,
  upTo: (max: number) => `Up to ${max}.`,
  requiredMark: " (required)",
};
export type QuestionnaireLabels = typeof defaultQuestionnaireLabels;

/** Whether a question has an answer: a list needs one item, text needs more than spaces. */
export function isAnswered(q: Question, a: Answer) {
  if (q.type === "multiple") return Array.isArray(a) && a.length > 0;
  if (q.type === "text") return typeof a === "string" && a.trim() !== "";
  return a !== undefined && a !== "";
}

function formatAnswer(q: Question, a: Answer, labels: QuestionnaireLabels): React.ReactNode {
  if (!isAnswered(q, a)) return labels.notAnswered;
  if (q.type === "single" || q.type === "multiple") {
    const picked = [a].flat().map((v) => q.options.find((o) => o.value === v)?.label ?? v);
    return picked.map((p, i) => (
      <React.Fragment key={i}>
        {i > 0 ? ", " : null}
        {p}
      </React.Fragment>
    ));
  }
  if (q.type === "scale") return labels.scaleAnswer(a as number, q.max ?? 5);
  return String(a);
}

/* ---------------------------------------------------------------------------
 * One question
 * ------------------------------------------------------------------------- */

export interface QuestionFieldProps extends Omit<React.ComponentProps<"fieldset">, "onChange"> {
  question: Question;
  value: Answer;
  onChange: (value: Answer) => void;
  /** Shown under the question; set when a required one is left empty. */
  error?: React.ReactNode;
  /** Put before the title, like "1.". */
  number?: React.ReactNode;
  labels?: Partial<QuestionnaireLabels>;
}

function QuestionField({ question: q, value, onChange, error, number, labels: labelsProp, className, ...props }: QuestionFieldProps) {
  const labels = { ...defaultQuestionnaireLabels, ...labelsProp };
  const id = React.useId();
  const titleId = `${id}-title`;
  const helpId = `${id}-help`;
  const hint = q.type === "multiple" && q.max ? labels.upTo(q.max) : undefined;
  const describedBy = [q.description || hint ? `${id}-desc` : null, error ? helpId : null].filter(Boolean).join(" ") || undefined;
  const group = { "aria-labelledby": titleId, "aria-describedby": describedBy, "aria-invalid": error ? true : undefined };

  let control: React.ReactNode;
  if (q.type === "single") {
    control = (
      <RadioGroup {...group} value={(value as string) ?? ""} onValueChange={onChange} className="gap-2">
        {q.options.map((o) => (
          <ChoiceField key={o.value} label={o.label} description={o.description} control={<RadioGroupItem value={o.value} />} />
        ))}
      </RadioGroup>
    );
  } else if (q.type === "multiple") {
    const list = Array.isArray(value) ? value : [];
    const full = q.max !== undefined && list.length >= q.max;
    control = (
      <div role="group" {...group} className="flex flex-col gap-1">
        {q.options.map((o) => {
          const on = list.includes(o.value);
          return (
            <ChoiceField
              key={o.value}
              label={o.label}
              description={o.description}
              control={
                <Checkbox
                  checked={on}
                  disabled={full && !on}
                  onCheckedChange={(c) => onChange(c ? [...list, o.value] : list.filter((v) => v !== o.value))}
                />
              }
            />
          );
        })}
      </div>
    );
  } else if (q.type === "scale") {
    const min = q.min ?? 1;
    const max = q.max ?? 5;
    const steps = Array.from({ length: max - min + 1 }, (_, i) => min + i);
    control = (
      <div className="flex flex-col gap-2">
        {/* A single-pick Toggle Group: Radix makes each box a radio and walks
            them with the arrow keys. Boxes are 44 rather than Toggle's 36, the
            touch target a scale on a phone needs. */}
        <ToggleGroup
          {...group}
          type="single"
          variant="spaced"
          value={value === undefined ? "" : String(value)}
          // A second click on the picked box would clear it; a scale keeps its answer.
          onValueChange={(v) => v && onChange(Number(v))}
          // Eleven boxes (0–10) fold into rows of six on a phone.
          className={cn("w-full", steps.length > 6 && "grid grid-cols-6 sm:flex")}
        >
          {steps.map((n) => (
            <ToggleGroupItem key={n} value={String(n)} aria-label={String(n)} className="h-11 min-w-11 flex-1 text-[16px] tabular-nums">
              {n}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
        {q.minLabel || q.maxLabel ? (
          <div className="flex justify-between gap-4 font-sans text-[12px]/[16px] text-(--text-secondary)">
            <span>{q.minLabel}</span>
            <span className="text-right">{q.maxLabel}</span>
          </div>
        ) : null}
      </div>
    );
  } else {
    control = (
      <Textarea
        {...group}
        aria-required={q.required || undefined}
        rows={3}
        placeholder={q.placeholder}
        value={(value as string) ?? ""}
        onChange={(event) => onChange(event.target.value)}
      />
    );
  }

  return (
    <fieldset data-slot="question" data-invalid={error ? true : undefined} className={cn("flex min-w-0 flex-col gap-4", className)} {...props}>
      <legend className="contents">
        <span id={titleId} className="font-sans text-[18px]/[26px] font-bold text-(--text-primary)">
          {number ? (
            <span aria-hidden="true" className="mr-2 text-(--text-secondary)">
              {number}
            </span>
          ) : null}
          {q.title}
          {q.required ? <span className="sr-only">{labels.requiredMark}</span> : null}
        </span>
      </legend>
      {q.description || hint ? (
        <p id={`${id}-desc`} className="-mt-2 font-sans text-[14px]/[20px] text-(--text-secondary)">
          {q.description}
          {q.description && hint ? " " : null}
          {hint}
        </p>
      ) : null}
      {control}
      {error ? (
        <p id={helpId} role="alert" className="font-sans text-[12px]/[16px] text-(--in-required-fg)">
          {error}
        </p>
      ) : null}
    </fieldset>
  );
}

/* ---------------------------------------------------------------------------
 * The set
 * ------------------------------------------------------------------------- */

export interface QuestionnaireProps extends Omit<React.ComponentProps<"form">, "onSubmit"> {
  questions: Question[];
  /** One question per page, or every question on one form. */
  mode?: "paged" | "list";
  defaultAnswers?: Answers;
  onSubmit: (answers: Answers) => void;
  /** Paged only: a last page listing every answer with Edit, before sending. */
  review?: boolean;
  /** Paged only: the page to start on; `questions.length` is the review page. */
  defaultStep?: number;
  labels?: Partial<QuestionnaireLabels>;
}

function Questionnaire({
  questions,
  mode = "paged",
  defaultAnswers = {},
  onSubmit,
  review = false,
  defaultStep = 0,
  labels: labelsProp,
  className,
  ...props
}: QuestionnaireProps) {
  const labels = { ...defaultQuestionnaireLabels, ...labelsProp };
  const id = React.useId();
  const formRef = React.useRef<HTMLFormElement>(null);
  const headRef = React.useRef<HTMLDivElement>(null);
  const [answers, setAnswers] = React.useState<Answers>(defaultAnswers);
  const [errors, setErrors] = React.useState<Record<string, boolean>>({});
  const [index, setIndex] = React.useState(Math.min(defaultStep, questions.length - (review ? 0 : 1)));
  const moved = React.useRef(false);

  const total = questions.length;
  const onReview = review && index === total;
  const last = review ? index === total : index === total - 1;

  // Focus follows a page change, never the first render.
  React.useEffect(() => {
    if (moved.current) headRef.current?.focus();
  }, [index]);

  const set = (qid: string, v: Answer) => {
    setAnswers((a) => ({ ...a, [qid]: v }));
    setErrors((e) => (e[qid] ? { ...e, [qid]: false } : e));
  };
  const move = (to: number) => {
    moved.current = true;
    setIndex(Math.max(0, Math.min(to, review ? total : total - 1)));
  };

  /** Marks the required questions left empty and focuses the first; true when none are. */
  const check = (qs: Question[]) => {
    const missing = qs.filter((q) => q.required && !isAnswered(q, answers[q.id]));
    if (missing.length === 0) return true;
    setErrors((e) => ({ ...e, ...Object.fromEntries(missing.map((q) => [q.id, true])) }));
    requestAnimationFrame(() =>
      formRef.current?.querySelector<HTMLElement>(`#${CSS.escape(`${id}-q-${missing[0].id}`)} :is(button, input, textarea)`)?.focus(),
    );
    return false;
  };

  const field = (q: Question, i: number, numbered?: boolean) => (
    <QuestionField
      key={q.id}
      id={`${id}-q-${q.id}`}
      question={q}
      value={answers[q.id]}
      onChange={(v) => set(q.id, v)}
      error={errors[q.id] ? labels.required : undefined}
      number={numbered ? `${i + 1}.` : undefined}
      labels={labels}
    />
  );

  if (mode === "list") {
    return (
      <form
        ref={formRef}
        noValidate
        data-slot="questionnaire"
        onSubmit={(event) => {
          event.preventDefault();
          if (check(questions)) onSubmit(answers);
        }}
        className={cn("flex w-full max-w-[560px] flex-col gap-10", className)}
        {...props}
      >
        {questions.map((q, i) => field(q, i, true))}
        <Button type="submit" className="self-start">
          {labels.submit}
        </Button>
      </form>
    );
  }

  const shown = onReview ? total : index + 1;
  const pct = total === 0 ? 0 : onReview ? 100 : Math.round((shown / total) * 100);
  const q = questions[index];

  return (
    <form
      ref={formRef}
      noValidate
      data-slot="questionnaire"
      onSubmit={(event) => {
        event.preventDefault();
        if (!last) {
          if (q && check([q])) move(index + 1);
          return;
        }
        if (check(questions)) return onSubmit(answers);
        const first = questions.findIndex((x) => x.required && !isAnswered(x, answers[x.id]));
        if (first >= 0 && first !== index) move(first);
      }}
      className={cn("flex w-full max-w-[560px] flex-col gap-6", className)}
      {...props}
    >
      <div className="flex flex-col gap-2">
        <div className="flex items-baseline justify-between gap-4 font-sans text-[12px]/[16px] text-(--text-secondary)">
          <span>{onReview ? labels.review : labels.position(shown, total)}</span>
          <span className="tabular-nums">{labels.percent(pct)}</span>
        </div>
        <Progress value={pct} size="sm" aria-label={labels.progress} />
      </div>

      {/* The heading of the page takes the focus after a move. */}
      <div ref={headRef} tabIndex={-1} className="rounded-sm outline-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-(--focus-outline)">
        {onReview ? (
          <div className="flex flex-col gap-4">
            <h2 className="font-sans text-[18px]/[26px] font-bold text-(--text-primary)">{labels.answers}</h2>
            <ul aria-label={labels.answers} className="flex flex-col divide-y divide-(--border)">
              {questions.map((x, i) => (
                <li key={x.id} className="flex items-start justify-between gap-4 py-3">
                  <div className="flex min-w-0 flex-col gap-1 font-sans">
                    <span className="text-[12px]/[16px] text-(--text-secondary)">{x.title}</span>
                    <span
                      className={cn(
                        "text-[14px]/[20px]",
                        isAnswered(x, answers[x.id]) ? "text-(--text-primary)" : "text-(--text-secondary) italic",
                      )}
                    >
                      {formatAnswer(x, answers[x.id], labels)}
                    </span>
                  </div>
                  <Button type="button" variant="ghost" size="sm" onClick={() => move(i)}>
                    {labels.edit}
                    <span className="sr-only">{labels.editQuestion(i + 1)}</span>
                  </Button>
                </li>
              ))}
            </ul>
          </div>
        ) : q ? (
          field(q, index)
        ) : null}
      </div>

      <div className="flex items-center justify-between gap-3">
        <Button type="button" variant="secondary" disabled={index === 0} onClick={() => move(index - 1)}>
          {labels.back}
        </Button>
        <Button type="submit">{last ? labels.submit : labels.next}</Button>
      </div>
    </form>
  );
}

export { Questionnaire, QuestionField };
