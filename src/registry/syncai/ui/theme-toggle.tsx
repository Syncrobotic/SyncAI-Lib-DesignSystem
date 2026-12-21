"use client";

import * as React from "react";
import { Monitor, Moon, Sun } from "lucide-react";

import { cn } from "@/lib/utils";
import { Button } from "@/registry/syncai/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/registry/syncai/ui/dropdown-menu";
import { Segmented } from "@/registry/syncai/ui/segmented";

// SyncAI Component Library › Theme Toggle — component set 2718:351.
//
// Light / Match system / Dark. Segmented is the Segmented track with three
// 28px icon segments; Menu is a 36 Secondary icon button that opens the
// Dropdown with radio rows. It only reports the choice — wire value and
// onValueChange to whatever owns the theme (next-themes' theme / setTheme).
// For one on/off setting use Switch.

export type ThemeValue = "light" | "system" | "dark";

const THEMES = [
  { value: "light", label: "Light", Icon: Sun },
  { value: "system", label: "Match system", Icon: Monitor },
  { value: "dark", label: "Dark", Icon: Moon },
] as const;

export interface ThemeToggleProps {
  value: ThemeValue;
  onValueChange: (value: ThemeValue) => void;
  /** segmented：三段圖示，放設定頁。menu：一顆圖示按鈕，放 Top Bar 最右側。 */
  type?: "segmented" | "menu";
  /** menu 的選單要掛在哪個節點底下；預設是 document.body。 */
  container?: HTMLElement | null;
  className?: string;
}

function ThemeToggle({ value, onValueChange, type = "segmented", container, className }: ThemeToggleProps) {
  if (type === "segmented") {
    return (
      <Segmented
        aria-label="Theme"
        size="icon"
        className={className}
        value={value}
        onValueChange={(next) => onValueChange(next as ThemeValue)}
        options={THEMES.map(({ value, label, Icon }) => ({
          value,
          label: (
            <>
              <Icon aria-hidden />
              <span className="sr-only">{label}</span>
            </>
          ),
        }))}
      />
    );
  }

  const Current = THEMES.find((theme) => theme.value === value)?.Icon ?? Monitor;
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="secondary" size="icon" className={cn("size-9", className)} aria-label="Theme">
          <Current />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" container={container}>
        <DropdownMenuRadioGroup value={value} onValueChange={(next) => onValueChange(next as ThemeValue)}>
          {/* Figma 2718:293：選單列只有圓點和文字，圖示只出現在觸發按鈕上。 */}
          {THEMES.map(({ value, label }) => (
            <DropdownMenuRadioItem key={value} value={value}>
              {label}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export { ThemeToggle };
