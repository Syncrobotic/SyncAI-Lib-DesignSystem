import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { FileUpload, FileUploadButton } from "./file-upload";

/* ---------------------------------------------------------------------------
 * FileUpload 是一塊可以點、也可以把檔案拖進去的區域，底下列出已經選到的檔案。
 *
 * `simulateUpload` 只是給展示用的：它會自己跑一段假的進度，然後落在成功或失敗。
 * 真的接後端時不要開 —— 進度應該來自實際的上傳，不是一個計時器。
 *
 * 旁邊的 FileUploadButton 是同一件事的最小版本：只有一顆按鈕，沒有拖放區，用在
 * 設定頁那種「換一張大頭照」的地方。
 * ------------------------------------------------------------------------- */

const meta = {
  title: "表單輸入/File Upload",
  component: FileUpload,
  tags: ["autodocs"],
  parameters: { layout: "padded" },
  args: {
    label: "點擊上傳或把檔案拖進來",
    hint: "PNG、JPG 或 PDF，單檔最大 10 MB",
  },
  argTypes: {
    accept: { control: "text", description: "交給原生 input 的 accept，例如 `image/*,.pdf`。" },
    multiple: { control: "boolean" },
    disabled: { control: "boolean" },
    label: { control: "text" },
    hint: { control: "text" },
    simulateUpload: {
      control: "boolean",
      description: "跑一段假的進度。只給展示用，接了真的上傳就該關掉。",
    },
    onFilesSelected: { control: false },
  },
} satisfies Meta<typeof FileUpload>;

export default meta;
type Story = StoryObj<typeof meta>;

/** 預設型態。拖一個檔案進來看它被收下。 */
export const Playground: Story = {
  render: (args) => (
    <div className="w-96">
      <FileUpload {...args} />
    </div>
  ),
};

/** 限定型別與多檔。`accept` 只是過濾檔案選擇器，真正的驗證仍然要在後端做。 */
export const MultipleImages: Story = {
  args: { accept: "image/*", multiple: true, hint: "可以一次選多張圖" },
  render: (args) => (
    <div className="w-96">
      <FileUpload {...args} />
    </div>
  ),
};

/** 跑一段假的進度，看成功與失敗兩種結尾長什麼樣。 */
export const SimulatedUpload: Story = {
  args: { simulateUpload: true, multiple: true },
  render: (args) => (
    <div className="w-96">
      <FileUpload {...args} />
    </div>
  ),
};

export const Disabled: Story = {
  args: { disabled: true },
  render: (args) => (
    <div className="w-96">
      <FileUpload {...args} />
    </div>
  ),
};

/* ----------------------------- 按鈕版 ----------------------------- */

/** 沒有拖放區，只有一顆按鈕。版面塞不下一整塊區域時用這個。 */
export const ButtonOnly: Story = {
  name: "FileUploadButton",
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="flex items-center gap-4">
      <FileUploadButton accept="image/*">選擇圖片</FileUploadButton>
      <FileUploadButton disabled>停用</FileUploadButton>
    </div>
  ),
};
