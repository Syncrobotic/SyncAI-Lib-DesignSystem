import { FileUpload, FileUploadButton } from "@/registry/syncai/ui/file-upload";
import { PreviewPanel, ShowcaseSection } from "@/components/components/showcase-section";
import { Reveal } from "@/components/motion/reveal";

const brandTabs = [
  { label: "SYNCROBOTIC", active: true },
  { label: "ORBIE", active: false },
  { label: "LOCALMIND", active: false },
];

export default function FileUploadPage() {
  return (
    <div className="flex flex-col gap-16 pt-8">
      {/* Page header */}
      <Reveal>
        <header className="flex flex-col gap-5">
          <p className="font-ui text-xs font-bold uppercase tracking-[2.4px] text-(--fc-eyebrow)">
            Components &gt; <span>File Upload</span>
          </p>
          <h1 className="font-brand text-6xl font-black tracking-[2px] text-(--fc-anchor-grey)">File Upload</h1>
          <p className="max-w-prose text-lg leading-[1.6] text-(--fc-body)">
            File Upload
            用於引導使用者選擇、拖曳本地檔案並上傳至伺服器，承載了使用者將本地端數據傳輸至雲端伺服器的橋樑，在體驗設計上，必須給予極高透明度的進度提示，否則使用者極易產生「系統是不是卡住了」的焦慮感。
          </p>
        </header>
      </Reveal>

      {/* Brand switcher */}
      <div className="inline-flex w-fit items-start rounded-[8px] border border-(--neutral-200) bg-(--neutral-100) p-[5px]">
        {brandTabs.map((tab) => (
          <span
            key={tab.label}
            className={`rounded-[4px] px-6 py-2 font-ui text-xs font-bold tracking-[1.2px] uppercase ${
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
            title="01. Empty Guidance"
            code={`<FileUpload\n  label="Click to upload or drag and drop"\n  hint="SVG, PNG, JPG or GIF (max. 800x400px)"\n  onFilesSelected={(files) => console.log(files)}\n/>`}
          >
            <PreviewPanel>
              <FileUpload />
            </PreviewPanel>
            <PreviewPanel dark>
              <FileUpload />
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>

        <Reveal>
          <ShowcaseSection
            title="02. Button"
            code={`<FileUploadButton onFilesSelected={(files) => console.log(files)}>\n  Choose File\n</FileUploadButton>`}
          >
            <PreviewPanel>
              <FileUploadButton />
            </PreviewPanel>
            <PreviewPanel dark>
              <FileUploadButton />
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>
      </div>
    </div>
  );
}
