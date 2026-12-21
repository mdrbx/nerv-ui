export type CatalogCategory =
  | "foundation"
  | "inputs"
  | "display"
  | "overlays"
  | "telemetry"
  | "realtime"
  | "command"
  | "canon";

export interface CatalogPropDef {
  name: string;
  type: string;
  defaultVal?: string;
  description: string;
}

export interface CatalogItem {
  slug: string;
  name: string;
  registryName: string;
  category: CatalogCategory;
  importPath: string;
  badges: string[];
  description: string;
  usage: string;
  props: CatalogPropDef[];
}

export const CATALOG_CATEGORIES: { id: CatalogCategory; label: string; jp: string }[] = [
  { id: "foundation", label: "Foundation & GPU", jp: "基盤" },
  { id: "inputs", label: "Inputs & Forms", jp: "入力" },
  { id: "display", label: "Display & Nav", jp: "表示" },
  { id: "overlays", label: "Overlays & Portals", jp: "積層" },
  { id: "telemetry", label: "Telemetry & Charts", jp: "計器" },
  { id: "realtime", label: "Real-Time & Crisis", jp: "同期" },
  { id: "command", label: "3D, Flow & Exclusives", jp: "作戦" },
  { id: "canon", label: "Canon TV & Rebuild", jp: "新劇" },
];

export const CATALOG_ITEMS: CatalogItem[] = [
  // ===================== FOUNDATION & GPU (2) =====================
  {
    slug: "nerv-shell",
    name: "NervShell",
    registryName: "nerv-ui",
    category: "foundation",
    importPath: "@mdrbx/nerv-ui",
    badges: ["Core", "5 Themes", "Scoped CSS"],
    description:
      "Root theme, density, FX, SFX, and CSS scoping boundary (.nerv-shell). Isolates all component styles inside its subtree.",
    usage: `import { NervShell, Button } from "@mdrbx/nerv-ui";
import "@mdrbx/nerv-ui/styles.css";

export function App() {
  return (
    <NervShell defaultTheme="original" persistKey="my-app" grid scanlines fxShortcut>
      <Button variant="primary">ENGAGE SYSTEM</Button>
    </NervShell>
  );
}`,
    props: [
      { name: "theme / defaultTheme", type: '"original" | "modern" | "mono" | "wille" | "blueprint"', defaultVal: '"original"', description: "Active visual world theme." },
      { name: "density / defaultDensity", type: '"compact" | "normal" | "comfortable"', defaultVal: '"normal"', description: "Global spacing & control density scale." },
      { name: "fx / defaultFx", type: '"off" | "css" | "gpu"', defaultVal: "theme default", description: "Optical halation & post-processing mode." },
      { name: "sfx / defaultSfx", type: "boolean", defaultVal: "false", description: "Opt-in Web Audio API tactile cues." },
      { name: "persistKey", type: "string", description: "localStorage prefix + URL query hydration key." },
      { name: "fxShortcut", type: "boolean", defaultVal: "false", description: "Pressing P toggles optical FX outside text inputs." },
    ],
  },
  {
    slug: "nerv-post-layer",
    name: "NervPostLayer",
    registryName: "nerv-post",
    category: "foundation",
    importPath: "@mdrbx/nerv-ui/post",
    badges: ["WebGPU", "WebGL2", "Bloom"],
    description:
      "Automatic WebGPU (WGSL) -> WebGL2 (GLSL ES 3.00) -> Canvas 2D selective bloom, film grain, optical vignette, and CRT fringe overlay.",
    usage: `import { NervShell } from "@mdrbx/nerv-ui";
import { NervPostLayer } from "@mdrbx/nerv-ui/post";

export function App({ children }) {
  return (
    <NervShell defaultTheme="modern" defaultFx="gpu">
      <NervPostLayer onBackendReady={(b) => console.log("GPU:", b)} />
      {children}
    </NervShell>
  );
}`,
    props: [
      { name: "enabled", type: "boolean", defaultVal: 'fx === "gpu"', description: "Explicitly mount/unmount the GPU canvas." },
      { name: "bloomIntensity", type: "number", defaultVal: "theme profile", description: "Selective [data-bloom] glow multiplier (0..2)." },
      { name: "grainIntensity", type: "number", defaultVal: "theme profile", description: "Organic animated film grain amplitude (0..0.4)." },
      { name: "vignetteIntensity", type: "number", defaultVal: "theme profile", description: "Optical edge darkening strength (0..1.2)." },
      { name: "crtStrength", type: "number", defaultVal: "theme profile", description: "CRT scanline & chromatic micro-fringe strength." },
      { name: "preferBackend", type: '"auto" | "webgpu" | "webgl2" | "canvas2d"', defaultVal: '"auto"', description: "Override backend cascade selection." },
    ],
  },

  // ===================== INPUTS & FORMS (12) =====================
  {
    slug: "button",
    name: "Button",
    registryName: "nerv-button",
    category: "inputs",
    importPath: "@mdrbx/nerv-ui",
    badges: ["Core", "SFX"],
    description: "Tactile action button with 6 semantic variants, 3 sizes, loading spinner with aria-busy, and Web Audio cues.",
    usage: `<Button variant="primary">EXECUTE</Button>
<Button variant="danger" loading>ABORTING</Button>
<Button variant="nominal">SYNC READY</Button>`,
    props: [
      { name: "variant", type: '"primary" | "solid" | "outline" | "ghost" | "danger" | "nominal"', defaultVal: '"primary"', description: "Visual emphasis variant." },
      { name: "size", type: '"sm" | "md" | "lg"', defaultVal: '"md"', description: "Control height and padding." },
      { name: "loading", type: "boolean", defaultVal: "false", description: "Shows spinner and sets aria-busy & aria-disabled." },
      { name: "fullWidth", type: "boolean", defaultVal: "false", description: "Expands button to fill parent width." },
    ],
  },
  {
    slug: "input",
    name: "Input",
    registryName: "nerv-input",
    category: "inputs",
    importPath: "@mdrbx/nerv-ui",
    badges: ["Accessible", "Form"],
    description: "Accessible text field with native useId label association, CSS // prefix, validation state, and error readout.",
    usage: `<Input label="OPERATOR CALLSIGN" placeholder="KESTREL-04" hint="Uppercase ID" />`,
    props: [
      { name: "label", type: "string", description: "Native associated <label> text." },
      { name: "error", type: "string", description: "Error message with aria-invalid wiring." },
      { name: "hint", type: "string", description: "Secondary helper text." },
      { name: "size", type: '"sm" | "md" | "lg"', defaultVal: '"md"', description: "Input height scale." },
      { name: "clearable", type: "boolean", defaultVal: "false", description: "Shows a quick clear button when non-empty." },
    ],
  },
  {
    slug: "textarea",
    name: "Textarea",
    registryName: "nerv-textarea",
    category: "inputs",
    importPath: "@mdrbx/nerv-ui",
    badges: ["Accessible", "Form"],
    description: "Multi-line log and dossier input with optional live character counter and accessible validation states.",
    usage: `<Textarea label="MISSION BRIEFING" rows={3} maxLength={240} showCount />`,
    props: [
      { name: "label", type: "string", description: "Associated native label." },
      { name: "showCount", type: "boolean", defaultVal: "false", description: "Displays live character counter." },
      { name: "error", type: "string", description: "Validation error message." },
    ],
  },
  {
    slug: "checkbox",
    name: "Checkbox",
    registryName: "nerv-checkbox",
    category: "inputs",
    importPath: "@mdrbx/nerv-ui",
    badges: ["Base UI", "WCAG"],
    description: "Accessible tactical checkbox built on @base-ui/react/checkbox with indeterminate state and keyboard focus.",
    usage: `<Checkbox label="LOCK RESTRAINT PYLONS" defaultChecked />`,
    props: [
      { name: "checked / defaultChecked", type: "boolean", description: "Checked state." },
      { name: "indeterminate", type: "boolean", defaultVal: "false", description: "Mixed tri-state indicator." },
      { name: "onCheckedChange", type: "(checked: boolean) => void", description: "State callback." },
    ],
  },
  {
    slug: "switch",
    name: "Switch",
    registryName: "nerv-switch",
    category: "inputs",
    importPath: "@mdrbx/nerv-ui",
    badges: ["Base UI", "WCAG"],
    description: "Binary ON/OFF circuit toggle built on @base-ui/react/switch with sharp thumb slide and tone variants.",
    usage: `<Switch label="INTERNAL BATTERY OVERRIDE" defaultChecked />`,
    props: [
      { name: "checked / defaultChecked", type: "boolean", description: "Toggle state." },
      { name: "label", type: "ReactNode", description: "Visible accessible label." },
      { name: "onCheckedChange", type: "(checked: boolean) => void", description: "Change handler." },
    ],
  },
  {
    slug: "radio-group",
    name: "RadioGroup",
    registryName: "nerv-radio-group",
    category: "inputs",
    importPath: "@mdrbx/nerv-ui",
    badges: ["Base UI", "Keyboard"],
    description: "Arrow-key navigable radio group built on @base-ui/react/radio-group with horizontal and vertical layouts.",
    usage: `<RadioGroup label="POWER BUS" defaultValue="ext" options={[
  { value: "ext", label: "EXTERNAL UMBILICAL" },
  { value: "int", label: "INTERNAL BATTERY" },
]} />`,
    props: [
      { name: "options", type: "RadioOption[]", description: "List of { value, label, description?, disabled? }." },
      { name: "orientation", type: '"vertical" | "horizontal"', defaultVal: '"vertical"', description: "Layout axis." },
    ],
  },
  {
    slug: "slider",
    name: "Slider",
    registryName: "nerv-slider",
    category: "inputs",
    importPath: "@mdrbx/nerv-ui",
    badges: ["Base UI", "Telemetry"],
    description: "Precision numeric slider built on @base-ui/react/slider with tabular value readout and unit suffix.",
    usage: `<Slider label="NEURAL GAIN" value={74} min={0} max={100} unit="%" />`,
    props: [
      { name: "value / defaultValue", type: "number", description: "Current scalar value." },
      { name: "min / max / step", type: "number", defaultVal: "0 / 100 / 1", description: "Numeric bounds." },
      { name: "unit", type: "string", description: "Readout unit suffix." },
    ],
  },
  {
    slug: "segmented-control",
    name: "SegmentedControl",
    registryName: "nerv-segmented-control",
    category: "inputs",
    importPath: "@mdrbx/nerv-ui",
    badges: ["Base UI", "Radio"],
    description: "Sharp 0px inline mode switcher built on Base UI RadioGroup for themes, scenarios, and presets.",
    usage: `<SegmentedControl ariaLabel="Mode" defaultValue="a" options={[
  { value: "a", label: "HOLD" },
  { value: "b", label: "BREACH" },
]} />`,
    props: [
      { name: "options", type: "{ value: string; label: ReactNode }[]", description: "Selectable segments." },
      { name: "value / defaultValue", type: "string", description: "Selected segment key." },
      { name: "ariaLabel", type: "string", description: "Accessible group label." },
    ],
  },
  {
    slug: "toggle-group",
    name: "ToggleGroup",
    registryName: "nerv-toggle-group",
    category: "inputs",
    importPath: "@mdrbx/nerv-ui",
    badges: ["Base UI", "Multi-Select"],
    description: "Multi-select circuit button bank built on @base-ui/react/toggle-group for subsystem switches.",
    usage: `<ToggleGroup defaultValue={["a10"]} options={[
  { value: "a10", label: "A10 LINK" },
  { value: "lcl", label: "LCL PUMP" },
  { value: "arm", label: "ARMOR PLATES" },
]} />`,
    props: [
      { name: "options", type: "ToggleGroupOption[]", description: "Toggle buttons." },
      { name: "multiple", type: "boolean", defaultVal: "true", description: "Allow multiple active items." },
      { name: "value / defaultValue", type: "string[]", description: "Active values." },
    ],
  },
  {
    slug: "select",
    name: "Select",
    registryName: "nerv-select",
    category: "inputs",
    importPath: "@mdrbx/nerv-ui",
    badges: ["Base UI", "Portal"],
    description: "Keyboard-accessible dropdown selector built on @base-ui/react/select with theme-scoped NervPortalScope.",
    usage: `<Select label="ACTIVE UNIT" defaultValue="k04" options={[
  { value: "k04", label: "UNIT KESTREL-04" },
  { value: "v01", label: "UNIT VANGUARD-01" },
]} />`,
    props: [
      { name: "label", type: "string", description: "Field label." },
      { name: "options", type: "SelectOption[]", description: "Selectable list." },
      { name: "value / defaultValue", type: "string", description: "Selected value." },
    ],
  },
  {
    slug: "combobox",
    name: "Combobox",
    registryName: "nerv-combobox",
    category: "inputs",
    importPath: "@mdrbx/nerv-ui",
    badges: ["Base UI", "Multi-Chips"],
    description: "Filterable single or multi-select combobox with removable tactical chips and live query matching.",
    usage: `<Combobox label="SECTORS" multiple defaultValue={["s1"]} options={[
  { value: "s1", label: "SECTOR 01 · CENTRAL DOGMA" },
  { value: "s7", label: "SECTOR 07 · THERMAL DUCT" },
]} />`,
    props: [
      { name: "multiple", type: "boolean", defaultVal: "false", description: "Enable multi-select chip mode." },
      { name: "options", type: "ComboboxOption[]", description: "Searchable items." },
      { name: "placeholder", type: "string", description: "Input placeholder." },
    ],
  },
  {
    slug: "file-upload",
    name: "FileUpload",
    registryName: "nerv-file-upload",
    category: "inputs",
    importPath: "@mdrbx/nerv-ui",
    badges: ["Drag & Drop", "Accessible"],
    description: "Accessible drag-and-drop tactical file dropzone with accept/size validation and clearable file list.",
    usage: `<FileUpload label="MAGI PATTERN PAYLOAD" accept=".json,.log,.csv" multiple />`,
    props: [
      { name: "accept", type: "string", description: "MIME/extension filter." },
      { name: "maxSizeBytes", type: "number", description: "Maximum per-file size." },
      { name: "onFilesChange", type: "(files: File[]) => void", description: "Callback with selected files." },
    ],
  },

  // ===================== DISPLAY & NAVIGATION (11) =====================
  {
    slug: "card",
    name: "Card",
    registryName: "nerv-card",
    category: "display",
    importPath: "@mdrbx/nerv-ui",
    badges: ["5 Variants", "Bracketed"],
    description: "Structural tactical chassis supporting chassis, telemetry, monolith, vote, and episode variants with corner brackets.",
    usage: `<Card title="MAGI DIAGNOSTICS" subtitle="SECTOR 01" bracketed tone="nominal">
  Telemetry payload online.
</Card>`,
    props: [
      { name: "variant", type: '"chassis" | "telemetry" | "monolith" | "vote" | "episode"', defaultVal: '"chassis"', description: "Surface style." },
      { name: "bracketed", type: "boolean", defaultVal: "false", description: "Adds crisp CSS structural corner brackets." },
      { name: "tone", type: "NervTone", defaultVal: '"accent"', description: "Semantic accent color." },
    ],
  },
  {
    slug: "badge",
    name: "Badge",
    registryName: "nerv-badge",
    category: "display",
    importPath: "@mdrbx/nerv-ui",
    badges: ["Non-Color Glyphs", "Mono-Safe"],
    description: "Semantic status badge encoding state via deterministic glyphs (●, ▲, ■, ◆) so Mono & Blueprint remain unambiguous.",
    usage: `<Badge tone="nominal">NOMINAL</Badge>
<Badge tone="warning" variant="outline">DRIFT</Badge>
<Badge tone="alert" variant="solid">CRITICAL</Badge>`,
    props: [
      { name: "tone", type: "NervTone", defaultVal: '"accent"', description: "Semantic tone & matching shape glyph." },
      { name: "variant", type: '"solid" | "outline" | "subtle"', defaultVal: '"subtle"', description: "Fill weight." },
      { name: "showGlyph", type: "boolean", defaultVal: "true", description: "Include non-color status symbol." },
    ],
  },
  {
    slug: "accordion",
    name: "Accordion",
    registryName: "nerv-accordion",
    category: "display",
    importPath: "@mdrbx/nerv-ui",
    badges: ["Base UI", "Keyboard"],
    description: "Expandable technical sections built on @base-ui/react/accordion with optional section codes.",
    usage: `<Accordion defaultValue={["01"]} items={[
  { value: "01", code: "SEC-01", title: "LCL PRESSURE", content: "1.02 bar nominal." },
  { value: "02", code: "SEC-02", title: "A10 LINK", content: "Phase lock verified." },
]} />`,
    props: [
      { name: "items", type: "AccordionItemDef[]", description: "Section list." },
      { name: "multiple", type: "boolean", defaultVal: "false", description: "Allow multiple sections open simultaneously." },
    ],
  },
  {
    slug: "collapsible",
    name: "Collapsible",
    registryName: "nerv-collapsible",
    category: "display",
    importPath: "@mdrbx/nerv-ui",
    badges: ["Base UI"],
    description: "Single disclosure container built on @base-ui/react/collapsible for raw logs and diagnostic headers.",
    usage: `<Collapsible title="RAW DIAGNOSTIC STREAM" code="DBG-04" defaultOpen>
  0x7F4A // SYNC VERIFIED
</Collapsible>`,
    props: [
      { name: "title", type: "ReactNode", description: "Trigger heading." },
      { name: "code", type: "string", description: "Optional monospace prefix code." },
      { name: "defaultOpen", type: "boolean", defaultVal: "false", description: "Initial expanded state." },
    ],
  },
  {
    slug: "tabs",
    name: "Tabs",
    registryName: "nerv-tabs",
    category: "display",
    importPath: "@mdrbx/nerv-ui",
    badges: ["Base UI", "Arrow Nav"],
    description: "Keyboard-accessible tab deck built on @base-ui/react/tabs supporting badges and horizontal/vertical orientations.",
    usage: `<Tabs defaultValue="sync" items={[
  { value: "sync", label: "SYNC", content: "Phase convergence optimal." },
  { value: "power", label: "POWER", content: "External umbilical active." },
]} />`,
    props: [
      { name: "items", type: "TabItem[]", description: "Tabs with { value, label, badge?, content }." },
      { name: "defaultValue / value", type: "string", description: "Active tab key." },
    ],
  },
  {
    slug: "breadcrumb",
    name: "Breadcrumb",
    registryName: "nerv-breadcrumb",
    category: "display",
    importPath: "@mdrbx/nerv-ui",
    badges: ["Navigation", "ARIA"],
    description: "Hierarchical operational path bar using aria-current='page' and // technical separators.",
    usage: `<Breadcrumb items={[
  { label: "NERV HQ", href: "#" },
  { label: "CENTRAL DOGMA", href: "#" },
  { label: "TERMINAL 04" },
]} />`,
    props: [
      { name: "items", type: "BreadcrumbItem[]", description: "Ordered breadcrumb entries." },
      { name: "separator", type: "ReactNode", defaultVal: '"//"', description: "Delimiter glyph." },
    ],
  },
  {
    slug: "pagination",
    name: "Pagination",
    registryName: "nerv-pagination",
    category: "display",
    importPath: "@mdrbx/nerv-ui",
    badges: ["Navigation", "WCAG"],
    description: "Tabular page navigator with accessible prev/next controls and ellipsis compaction.",
    usage: `<Pagination page={3} totalPages={12} onPageChange={(p) => setPage(p)} />`,
    props: [
      { name: "page", type: "number", description: "1-indexed current page." },
      { name: "totalPages", type: "number", description: "Total page count." },
      { name: "onPageChange", type: "(page: number) => void", description: "Navigation callback." },
    ],
  },
  {
    slug: "stepper",
    name: "Stepper",
    registryName: "nerv-stepper",
    category: "display",
    importPath: "@mdrbx/nerv-ui",
    badges: ["Workflow", "Status"],
    description: "Ordered launch/deployment checklist stepper encoding completed, active, pending, and error milestones.",
    usage: `<Stepper steps={[
  { id: "1", label: "LCL FILL", status: "completed" },
  { id: "2", label: "A10 SYNC", status: "active" },
  { id: "3", label: "LAUNCH", status: "pending" },
]} />`,
    props: [
      { name: "steps", type: "StepItem[]", description: "Step sequence." },
      { name: "orientation", type: '"horizontal" | "vertical"', defaultVal: '"horizontal"', description: "Layout axis." },
    ],
  },
  {
    slug: "divider",
    name: "Divider",
    registryName: "nerv-divider",
    category: "display",
    importPath: "@mdrbx/nerv-ui",
    badges: ["Layout", "Structural"],
    description: "Hairline or dashed structural separator with optional centered label and horizontal/vertical orientation.",
    usage: `<Divider label="SECTION 04 // TELEMETRY" />
<Divider dashed />`,
    props: [
      { name: "label", type: "ReactNode", description: "Optional centered label." },
      { name: "dashed", type: "boolean", defaultVal: "false", description: "Use dashed line style." },
      { name: "orientation", type: '"horizontal" | "vertical"', defaultVal: '"horizontal"', description: "Divider axis." },
    ],
  },
  {
    slug: "skeleton",
    name: "Skeleton",
    registryName: "nerv-skeleton",
    category: "display",
    importPath: "@mdrbx/nerv-ui",
    badges: ["Loading", "Reduced-Motion"],
    description: "Sharp 0px telemetry loading placeholder honoring prefers-reduced-motion automatically.",
    usage: `<Skeleton height={22} width="65%" />
<Skeleton height={14} width="100%" />`,
    props: [
      { name: "width / height", type: "number | string", defaultVal: '"100%" / "1rem"', description: "Explicit placeholder dimensions." },
    ],
  },
  {
    slug: "emergency-banner",
    name: "EmergencyBanner",
    registryName: "nerv-emergency-banner",
    category: "display",
    importPath: "@mdrbx/nerv-ui",
    badges: ["Crisis", "Hazard Tape"],
    description: "High-priority alert ribbon with opposing hazard tapes, classification code, action slot, and dismiss button.",
    usage: `<EmergencyBanner tone="alert" code="CODE 601" title="PERIMETER BREACH" subtitle="Sector 07 sensors tripped." />`,
    props: [
      { name: "tone", type: '"alert" | "warning" | "info" | "nominal"', defaultVal: '"alert"', description: "Severity tone." },
      { name: "code", type: "string", description: "Short operational code badge." },
      { name: "onDismiss", type: "() => void", description: "Optional dismiss handler." },
    ],
  },

  // ===================== OVERLAYS & PORTALS (9) =====================
  {
    slug: "dialog",
    name: "Dialog",
    registryName: "nerv-dialog",
    category: "overlays",
    importPath: "@mdrbx/nerv-ui",
    badges: ["Base UI", "NervPortalScope"],
    description: "Modal command dialog built on @base-ui/react/dialog with full focus trapping and theme-scoped portal.",
    usage: `<Dialog trigger={<Button>OPEN DIALOG</Button>} title="MAGI OVERRIDE" code="SYS-09" hazardStripes>
  Confirm parameter update across all three MAGI nodes.
</Dialog>`,
    props: [
      { name: "trigger", type: "ReactNode", description: "Trigger element (rendered safely via Base UI render prop)." },
      { name: "title / description", type: "ReactNode", description: "Accessible dialog heading and summary." },
      { name: "hazardStripes", type: "boolean", defaultVal: "false", description: "Add top/bottom hazard bands." },
    ],
  },
  {
    slug: "alert-dialog",
    name: "AlertDialog",
    registryName: "nerv-alert-dialog",
    category: "overlays",
    importPath: "@mdrbx/nerv-ui",
    badges: ["Base UI", "Destructive"],
    description: "Blocking confirmation modal for irreversible actions built on @base-ui/react/alert-dialog.",
    usage: `<AlertDialog
  trigger={<Button variant="danger">EJECT PLUG</Button>}
  title="CONFIRM ENTRY PLUG EJECTION"
  description="This action disconnects umbilical telemetry immediately."
/>`,
    props: [
      { name: "confirmLabel / cancelLabel", type: "string", description: "Action button labels." },
      { name: "onConfirm / onCancel", type: "() => void", description: "Decision callbacks." },
    ],
  },
  {
    slug: "drawer",
    name: "Drawer",
    registryName: "nerv-drawer",
    category: "overlays",
    importPath: "@mdrbx/nerv-ui",
    badges: ["Base UI", "Slide Bay"],
    description: "Slide-in tactical bay anchored to right, left, or bottom viewport edges with modal focus trapping.",
    usage: `<Drawer side="right" trigger={<Button variant="outline">OPEN INSPECTOR</Button>} title="SECTOR INSPECTOR">
  Live diagnostic details.
</Drawer>`,
    props: [
      { name: "side", type: '"right" | "left" | "bottom"', defaultVal: '"right"', description: "Drawer dock edge." },
      { name: "title", type: "ReactNode", description: "Accessible bay heading." },
    ],
  },
  {
    slug: "popover",
    name: "Popover",
    registryName: "nerv-popover",
    category: "overlays",
    importPath: "@mdrbx/nerv-ui",
    badges: ["Base UI", "Anchored"],
    description: "Anchored floating panel built on @base-ui/react/popover for inline filters and metadata cards.",
    usage: `<Popover trigger={<Button variant="ghost">INSPECT NODE</Button>} title="MELCHIOR-01">
  Latency 3.2 ms · Quorum OK.
</Popover>`,
    props: [
      { name: "side / align", type: "Positioner alignment", defaultVal: '"bottom" / "start"', description: "Anchor geometry." },
    ],
  },
  {
    slug: "tooltip",
    name: "Tooltip",
    registryName: "nerv-tooltip",
    category: "overlays",
    importPath: "@mdrbx/nerv-ui",
    badges: ["Base UI", "Keyboard"],
    description: "Accessible hover & keyboard focus tooltip built on @base-ui/react/tooltip with shared NervTooltipProvider.",
    usage: `<Tooltip content="Toggles optical halation (Shortcut: P)">
  <Button variant="ghost">HOVER ME</Button>
</Tooltip>`,
    props: [
      { name: "content", type: "ReactNode", description: "Tooltip label." },
      { name: "side", type: '"top" | "bottom" | "left" | "right"', defaultVal: '"top"', description: "Placement side." },
    ],
  },
  {
    slug: "dropdown-menu",
    name: "DropdownMenu",
    registryName: "nerv-dropdown-menu",
    category: "overlays",
    importPath: "@mdrbx/nerv-ui",
    badges: ["Base UI", "Shortcuts"],
    description: "Keyboard-navigable action menu built on @base-ui/react/menu with shortcuts, separators, and alert items.",
    usage: `<DropdownMenu trigger={<Button>ACTIONS</Button>} items={[
  { id: "1", label: "Recalibrate A10", shortcut: "R" },
  { id: "2", label: "Purge LCL", tone: "alert", separatorBefore: true },
]} />`,
    props: [
      { name: "items", type: "DropdownMenuItem[]", description: "Menu commands." },
      { name: "trigger", type: "ReactNode", description: "Menu opener button." },
    ],
  },
  {
    slug: "toast",
    name: "Toast",
    registryName: "nerv-toast",
    category: "overlays",
    importPath: "@mdrbx/nerv-ui",
    badges: ["Base UI", "Live Region"],
    description: "Non-blocking live-region toast notifications powered by NervToastProvider and useNervToast().",
    usage: `const toast = useNervToast();
toast.add({ title: "SYNC LOCKED", description: "Phase error < 2.0°", tone: "nominal" });`,
    props: [
      { name: "title / description", type: "ReactNode", description: "Notification body." },
      { name: "tone", type: "NervTone", defaultVal: '"accent"', description: "Left rail & badge tone." },
    ],
  },
  {
    slug: "command-palette",
    name: "CommandPalette",
    registryName: "nerv-command-palette",
    category: "overlays",
    importPath: "@mdrbx/nerv-ui",
    badges: ["⌘K / Ctrl+K", "Searchable"],
    description: "Global keyboard command launcher with live fuzzy filtering, grouped actions, and shortcut hints.",
    usage: `<CommandPalette open={open} onOpenChange={setOpen} items={[
  { id: "sync", group: "OPS", label: "Realign A10 Phase", onSelect: () => {} },
]} />`,
    props: [
      { name: "items", type: "CommandItem[]", description: "Grouped searchable commands." },
      { name: "open / onOpenChange", type: "boolean / fn", description: "Controlled visibility (also binds ⌘K)." },
    ],
  },
  {
    slug: "classified-overlay",
    name: "ClassifiedOverlay",
    registryName: "nerv-classified-overlay",
    category: "overlays",
    importPath: "@mdrbx/nerv-ui",
    badges: ["inert", "Security"],
    description: "Clearance redaction veil that applies native HTML inert to concealed content so screen readers and Tab cannot leak it.",
    usage: `<ClassifiedOverlay locked={locked} classification="TOP SECRET // LEVEL 04" onUnlock={() => setLocked(false)}>
  Decrypted MAGI source notes.
</ClassifiedOverlay>`,
    props: [
      { name: "locked", type: "boolean", defaultVal: "true", description: "Engages redaction + inert focus lock." },
      { name: "classification", type: "string", defaultVal: '"TOP SECRET // MAGI-01"', description: "Classification label printed on the lock plate." },
      { name: "onUnlock", type: "() => void", description: "Callback fired when operator unlocks." },
    ],
  },

  // ===================== TELEMETRY & CHARTS (15) =====================
  {
    slug: "stat-tile",
    name: "StatTile",
    registryName: "nerv-stat-tile",
    category: "telemetry",
    importPath: "@mdrbx/nerv-ui",
    badges: ["KPI", "Sparkline"],
    description: "Compact tabular-nums KPI readout tile with Japanese sublabel, delta indicator, caption, and SVG sparkline.",
    usage: `<StatTile label="SYNCHRO RATIO" jpLabel="同調率" value="73.4" unit="%" delta="+2.1%" sparkline={[62, 66, 70, 73.4]} />`,
    props: [
      { name: "label / jpLabel", type: "string", description: "Primary label & Japanese secondary plate." },
      { name: "value / unit / delta", type: "string", description: "Tabular numeric readout." },
      { name: "sparkline", type: "number[]", description: "Optional mini trend vector." },
    ],
  },
  {
    slug: "status-plate",
    name: "StatusPlate",
    registryName: "nerv-status-plate",
    category: "telemetry",
    importPath: "@mdrbx/nerv-ui",
    badges: ["aria-live", "Broadcast"],
    description: "Broadcast-inspired live-region state indicator plate that announces state changes politely and fills on alert.",
    usage: `<StatusPlate label="IN PHASE" jpLabel="同期" tone="nominal" />
<StatusPlate label="PATTERN BLUE" jpLabel="警戒" tone="alert" blink />`,
    props: [
      { name: "label / jpLabel", type: "string", description: "Status label." },
      { name: "tone", type: "NervTone", defaultVal: '"nominal"', description: "Semantic tone." },
      { name: "blink", type: "boolean", defaultVal: "false", description: "Beat-locked pulse on critical state." },
    ],
  },
  {
    slug: "progress",
    name: "Progress",
    registryName: "nerv-progress",
    category: "telemetry",
    importPath: "@mdrbx/nerv-ui",
    badges: ["Base UI", "Segmented"],
    description: "Determinate or indeterminate segmented progress bar built on @base-ui/react/progress.",
    usage: `<Progress label="LCL PRESSURIZATION" value={76} tone="nominal" segmented />`,
    props: [
      { name: "value", type: "number | null", description: "0..100 value or null for indeterminate." },
      { name: "segmented", type: "boolean", defaultVal: "true", description: "Renders discrete industrial bars." },
    ],
  },
  {
    slug: "meter",
    name: "Meter",
    registryName: "nerv-meter",
    category: "telemetry",
    importPath: "@mdrbx/nerv-ui",
    badges: ["Base UI", "Thresholds"],
    description: "Scalar telemetry meter built on @base-ui/react/meter with automatic low/high/optimum zone coloring.",
    usage: `<Meter label="CORE TEMPERATURE" value={82} low={40} high={75} optimum={35} unit="°C" />`,
    props: [
      { name: "value", type: "number", description: "Current scalar measurement." },
      { name: "low / high / optimum", type: "number", description: "HTML meter threshold bands." },
    ],
  },
  {
    slug: "level-bars",
    name: "LevelBars",
    registryName: "nerv-level-bars",
    category: "telemetry",
    importPath: "@mdrbx/nerv-ui",
    badges: ["Multi-Channel", "Threshold"],
    description: "Vertical segmented multi-channel telemetry bars with a horizontal threshold alert hairline.",
    usage: `<LevelBars title="SHIELD INTEGRITY" threshold={55} channels={[
  { id: "a", label: "CRAN", value: 91 },
  { id: "b", label: "PYL", value: 44 },
  { id: "c", label: "CORE", value: 68 },
]} />`,
    props: [
      { name: "channels", type: "LevelBarChannel[]", description: "Channel readings." },
      { name: "threshold", type: "number", description: "Horizontal warning hairline." },
    ],
  },
  {
    slug: "phase-status-stack",
    name: "PhaseStatusStack",
    registryName: "nerv-phase-status-stack",
    category: "telemetry",
    importPath: "@mdrbx/nerv-ui",
    badges: ["Telemetry", "Rows"],
    description: "Horizontal segmented phase monitor rows with centerline marker and per-row status readouts.",
    usage: `<PhaseStatusStack title="A10 PHASE LOCK" phases={[
  { id: "1", label: "SYNAPSE-A", status: "nominal", value: 94, readout: "LOCKED" },
  { id: "2", label: "SYNAPSE-B", status: "warning", value: 61, readout: "DRIFT" },
]} />`,
    props: [
      { name: "phases", type: "PhaseStatusItem[]", description: "Rows with label, value, status, readout." },
      { name: "showCenterline", type: "boolean", defaultVal: "true", description: "Draws 50% reference line." },
    ],
  },
  {
    slug: "gradient-status-bar",
    name: "GradientStatusBar",
    registryName: "nerv-gradient-status-bar",
    category: "telemetry",
    importPath: "@mdrbx/nerv-ui",
    badges: ["Spectrum", "Pointer"],
    description: "Multi-zone tactical spectrum bar with a live pointer needle across nominal, caution, and danger zones.",
    usage: `<GradientStatusBar label="CONTAMINATION RISK" value={68} unit="%" />`,
    props: [
      { name: "value", type: "number", description: "Pointer position (0..100)." },
      { name: "zones", type: "GradientZone[]", description: "Custom zone weights and tones." },
    ],
  },
  {
    slug: "bar-chart",
    name: "BarChart",
    registryName: "nerv-bar-chart",
    category: "telemetry",
    importPath: "@mdrbx/nerv-ui",
    badges: ["Theme-Morphing", "SVG"],
    description: "Theme-morphing chart: renders the iconic 1995 cel-mint energy plate in Original, and crisp hairline FUI in all other themes.",
    usage: `<BarChart title="CORE OUTPUT" threshold={80} unit=" MW" data={[
  { label: "01H", value: 52 },
  { label: "06H", value: 78 },
  { label: "12H", value: 91 },
]} />`,
    props: [
      { name: "data", type: "BarChartDatum[]", description: "Labeled bar points." },
      { name: "threshold", type: "number", description: "Triggers alert highlight above threshold." },
    ],
  },
  {
    slug: "line-chart",
    name: "LineChart",
    registryName: "nerv-line-chart",
    category: "telemetry",
    importPath: "@mdrbx/nerv-ui",
    badges: ["Signed Ruler", "Limit Boxes"],
    description: "Multi-series vector line chart with signed vertical rulers and broadcast alarm boxes on limit-breaching samples.",
    usage: `<LineChart title="PHASE TRACE" labels={["T0","T1","T2","T3"]} min={-30} max={30} threshold={20} series={[
  { id: "a", label: "LINK-01", values: [-8, 12, 24, 6], tone: "accent" },
]} />`,
    props: [
      { name: "series", type: "LineChartSeries[]", description: "Line series array." },
      { name: "threshold", type: "number", description: "Symmetrical ±limit triggering peak alarm boxes." },
    ],
  },
  {
    slug: "area-chart",
    name: "AreaChart",
    registryName: "nerv-area-chart",
    category: "telemetry",
    importPath: "@mdrbx/nerv-ui",
    badges: ["Interactive", "Ranges"],
    description: "Interactive stacked or overlapping area chart with smooth/linear curve toggle, hover crosshair, and range switcher.",
    usage: `<AreaChart title="POWER DRAW" stacked labels={["D1","D2","D3","D4","D5"]} series={[
  { id: "ext", label: "EXTERNAL", values: [42, 55, 61, 70, 79], tone: "accent" },
  { id: "int", label: "INTERNAL", values: [14, 18, 22, 19, 25], tone: "info" },
]} />`,
    props: [
      { name: "stacked", type: "boolean", defaultVal: "false", description: "Stack areas cumulatively." },
      { name: "ranges", type: "AreaChartRange[]", description: "Optional trailing window switcher." },
    ],
  },
  {
    slug: "gauge",
    name: "Gauge",
    registryName: "nerv-gauge",
    category: "telemetry",
    importPath: "@mdrbx/nerv-ui",
    badges: ["Instrument", "SVG"],
    description: "Token-driven radial instrument gauge supporting needle and arc variants with threshold alarm bands.",
    usage: `<Gauge label="SYNC LOAD" value={76} unit="%" threshold={85} />`,
    props: [
      { name: "value", type: "number", description: "Current reading." },
      { name: "variant", type: '"needle" | "arc"', defaultVal: '"needle"', description: "Dial rendering mode." },
      { name: "threshold", type: "number", description: "Alert threshold marker." },
    ],
  },
  {
    slug: "pie-chart",
    name: "PieChart",
    registryName: "nerv-pie-chart",
    category: "telemetry",
    importPath: "@mdrbx/nerv-ui",
    badges: ["Interactive", "Keyboard"],
    description: "Interactive donut or pie vector readout with keyboard-focusable slices and tabular legend.",
    usage: `<PieChart title="POWER MIX" variant="donut" unit="%" slices={[
  { id: "ext", label: "UMBILICAL", value: 64, tone: "accent" },
  { id: "int", label: "BATTERY", value: 36, tone: "info" },
]} />`,
    props: [
      { name: "slices", type: "PieSlice[]", description: "Data slices." },
      { name: "variant", type: '"donut" | "pie"', defaultVal: '"donut"', description: "Ring or full pie geometry." },
    ],
  },
  {
    slug: "seven-segment",
    name: "SevenSegment",
    registryName: "nerv-seven-segment",
    category: "telemetry",
    importPath: "@mdrbx/nerv-ui",
    badges: ["Vector SVG", "Halation"],
    description: "Crisp beveled SVG 7-segment numeric display with unlit ghost segments and theme-aware phosphor glow.",
    usage: `<SevenSegment value="04:59.82" height={52} tone="accent" />`,
    props: [
      { name: "value", type: "string", description: "Digits 0-9, ':', '.', '-', or space." },
      { name: "height", type: "number", defaultVal: "48", description: "Digit height in px." },
    ],
  },
  {
    slug: "countdown",
    name: "Countdown",
    registryName: "nerv-countdown",
    category: "telemetry",
    importPath: "@mdrbx/nerv-ui",
    badges: ["Shared Clock", "Power Modes"],
    description: "Shared-clock rAF 7-segment operational countdown with INTERNAL/EXTERNAL power toggle and tempo controls.",
    usage: `<Countdown initialSeconds={300} />`,
    props: [
      { name: "initialSeconds", type: "number", defaultVal: "300", description: "Starting countdown seconds." },
      { name: "defaultPowerSource", type: '"internal" | "external"', defaultVal: '"internal"', description: "Power source indicator." },
    ],
  },
  {
    slug: "data-grid",
    name: "DataGrid",
    registryName: "nerv-data-grid",
    category: "telemetry",
    importPath: "@mdrbx/nerv-ui",
    badges: ["aria-sort", "Virtualized"],
    description: "Accessible sortable, searchable, selectable, and windowed-virtualized telemetry table with row status rails.",
    usage: `<DataGrid title="SECTOR MATRIX" searchable selectable rows={rows} columns={columns} />`,
    props: [
      { name: "columns / rows", type: "DataGridColumn<T>[] / T[]", description: "Table schema and records." },
      { name: "searchable / selectable", type: "boolean", description: "Enable live filter input and row checkboxes." },
      { name: "getRowStatus", type: "(row: T) => DataGridRowStatus", description: "Color-codes row status rails." },
    ],
  },

  // ===================== REAL-TIME & CRISIS (10) =====================
  {
    slug: "sync-block",
    name: "SyncBlock",
    registryName: "nerv-sync-block",
    category: "realtime",
    importPath: "@mdrbx/nerv-ui",
    badges: ["Composite", "60fps Physics"],
    description: "Flagship synchronization dashboard uniting SyncModel physics, PhasePlot, 60 fps Canvas Scope, and OffsetStrips.",
    usage: `<SyncBlock scenario="drift" channelCount={6} />`,
    props: [
      { name: "scenario", type: '"locked" | "drift" | "perturbation" | "berserk" | "paused"', defaultVal: '"drift"', description: "Physics scenario." },
      { name: "channelCount", type: "number", defaultVal: "6", description: "Number of tracked neural channels." },
    ],
  },
  {
    slug: "phase-plot",
    name: "PhasePlot",
    registryName: "nerv-phase-plot",
    category: "realtime",
    importPath: "@mdrbx/nerv-ui",
    badges: ["SyncModel", "SVG"],
    description: "Phase convergence diagram plotting channel leads bending onto signed phase offsets against ±limit corridors.",
    usage: `<SyncProvider scenario="drift"><PhasePlot /></SyncProvider>`,
    props: [
      { name: "height", type: "number", defaultVal: "220", description: "Plot height in pixels." },
    ],
  },
  {
    slug: "scope",
    name: "Scope",
    registryName: "nerv-scope",
    category: "realtime",
    importPath: "@mdrbx/nerv-ui",
    badges: ["Canvas 60fps", "SyncModel"],
    description: "Reference-triggered 60 fps Canvas oscilloscope reading live channel waveforms directly from SyncProvider.",
    usage: `<SyncProvider scenario="locked"><Scope height={180} /></SyncProvider>`,
    props: [
      { name: "height", type: "number", defaultVal: "180", description: "Oscilloscope canvas height." },
    ],
  },
  {
    slug: "offset-strips",
    name: "OffsetStrips",
    registryName: "nerv-offset-strips",
    category: "realtime",
    importPath: "@mdrbx/nerv-ui",
    badges: ["History", "SyncModel"],
    description: "Per-channel trailing phase-offset spark strips plotted against safe tolerance corridors.",
    usage: `<SyncProvider scenario="drift"><OffsetStrips /></SyncProvider>`,
    props: [
      { name: "className", type: "string", description: "Optional container class." },
    ],
  },
  {
    slug: "waveform",
    name: "Waveform",
    registryName: "nerv-waveform",
    category: "realtime",
    importPath: "@mdrbx/nerv-ui",
    badges: ["Canvas 60fps", "3D Harmonics"],
    description: "Multi-strand 3D spectral harmonic ribbon oscilloscope with phase-locked vertical cross-section ellipses, counter-phase crimson echo bundle, 3x4 '+' fiducials, -5..+5 axis calibration, hover perturbation, and click impulses.",
    usage: `<Waveform phaseOffsetDeg={18} height={300} />`,
    props: [
      { name: "phaseOffsetDeg", type: "number", defaultVal: "18", description: "Phase angle Δφ in degrees driving ribbon spread & echo shear (-180..180)." },
      { name: "strands", type: "number", defaultVal: "8", description: "Number of chromatic strands in the primary blue→violet→orange→red ribbon." },
      { name: "echoStrands", type: "number", defaultVal: "7", description: "Number of background counter-phase crimson echo strands." },
      { name: "showEllipses", type: "boolean", defaultVal: "true", description: "Render phase-locked vertical 3D cross-section ellipses linking ribbon edges." },
      { name: "interactive", type: "boolean", defaultVal: "true", description: "Enable cursor hover caliper/perturbation and click resonance impulses." },
      { name: "height", type: "number", defaultVal: "290", description: "Canvas viewport height in px." },
    ],
  },
  {
    slug: "hex-field",
    name: "HexField",
    registryName: "nerv-hex-field",
    category: "realtime",
    importPath: "@mdrbx/nerv-ui",
    badges: ["Interactive Canvas", "A.T. Field"],
    description: "High-DPI hexagonal A.T. Field monitor with amber hazard chevron framing, progressive blue→emerald gradient, persistent hover wake trails, organic multi-octave Berserk contamination spread, and tactical HUD placards.",
    usage: `<HexField mode="holding" strength={84} height={310} />`,
    props: [
      { name: "mode", type: '"holding" | "neutralizing" | "breaching" | "spreading" | "background"', defaultVal: '"holding"', description: "Barrier state or organic Berserk spreading mode." },
      { name: "strength", type: "number", defaultVal: "78", description: "Barrier integrity percentage." },
      { name: "showFrame", type: "boolean", defaultVal: "true", description: "Show top/bottom amber hazard chevron bars with centered Kanji banner." },
      { name: "sectors", type: "HexFieldSectorCallout[]", description: "Left-side sector callout placards in spreading/breaching modes." },
    ],
  },
  {
    slug: "connectors",
    name: "Connectors",
    registryName: "nerv-connectors",
    category: "realtime",
    importPath: "@mdrbx/nerv-ui",
    badges: ["95 Plates", "BORDER-LINE", "Beat-Synced"],
    description:
      "Full Evangelion A10 neural synapse schematic (95 interactive slanted plates across E, F, K, KS, G/H banks, double herringbone spine, 2x2 relay blocks, binary bus addresses, and ABSOLUTE-LINE / BORDER-LINE barrier) with optional compact strip layout.",
    usage: `<Connectors sequence="seating" />`,
    props: [
      { name: "layout", type: '"schematic" | "strip"', defaultVal: '"schematic"', description: "Full 95-plate A10 neural schematic or compact horizontal chevron strip." },
      { name: "sequence", type: '"seating" | "locked" | "severing" | "idle"', defaultVal: '"seating"', description: "Beat-synchronized seating or severing sequence." },
      { name: "seatedCount", type: "number", description: "Controlled number of seated connectors (0..95 in schematic mode)." },
      { name: "scrolling", type: "boolean", defaultVal: "true", description: "Animate frontier cascade and bus signal pulses." },
      { name: "height", type: "number | string", description: "Optional explicit viewport height (defaults to responsive 2:1 aspect)." },
      { name: "onColumnToggle", type: "(index: number, nextState: ConnectorCellState) => void", description: "Callback fired when any connector plate is clicked or toggled via keyboard." },
    ],
  },
  {
    slug: "emergency-hex",
    name: "EmergencyHex",
    registryName: "nerv-emergency-hex",
    category: "realtime",
    importPath: "@mdrbx/nerv-ui",
    badges: ["Vector Hex", "Crisis"],
    description: "Flat-top hexagonal warning cell displaying ▲, bold English status, Japanese subtitle, and ▼.",
    usage: `<EmergencyHex label="EMERGENCY" jpLabel="緊急事態" tone="alert" lit size={132} />`,
    props: [
      { name: "label / jpLabel", type: "string", description: "Primary & Japanese warning labels." },
      { name: "tone", type: '"alert" | "warning" | "accent" | "nominal"', defaultVal: '"alert"', description: "Cell color tone." },
      { name: "lit", type: "boolean", defaultVal: "true", description: "Illuminated state." },
    ],
  },
  {
    slug: "emergency-takeover",
    name: "EmergencyTakeover",
    registryName: "nerv-emergency-takeover",
    category: "realtime",
    importPath: "@mdrbx/nerv-ui",
    badges: ["Portal", "data-bloom-cover"],
    description: "Full-viewport or contained honeycomb alarm wall with organic anime scatter ignition (or radial / diagonal sweeps), phosphor ignite snap, irregular cluster flicker, Escape dismissal, and bloom cover isolation.",
    usage: `<EmergencyTakeover open={open} pattern="scatter" onDismiss={() => setOpen(false)} />`,
    props: [
      { name: "open", type: "boolean", description: "Displays the takeover overlay." },
      { name: "pattern", type: '"scatter" | "radial" | "diagonal"', defaultVal: '"scatter"', description: "Organic anime burst scatter, radial expansion, or diagonal sweep." },
      { name: "showBanner", type: "boolean", defaultVal: "true", description: "Show central command banner & hazard bars over the honeycomb." },
      { name: "contained", type: "boolean", defaultVal: "false", description: "Render inline inside a card instead of full viewport." },
      { name: "onDismiss", type: "() => void", description: "Called on Escape or dismiss click." },
    ],
  },
  {
    slug: "alert-flash",
    name: "AlertFlash",
    registryName: "nerv-alert-flash",
    category: "realtime",
    importPath: "@mdrbx/nerv-ui",
    badges: ["WCAG ≤ 3 Hz", "Marquee"],
    description: "Kinetic alarm marquee band framed by opposing hazard stripes with code-enforced WCAG 2.3.1 <= 3 Hz strobe clamp.",
    usage: `<AlertFlash word="PATTERN BLUE" jpPlate="警戒警報" rateHz={1} />`,
    props: [
      { name: "word / jpPlate", type: "string", description: "Marquee headline & Japanese stamp." },
      { name: "rateHz", type: "number", defaultVal: "1", description: "Flash frequency (hard-clamped <= 3 Hz)." },
    ],
  },

  // ===================== 3D, FLOW & SIGNATURE EXCLUSIVES (12) =====================
  {
    slug: "topo-map",
    name: "TopoMap",
    registryName: "nerv-topo-map",
    category: "command",
    importPath: "@mdrbx/nerv-ui/3d",
    badges: ["Three.js", "Marching Squares"],
    description: "Interactive 3D topographic wireframe + marching-squares isolines + 3D target beacons with orbit/zoom and 5-theme live material reskinning.",
    usage: `import { TopoMap } from "@mdrbx/nerv-ui/3d";

<TopoMap preset="geofront" height={360} />`,
    props: [
      { name: "preset", type: '"geofront" | "caldera" | "ridge"', defaultVal: '"geofront"', description: "Procedural terrain heightfield." },
      { name: "height", type: "number", defaultVal: "360", description: "Viewport height in pixels." },
    ],
  },
  {
    slug: "system-map",
    name: "SystemMap",
    registryName: "nerv-system-map",
    category: "command",
    importPath: "@mdrbx/nerv-ui",
    badges: ["MAGI Triad", "Agent Fleet"],
    description: "Dual-mode interactive consensus screen: iconic 3-slab MAGI Triad voting AND multi-group cluster / AI agent fleet topology.",
    usage: `<SystemMap mode="triad" interactive />
<SystemMap mode="fleet" />`,
    props: [
      { name: "mode", type: '"triad" | "fleet"', defaultVal: '"triad"', description: "Switch between MAGI Triad and Fleet map." },
      { name: "triadNodes / fleetNodes", type: "TriadNode[] / FleetNode[]", description: "Custom node state data." },
    ],
  },
  {
    slug: "logic-flow",
    name: "LogicFlow",
    registryName: "nerv-logic-flow",
    category: "command",
    importPath: "@mdrbx/nerv-ui/flow",
    badges: ["@xyflow/react", "Intrusion"],
    description: "Pannable, zoomable React Flow register-stack topology diagram with interactive stepped red intrusion cascade.",
    usage: `import { LogicFlow } from "@mdrbx/nerv-ui/flow";

<LogicFlow height={320} />`,
    props: [
      { name: "height", type: "number", defaultVal: "320", description: "Canvas height in pixels." },
    ],
  },
  {
    slug: "surveillance-wall",
    name: "SurveillanceWall",
    registryName: "nerv-surveillance-wall",
    category: "command",
    importPath: "@mdrbx/nerv-ui",
    badges: ["Canvas Feeds", "Exclusive"],
    description: "Multi-camera tactical intercept wall synthesizing live procedural radar/noise feeds with click-to-focus fullscreen toggle.",
    usage: `<SurveillanceWall columns={2} feeds={[
  { id: "CAM-01", label: "CENTRAL DOGMA", status: "active" },
  { id: "CAM-02", label: "PYLON BAY", status: "warning" },
]} />`,
    props: [
      { name: "feeds", type: "SurveillanceFeed[]", description: "Camera feed definitions." },
      { name: "columns", type: "number", defaultVal: "2", description: "Grid columns." },
    ],
  },
  {
    slug: "monitor-overlay",
    name: "MonitorOverlay",
    registryName: "nerv-monitor-overlay",
    category: "command",
    importPath: "@mdrbx/nerv-ui",
    badges: ["Optical HUD", "Exclusive"],
    description: "Non-intrusive optical framing rails, corner brackets, labels, and slow sweep line layered over any container.",
    usage: `<div style={{ position: "relative", height: 180 }}>
  <MonitorOverlay label="OPTICAL FEED 04" secondaryLabel="LOCKED" />
</div>`,
    props: [
      { name: "label / secondaryLabel", type: "string", description: "Corner HUD readouts." },
      { name: "opacity", type: "number", defaultVal: "0.7", description: "Overlay opacity." },
    ],
  },
  {
    slug: "targeting-reticle",
    name: "TargetingReticle",
    registryName: "nerv-targeting-reticle",
    category: "command",
    importPath: "@mdrbx/nerv-ui",
    badges: ["Interactive", "Exclusive"],
    description: "Pointer-tracking optical crosshair computing live azimuth, elevation, slant range, and click-to-lock engagement.",
    usage: `<TargetingReticle height={220} />`,
    props: [
      { name: "height", type: "number", defaultVal: "220", description: "Reticle stage height." },
      { name: "onLockChange", type: "(locked: boolean, coords) => void", description: "Target lock event." },
    ],
  },
  {
    slug: "terminal-console",
    name: "TerminalConsole",
    registryName: "nerv-terminal-console",
    category: "command",
    importPath: "@mdrbx/nerv-ui",
    badges: ["REPL", "History"],
    description: "Interactive command terminal with Up/Down history, built-in diagnostic commands, and custom command handler hook.",
    usage: `<TerminalConsole maxHeight={200} />`,
    props: [
      { name: "onCommand", type: "(cmd: string) => string | string[]", description: "Custom REPL command evaluator." },
      { name: "maxHeight", type: "number", defaultVal: "240", description: "Scrollable output max height." },
    ],
  },
  {
    slug: "title-screen",
    name: "TitleScreen",
    registryName: "nerv-title-screen",
    category: "command",
    importPath: "@mdrbx/nerv-ui",
    badges: ["Matisse-EB", "4:3 / 16:9 / 21:9"],
    description: "Ceremonial Matisse-EB title-card stage with mechanical horizontal compression (~78%X), collision-proof CSS Grid zones, multi-aspect scaling (4:3, 16:9, 21:9, 1:1), and 9-anchor freeform mode.",
    usage: `<TitleScreen
  template="finale"
  aspect="4/3"
  palette="canonical"
  blocks={[
    { role: "masthead", text: ["NEON", "GENESIS"] },
    { role: "hero", text: "EVANGELION" },
    { role: "label", text: "FINALE:" },
    { role: "quote", text: "Take care of yourself." },
  ]}
/>`,
    props: [
      { name: "template", type: '"finale" | "episode" | "stacked" | "eyecatch" | "freeform"', defaultVal: '"finale"', description: "Canonical composition preset." },
      { name: "aspect", type: '"4/3" | "16/9" | "21/9" | "1/1"', defaultVal: '"4/3"', description: "Broadcast, cinema, scope, or square aspect ratio." },
      { name: "palette", type: '"canonical" | "theme" | "crimson"', defaultVal: '"canonical"', description: "Stark print monochrome, active theme accent, or NERV red card." },
      { name: "matisseCompression", type: "number", defaultVal: "0.78", description: "Horizontal Matisse-EB mechanical squeeze factor (0.65..1.0)." },
      { name: "appearance / reveal", type: '"plain" | "glow" / "none" | "minimal"', defaultVal: '"plain" / "none"', description: "Phosphor halation & pure-CSS entrance reveal." },
    ],
  },
  {
    slug: "seele-monolith",
    name: "SeeleMonolith",
    registryName: "nerv-seele-monolith",
    category: "command",
    importPath: "@mdrbx/nerv-ui",
    badges: ["Beat-Synced", "Exclusive"],
    description: "SOUND ONLY council monolith with animated beat-synchronized acoustic equalizer bars when speaking.",
    usage: `<SeeleMonolith number={1} speaking />`,
    props: [
      { name: "number", type: "number", description: "Monolith council index (01..12)." },
      { name: "speaking", type: "boolean", defaultVal: "false", description: "Activates voice waveform bars." },
    ],
  },
  {
    slug: "status-stamp",
    name: "StatusStamp",
    registryName: "nerv-status-stamp",
    category: "command",
    importPath: "@mdrbx/nerv-ui",
    badges: ["Classification", "Exclusive"],
    description: "Angled double-framed operational approval, refusal, or classification stamp adapting across dark and paper themes.",
    usage: `<StatusStamp text="APPROVED" tone="nominal" rotateDeg={-6} />
<StatusStamp text="REFUSED" tone="alert" rotateDeg={4} />`,
    props: [
      { name: "text", type: "string", description: "Stamp wording." },
      { name: "tone", type: "NervTone", defaultVal: '"alert"', description: "Ink & border tone." },
      { name: "rotateDeg", type: "number", defaultVal: "-6", description: "Stamp rotation angle." },
    ],
  },
  {
    slug: "unit-dossier",
    name: "UnitDossier",
    registryName: "nerv-unit-dossier",
    category: "command",
    importPath: "@mdrbx/nerv-ui",
    badges: ["Profile", "Exclusive"],
    description: "Structured operator / unit personnel dossier card pairing code plate, sync meter, status badge, and key-value telemetry.",
    usage: `<UnitDossier code="UNIT KESTREL-04" name="OPERATOR 01" role="NEURAL LINK" status="SYNCHRONIZED" syncRatio={78} />`,
    props: [
      { name: "code / name / role", type: "string", description: "Operator identity fields." },
      { name: "syncRatio", type: "number", description: "Displayed sync progress value (0..100)." },
      { name: "fields", type: "{ label: string; value: string }[]", description: "Key-value metadata pairs." },
    ],
  },
  {
    slug: "wireframe-loader",
    name: "WireframeLoader",
    registryName: "nerv-wireframe-loader",
    category: "command",
    importPath: "@mdrbx/nerv-ui",
    badges: ["3D Canvas", "Wireframe"],
    description: "Perspective-projected 3D Canvas rotating wireframe polyhedron (octahedron, cube, or triangular prism).",
    usage: `<WireframeLoader shape="octahedron" size={88} label="RAMIEL-3D" tone="accent" />`,
    props: [
      { name: "shape", type: '"octahedron" | "cube" | "prism"', defaultVal: '"octahedron"', description: "3D geometric wireframe." },
      { name: "size", type: "number", defaultVal: "80", description: "Square canvas dimension in px." },
    ],
  },

  // ===================== CANON TV 1995, EoE & REBUILD (9) =====================
  {
    slug: "pattern-spectrum",
    name: "PatternSpectrum",
    registryName: "nerv-pattern-spectrum",
    category: "canon",
    importPath: "@mdrbx/nerv-ui",
    badges: ["TV 1995", "Canvas 60fps"],
    description: "Blood Type spectral wavelength analyzer comparing live harmonic bands against human baseline with PATTERN: BLUE/ORANGE/RED/GREEN verdict plate and LIVE camera plaque.",
    usage: `<PatternSpectrum pattern="blue" designation="ENTITY-05 // RAMIEL" matchPct={99.84} />`,
    props: [
      { name: "pattern", type: '"blue" | "orange" | "red" | "green"', defaultVal: '"blue"', description: "Spectral pattern classification." },
      { name: "matchPct", type: "number", defaultVal: "99.84", description: "Spectral correlation percentage." },
      { name: "cameraPlaque", type: "boolean", defaultVal: "true", description: "Show LIVE optical broadcast indicator." },
    ],
  },
  {
    slug: "plug-depth-gauge",
    name: "PlugDepthGauge",
    registryName: "nerv-plug-depth-gauge",
    category: "canon",
    importPath: "@mdrbx/nerv-ui",
    badges: ["TV 1995", "Biometrics"],
    description: "Three-column Entry Plug telemetry unit combining a +20 to -∞ vertical depth ladder, destabilizing Ego Border harmonic rings, and 3 vertical scrolling lifelines ECG channels.",
    usage: `<PlugDepthGauge depth={-132} bpm={124} lclPurity={98.2} />`,
    props: [
      { name: "depth", type: "number", defaultVal: "-42.6", description: "Signed entry plug depth (+20 down to -180)." },
      { name: "dangerLine", type: "number", defaultVal: "-120", description: "Contamination threshold depth." },
      { name: "bpm", type: "number", defaultVal: "84", description: "Pilot heart rate (0 triggers flatline)." },
    ],
  },
  {
    slug: "dummy-override",
    name: "DummyOverride",
    registryName: "nerv-dummy-override",
    category: "canon",
    importPath: "@mdrbx/nerv-ui",
    badges: ["Ep. 18–19", "EoE Code 666"],
    description: "Dual-mode crisis takeover: cascading DUMMY SYSTEM tile matrix (Ep. 18–19) and End of Evangelion MAGI Type-666 firewall defense against 5 external MAGI nodes.",
    usage: `<DummyOverride mode="dummy" defaultActive />
<DummyOverride mode="firewall-666" defaultActive />`,
    props: [
      { name: "mode", type: '"dummy" | "firewall-666"', defaultVal: '"dummy"', description: "Dummy System takeover or MAGI 666 firewall." },
      { name: "active / defaultActive", type: "boolean", defaultVal: "true", description: "Controls override / barrier state." },
    ],
  },
  {
    slug: "helix-monitor",
    name: "HelixMonitor",
    registryName: "nerv-helix-monitor",
    category: "canon",
    importPath: "@mdrbx/nerv-ui",
    badges: ["TV 1995", "3D Canvas"],
    description: "Depth-sorted 3D perspective-projected rotating A10 Nerve / DNA double helix monitor with interactive codon inspection and crimson mutation highlights.",
    usage: `<HelixMonitor syncRatio={94.2} contamination={0.12} height={240} />`,
    props: [
      { name: "syncRatio", type: "number", defaultVal: "94.2", description: "Genetic/neural synchronization ratio." },
      { name: "contamination", type: "number", defaultVal: "0.08", description: "Contaminated base-pair ratio (0..1)." },
      { name: "basePairs", type: "number", defaultVal: "26", description: "Number of rendered base-pair rungs." },
    ],
  },
  {
    slug: "launch-sequence",
    name: "LaunchSequence",
    registryName: "nerv-launch-sequence",
    category: "canon",
    importPath: "@mdrbx/nerv-ui",
    badges: ["TV 1995", "Linked Checklist"],
    description: "Vertical linked-rail catapult launch checklist pairing sequential cage-to-surface lock releases with segmented battery-cell reserve strips and Auto Launch mode.",
    usage: `<LaunchSequence routeCode="ROUTE 01 -> PAD 03" />`,
    props: [
      { name: "stages", type: "LaunchStageItem[]", description: "Custom ordered launch/deployment stages." },
      { name: "activeStage", type: "number", description: "Optional controlled active stage index." },
      { name: "onLaunchComplete", type: "() => void", description: "Callback fired when final stage clears." },
    ],
  },
  {
    slug: "sealing-glyphs",
    name: "SealingGlyphs",
    registryName: "nerv-sealing-glyphs",
    category: "canon",
    importPath: "@mdrbx/nerv-ui",
    badges: ["Rebuild 2.22–3.33", "DSS Choker"],
    description: "Procedural calligraphic generator of Hideaki Anno's Angel-Sealing Hex Glyphs (使徒封印用呪詛文様) in horizontal warding strip, monolithic Hex Pillars, or rotating DSS Choker ring.",
    usage: `<SealingGlyphs variant="pillar" sealed pillarCount={4} />
<SealingGlyphs variant="ring" sealed />`,
    props: [
      { name: "variant", type: '"strip" | "pillar" | "ring"', defaultVal: '"pillar"', description: "Warding geometry mode." },
      { name: "sealed", type: "boolean", defaultVal: "true", description: "Energizes crimson sealing surges." },
      { name: "pillarCount", type: "number", defaultVal: "4", description: "Column count in pillar variant." },
    ],
  },
  {
    slug: "anti-l-barrier",
    name: "AntiLBarrier",
    registryName: "nerv-anti-l-barrier",
    category: "canon",
    importPath: "@mdrbx/nerv-ui",
    badges: ["Rebuild 3.0+1.0", "Paris 720s"],
    description: "Paris Operation Anti-L System hexagonal purification radar converting Core-ized crimson terrain into WILLE cyan/emerald safe zones with click-to-deploy auxiliary pillars.",
    usage: `<AntiLBarrier windowSeconds={720} height={290} />`,
    props: [
      { name: "progress", type: "number", description: "Optional controlled purification percentage (0..100)." },
      { name: "windowSeconds", type: "number", defaultVal: "720", description: "Operational countdown window in seconds." },
      { name: "interactive", type: "boolean", defaultVal: "true", description: "Allow clicking the map to deploy sealing pillars." },
    ],
  },
  {
    slug: "limiter-release",
    name: "LimiterRelease",
    registryName: "nerv-limiter-release",
    category: "canon",
    importPath: "@mdrbx/nerv-ui",
    badges: ["Rebuild 2.22 / 3.33", "Code 777"],
    description: "Articulated inhibition rod ejection console for Invert Mode: The Beast (2.22) and Secret Code 777 (3.33), escalating synchronization output from 100% to 400%.",
    usage: `<LimiterRelease protocol="beast" rodCount={6} defaultReleasedCount={2} />`,
    props: [
      { name: "protocol", type: '"beast" | "code-777"', defaultVal: '"beast"', description: "Initial Beast or Code 777 protocol mode." },
      { name: "rodCount", type: "number", defaultVal: "6", description: "Number of ejectable limiter rods (4..8)." },
      { name: "onReleaseChange", type: "(released: number) => void", description: "Fires when rods lock or eject." },
    ],
  },
  {
    slug: "wunder-hud",
    name: "WunderHud",
    registryName: "nerv-wunder-hud",
    category: "canon",
    importPath: "@mdrbx/nerv-ui",
    badges: ["Rebuild 3.33–3.0+1.0", "WILLE AR"],
    description: "AAA Wunder spherical AR bridge HUD featuring a pointer-reactive pitch/roll artificial horizon, scrolling altitude & Mach ladders, main engine ignition boost, and NHG fleet strip.",
    usage: `<WunderHud altitudeM={12400} mach={1.42} height={300} />`,
    props: [
      { name: "altitudeM", type: "number", defaultVal: "12400", description: "Base vessel altitude in meters." },
      { name: "mach", type: "number", defaultVal: "1.42", description: "Base cruise airspeed in Mach." },
      { name: "interactive", type: "boolean", defaultVal: "true", description: "Enable cursor pitch/roll horizon steering." },
    ],
  },
];

export function getCatalogItem(slug: string): CatalogItem | undefined {
  return CATALOG_ITEMS.find((item) => item.slug === slug);
}
