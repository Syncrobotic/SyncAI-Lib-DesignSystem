import type { StorybookConfig } from '@storybook/nextjs-vite';

const config: StorybookConfig = {
  // 只掃 registry。那裡是會隨 registry 發布出去的元件，也是 Storybook 該回答
  // 的範圍；src/app 底下是文件站自己的頁面，不是元件。
  // 不留 *.mdx 的 glob：目前一份 mdx 都沒有（說明文字寫在 story 的註解裡，由
  // autodocs 產生），而一個掃不到任何檔案的 pattern 會讓 vitest 的 storybook
  // 專案以非零離開 —— 測試全過，指令卻失敗。
  stories: ["../src/registry/**/*.stories.@(ts|tsx)"],
  "addons": [
    "@chromatic-com/storybook",
    "@storybook/addon-vitest",
    "@storybook/addon-a11y",
    "@storybook/addon-docs",
    "@storybook/addon-mcp"
  ],
  "framework": "@storybook/nextjs-vite",
  "staticDirs": [
    "../public"
  ]
};
export default config;