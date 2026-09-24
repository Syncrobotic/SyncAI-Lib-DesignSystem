import {
  Accessibility,
  Grid3x3,
  Hash,
  Layers,
  Palette,
  Ruler,
  Sparkles,
  SquareStack,
  Type,
} from "lucide-react";

/* Foundations 的頁面清單。側邊欄與站台搜尋讀同一份。 */
export const FOUNDATION_PAGES = [
  { href: "/foundations/color", label: "Color", icon: Palette },
  { href: "/foundations/typography", label: "Typography", icon: Type },
  { href: "/foundations/spacing", label: "Spacing", icon: Ruler },
  { href: "/foundations/radius", label: "Radius", icon: SquareStack },
  { href: "/foundations/elevation", label: "Elevation", icon: Layers },
  { href: "/foundations/motion", label: "Motion", icon: Sparkles },
  { href: "/foundations/z-index", label: "Z-index", icon: Hash },
  { href: "/foundations/breakpoints", label: "Breakpoints", icon: Grid3x3 },
  { href: "/foundations/accessibility", label: "Accessibility", icon: Accessibility },
] as const;
