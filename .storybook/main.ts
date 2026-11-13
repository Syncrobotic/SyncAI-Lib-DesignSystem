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
    "@storybook/addon-mcp",
    // 把 :hover / :active / :focus-visible 釘住，讓它們排得出一張靜態的狀態
    // 矩陣 —— 不然那些狀態只有把游標移上去才存在，截圖、CI 與視覺比對全都看
    // 不到，而這套系統有很大一部分的程式碼就是在寫那幾格。
    "storybook-addon-pseudo-states"
  ],
  "framework": "@storybook/nextjs-vite",
  "staticDirs": [
    "../public"
  ]
};
export default config;