import type { Preview } from "@storybook/react-vite"
import * as React from "react"
import "../styles/storybook.css"

const preview: Preview = {
  globalTypes: {
    theme: {
      description: "Appearance",
      toolbar: {
        icon: "contrast",
        items: [
          { value: "light", title: "Light" },
          { value: "dark", title: "Dark" },
        ],
      },
    },
    contrast: {
      description: "Contrast",
      toolbar: {
        icon: "eye",
        items: [
          { value: "default", title: "Default contrast" },
          { value: "more", title: "High contrast" },
        ],
      },
    },
  },
  initialGlobals: { theme: "light", contrast: "default" },
  decorators: [
    (Story, ctx) => {
      const dark = ctx.globals.theme !== "light"
      const more = ctx.globals.contrast === "more"
      React.useEffect(() => {
        document.documentElement.classList.toggle("dark", dark)
        if (more) document.documentElement.dataset.contrast = "more"
        else delete document.documentElement.dataset.contrast
      }, [dark, more])
      // Phone width, so components are judged at the size they ship at. The frame is at most 390 px rather than exactly
      // 390 px: a fixed width plus the 16 px padding made the page 16 px wider than a 390 px phone, so every story
      // scrolled sideways there. The story screenshots run at 422 px (390 plus the padding), where it is still 390 px.
      // A whole-page shell (`frame: "page"`) takes the window's width, so a wider window shows its desktop layout whole.
      const page = ctx.parameters.frame === "page"
      return (
        <div className="min-h-screen bg-background p-4 font-sans text-foreground">
          <div className={page ? "w-full min-w-0" : "mx-auto w-full max-w-[390px] min-w-0"}>
            <Story />
          </div>
        </div>
      )
    },
  ],
  parameters: { layout: "fullscreen", controls: { expanded: true } },
}
export default preview
