import { FileUpload, FileUploadButton } from "@/registry/syncai/ui/file-upload";
import { BrandScope } from "@/components/components/brand-tabs";
import { PreviewPanel, ShowcaseSection } from "@/components/components/showcase-section";
import { Reveal } from "@/components/motion/reveal";

export default function FileUploadPage() {
  return (
    <div className="flex flex-col gap-16 pt-8">
      {/* Page header */}
      <Reveal>
        <header className="flex flex-col gap-5">
          <p className="font-sans text-xs font-bold uppercase tracking-[2.4px] text-(--fc-eyebrow)">
            Components &gt; <span>File Upload</span>
          </p>
          <h1 className="font-brand text-6xl font-black tracking-[2px] text-(--fc-anchor-grey)">File Upload</h1>
          <p className="text-base leading-[1.6] text-(--fc-body)">
            File Upload
            是用於引導使用者選擇、拖曳本地檔案並安全上傳至伺服器的橋樑元件，作為本地端數據傳輸至雲端的媒介，在體驗設計上必須給予極高透明度的進度提示與檔案校驗反饋，以消除使用者在上傳大體量數據時的系統卡頓焦慮。
          </p>
        </header>
      </Reveal>

      {/* Brand switcher + the previews it re-themes */}
      <BrandScope>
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
              {/* The file draws this panel at 106 tall — just the button and its
                  padding — so it hugs rather than taking PreviewPanel's floor. */}
              <PreviewPanel className="min-h-0">
                <FileUploadButton />
              </PreviewPanel>
              <PreviewPanel dark className="min-h-0">
                <FileUploadButton />
              </PreviewPanel>
            </ShowcaseSection>
          </Reveal>
        </div>
      </BrandScope>
    </div>
  );
}
