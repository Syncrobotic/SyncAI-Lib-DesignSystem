"use client";

import * as React from "react";
import { Check, CircleAlert, Copy, Eye, EyeOff } from "lucide-react";

import { cn } from "@/lib/utils";
import { useCopy } from "@/registry/syncai/ui/copy-button";

// SyncAI Component Library › Code Block — component set 2685:219.
//
// A window: a title bar (three dots, file name, language), the code at 14/22
// with 32 padding, and a footer (meta on the left, COPY CODE on the right). It
// is a dark card in both themes, so its inner colours are the dark values of
// their tokens and never change with the page: title text/tertiary #8e96b0,
// language and code brand/accent #c7bfff, line numbers and meta text/disabled
// #83839c, the terminal's ok dot status/success #4ade80.
//
// The file sets the code in Roboto; here it is the monospace face, as Code is,
// because indentation has to line up.
//
// `variant`: code numbers its lines; terminal dims a leading "$ " prompt;
// secret masks the value until Show is pressed — the copy is always the real
// value.

const bar = "flex items-center justify-between gap-4 border-white/10 bg-white/5 px-6";
const caps = "text-[12px]/[18px] font-bold tracking-[1.1px] uppercase";

function mask(value: string) {
  if (value.length <= 12) return "•".repeat(value.length);
  return value.slice(0, 8) + "•".repeat(16) + value.slice(-4);
}

export interface CodeBlockProps extends Omit<React.ComponentProps<"figure">, "title"> {
  /** 程式碼、指令或密鑰的原文；複製的永遠是這一份。 */
  code: string;
  /** code 會加行號；terminal 會把開頭的「$ 」調淡；secret 會遮住，按 Show 才顯示。 */
  variant?: "code" | "terminal" | "secret";
  /** 標題列左邊的檔名或標題，例如 robot.yaml、Terminal、API key。 */
  title?: React.ReactNode;
  /** 標題列右邊的語言，例如 YAML、Bash。 */
  language?: React.ReactNode;
  /** 底列左邊的版本或說明。 */
  meta?: React.ReactNode;
}

function CodeBlock({ code, variant = "code", title, language, meta, className, ...props }: CodeBlockProps) {
  const [shown, setShown] = React.useState(false);
  const { state, copy } = useCopy(code);
  const lines = code.replace(/\n$/, "").split("\n");
  const CopyIcon = state === "copied" ? Check : state === "failed" ? CircleAlert : Copy;

  return (
    <figure
      data-slot="code-block"
      data-variant={variant}
      className={cn(
        "flex flex-col overflow-hidden rounded-lg border border-(--code-block-border) bg-(--code-block-bg) shadow-e2",
        className,
      )}
      {...props}
    >
      <figcaption className={cn(bar, "border-b py-4")}>
        <span className="flex min-w-0 items-center gap-4">
          <span aria-hidden className="flex shrink-0 gap-2">
            <span className="size-3 rounded-full bg-[#ff5f56]" />
            <span className="size-3 rounded-full bg-[#ffbd2e]" />
            <span className="size-3 rounded-full bg-[#27c93f]" />
          </span>
          <span className={cn(caps, "truncate text-[#8e96b0]")}>{title}</span>
        </span>
        {language ? <span className={cn(caps, "shrink-0 text-[#c7bfff]")}>{language}</span> : null}
      </figcaption>

      <div className="flex items-center gap-4 overflow-x-auto p-8 font-mono text-[14px]/[22px] text-[#c7bfff]">
        {variant === "secret" ? (
          <>
            <code className="min-w-0 flex-1 break-all">{shown ? code : mask(code)}</code>
            <button
              type="button"
              aria-pressed={shown}
              onClick={() => setShown((s) => !s)}
              className={cn(
                caps,
                "flex shrink-0 cursor-pointer items-center gap-2 rounded-xs font-sans outline-none hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6e6e8c]",
              )}
            >
              {shown ? <EyeOff className="size-4" aria-hidden /> : <Eye className="size-4" aria-hidden />}
              {shown ? "Hide" : "Show"}
            </button>
          </>
        ) : (
          <>
            {variant === "code" ? (
              <span aria-hidden className="flex shrink-0 flex-col self-start text-right text-[#83839c] select-none">
                {lines.map((_, i) => (
                  <span key={i}>{i + 1}</span>
                ))}
              </span>
            ) : null}
            <pre className="min-w-0 flex-1 self-start">
              <code>
                {lines.map((line, i) => (
                  <span key={i} className="block min-h-[22px]">
                    {variant === "terminal" && line.startsWith("$ ") ? (
                      <>
                        <span className="text-[#83839c] select-none">$</span>
                        {line.slice(1)}
                      </>
                    ) : (
                      line
                    )}
                  </span>
                ))}
              </code>
            </pre>
          </>
        )}
      </div>

      <div className={cn(bar, "border-t py-3")}>
        <span className="min-w-0 truncate text-[10px]/[14px] font-medium text-[#83839c]">{meta}</span>
        <button
          type="button"
          data-state={state}
          onClick={copy}
          className={cn(
            caps,
            "flex shrink-0 cursor-pointer items-center gap-2 rounded-xs text-[#8e96b0] outline-none hover:text-[#c7bfff] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6e6e8c] data-[state=failed]:text-[#ff5252]",
          )}
        >
          <CopyIcon className="size-4" aria-hidden />
          {state === "copied" ? "Copied" : state === "failed" ? "Not copied" : "Copy code"}
        </button>
        <span role="status" className="sr-only">
          {state === "copied" ? "Copied" : state === "failed" ? "Not copied" : ""}
        </span>
      </div>
    </figure>
  );
}

export { CodeBlock };
