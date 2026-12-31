export interface ColorTokenSpec {
  name: string;
  cssVar: string;
  light: string;
  dark: string;
  usage: string;
}

export const COLOR_TOKENS: readonly ColorTokenSpec[] = [
  {
    name: "Background",
    cssVar: "--background",
    light: "#FAF7F2",
    dark: "#15141C",
    usage: "Warm paper / quiet slate page canvas",
  },
  {
    name: "Surface",
    cssVar: "--surface",
    light: "#FFFFFF",
    dark: "#1F1D29",
    usage: "Primary cards, inputs, and content containers",
  },
  {
    name: "Surface subtle",
    cssVar: "--surface-subtle",
    light: "#F3EFE8",
    dark: "#262432",
    usage: "Muted containers, hover washes, and tab tracks",
  },
  {
    name: "Surface elevated",
    cssVar: "--surface-elevated",
    light: "#FFFFFF",
    dark: "#2B2838",
    usage: "Popovers, dropdowns, dialogs, and bottom sheets",
  },
  {
    name: "Border",
    cssVar: "--border",
    light: "#E7E1D8",
    dark: "#343142",
    usage: "Default hairlines, dividers, and card outlines",
  },
  {
    name: "Border strong",
    cssVar: "--border-strong",
    light: "#D5CEC3",
    dark: "#484457",
    usage: "Interactive hover borders and emphasized dividers",
  },
  {
    name: "Text primary",
    cssVar: "--text-primary",
    light: "#221F2E",
    dark: "#F2EFF7",
    usage: "Headings, primary body copy, and active labels",
  },
  {
    name: "Text secondary",
    cssVar: "--text-secondary",
    light: "#625D70",
    dark: "#B3AEC2",
    usage: "Supporting copy, descriptions, and inactive nav",
  },
  {
    name: "Text muted",
    cssVar: "--text-muted",
    light: "#898393",
    dark: "#898397",
    usage: "Timestamps, placeholders, and tertiary metadata",
  },
  {
    name: "Primary",
    cssVar: "--primary",
    light: "#3B3A7A",
    dark: "#B3B1F0",
    usage: "Indigo brand actions, active navigation, key links",
  },
  {
    name: "Primary hover",
    cssVar: "--primary-hover",
    light: "#302F68",
    dark: "#C4C2F5",
    usage: "Hover state for primary interactive elements",
  },
  {
    name: "Primary subtle",
    cssVar: "--primary-subtle",
    light: "#ECEBFA",
    dark: "#302E4C",
    usage: "Soft indigo fills for active nav pills and badges",
  },
  {
    name: "Accent",
    cssVar: "--accent",
    light: "#A4512F",
    dark: "#E59B78",
    usage: "Secondary terracotta highlights and editorial accents",
  },
  {
    name: "Accent subtle",
    cssVar: "--accent-subtle",
    light: "#F5EAE4",
    dark: "#3A2928",
    usage: "Warm terracotta soft backgrounds for domain tags",
  },
  {
    name: "Success",
    cssVar: "--success",
    light: "#2F6B4F",
    dark: "#7FC8A2",
    usage: "Completed commitments and on-track indicators",
  },
  {
    name: "Success subtle",
    cssVar: "--success-subtle",
    light: "#E8F2EB",
    dark: "#20372D",
    usage: "Soft green backgrounds for positive status badges",
  },
  {
    name: "Warning",
    cssVar: "--warning",
    light: "#855700",
    dark: "#E0B45C",
    usage: "Gentle attention / at-risk states without anxiety",
  },
  {
    name: "Warning subtle",
    cssVar: "--warning-subtle",
    light: "#F7F0DF",
    dark: "#3A3020",
    usage: "Soft amber backgrounds for attention indicators",
  },
  {
    name: "Danger",
    cssVar: "--danger",
    light: "#A23F3F",
    dark: "#E58A8A",
    usage: "Destructive actions and form validation errors only",
  },
  {
    name: "Danger subtle",
    cssVar: "--danger-subtle",
    light: "#F8EAEA",
    dark: "#3B252B",
    usage: "Soft error banners and destructive callouts",
  },
  {
    name: "Focus ring",
    cssVar: "--focus-ring",
    light: "#7774B9",
    dark: "#B3B1F0",
    usage: "Keyboard focus-visible outlines (WCAG 2.2 AA)",
  },
] as const;

export const TYPE_SCALE = [
  {
    token: "Display",
    className: "type-display",
    size: "36px",
    font: "Newsreader",
    use: "Rare introductory moments",
  },
  {
    token: "H1",
    className: "type-h1",
    size: "31px",
    font: "Newsreader",
    use: "Main page heading",
  },
  {
    token: "H2",
    className: "type-h2",
    size: "25px",
    font: "Newsreader",
    use: "Major section headings",
  },
  {
    token: "H3",
    className: "type-h3",
    size: "20px",
    font: "Newsreader",
    use: "Card and subsection headings",
  },
  {
    token: "Body large",
    className: "type-body-lg",
    size: "16px",
    font: "Figtree",
    use: "Important supporting text & form inputs",
  },
  {
    token: "Body",
    className: "type-body",
    size: "14px",
    font: "Figtree",
    use: "Standard interface text",
  },
  {
    token: "Caption",
    className: "type-caption",
    size: "13px",
    font: "Figtree",
    use: "Secondary metadata",
  },
] as const;

export const SPACING_SCALE = [4, 8, 12, 16, 20, 24, 32, 40, 48, 64] as const;

export const RADIUS_SCALE = [
  { name: "Small controls", value: "6px", cssVar: "--radius-control" },
  { name: "Inputs & buttons", value: "8px", cssVar: "--radius-input" },
  { name: "Cards", value: "12px", cssVar: "--radius-card" },
  { name: "Large panels", value: "16px", cssVar: "--radius-panel" },
  { name: "Bottom sheets", value: "20px", cssVar: "--radius-sheet" },
  { name: "Pills", value: "9999px", cssVar: "--radius-pill" },
] as const;

export const RESPONSIVE_BREAKPOINTS = [360, 375, 390, 430, 768, 1024, 1440] as const;
