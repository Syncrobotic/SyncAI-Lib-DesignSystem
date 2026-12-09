"use client";

import * as React from "react";
import { CircleAlert, Eye, EyeOff, Minus, Plus } from "lucide-react";
import { Input, Textarea, inputVariants } from "@/registry/syncai/ui/input";
import { SearchInput } from "@/registry/syncai/ui/search-input";
import { BrandScope } from "@/components/components/brand-tabs";
import { PreviewPanel, ShowcaseSection } from "@/components/components/showcase-section";
import { PropsTable } from "@/components/components/props-table";
import { Reveal } from "@/components/motion/reveal";
import { cn } from "@/lib/utils";

type Tone = "default" | "muted" | "error";

function FieldLabel({ tone = "default", children }: { tone?: Tone; children: React.ReactNode }) {
  return (
    <p
      className={cn(
        "font-sans text-[14px]/[normal] font-medium",
        tone === "default" && "text-[color:var(--in-label-fg)]",
        tone === "muted" && "text-[color:var(--in-label-muted-fg)]",
        tone === "error" && "text-[color:var(--in-error)]",
      )}
    >
      {children}
    </p>
  );
}

function HelperText({ error, children }: { error?: boolean; children: React.ReactNode }) {
  return (
    <p
      className={cn(
        "font-sans text-[14px]/[24px]",
        error ? "text-[color:var(--in-error)]" : "text-[color:var(--in-helper-fg)]",
      )}
    >
      {children}
    </p>
  );
}

function Field({
  label,
  tone = "default",
  helper,
  aside,
  children,
}: {
  label: string;
  tone?: Tone;
  helper?: string;
  aside?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="flex w-full flex-col gap-2">
      <div className="flex items-center justify-between gap-4">
        <FieldLabel tone={tone}>{label}</FieldLabel>
        {aside}
      </div>
      {children}
      {helper ? <HelperText error={tone === "error"}>{helper}</HelperText> : null}
    </div>
  );
}

/* ---------------------------------- 01. Text Input ---------------------------------- */

function TextInputDemo({ dark }: { dark?: boolean }) {
  return (
    <div className="flex w-full flex-col gap-6">
      <Field label="提示文字 Placeholder">
        <Input placeholder="請輸入內容..." />
      </Field>
      <Field label="禁用狀態 Disabled" tone="muted">
        <Input disabled defaultValue={dark ? "深色按下" : undefined} placeholder={dark ? undefined : "受保護欄位"} />
      </Field>
      {/* 唯讀和停用不是同一件事：停用的欄位還看得出是個欄位（洗白的底、留著的
          邊框），唯讀的把欄位本身收掉，只留下值。 */}
      <Field label="唯讀狀態 Read-only" tone="muted">
        <Input readOnly defaultValue="不可修改內容" />
      </Field>
      <Field
        label="驗證錯誤 Error"
        tone="error"
        helper={dark ? "偵測到數據不匹配。" : "此欄位為必填項以進行驗證"}
      >
        <div className="relative">
          <Input aria-invalid defaultValue={dark ? "重大錯誤" : "無效的數據格式"} className="pr-9" />
          <CircleAlert
            className="pointer-events-none absolute top-1/2 right-3 z-10 size-5 -translate-y-1/2 text-[color:var(--in-error)]"
            aria-hidden="true"
          />
        </div>
      </Field>
    </div>
  );
}

/* ----------------------------------- 02. Textarea ----------------------------------- */

function TextareaDemo({ dark }: { dark?: boolean }) {
  return (
    <div className="flex w-full flex-col gap-6">
      <Field label="提示文字 Placeholder">
        <Textarea placeholder={dark ? "輸入日誌..." : "請輸入詳細描述..."} />
      </Field>
      <Field label="禁用狀態 Disabled" tone="muted">
        <Textarea
          disabled
          defaultValue={dark ? "系統已鎖定" : undefined}
          placeholder={dark ? undefined : "受保護欄位"}
        />
      </Field>
      <Field
        label="錯誤狀態 Error"
        tone="error"
        aside={<span className="font-sans text-[12px] text-[color:var(--in-helper-fg)]">{dark ? "200 / 200 字" : "200/200"}</span>}
        helper={undefined}
      >
        <Textarea aria-invalid defaultValue={dark ? "FATAL_ERROR: 溢位錯誤" : "內容已超過最大字數限制，請刪減部分內容以繼續..."} />
      </Field>
    </div>
  );
}

/* --------------------------------- 03. Number Input --------------------------------- */

function NumberStepper({
  defaultValue,
  disabled,
  invalid,
  step = 1,
}: {
  defaultValue: number;
  disabled?: boolean;
  invalid?: boolean;
  step?: number;
}) {
  // Held as text so a half-typed "-" or "1." survives; the buttons parse it.
  const [text, setText] = React.useState(String(defaultValue));

  const nudge = (delta: number) =>
    setText((current) => {
      const parsed = Number(current);
      const base = Number.isFinite(parsed) ? parsed : 0;
      // Keep 75.5 + 1 from landing on 76.50000000000001.
      return String(Math.round((base + delta) * 1e6) / 1e6);
    });

  const buttonClass =
    "flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-sm text-[color:var(--in-placeholder)] outline-none transition-colors hover:text-[color:var(--in-fg)] focus-visible:ring-2 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:text-[color:var(--in-disabled-fg)]";

  return (
    <div
      aria-invalid={invalid || undefined}
      className={cn(
        inputVariants({ inputSize: "default" }),
        "items-center gap-1 px-1.5",
        disabled &&
          "cursor-not-allowed border-[color:var(--in-disabled-border)] bg-[image:none] bg-[color:var(--in-disabled-overlay)] shadow-none",
      )}
    >
      <button
        type="button"
        disabled={disabled}
        aria-label="減少"
        onClick={() => nudge(-step)}
        className={buttonClass}
      >
        <Minus className="size-3.5" aria-hidden="true" />
      </button>
      <input
        type="text"
        inputMode="decimal"
        disabled={disabled}
        value={text}
        onChange={(event) => setText(event.target.value)}
        className="w-full flex-1 border-0 bg-transparent p-0 text-center text-[16px] text-[color:var(--in-fg)] outline-none disabled:cursor-not-allowed disabled:text-[color:var(--in-disabled-fg)]"
      />
      <button
        type="button"
        disabled={disabled}
        aria-label="增加"
        onClick={() => nudge(step)}
        className={buttonClass}
      >
        <Plus className="size-3.5" aria-hidden="true" />
      </button>
    </div>
  );
}

function NumberInputDemo({ dark }: { dark?: boolean }) {
  return (
    <div className="flex w-full flex-col gap-6">
      <Field label="預設狀態 Default">
        <NumberStepper defaultValue={dark ? 75.5 : 42} />
      </Field>
      <Field label="禁用狀態 Disabled" tone="muted">
        <NumberStepper defaultValue={0} disabled />
      </Field>
      <Field label="錯誤狀態 Error" tone="error" helper={dark ? "數值區間應小於100。" : "數值區間應大於0。"}>
        <NumberStepper defaultValue={dark ? 999 : -1} invalid />
      </Field>
    </div>
  );
}

/* -------------------------------- 04. Password Input -------------------------------- */

function PasswordField({
  placeholder,
  value,
  disabled,
  invalid,
  revealed: revealedDefault,
}: {
  placeholder?: string;
  value?: string;
  disabled?: boolean;
  invalid?: boolean;
  revealed?: boolean;
}) {
  const [revealed, setRevealed] = React.useState(revealedDefault ?? false);
  const EyeIcon = revealed ? Eye : EyeOff;

  return (
    <div className="relative">
      <Input
        type={revealed ? "text" : "password"}
        placeholder={placeholder}
        defaultValue={value}
        disabled={disabled}
        aria-invalid={invalid || undefined}
        className="pr-10"
      />
      {invalid ? (
        <CircleAlert
          className="pointer-events-none absolute top-1/2 right-3 z-10 size-5 -translate-y-1/2 text-[color:var(--in-error)]"
          aria-hidden="true"
        />
      ) : (
        <button
          type="button"
          disabled={disabled}
          aria-pressed={revealed}
          aria-label={revealed ? "隱藏密碼" : "顯示密碼"}
          onClick={() => setRevealed((current) => !current)}
          className="absolute top-1/2 right-3 z-10 flex -translate-y-1/2 cursor-pointer items-center justify-center rounded-xs outline-none focus-visible:ring-2 focus-visible:ring-ring/50 disabled:cursor-not-allowed"
        >
          <EyeIcon
            className={cn(
              "size-5",
              disabled ? "text-[color:var(--in-disabled-fg)]" : "text-[color:var(--in-placeholder)]",
            )}
            aria-hidden="true"
          />
        </button>
      )}
    </div>
  );
}

function PasswordInputDemo({ dark }: { dark?: boolean }) {
  return (
    <div className="flex w-full flex-col gap-6">
      <Field label={dark ? "提示文字 Placeholder" : "預設狀態 Default"}>
        <PasswordField placeholder="請輸入密碼..." revealed={dark} />
      </Field>
      <Field label="禁用狀態 Disabled" tone="muted">
        <PasswordField value={dark ? "•••••••" : "secret"} disabled />
      </Field>
      <Field label="錯誤狀態 Error" tone="error" helper="密碼應包含英文與數字。">
        <PasswordField value="short" invalid />
      </Field>
    </div>
  );
}

/* --------------------------------- 05. Search Input ---------------------------------- */

function SearchField({
  placeholder = "輸入關鍵字...",
  value,
  invalid,
}: {
  placeholder?: string;
  value?: string;
  invalid?: boolean;
}) {
  const [query, setQuery] = React.useState(value ?? "");
  return (
    <SearchInput
      placeholder={placeholder}
      value={query}
      onValueChange={setQuery}
      aria-invalid={invalid || undefined}
    />
  );
}

function SearchInputDemo({ dark }: { dark?: boolean }) {
  return (
    <div className="flex w-full flex-col gap-6">
      <Field label="提示文字 Placeholder">
        <SearchField placeholder="輸入關鍵字..." />
      </Field>
      <Field label="已輸入 Filled" helper="有內容時右側出現清除按鈕。">
        <SearchField placeholder="輸入關鍵字..." value={dark ? "Refractive" : "生產環境"} />
      </Field>
      <Field label="錯誤狀態 Error" tone="error" helper="不可輸入符號。">
        {/* Carries the placeholder like the other two: clearing an invalid
            query leaves the field empty, and without one it went blank with
            nothing to say what belongs there. */}
        <SearchField placeholder="輸入關鍵字..." value={dark ? "No results" : "###"} invalid />
      </Field>
    </div>
  );
}

/* --------------------------------- 06. OTP/PIN Input --------------------------------- */

const OtpBox = React.forwardRef<HTMLInputElement, React.ComponentProps<"input"> & { invalid?: boolean }>(
  function OtpBox({ invalid, className, ...props }, ref) {
    return (
      <input
        ref={ref}
        type="text"
        inputMode="numeric"
        autoComplete="one-time-code"
        maxLength={1}
        aria-invalid={invalid || undefined}
        onFocus={(event) => event.target.select()}
        className={cn(
          inputVariants({ inputSize: "default" }),
          // The field grows to 48 when invalid to clear its 2px border; a PIN box
          // has to stay square, so it keeps its own height in that state too.
          "size-11 shrink-0 px-0 text-center text-[16px] font-bold aria-invalid:h-11",
          className,
        )}
        {...props}
      />
    );
  },
);

function OtpRow({ values: initialValues, invalid }: { values: string[]; invalid?: boolean }) {
  const [values, setValues] = React.useState(initialValues);
  const boxes = React.useRef<Array<HTMLInputElement | null>>([]);

  const focusBox = (index: number) =>
    boxes.current[Math.max(0, Math.min(values.length - 1, index))]?.focus();

  // One handler covers typing and pasting: a paste arrives as several digits at
  // once and fills forward from the box it landed in.
  const write = (index: number, raw: string) => {
    const digits = raw.replace(/\D/g, "");
    if (!digits) {
      setValues((current) => current.map((v, i) => (i === index ? "" : v)));
      return;
    }
    setValues((current) => {
      const next = [...current];
      for (let i = 0; i < digits.length && index + i < next.length; i += 1) {
        next[index + i] = digits[i];
      }
      return next;
    });
    focusBox(index + digits.length);
  };

  const handleKeyDown = (index: number, event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Backspace" && !values[index]) {
      event.preventDefault();
      setValues((current) => current.map((v, i) => (i === index - 1 ? "" : v)));
      focusBox(index - 1);
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      focusBox(index - 1);
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      focusBox(index + 1);
    }
  };

  return (
    <div className="flex gap-2">
      {values.map((value, index) => (
        <OtpBox
          key={index}
          ref={(node) => {
            boxes.current[index] = node;
          }}
          value={value}
          invalid={invalid}
          onChange={(event) => write(index, event.target.value)}
          onKeyDown={(event) => handleKeyDown(index, event)}
          onPaste={(event) => {
            event.preventDefault();
            write(index, event.clipboardData.getData("text"));
          }}
        />
      ))}
    </div>
  );
}

function OtpInputDemo({ dark }: { dark?: boolean }) {
  return (
    <div className="flex w-full flex-col gap-6">
      <Field label="預設狀態 Default">
        <OtpRow values={["", "", "", "", "", ""]} />
      </Field>
      <Field
        label="驗證錯誤 Error"
        tone="error"
        helper={dark ? "偵測到不正確的代碼。" : "驗證碼錯誤，請重新輸入。"}
      >
        <OtpRow values={dark ? ["1", "2", "3", "4", "", ""] : ["9", "0", "2", "1", "", ""]} invalid />
      </Field>
    </div>
  );
}

/* --------------------------------------- Page ---------------------------------------- */

export default function InputPage() {
  return (
    <div className="flex flex-col gap-16 pt-8">
      {/* Page header */}
      <Reveal>
        <header className="flex flex-col gap-5">
          <h1 className="font-brand text-[64px]/[1.1] font-black tracking-[2px] text-(--fc-page-title)">Input</h1>
          <p className="text-base leading-[1.6] text-(--fc-body)">
            Input 是系統展現交互精確度與數據收集的關鍵原子元件，被視為一個具備即時感知能力的智慧模塊，透過精細的狀態反饋，以及前/後置圖示與輔助提示字，確保使用者在輸入複雜指令或數據時，始終維持流暢的認知節奏。</p>
        </header>
      </Reveal>

      {/* Brand switcher + the previews it re-themes */}
      <BrandScope>
        <div className="flex flex-col gap-32">
          <Reveal>
            <ShowcaseSection
              title="01. Text Input"
              code={`<Input placeholder="請輸入內容..." />\n<Input disabled placeholder="受保護欄位" />\n<Input aria-invalid defaultValue="無效的數據格式" />`}
            >
              <PreviewPanel className="flex-col items-stretch gap-8">
                <TextInputDemo />
              </PreviewPanel>
              <PreviewPanel dark className="flex-col items-stretch gap-8">
                <TextInputDemo dark />
              </PreviewPanel>
            </ShowcaseSection>
          </Reveal>

          <Reveal>
            <ShowcaseSection
              title="02. Textarea"
              code={`<Textarea placeholder="請輸入詳細描述..." />\n<Textarea disabled placeholder="受保護欄位" />\n<Textarea aria-invalid defaultValue="內容已超過最大字數限制..." />`}
            >
              <PreviewPanel className="flex-col items-stretch gap-8">
                <TextareaDemo />
              </PreviewPanel>
              <PreviewPanel dark className="flex-col items-stretch gap-8">
                <TextareaDemo dark />
              </PreviewPanel>
            </ShowcaseSection>
          </Reveal>

          <Reveal>
            <ShowcaseSection
              title="03. Number Input"
              code={`<NumberStepper defaultValue={42} />\n<NumberStepper defaultValue={0} disabled />\n<NumberStepper defaultValue={-1} invalid />`}
            >
              <PreviewPanel className="flex-col items-stretch gap-8">
                <NumberInputDemo />
              </PreviewPanel>
              <PreviewPanel dark className="flex-col items-stretch gap-8">
                <NumberInputDemo dark />
              </PreviewPanel>
            </ShowcaseSection>
          </Reveal>

          <Reveal>
            <ShowcaseSection
              title="04. Password Input"
              code={`<Input type="password" placeholder="請輸入密碼..." />\n<Input disabled defaultValue="secret" />\n<Input aria-invalid defaultValue="short" />`}
            >
              <PreviewPanel className="flex-col items-stretch gap-8">
                <PasswordInputDemo />
              </PreviewPanel>
              <PreviewPanel dark className="flex-col items-stretch gap-8">
                <PasswordInputDemo dark />
              </PreviewPanel>
            </ShowcaseSection>
          </Reveal>

          <Reveal>
            <ShowcaseSection
              title="05. Search Input"
              code={`<Input placeholder="輸入關鍵字..." />\n<Input aria-invalid defaultValue="###" />`}
            >
              <PreviewPanel className="flex-col items-stretch gap-8">
                <SearchInputDemo />
              </PreviewPanel>
              <PreviewPanel dark className="flex-col items-stretch gap-8">
                <SearchInputDemo dark />
              </PreviewPanel>
            </ShowcaseSection>
          </Reveal>

          <Reveal>
            <ShowcaseSection
              title="06. OTP/PIN Input"
              code={`<OtpRow values={["", "", "", "", "", ""]} />\n<OtpRow values={["9", "0", "2", "1", "", ""]} invalid />`}
            >
              <PreviewPanel className="flex-col items-stretch gap-8">
                <OtpInputDemo />
              </PreviewPanel>
              <PreviewPanel dark className="flex-col items-stretch gap-8">
                <OtpInputDemo dark />
              </PreviewPanel>
            </ShowcaseSection>
          </Reveal>
        </div>
      </BrandScope>

      <Reveal>
        <PropsTable of={["Input"]} />
      </Reveal>
    </div>
  );
}
