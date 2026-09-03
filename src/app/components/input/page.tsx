import { CircleAlert, Eye, EyeOff, Minus, Plus, Search } from "lucide-react";
import { Input, Textarea, inputVariants } from "@/registry/syncai/ui/input";
import { PreviewPanel, ShowcaseSection } from "@/components/components/showcase-section";
import { Reveal } from "@/components/motion/reveal";
import { cn } from "@/lib/utils";

const brandTabs = [
  { label: "SYNCROBOTIC", active: true },
  { label: "ORBIE", active: false },
  { label: "LOCALMIND", active: false },
];

type Tone = "default" | "muted" | "error";

function FieldLabel({ tone = "default", children }: { tone?: Tone; children: React.ReactNode }) {
  return (
    <p
      className={cn(
        "font-sans text-xs font-bold tracking-[0.4px] uppercase",
        tone === "default" && "text-foreground",
        tone === "muted" && "text-muted-foreground",
        tone === "error" && "text-destructive",
      )}
    >
      {children}
    </p>
  );
}

function HelperText({ error, children }: { error?: boolean; children: React.ReactNode }) {
  return (
    <p className={cn("font-sans text-xs leading-relaxed", error ? "text-destructive" : "text-muted-foreground")}>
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
    <div className="flex w-full flex-col gap-7">
      <Field label="提示文字 PLACEHOLDER">
        <Input placeholder="請輸入內容..." />
      </Field>
      <Field label="禁用狀態 DISABLED" tone="muted">
        <Input disabled defaultValue={dark ? "深色按下" : undefined} placeholder={dark ? undefined : "受保護欄位"} />
      </Field>
      <Field
        label="驗證錯誤 ERROR"
        tone="error"
        helper={dark ? "偵測到數據不匹配。" : "此欄位為必填項以進行驗證"}
      >
        <div className="relative">
          <Input aria-invalid defaultValue={dark ? "重大錯誤" : "無效的數據格式"} className="pr-9" />
          <CircleAlert
            className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-destructive"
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
    <div className="flex w-full flex-col gap-7">
      <Field label="提示文字 PLACEHOLDER">
        <Textarea placeholder={dark ? "輸入日誌..." : "請輸入詳細描述..."} />
      </Field>
      <Field label="禁用狀態 DISABLED" tone="muted">
        <Textarea
          disabled
          defaultValue={dark ? "系統已鎖定" : undefined}
          placeholder={dark ? undefined : "受保護欄位"}
        />
      </Field>
      <Field
        label="錯誤狀態 ERROR"
        tone="error"
        aside={<span className="font-sans text-[11px] text-muted-foreground">{dark ? "200 / 200 字" : "200/200"}</span>}
        helper={undefined}
      >
        <Textarea aria-invalid defaultValue={dark ? "FATAL_ERROR: 溢位錯誤" : "內容已超過最大字數限制，請刪減部分內容以繼續..."} />
      </Field>
    </div>
  );
}

/* --------------------------------- 03. Number Input --------------------------------- */

function NumberStepper({ defaultValue, disabled, invalid }: { defaultValue: number; disabled?: boolean; invalid?: boolean }) {
  return (
    <div
      aria-invalid={invalid || undefined}
      className={cn(
        inputVariants({ inputSize: "default" }),
        "items-center gap-1 px-1.5",
        disabled && "cursor-not-allowed bg-muted opacity-50",
      )}
    >
      <button
        type="button"
        disabled={disabled}
        tabIndex={-1}
        className="flex size-7 shrink-0 items-center justify-center rounded text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:pointer-events-none"
      >
        <Minus className="size-3.5" aria-hidden="true" />
      </button>
      <input
        type="text"
        readOnly
        disabled={disabled}
        defaultValue={defaultValue}
        className="w-full flex-1 border-0 bg-transparent p-0 text-center text-sm text-foreground outline-none disabled:cursor-not-allowed"
      />
      <button
        type="button"
        disabled={disabled}
        tabIndex={-1}
        className="flex size-7 shrink-0 items-center justify-center rounded text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:pointer-events-none"
      >
        <Plus className="size-3.5" aria-hidden="true" />
      </button>
    </div>
  );
}

function NumberInputDemo({ dark }: { dark?: boolean }) {
  return (
    <div className="flex w-full flex-col gap-7">
      <Field label="預設狀態 DEFAULT">
        <NumberStepper defaultValue={dark ? 75.5 : 42} />
      </Field>
      <Field label="禁用狀態 DISABLED" tone="muted">
        <NumberStepper defaultValue={0} disabled />
      </Field>
      <Field label="錯誤狀態 ERROR" tone="error" helper={dark ? "數值區間應小於100。" : "數值區間應大於0。"}>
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
  revealed,
}: {
  placeholder?: string;
  value?: string;
  disabled?: boolean;
  invalid?: boolean;
  revealed?: boolean;
}) {
  const EyeIcon = revealed ? Eye : EyeOff;
  return (
    <div className="relative">
      <Input
        type="text"
        placeholder={placeholder}
        defaultValue={value}
        disabled={disabled}
        aria-invalid={invalid || undefined}
        className="pr-9"
      />
      {invalid ? (
        <CircleAlert
          className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-destructive"
          aria-hidden="true"
        />
      ) : (
        <EyeIcon
          className={cn(
            "absolute top-1/2 right-3 size-4 -translate-y-1/2",
            disabled ? "text-muted-foreground/50" : "text-muted-foreground",
          )}
          aria-hidden="true"
        />
      )}
    </div>
  );
}

function PasswordInputDemo({ dark }: { dark?: boolean }) {
  return (
    <div className="flex w-full flex-col gap-7">
      <Field label={dark ? "提示文字 PLACEHOLDER" : "預設狀態 DEFAULT"}>
        <PasswordField placeholder="請輸入密碼..." revealed={dark} />
      </Field>
      <Field label="禁用狀態 DISABLED" tone="muted">
        <PasswordField value={dark ? "•••••••" : "secret"} disabled />
      </Field>
      <Field label="錯誤狀態 ERROR" tone="error" helper="密碼應包含英文與數字。">
        <PasswordField value="short" invalid />
      </Field>
    </div>
  );
}

/* --------------------------------- 05. Search Input ---------------------------------- */

function SearchField({ placeholder, value, invalid }: { placeholder?: string; value?: string; invalid?: boolean }) {
  return (
    <div className="relative">
      <Search
        className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
        aria-hidden="true"
      />
      <Input
        placeholder={placeholder}
        defaultValue={value}
        aria-invalid={invalid || undefined}
        className={cn("pl-9", invalid && "pr-9")}
      />
      {invalid ? (
        <CircleAlert
          className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-destructive"
          aria-hidden="true"
        />
      ) : null}
    </div>
  );
}

function SearchInputDemo({ dark }: { dark?: boolean }) {
  return (
    <div className="flex w-full flex-col gap-7">
      <Field label="提示文字 PLACEHOLDER">
        <SearchField placeholder="輸入關鍵字..." />
      </Field>
      <Field label="錯誤狀態 ERROR" tone="error" helper="不可輸入符號。">
        <SearchField value={dark ? "No results" : "###"} invalid />
      </Field>
    </div>
  );
}

/* --------------------------------- 06. OTP/PIN Input --------------------------------- */

function OtpBox({ value, invalid, focused }: { value?: string; invalid?: boolean; focused?: boolean }) {
  return (
    <input
      type="text"
      readOnly
      inputMode="numeric"
      maxLength={1}
      defaultValue={value}
      aria-invalid={invalid || undefined}
      className={cn(
        inputVariants({ inputSize: "default" }),
        "size-11 shrink-0 px-0 text-center text-base font-bold",
        focused && "border-ring ring-[3px] ring-ring/50",
      )}
    />
  );
}

function OtpRow({ values, focusIndex, invalid }: { values: string[]; focusIndex?: number; invalid?: boolean }) {
  return (
    <div className="flex gap-2">
      {values.map((value, index) => (
        <OtpBox key={index} value={value} invalid={invalid} focused={focusIndex === index} />
      ))}
    </div>
  );
}

function OtpInputDemo({ dark }: { dark?: boolean }) {
  return (
    <div className="flex w-full flex-col gap-7">
      <Field label="預設狀態 DEFAULT">
        <OtpRow values={["", "", "", "", "", ""]} />
      </Field>
      <Field label="焦點狀態 FOCUS">
        <OtpRow values={dark ? ["", "", "", "", "", ""] : ["4", "", "", "", "", ""]} focusIndex={1} />
      </Field>
      <Field
        label="驗證錯誤 ERROR"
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
          <p className="font-sans text-xs font-bold uppercase tracking-[2.4px] text-(--fc-eyebrow)">
            Components &gt; <span>Input</span>
          </p>
          <h1 className="font-brand text-6xl font-black tracking-[2px] text-(--fc-anchor-grey)">Input</h1>
          <p className="text-base leading-[1.6] text-(--fc-body)">
            輸入組件是系統展現交互精確度的關鍵，我們將其視為一個具備即時感知能力的模塊，透過精細的狀態反饋，確保用戶在輸入複雜指令或數據時，始終維持流暢的認知節奏。
          </p>
        </header>
      </Reveal>

      {/* Brand switcher */}
      <div className="inline-flex w-fit items-start rounded-[8px] border border-(--neutral-200) bg-(--neutral-100) p-[5px]">
        {brandTabs.map((tab) => (
          <span
            key={tab.label}
            className={`rounded-[4px] px-6 py-2 font-sans text-xs font-bold tracking-[1.2px] uppercase ${
              tab.active
                ? "border-b-2 border-(--fc-eyebrow) bg-primary/10 text-(--fc-eyebrow)"
                : "text-(--neutral-400)"
            }`}
          >
            {tab.label}
          </span>
        ))}
      </div>

      {/* Showcase sections */}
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
            code={`<OtpRow values={["", "", "", "", "", ""]} />\n<OtpRow values={["4", "", "", "", "", ""]} focusIndex={1} />\n<OtpRow values={["9", "0", "2", "1", "", ""]} invalid />`}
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
    </div>
  );
}
