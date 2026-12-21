"use client";

import * as React from "react";
import { KeyRound } from "lucide-react";
import {
  StepUpDialog,
  useStepUp,
  type StepUpDialogProps,
  type StepUpMethod,
  type StepUpProof,
} from "@/registry/syncai/ui/step-up-dialog";
import { Button } from "@/registry/syncai/ui/button";
import { PreviewPanel, ShowcaseSection } from "@/components/components/showcase-section";
import { PropsTable } from "@/components/components/props-table";
import { Reveal } from "@/components/motion/reveal";

/* 2926:893 — Step-up Dialog（2926:1628），從程式碼畫回 Figma；外框是 Alert Dialog，驗證碼是 Input OTP。 */

/* The dialog portals into this, inside the preview panel, so it keeps the panel's theme. */
function PortalHost({ children }: { children: (container: HTMLDivElement | null) => React.ReactNode }) {
  const [container, setContainer] = React.useState<HTMLDivElement | null>(null);
  return (
    <>
      <div ref={setContainer} />
      {children(container)}
    </>
  );
}

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
const fail = (code: string) => Object.assign(new Error(code), { code });

/* A pretend server: the first try needs a fresh check, then it goes through. 123456 and "password" pass. */
async function verify(proof: StepUpProof) {
  await wait(500);
  if (proof.method === "totp" && proof.code !== "123456") throw fail("INVALID_CODE");
  if (proof.method === "password" && proof.password !== "password") throw fail("INVALID_PASSWORD");
}

const LABELS_ZH: StepUpDialogProps["labels"] = {
  title: "確認是你本人",
  description: {
    totp: "輸入驗證器 App 上的 6 位數驗證碼後繼續。",
    password: "輸入你的密碼後繼續。",
  },
  field: { totp: "驗證碼", password: "密碼" },
  switchTo: { totp: "改用驗證碼", password: "改用密碼" },
  verify: "驗證",
  cancel: "取消",
  setupTitle: "設定兩步驟驗證",
  setupDescription: "這個動作需要第二道驗證，但你的帳號還沒設定，設定好之後再試一次。",
  setup: "前往設定",
  errors: {
    INVALID_CODE: "驗證碼不正確，請看一下 App 再試一次。",
    INVALID_PASSWORD: "密碼不正確。",
    default: "目前無法驗證，請再試一次。",
  },
};

function Demo({
  container,
  methods,
  setup,
  zh,
}: {
  container: HTMLDivElement | null;
  methods?: StepUpMethod[];
  setup?: boolean;
  zh?: boolean;
}) {
  const { run, dialog } = useStepUp();
  const fresh = React.useRef(false);
  const [status, setStatus] = React.useState<string | null>(null);

  const revoke = async () => {
    await wait(300);
    if (setup) throw fail("TWO_FACTOR_SETUP_REQUIRED");
    if (!fresh.current) throw fail("STEP_UP_REQUIRED");
    return zh ? "金鑰已撤銷。" : "Key revoked.";
  };

  return (
    <div className="flex flex-col items-start gap-3">
      <Button
        variant="destructive"
        onClick={() => {
          setStatus(null);
          void run(revoke).then((done) =>
            // A trip to setup has already said where it went; a plain cancel says nothing changed.
            setStatus((now) => done ?? now ?? (zh ? "已取消，金鑰沒有變動。" : "Cancelled: the key was not revoked.")),
          );
        }}
      >
        <KeyRound aria-hidden="true" />
        {zh ? "撤銷 API 金鑰" : "Revoke API key"}
      </Button>
      <p role="status" className="font-sans text-[12px]/[18px] text-(--text-secondary)">
        {status ?? (setup ? "" : zh ? "試試 123456 或 password。" : "Try 123456, or the password “password”.")}
      </p>
      <StepUpDialog
        {...dialog}
        verify={async (proof) => {
          await verify(proof);
          fresh.current = true;
        }}
        onSetup={() => {
          setStatus(zh ? "前往兩步驟驗證設定頁。" : "Opening two-step verification setup.");
        }}
        methods={methods}
        labels={zh ? LABELS_ZH : undefined}
        container={container}
      />
    </div>
  );
}

const SECTIONS = [
  {
    title: "01. Code",
    code: `const { run, dialog } = useStepUp();\n\n<Button onClick={() => run(() => api.revokeKey(id))}>Revoke API key</Button>\n<StepUpDialog {...dialog} verify={(proof) => api.stepUp(proof)} />`,
    footer: "伺服器回 STEP_UP_REQUIRED 時才打開，第六碼輸入完就自動送出一次，驗證通過後原本的動作自動再跑一次，不用再按一遍。",
    demo: (container: HTMLDivElement | null) => <Demo container={container} />,
  },
  {
    title: "02. Password",
    code: `<StepUpDialog {...dialog} methods={["password", "totp"]} verify={…} />`,
    footer: "methods 決定提供哪些方式，第一個先出現，另一個放在欄位下方的連結；驗證失敗時清空欄位、游標回到欄位，並念出原因。",
    demo: (container: HTMLDivElement | null) => <Demo container={container} methods={["password", "totp"]} />,
  },
  {
    title: "03. Setup",
    code: `<StepUpDialog {...dialog} onSetup={() => router.push("/settings/security")} verify={…} />`,
    footer: "伺服器回 TWO_FACTOR_SETUP_REQUIRED 時沒有東西可以驗證，改成引導去設定，原本的動作取消。",
    demo: (container: HTMLDivElement | null) => <Demo container={container} setup />,
  },
  {
    title: "04. Zh tw",
    code: `<StepUpDialog labels={{ title: "確認是你本人", errors: { INVALID_CODE: "驗證碼不正確…" }, … }} … />`,
    footer: "所有文字都從 labels 換掉，錯誤訊息依錯誤代碼對應，沒列到的代碼用 default。",
    demo: (container: HTMLDivElement | null) => <Demo container={container} methods={["totp", "password"]} zh />,
  },
];

export default function StepUpDialogPage() {
  return (
    <div className="flex flex-col gap-16 pt-8">
      <Reveal>
        <header className="flex flex-col gap-5">
          <h1 className="font-brand text-[64px]/[1.1] font-black tracking-[2px] text-(--fc-page-title)">
            Step-up Dialog
          </h1>
          <p className="text-base leading-[1.6] text-(--fc-body)">
            Step-up Dialog 在敏感動作前用驗證碼或密碼再確認一次身分，通過後自動接著完成原本的動作。
          </p>
        </header>
      </Reveal>

      <div className="flex flex-col gap-32">
        {SECTIONS.map((s) => (
          <Reveal key={s.title}>
            <ShowcaseSection title={s.title} code={s.code} codeFooter={s.footer}>
              <PreviewPanel>
                <PortalHost>{(container) => s.demo(container)}</PortalHost>
              </PreviewPanel>
              <PreviewPanel dark>
                <PortalHost>{(container) => s.demo(container)}</PortalHost>
              </PreviewPanel>
            </ShowcaseSection>
          </Reveal>
        ))}
      </div>

      <Reveal>
        <PropsTable of={["StepUpDialog"]} />
      </Reveal>
    </div>
  );
}
