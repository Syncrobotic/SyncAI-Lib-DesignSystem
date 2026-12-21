"use client";

import * as React from "react";

import { cn } from "@/lib/utils";
import { Alert, AlertBody, AlertDescription, AlertIcon, AlertMain } from "./alert";
import { Button } from "./button";
import { ChoiceField } from "./choice-field";
import { Field, fieldControlProps } from "./field";
import { Input, Textarea } from "./input";
import { RadioGroup, RadioGroupItem } from "./radio-group";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./select";

// Form — Figma 2906:9616 (page "Form" 2906:8500): Create, Errors and Server
// error, built in code first and drawn from the library's own controls after.
//
// Not a wrapper but a form to copy and change: the fields are the kit's own
// Field, Select and Choice Field rows, held in one state object and checked by
// one plain function. Nothing is checked until the first submit; after that
// every change re-checks, so an error clears the moment it is fixed. A refused
// submit moves focus to the first field in error. `onSave` may throw a
// FormError, whose message shows above the fields and whose `fields` land
// under the fields they name. In edit mode the button waits for a change.

export interface MissionValues {
  name: string;
  robot: string;
  repeat: "" | "once" | "daily" | "weekdays";
  notes: string;
}

type Errors = Partial<Record<keyof MissionValues, string>>;

/** What `onSave` throws when the server refuses: a message, and errors by field. */
export class FormError extends Error {
  fields?: Errors;
  constructor(message: string, fields?: Errors) {
    super(message);
    this.fields = fields;
  }
}

const ROBOTS = [
  { value: "atlas", label: "R-01 Atlas" },
  { value: "beacon", label: "R-02 Beacon" },
  { value: "comet", label: "R-03 Comet" },
];
const REPEATS = [
  { value: "once", label: "Once", description: "Runs at the next start time, then stops." },
  { value: "daily", label: "Every day", description: "Runs at the same time every day." },
  { value: "weekdays", label: "Weekdays", description: "Runs Monday to Friday." },
] as const;
const NOTES_MAX = 200;
const ORDER: (keyof MissionValues)[] = ["name", "robot", "repeat", "notes"];

/** The schema: one function from values to the errors they have. */
export function validateMission(v: MissionValues): Errors {
  const errors: Errors = {};
  if (v.name.trim().length < 3) errors.name = "Use at least 3 characters.";
  if (!v.robot) errors.robot = "Pick a robot.";
  if (!v.repeat) errors.repeat = "Pick how often it runs.";
  if (v.notes.length > NOTES_MAX) errors.notes = `Keep notes to ${NOTES_MAX} characters.`;
  return errors;
}

export interface MissionFormProps extends Omit<React.ComponentProps<"form">, "onSubmit" | "defaultValues"> {
  defaultValues?: Partial<MissionValues>;
  /** Saves the values; throw a FormError to refuse them. */
  onSave?: (values: MissionValues) => Promise<void> | void;
  onCancel?: () => void;
  /** Edit keeps the button off until something changes, and says Saved after. */
  mode?: "create" | "edit";
  /** Where the robot list mounts; `document.body` by default. */
  container?: HTMLElement | null;
}

function MissionForm({ defaultValues, onSave, onCancel, mode = "create", container, className, ...props }: MissionFormProps) {
  const id = React.useId();
  const formRef = React.useRef<HTMLFormElement>(null);
  const [initial, setInitial] = React.useState<MissionValues>({ name: "", robot: "", repeat: "daily", notes: "", ...defaultValues });
  const [values, setValues] = React.useState(initial);
  const [errors, setErrors] = React.useState<Errors>({});
  const [checked, setChecked] = React.useState(false);
  const [serverError, setServerError] = React.useState<string | null>(null);
  const [saving, setSaving] = React.useState(false);
  const [saved, setSaved] = React.useState(false);

  const dirty = ORDER.some((k) => values[k] !== initial[k]);
  const set = <K extends keyof MissionValues>(key: K, value: MissionValues[K]) => {
    const next = { ...values, [key]: value };
    setValues(next);
    setSaved(false);
    if (checked) setErrors(validateMission(next));
  };

  const focusFirst = (errs: Errors) => {
    const key = ORDER.find((k) => errs[k]);
    formRef.current
      ?.querySelector<HTMLElement>(`[data-field="${key}"] :is(input, textarea, button)`)
      ?.focus();
  };

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setChecked(true);
    setServerError(null);
    const errs = validateMission(values);
    setErrors(errs);
    if (Object.keys(errs).length) return focusFirst(errs);
    setSaving(true);
    try {
      await onSave?.(values);
      setInitial(values);
      setSaved(mode === "edit");
    } catch (error) {
      const fields = error instanceof FormError ? (error.fields ?? {}) : {};
      setErrors(fields);
      setServerError(error instanceof Error ? error.message : "Something went wrong. Try again.");
      focusFirst(fields);
    } finally {
      setSaving(false);
    }
  };

  const fid = (k: string) => `${id}-${k}`;

  return (
    <form
      ref={formRef}
      noValidate
      onSubmit={submit}
      className={cn("flex w-full max-w-[480px] flex-col gap-6", className)}
      {...props}
    >
      {serverError ? (
        <Alert variant="error">
          <AlertMain>
            <AlertIcon />
            <AlertBody>
              <AlertDescription>{serverError}</AlertDescription>
            </AlertBody>
          </AlertMain>
        </Alert>
      ) : null}

      <Field id={fid("name")} label="Mission name" required error={errors.name} data-field="name">
        <Input
          {...fieldControlProps(fid("name"), { error: errors.name })}
          name="name"
          autoComplete="off"
          value={values.name}
          onChange={(event) => set("name", event.target.value)}
        />
      </Field>

      <Field id={fid("robot")} label="Robot" required error={errors.robot} data-field="robot">
        <Select name="robot" value={values.robot} onValueChange={(v) => set("robot", v)}>
          <SelectTrigger {...fieldControlProps(fid("robot"), { error: errors.robot })}>
            <SelectValue placeholder="Pick a robot" />
          </SelectTrigger>
          <SelectContent container={container}>
            {ROBOTS.map((r) => (
              <SelectItem key={r.value} value={r.value}>
                {r.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </Field>

      {/* Field rather than FieldSet, so its label lines up with the others; the
          group takes its name from the label through aria-labelledby. */}
      <Field id={fid("repeat")} label="Repeat" required error={errors.repeat} data-field="repeat">
        <RadioGroup
          {...fieldControlProps(fid("repeat"), { error: errors.repeat })}
          aria-labelledby={`${fid("repeat")}-label`}
          name="repeat"
          value={values.repeat}
          onValueChange={(v) => set("repeat", v as MissionValues["repeat"])}
          className="gap-2"
        >
          {REPEATS.map((r) => (
            <ChoiceField key={r.value} label={r.label} description={r.description} control={<RadioGroupItem value={r.value} />} />
          ))}
        </RadioGroup>
      </Field>

      <Field
        id={fid("notes")}
        label="Notes"
        marker="optional"
        hint={`${values.notes.length}/${NOTES_MAX}`}
        error={errors.notes}
        data-field="notes"
      >
        <Textarea
          {...fieldControlProps(fid("notes"), { error: errors.notes, hint: true })}
          name="notes"
          rows={3}
          value={values.notes}
          onChange={(event) => set("notes", event.target.value)}
        />
      </Field>

      <div className="flex items-center gap-3">
        <Button type="submit" loading={saving} disabled={mode === "edit" && !dirty}>
          {mode === "edit" ? "Save changes" : "Create mission"}
        </Button>
        <Button type="button" variant="secondary" onClick={onCancel}>
          Cancel
        </Button>
        <span role="status" className="font-sans text-[14px] text-(--text-secondary)">
          {saved ? "Saved." : ""}
        </span>
      </div>
    </form>
  );
}

export { MissionForm };
