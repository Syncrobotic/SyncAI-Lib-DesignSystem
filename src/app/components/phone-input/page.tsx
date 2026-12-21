"use client";

import { useState } from "react";
import { PhoneInput, isPhoneValid } from "@/registry/syncai/ui/phone-input";
import { Field, fieldControlProps } from "@/registry/syncai/ui/field";
import { PreviewPanel, ShowcaseSection } from "@/components/components/showcase-section";
import { PropsTable } from "@/components/components/props-table";
import { Reveal } from "@/components/motion/reveal";

/* 2720:268 — Phone Input（2720:509）。國碼和號碼是同一個欄位，外框、底色和焦點都照 Input。 */

/** The country list portals; mounting it inside the panel keeps it in the panel's theme and brand. */
function PortalHost({ children }: { children: (container: HTMLDivElement | null) => React.ReactNode }) {
  const [container, setContainer] = useState<HTMLDivElement | null>(null);
  return (
    <>
      {children(container)}
      <div ref={setContainer} />
    </>
  );
}

const frame = "flex w-full max-w-[360px] flex-col gap-2";

function Default({ container }: { container: HTMLElement | null }) {
  const [phone, setPhone] = useState<string>();
  return (
    <div className={frame}>
      <PhoneInput value={phone} onValueChange={setPhone} container={container} />
      <p className="font-sans text-[12px]/4 text-(--text-tertiary)">
        Stored as: <span className="font-mono text-(--text-secondary)">{phone ?? "—"}</span>
      </p>
    </div>
  );
}

function InField({ id, container }: { id: string; container: HTMLElement | null }) {
  const [phone, setPhone] = useState<string | undefined>("+886912345678");
  const hint = "We call this number when an alarm goes unanswered";
  return (
    <Field id={id} label="On-call phone" hint={hint} className={frame}>
      <PhoneInput value={phone} onValueChange={setPhone} container={container} {...fieldControlProps(id, { hint })} />
    </Field>
  );
}

function Validated({ id, container }: { id: string; container: HTMLElement | null }) {
  const [phone, setPhone] = useState<string>();
  const [error, setError] = useState<string>();
  return (
    <Field id={id} label="Emergency contact" required error={error} className={frame}>
      <PhoneInput
        value={phone}
        onValueChange={(next) => {
          setPhone(next);
          if (error && isPhoneValid(next)) setError(undefined);
        }}
        onBlur={() => setError(isPhoneValid(phone) ? undefined : "Enter the full number, area code included")}
        container={container}
        {...fieldControlProps(id, { error })}
      />
    </Field>
  );
}

function OtherCountry({ id, container }: { id: string; container: HTMLElement | null }) {
  const [phone, setPhone] = useState<string>();
  return (
    <Field id={id} label="東京據點電話" className={frame}>
      <PhoneInput
        defaultCountry="JP"
        locale="zh-TW"
        labels={{ country: "國家或地區", phoneNumber: "電話號碼" }}
        value={phone}
        onValueChange={setPhone}
        placeholder="03-1234-5678"
        container={container}
        {...fieldControlProps(id)}
      />
    </Field>
  );
}

function Limited({ id, container }: { id: string; container: HTMLElement | null }) {
  const [phone, setPhone] = useState<string>();
  return (
    <Field id={id} label="Site phone" className={frame}>
      <PhoneInput
        countryOptions={["TW", "JP", "SG", "US"]}
        value={phone}
        onValueChange={setPhone}
        container={container}
        {...fieldControlProps(id)}
      />
    </Field>
  );
}

function States({ prefix }: { prefix: string }) {
  return (
    <div className="flex w-full flex-col gap-8">
      <Field id={`${prefix}-ro`} label="Registered phone" className={frame}>
        <PhoneInput readOnly value="+886912345678" {...fieldControlProps(`${prefix}-ro`)} />
      </Field>
      <Field id={`${prefix}-off`} label="Registered phone" disabled className={frame}>
        <PhoneInput disabled value="+886912345678" {...fieldControlProps(`${prefix}-off`)} />
      </Field>
    </div>
  );
}

export default function PhoneInputPage() {
  return (
    <div className="flex flex-col gap-16 pt-8">
      <Reveal>
        <header className="flex flex-col gap-5">
          <h1 className="font-brand text-[64px]/[1.1] font-black tracking-[2px] text-(--fc-page-title)">Phone Input</h1>
          <p className="text-base leading-[1.6] text-(--fc-body)">
            Phone Input 把國碼選單和電話號碼放在同一個欄位，號碼邊打邊排好格式，交回來的是 +886912345678 這種 E.164 格式，存檔和送出都用它。
          </p>
        </header>
      </Reveal>

      <div className="flex flex-col gap-32">
        <Reveal>
          <ShowcaseSection
            title="01. Default"
            code={`const [phone, setPhone] = useState<string>();

<PhoneInput value={phone} onValueChange={setPhone} />`}
            codeFooter="預設國家是台灣。onValueChange 給 E.164，號碼還沒打完時是 undefined；畫面上的格式只是給人看的，不要存它。直接打 +81 開頭會自動換成那個國家。"
          >
            <PreviewPanel>
              <PortalHost>{(c) => <Default container={c} />}</PortalHost>
            </PreviewPanel>
            <PreviewPanel dark>
              <PortalHost>{(c) => <Default container={c} />}</PortalHost>
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>

        <Reveal>
          <ShowcaseSection
            title="02. In field"
            code={`<Field id="on-call" label="On-call phone" hint="…">
  <PhoneInput value={phone} onValueChange={setPhone} {...fieldControlProps("on-call", { hint })} />
</Field>`}
            codeFooter="包在 Field 裡時，號碼欄的名稱是 Field 的標籤；單獨用時叫 Phone number。國碼選單有自己的名稱 Country。"
          >
            <PreviewPanel>
              <PortalHost>{(c) => <InField id="phone-field-light" container={c} />}</PortalHost>
            </PreviewPanel>
            <PreviewPanel dark>
              <PortalHost>{(c) => <InField id="phone-field-dark" container={c} />}</PortalHost>
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>

        <Reveal>
          <ShowcaseSection
            title="03. Validated"
            code={`<Field id="contact" label="Emergency contact" required error={error}>
  <PhoneInput
    value={phone}
    onValueChange={setPhone}
    onBlur={() => setError(isPhoneValid(phone) ? undefined : "Enter the full number, area code included")}
    {...fieldControlProps("contact", { error })}
  />
</Field>`}
            codeFooter="離開欄位或送出時用 isPhoneValid 檢查，錯誤交給 Field 顯示。整個欄位一圈紅框，國碼選單不另外畫。"
          >
            <PreviewPanel>
              <PortalHost>{(c) => <Validated id="phone-valid-light" container={c} />}</PortalHost>
            </PreviewPanel>
            <PreviewPanel dark>
              <PortalHost>{(c) => <Validated id="phone-valid-dark" container={c} />}</PortalHost>
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>

        <Reveal>
          <ShowcaseSection
            title="04. Other country"
            code={`<PhoneInput defaultCountry="JP" locale="zh-TW" labels={{ country: "國家或地區", phoneNumber: "電話號碼" }} … />`}
            codeFooter="defaultCountry 換預設國家，格式跟著那個國家走。locale 決定國名的語言和排序，labels 翻譯它自己會說的字。"
          >
            <PreviewPanel>
              <PortalHost>{(c) => <OtherCountry id="phone-jp-light" container={c} />}</PortalHost>
            </PreviewPanel>
            <PreviewPanel dark>
              <PortalHost>{(c) => <OtherCountry id="phone-jp-dark" container={c} />}</PortalHost>
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>

        <Reveal>
          <ShowcaseSection
            title="05. Limited countries"
            code={`<PhoneInput countryOptions={["TW", "JP", "SG", "US"]} … />`}
            codeFooter="只在幾個國家營運就用 countryOptions 縮短清單，不用在兩百多個國家裡找。"
          >
            <PreviewPanel>
              <PortalHost>{(c) => <Limited id="phone-limit-light" container={c} />}</PortalHost>
            </PreviewPanel>
            <PreviewPanel dark>
              <PortalHost>{(c) => <Limited id="phone-limit-dark" container={c} />}</PortalHost>
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>

        <Reveal>
          <ShowcaseSection
            title="06. Read only and disabled"
            code={`<PhoneInput readOnly value="+886912345678" />
<PhoneInput disabled value="+886912345678" />`}
            codeFooter="唯讀是一圈細框，沒有底色也沒有下拉箭頭，還是可以選取複製；停用換成灰底，國碼選單也打不開。"
          >
            <PreviewPanel>
              <States prefix="phone-light" />
            </PreviewPanel>
            <PreviewPanel dark>
              <States prefix="phone-dark" />
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>
      </div>

      <Reveal>
        <PropsTable of={["PhoneInput"]} />
      </Reveal>
    </div>
  );
}
