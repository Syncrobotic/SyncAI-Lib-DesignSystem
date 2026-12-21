"use client";

import { useState } from "react";
import { REGEXP_ONLY_DIGITS, REGEXP_ONLY_DIGITS_AND_CHARS } from "input-otp";
import { InputOTP, InputOTPGroup, InputOTPSeparator, InputOTPSlot } from "@/registry/syncai/ui/input-otp";
import { Field, fieldControlProps } from "@/registry/syncai/ui/field";
import { PreviewPanel, ShowcaseSection } from "@/components/components/showcase-section";
import { PropsTable } from "@/components/components/props-table";
import { Reveal } from "@/components/motion/reveal";

/* 先在 code 做，再畫回 Figma 元件庫（Input OTP 頁，2887:226）。每一格是 44 的方塊，用 Input 的 token，下一個字會落進的那格帶 Input 的焦點邊框。 */

function Slots({ from, to }: { from: number; to: number }) {
  return (
    <InputOTPGroup>
      {Array.from({ length: to - from }, (_, i) => (
        <InputOTPSlot key={from + i} index={from + i} />
      ))}
    </InputOTPGroup>
  );
}

function SixDigits({ id }: { id: string }) {
  const [code, setCode] = useState("");
  const hint = "Sent to +886 912 *** 678, expires in 10 minutes";
  return (
    <Field id={id} label="Verification code" hint={hint}>
      <InputOTP maxLength={6} pattern={REGEXP_ONLY_DIGITS} value={code} onChange={setCode} {...fieldControlProps(id, { hint })}>
        <Slots from={0} to={6} />
      </InputOTP>
    </Field>
  );
}

function WithSeparator({ id }: { id: string }) {
  const [code, setCode] = useState("");
  return (
    <Field id={id} label="Verification code">
      <InputOTP maxLength={6} pattern={REGEXP_ONLY_DIGITS} value={code} onChange={setCode} id={id}>
        <Slots from={0} to={3} />
        <InputOTPSeparator />
        <Slots from={3} to={6} />
      </InputOTP>
    </Field>
  );
}

function PairingCode({ id }: { id: string }) {
  const [code, setCode] = useState("");
  const hint = "Shown on the robot's screen";
  return (
    <Field id={id} label="Pairing code" hint={hint}>
      <InputOTP
        maxLength={8}
        pattern={REGEXP_ONLY_DIGITS_AND_CHARS}
        inputMode="text"
        autoComplete="off"
        value={code}
        onChange={(next) => setCode(next.toUpperCase())}
        {...fieldControlProps(id, { hint })}
      >
        <Slots from={0} to={4} />
        <InputOTPSeparator />
        <Slots from={4} to={8} />
      </InputOTP>
    </Field>
  );
}

function Pin({ id }: { id: string }) {
  const [code, setCode] = useState("");
  return (
    <Field id={id} label="Console PIN">
      <InputOTP mask maxLength={4} pattern={REGEXP_ONLY_DIGITS} autoComplete="off" value={code} onChange={setCode} id={id}>
        <Slots from={0} to={4} />
      </InputOTP>
    </Field>
  );
}

function Filled({ prefix }: { prefix: string }) {
  const [code, setCode] = useState("482913");
  const [error, setError] = useState<string | undefined>("That code has expired. Send a new one.");
  return (
    <div className="flex w-full flex-col gap-8">
      <Field id={`${prefix}-filled`} label="Verification code" error={error}>
        <InputOTP
          maxLength={6}
          pattern={REGEXP_ONLY_DIGITS}
          value={code}
          onChange={(next) => {
            setCode(next);
            setError(undefined);
          }}
          {...fieldControlProps(`${prefix}-filled`, { error })}
        >
          <Slots from={0} to={6} />
        </InputOTP>
      </Field>
      <Field id={`${prefix}-checking`} label="Verification code" hint="Checking the code" disabled>
        <InputOTP maxLength={6} value="482913" disabled {...fieldControlProps(`${prefix}-checking`, { hint: "Checking the code" })}>
          <Slots from={0} to={6} />
        </InputOTP>
      </Field>
    </div>
  );
}

export default function InputOTPPage() {
  return (
    <div className="flex flex-col gap-16 pt-8">
      <Reveal>
        <header className="flex flex-col gap-5">
          <h1 className="font-brand text-[64px]/[1.1] font-black tracking-[2px] text-(--fc-page-title)">Input OTP</h1>
          <p className="text-base leading-[1.6] text-(--fc-body)">
            Input OTP 用一格一個字的方塊輸入驗證碼或 PIN，底下其實是一個真正的輸入框，所以貼上整串和手機簡訊自動帶入都能用。
          </p>
        </header>
      </Reveal>

      <div className="flex flex-col gap-32">
        <Reveal>
          <ShowcaseSection
            title="01. Six digits"
            code={`<Field id="code" label="Verification code" hint="Sent to +886 912 *** 678, expires in 10 minutes">
  <InputOTP maxLength={6} pattern={REGEXP_ONLY_DIGITS} value={code} onChange={setCode} {...fieldControlProps("code", { hint })}>
    <InputOTPGroup>
      <InputOTPSlot index={0} />
      …
      <InputOTPSlot index={5} />
    </InputOTPGroup>
  </InputOTP>
</Field>`}
            codeFooter="打字填下一格，Backspace 清前一格，左右鍵在格子間移動，貼上整串會一次填滿。提示寫清楚碼送到哪裡、多久失效；錯誤放在格子下面，不要用 Toast。"
          >
            <PreviewPanel>
              <SixDigits id="otp-six-light" />
            </PreviewPanel>
            <PreviewPanel dark>
              <SixDigits id="otp-six-dark" />
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>

        <Reveal>
          <ShowcaseSection
            title="02. With separator"
            code={`<InputOTP maxLength={6} …>
  <InputOTPGroup>{/* 0–2 */}</InputOTPGroup>
  <InputOTPSeparator />
  <InputOTPGroup>{/* 3–5 */}</InputOTPGroup>
</InputOTP>`}
            codeFooter="分成兩組比較好對照簡訊裡的碼，中間的短線讀螢幕會念成分隔線。"
          >
            <PreviewPanel>
              <WithSeparator id="otp-sep-light" />
            </PreviewPanel>
            <PreviewPanel dark>
              <WithSeparator id="otp-sep-dark" />
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>

        <Reveal>
          <ShowcaseSection
            title="03. Pairing code"
            code={`<InputOTP maxLength={8} pattern={REGEXP_ONLY_DIGITS_AND_CHARS} inputMode="text" autoComplete="off"
  value={code} onChange={(next) => setCode(next.toUpperCase())}>…</InputOTP>`}
            codeFooter="英數混合的配對碼用 REGEXP_ONLY_DIGITS_AND_CHARS，inputMode 改成 text 叫出完整鍵盤；不是簡訊來的碼就把 autoComplete 關掉。"
          >
            <PreviewPanel>
              <PairingCode id="otp-pair-light" />
            </PreviewPanel>
            <PreviewPanel dark>
              <PairingCode id="otp-pair-dark" />
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>

        <Reveal>
          <ShowcaseSection
            title="04. PIN"
            code={`<InputOTP mask maxLength={4} pattern={REGEXP_ONLY_DIGITS} autoComplete="off" …>…</InputOTP>`}
            codeFooter="mask 讓填好的格子只顯示圓點，旁邊的人看不到 PIN。"
          >
            <PreviewPanel>
              <Pin id="otp-pin-light" />
            </PreviewPanel>
            <PreviewPanel dark>
              <Pin id="otp-pin-dark" />
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>

        <Reveal>
          <ShowcaseSection
            title="05. Filled"
            code={`<Field id="code" label="Verification code" error="That code has expired. Send a new one.">
  <InputOTP value={code} onChange={(next) => { setCode(next); setError(undefined); }} {...fieldControlProps("code", { error })}>…</InputOTP>
</Field>

<InputOTP value="482913" disabled>…</InputOTP>`}
            codeFooter="錯誤時每一格都換成紅框，點進去整串會先被選起來，直接打新的碼就從頭開始；點其中一格只改那一個字，Backspace 從最後一格往前刪。一開始改就把錯誤清掉；送出檢查時可以先停用，格子換成灰底。"
          >
            <PreviewPanel>
              <Filled prefix="otp-light" />
            </PreviewPanel>
            <PreviewPanel dark>
              <Filled prefix="otp-dark" />
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>
      </div>

      <Reveal>
        <PropsTable of={["InputOTP", "InputOTPSlot"]} />
      </Reveal>
    </div>
  );
}
