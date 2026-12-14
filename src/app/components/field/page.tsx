import { Field, fieldControlProps } from "@/registry/syncai/ui/field";
import { Input } from "@/registry/syncai/ui/input";
import { PreviewPanel, ShowcaseSection } from "@/components/components/showcase-section";
import { PropsTable } from "@/components/components/props-table";
import { Reveal } from "@/components/motion/reveal";

/* Figma: Label & Field（2681:2）。兩段 —— Label 的四種標記 × 預設／停用，與
 * Field 的預設／錯誤／停用。 */

const markers = [undefined, "required", "optional", "info"] as const;

/* ------------------------------- 01. Label Markers ------------------------------- */

function MarkersDemo({ dark }: { dark?: boolean }) {
  const id = dark ? "dark" : "light";
  return (
    <div className="grid w-full max-w-[360px] grid-cols-2 gap-x-6 gap-y-4 mx-auto">
      {markers.map((marker) =>
        [false, true].map((disabled) => (
          <Field
            key={`${marker}-${disabled}`}
            id={`marker-${id}-${marker ?? "none"}-${disabled ? "off" : "on"}`}
            label="Robot name"
            marker={marker}
            disabled={disabled}
          />
        )),
      )}
    </div>
  );
}

/* ------------------------------- 02. Field States ------------------------------- */

const HINT = "Shown on the fleet map and in alerts.";
const ERROR = "Robot name is required.";

function StatesDemo({ dark }: { dark?: boolean }) {
  const id = (s: string) => `field-${dark ? "dark" : "light"}-${s}`;
  return (
    <div className="flex w-full max-w-[360px] flex-col gap-6 mx-auto">
      <Field id={id("default")} label="Robot name" required hint={HINT}>
        <Input defaultValue="Atlas-07" {...fieldControlProps(id("default"), { hint: HINT })} />
      </Field>
      <Field id={id("error")} label="Robot name" required hint={HINT} error={ERROR}>
        <Input {...fieldControlProps(id("error"), { error: ERROR })} />
      </Field>
      <Field id={id("disabled")} label="Robot name" required hint={HINT} disabled>
        <Input defaultValue="Atlas-07" disabled {...fieldControlProps(id("disabled"), { hint: HINT })} />
      </Field>
    </div>
  );
}

/* -------------------------------------- Page -------------------------------------- */

export default function FieldPage() {
  return (
    <div className="flex flex-col gap-16 pt-8">
      <Reveal>
        <header className="flex flex-col gap-5">
          <h1 className="font-brand text-[64px]/[1.1] font-black tracking-[2px] text-(--fc-page-title)">Field</h1>
          <p className="text-base leading-[1.6] text-(--fc-body)">
            Field 是每一個表單控制項外面的那層殼：上方是標籤，中間是控制項，下方一行是提示或錯誤原因。錯誤訊息會取代提示，而不是疊在提示下面，所以欄位出錯時不會把整張表單往下推。標籤後面的標記一次只放一個：必填是規則，選填是允許，資訊圖示則是提醒底下那行提示值得一讀。
          </p>
        </header>
      </Reveal>

      <div className="flex flex-col gap-32">
        <Reveal>
          <ShowcaseSection
            title="01. Label Markers"
            code={`<Field id="name" label="Robot name" />
<Field id="name" label="Robot name" required />
<Field id="name" label="Robot name" marker="optional" optionalLabel="（選填）" />
<Field id="name" label="Robot name" marker="info" />
<Field id="name" label="Robot name" required disabled />`}
          >
            <PreviewPanel>
              <MarkersDemo />
            </PreviewPanel>
            <PreviewPanel dark>
              <MarkersDemo dark />
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>

        <Reveal>
          <ShowcaseSection
            title="02. Field States"
            code={`<Field id="name" label="Robot name" required hint="${HINT}" error={error}>
  <Input {...fieldControlProps("name", { hint: "${HINT}", error })} />
</Field>

<Field id="name" label="Robot name" required hint="${HINT}" disabled>
  <Input disabled {...fieldControlProps("name", { hint: "${HINT}" })} />
</Field>`}
          >
            <PreviewPanel>
              <StatesDemo />
            </PreviewPanel>
            <PreviewPanel dark>
              <StatesDemo dark />
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>
      </div>

      <Reveal>
        <PropsTable of={["Field"]} />
      </Reveal>
    </div>
  );
}
