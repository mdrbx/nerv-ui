"use client";

import { useState, type CSSProperties } from "react";
import {
  Badge,
  Button,
  Card,
  Divider,
  Input,
  NERV_GOOGLE_FONTS_URL,
  SegmentedControl,
  Select,
  Slider,
  Switch,
  TitleScreen,
  useNervShell,
  type TitleScreenAspect,
  type TitleScreenBlock,
  type TitleScreenPalette,
  type TitleScreenTemplate,
} from "@mdrbx/nerv-ui";
import { CodeTabs } from "../../components/CodeTabs";

const HEADING_FONTS = [
  { value: "var(--nerv-font-telop-src, sans-serif)", label: "Barlow Condensed (Telop)" },
  { value: "var(--nerv-font-display-src, sans-serif)", label: "League Gothic (Display)" },
  { value: "var(--nerv-font-mincho-src, serif)", label: "Shippori Mincho B1 (Matisse)" },
  { value: "var(--nerv-font-geist-src, sans-serif)", label: "Geist Sans (Modern)" },
  { value: "var(--nerv-font-wide-src, sans-serif)", label: "Archivo (Industrial)" },
];

const BODY_FONTS = [
  { value: "var(--nerv-font-serif-src, serif)", label: "Newsreader (Editorial Serif)" },
  { value: "var(--nerv-font-geist-src, sans-serif)", label: "Geist Sans (Modern)" },
  { value: "var(--nerv-font-wide-src, sans-serif)", label: "Archivo (Technical)" },
  { value: "var(--nerv-font-type-src, monospace)", label: "Courier Prime (Archival)" },
];

const MONO_FONTS = [
  { value: "var(--nerv-font-mono-src, monospace)", label: "Share Tech Mono (Broadcast)" },
  { value: "var(--nerv-font-geist-mono-src, monospace)", label: "Geist Mono (Tactical)" },
  { value: "var(--nerv-font-type-src, monospace)", label: "Courier Prime (Typewriter)" },
];

interface TitlePreset {
  id: string;
  label: string;
  template: TitleScreenTemplate;
  aspect: TitleScreenAspect;
  palette: TitleScreenPalette;
  glow: boolean;
  compression: number;
  fields: {
    masthead: string;
    label: string;
    lead: string;
    hero: string;
    quote: string;
    footer: string;
  };
  /** Optional explicit freeform blocks for v1 canonical freeform preset. */
  freeformBlocks?: TitleScreenBlock[];
}

const TITLE_PRESETS: TitlePreset[] = [
  {
    id: "finale",
    label: "FINALE (EP.26)",
    template: "finale",
    aspect: "4/3",
    palette: "canonical",
    glow: false,
    compression: 76,
    fields: {
      masthead: "NEON\nGENESIS",
      label: "FINALE:",
      lead: "",
      hero: "EVANGELION",
      quote: "Take care of yourself.",
      footer: "",
    },
  },
  {
    id: "episode",
    label: "EPISODE : 01",
    template: "episode",
    aspect: "4/3",
    palette: "canonical",
    glow: false,
    compression: 78,
    fields: {
      masthead: "",
      label: "EPISODE : 01",
      lead: "ANGEL",
      hero: "ATTACK",
      quote: "",
      footer: "TOKYO-3 // SECTOR 07",
    },
  },
  {
    id: "rebuild",
    label: "REBUILD 16:9",
    template: "stacked",
    aspect: "16/9",
    palette: "canonical",
    glow: true,
    compression: 78,
    fields: {
      masthead: "NERV-UI 2.0",
      label: "DIRECTIVE : 02",
      lead: "",
      hero: "FIVE WORLDS,\nONE SYSTEM.",
      quote: "Zero leakage. Pure signal.",
      footer: "",
    },
  },
  {
    id: "eyecatch",
    label: "EYECATCH 21:9",
    template: "eyecatch",
    aspect: "21/9",
    palette: "canonical",
    glow: false,
    compression: 76,
    fields: {
      masthead: "",
      label: "第弐拾六話",
      lead: "新世紀戦術",
      hero: "SYNAPSE\nLOCKED.",
      quote: "CENTRAL DOGMA · MAGI-01",
      footer: "UNIT KESTREL-04",
    },
  },
  {
    id: "freeform",
    label: "NERV FREEFORM",
    template: "freeform",
    aspect: "4/3",
    palette: "canonical",
    glow: true,
    compression: 78,
    fields: {
      masthead: "UI",
      label: "",
      lead: "LIBRARY",
      hero: "NERV-UI",
      quote: "",
      footer: "MDRBX/NERV-UI",
    },
    freeformBlocks: [
      { role: "masthead", text: "UI", anchor: "top-left", size: "lg", width: "content" },
      { role: "lead", text: "LIBRARY", anchor: "top-left", size: "xl", width: "medium", offsetY: "11cqh" },
      { role: "hero", text: "NERV-UI", anchor: "middle-left", size: "display", width: "full" },
      { role: "footer", text: "MDRBX/NERV-UI", anchor: "bottom-left", font: "display", tone: "primary", size: "md", width: "medium", offsetY: "-8cqh" },
      { role: "support", text: "新世紀戦術画面体系", anchor: "bottom-center", tone: "secondary", size: "md", width: "wide" },
    ],
  },
];

const TYPE_SCALE_ROWS = [
  ["Display", "League Gothic", "44 / 400", "0.06em", "ONE SYSTEM. FIVE WORLDS."],
  ["Title (Matisse)", "Shippori Mincho B1", "34 / 800", "-0.04em · 78%X", "新世紀戦術画面体系"],
  ["Label (Telop)", "Barlow Condensed", "12 / 700", "0.14em", "MAGI // SECTOR 07"],
  ["Body", "Newsreader / Geist", "15 / 400", "0", "Entry plug pressure held at 1.02 bar."],
  ["Mono", "Share Tech Mono", "13 / 400", "0.04em", "SYNC 41.8% · LATENCY 11.6ms"],
  ["Numerals", "League Gothic (tabular)", "64 / 400", "0.04em", "04:59.82"],
];

export default function TypesetStudioPage() {
  const { meta } = useNervShell();
  const [workbench, setWorkbench] = useState<"titlescreen" | "editorial">("titlescreen");

  // ── TitleScreen Studio State ──
  const [presetId, setPresetId] = useState("finale");
  const [template, setTemplate] = useState<TitleScreenTemplate>(TITLE_PRESETS[0]!.template);
  const [aspect, setAspect] = useState<TitleScreenAspect>(TITLE_PRESETS[0]!.aspect);
  const [palette, setPalette] = useState<TitleScreenPalette>(TITLE_PRESETS[0]!.palette);
  const [crtGlow, setCrtGlow] = useState(TITLE_PRESETS[0]!.glow);
  const [compression, setCompression] = useState(TITLE_PRESETS[0]!.compression);
  const [masthead, setMasthead] = useState(TITLE_PRESETS[0]!.fields.masthead);
  const [label, setLabel] = useState(TITLE_PRESETS[0]!.fields.label);
  const [lead, setLead] = useState(TITLE_PRESETS[0]!.fields.lead);
  const [hero, setHero] = useState(TITLE_PRESETS[0]!.fields.hero);
  const [quote, setQuote] = useState(TITLE_PRESETS[0]!.fields.quote);
  const [footer, setFooter] = useState(TITLE_PRESETS[0]!.fields.footer);

  // ── Editorial Typeset State ──
  const [measureCh, setMeasureCh] = useState(68);
  const [baseSizePx, setBaseSizePx] = useState(15);
  const [leadingPct, setLeadingPct] = useState(165);
  const [flowPct, setFlowPct] = useState(125);
  const [headingFont, setHeadingFont] = useState(HEADING_FONTS[0]!.value);
  const [bodyFont, setBodyFont] = useState(BODY_FONTS[0]!.value);
  const [monoFont, setMonoFont] = useState(MONO_FONTS[0]!.value);

  const applyPreset = (id: string) => {
    const p = TITLE_PRESETS.find((x) => x.id === id);
    if (!p) return;
    setPresetId(p.id);
    setTemplate(p.template);
    setAspect(p.aspect);
    setPalette(p.palette);
    setCrtGlow(p.glow);
    setCompression(p.compression);
    setMasthead(p.fields.masthead);
    setLabel(p.fields.label);
    setLead(p.fields.lead);
    setHero(p.fields.hero);
    setQuote(p.fields.quote);
    setFooter(p.fields.footer);
  };

  const shuffleEditorial = () => {
    const pick = <T,>(arr: T[]) => arr[Math.floor(Math.random() * arr.length)]!;
    setHeadingFont(pick(HEADING_FONTS).value);
    setBodyFont(pick(BODY_FONTS).value);
    setMonoFont(pick(MONO_FONTS).value);
    setMeasureCh(56 + Math.floor(Math.random() * 24));
    setBaseSizePx(14 + Math.floor(Math.random() * 5));
    setLeadingPct(145 + Math.floor(Math.random() * 35));
    setFlowPct(100 + Math.floor(Math.random() * 55));
  };

  const activePreset = TITLE_PRESETS.find((p) => p.id === presetId);
  const activeBlocks: TitleScreenBlock[] =
    template === "freeform" && activePreset?.freeformBlocks
      ? activePreset.freeformBlocks
      : ([
          masthead.trim() ? { role: "masthead" as const, text: masthead } : null,
          label.trim() ? { role: "label" as const, text: label } : null,
          lead.trim() ? { role: "lead" as const, text: lead } : null,
          hero.trim() ? { role: "hero" as const, text: hero } : null,
          quote.trim() ? { role: "quote" as const, text: quote } : null,
          footer.trim() ? { role: "footer" as const, text: footer } : null,
        ].filter(Boolean) as TitleScreenBlock[]);

  const titleScreenTsx = `import { TitleScreen } from "@mdrbx/nerv-ui";

<TitleScreen
  template="${template}"
  aspect="${aspect}"
  palette="${palette}"
  appearance="${crtGlow ? "glow" : "plain"}"
  matisseCompression={${(compression / 100).toFixed(2)}}
  blocks={${JSON.stringify(activeBlocks, null, 2)}}
/>`;

  const editorialVars = {
    "--ts-heading": headingFont,
    "--ts-body": bodyFont,
    "--ts-mono": monoFont,
    "--ts-size": `${baseSizePx}px`,
    "--ts-leading": (leadingPct / 100).toFixed(2),
    "--ts-flow": `${(flowPct / 100).toFixed(2)}em`,
    "--ts-measure": `${measureCh}ch`,
  } as CSSProperties;

  const editorialCssExport = `.nerv-typeset-article {
  --ts-heading: ${headingFont};
  --ts-body: ${bodyFont};
  --ts-mono: ${monoFont};
  --ts-size: ${baseSizePx}px;
  --ts-leading: ${(leadingPct / 100).toFixed(2)};
  --ts-flow: ${(flowPct / 100).toFixed(2)}em;
  --ts-measure: ${measureCh}ch;
}`;

  const nextFontsExport = `import {
  Shippori_Mincho_B1,
  League_Gothic,
  Barlow_Condensed,
  Newsreader,
  Share_Tech_Mono,
} from "next/font/google";

const shippori = Shippori_Mincho_B1({ variable: "--nerv-font-mincho-src", subsets: ["latin"], weight: ["700", "800"] });
const gothic = League_Gothic({ variable: "--nerv-font-display-src", subsets: ["latin"], weight: ["400"] });
const barlow = Barlow_Condensed({ variable: "--nerv-font-telop-src", subsets: ["latin"], weight: ["500", "600", "700"] });
const newsreader = Newsreader({ variable: "--nerv-font-serif-src", subsets: ["latin"], weight: ["400", "600"] });
const techMono = Share_Tech_Mono({ variable: "--nerv-font-mono-src", subsets: ["latin"], weight: ["400"] });`;

  return (
    <div className="site-stack">
      <header className="site-page-header nerv-bracketed">
        <div className="site-row-between">
          <div className="site-stack-sm">
            <span className="site-page-kicker">
              TYPOGRAPHY WORKBENCH // MATISSE-EB 78%X COMPRESSION · 4 ASPECT FORMATS · 9 FONTS
            </span>
            <h1 className="site-page-title">TYPESET &amp; TITLESCREEN STUDIO</h1>
            <p className="site-page-desc">
              Faithful ceremonial Evangelion Matisse-EB title cards adapted cleanly across{" "}
              <strong>4:3 TV</strong>, <strong>16:9 Rebuild Cinema</strong>,{" "}
              <strong>21:9 Scope</strong>, and <strong>1:1 Square</strong> without clipping or
              collisions — paired with a live editorial document typesetter.
            </p>
          </div>

          <SegmentedControl
            ariaLabel="Studio workbench mode"
            value={workbench}
            onValueChange={(v) => setWorkbench(v as "titlescreen" | "editorial")}
            options={[
              { value: "titlescreen", label: "01 TITLESCREEN STAGE" },
              { value: "editorial", label: "02 EDITORIAL TYPESET" },
            ]}
          />
        </div>
      </header>

      {workbench === "titlescreen" ? (
        <div className="site-grid-studio">
          {/* TITLESCREEN CONTROLS */}
          <Card title="TITLESCREEN CONTROLS" subtitle={`THEME: ${meta.label.toUpperCase()}`}>
            <div className="site-stack-sm">
              <Select
                label="CANONICAL PRESET"
                value={presetId}
                onValueChange={applyPreset}
                options={TITLE_PRESETS.map((p) => ({ value: p.id, label: p.label }))}
              />

              <Select
                label="COMPOSITION TEMPLATE"
                value={template}
                onValueChange={(v) => setTemplate(v as TitleScreenTemplate)}
                options={[
                  { value: "finale", label: "FINALE (Ep.26 Canonical)" },
                  { value: "episode", label: "EPISODE (Asymmetric Diagonal)" },
                  { value: "stacked", label: "STACKED (Rebuild / Opening)" },
                  { value: "eyecatch", label: "EYECATCH (Mid-Episode Split)" },
                  { value: "freeform", label: "FREEFORM (9-Anchor Custom)" },
                ]}
              />

              <div className="site-stack-sm">
                <span className="nerv-field-label">ASPECT RATIO FORMAT</span>
                <SegmentedControl
                  ariaLabel="Stage aspect ratio"
                  value={aspect}
                  onValueChange={(v) => setAspect(v as TitleScreenAspect)}
                  options={[
                    { value: "4/3", label: "4:3" },
                    { value: "16/9", label: "16:9" },
                    { value: "21/9", label: "21:9" },
                    { value: "1/1", label: "1:1" },
                  ]}
                />
              </div>

              <div className="site-stack-sm">
                <span className="nerv-field-label">COLOR POLARITY</span>
                <SegmentedControl
                  ariaLabel="TitleScreen palette"
                  value={palette}
                  onValueChange={(v) => setPalette(v as TitleScreenPalette)}
                  options={[
                    { value: "canonical", label: "STARK" },
                    { value: "theme", label: "THEME" },
                    { value: "crimson", label: "RED" },
                  ]}
                />
              </div>

              <Slider
                label="MATISSE X-COMPRESSION"
                value={compression}
                onValueChange={setCompression}
                min={68}
                max={100}
                unit="%"
              />

              <Switch
                label="CRT PHOSPHOR GLOW"
                checked={crtGlow}
                onCheckedChange={setCrtGlow}
              />

              <Divider label="CARD COPY" />
              <Input
                label="MASTHEAD (Use \n for lines)"
                value={masthead.replace(/\n/g, "\\n")}
                onChange={(e) => setMasthead(e.target.value.replace(/\\n/g, "\n"))}
                placeholder="NEON\nGENESIS"
              />
              <Input
                label="LABEL / EPISODE"
                value={label}
                onChange={(e) => setLabel(e.target.value)}
                placeholder="EPISODE : 01"
              />
              <Input
                label="LEAD"
                value={lead}
                onChange={(e) => setLead(e.target.value)}
                placeholder="ANGEL"
              />
              <Input
                label="HERO (Use \n for lines)"
                value={hero.replace(/\n/g, "\\n")}
                onChange={(e) => setHero(e.target.value.replace(/\\n/g, "\n"))}
                placeholder="EVANGELION"
              />
              <Input
                label="QUOTE"
                value={quote}
                onChange={(e) => setQuote(e.target.value)}
                placeholder="Take care of yourself."
              />
              <Input
                label="FOOTER"
                value={footer}
                onChange={(e) => setFooter(e.target.value)}
                placeholder="TOKYO-3 // SECTOR 07"
              />
            </div>
          </Card>

          {/* LIVE STAGE + MULTI-FORMAT PROOF + CODE EXPORT */}
          <div className="site-stack">
            <Card
              title={`CEREMONIAL STAGE // ${template.toUpperCase()} · ${aspect}`}
              subtitle={`Matisse-EB mechanical squeeze ${compression}%X · Zero overlay clutter`}
              headerAction={
                <div className="site-row">
                  <Badge tone="accent" variant="subtle" showGlyph={false}>
                    {aspect}
                  </Badge>
                  <Badge tone="nominal" variant="outline" showGlyph={false}>
                    {palette.toUpperCase()}
                  </Badge>
                </div>
              }
            >
              <TitleScreen
                template={template}
                aspect={aspect}
                palette={palette}
                appearance={crtGlow ? "glow" : "plain"}
                matisseCompression={compression / 100}
                blocks={activeBlocks}
              />
            </Card>

            {/* Side-by-side multi-format adaptation proof */}
            <Card
              title="MULTI-FORMAT ADAPTATION CHECK"
              subtitle="Same composition rendered cleanly across 4:3 Broadcast, 16:9 Cinema, and 1:1 Square"
            >
              <div className="site-grid-3">
                {(["4/3", "16/9", "1/1"] as TitleScreenAspect[]).map((fmt) => (
                  <div key={fmt} className="site-stack-sm">
                    <span className="nerv-type-mono" style={{ fontSize: "var(--nerv-text-2xs)", color: "var(--nerv-ink-muted)" }}>
                      FORMAT {fmt}
                    </span>
                    <TitleScreen
                      template={template}
                      aspect={fmt}
                      palette={palette}
                      appearance={crtGlow ? "glow" : "plain"}
                      matisseCompression={compression / 100}
                      blocks={activeBlocks}
                    />
                  </div>
                ))}
              </div>
            </Card>

            <CodeTabs
              title="EXPORT TITLESCREEN"
              tabs={[
                { id: "tsx", label: "TitleScreen TSX", code: titleScreenTsx },
                { id: "fonts", label: "next/font/google", code: nextFontsExport },
                { id: "link", label: "Google Fonts <link>", code: `<link rel="stylesheet" href="${NERV_GOOGLE_FONTS_URL}" />` },
              ]}
            />
          </div>
        </div>
      ) : (
        /* ── EDITORIAL TYPESET WORKBENCH (full ff.bio-grade document specimen) ── */
        <div className="site-grid-studio">
          <Card
            title="EDITORIAL CONTROLS"
            headerAction={
              <Button size="sm" variant="primary" onClick={shuffleEditorial}>
                SHUFFLE
              </Button>
            }
          >
            <div className="site-stack-sm">
              <Slider label="MEASURE" value={measureCh} onValueChange={setMeasureCh} min={46} max={84} unit="ch" />
              <Slider label="BASE SIZE" value={baseSizePx} onValueChange={setBaseSizePx} min={13} max={20} unit="px" />
              <Slider label="LEADING" value={leadingPct} onValueChange={setLeadingPct} min={125} max={190} unit="%" />
              <Slider label="PARAGRAPH FLOW" value={flowPct} onValueChange={setFlowPct} min={80} max={200} unit="%" />

              <Divider label="TYPEFACES" />
              <Select label="HEADING FONT" value={headingFont} onValueChange={setHeadingFont} options={HEADING_FONTS} />
              <Select label="BODY FONT" value={bodyFont} onValueChange={setBodyFont} options={BODY_FONTS} />
              <Select label="MONO FONT" value={monoFont} onValueChange={setMonoFont} options={MONO_FONTS} />
            </div>
          </Card>

          <div className="site-stack">
            <Card
              title="LIVE TECHNICAL LOG SPECIMEN"
              subtitle={`Measure ${measureCh}ch · Size ${baseSizePx}px · Leading ${(leadingPct / 100).toFixed(2)} · Flow ${(flowPct / 100).toFixed(2)}em`}
            >
              <article
                style={{
                  ...editorialVars,
                  maxWidth: "var(--ts-measure)",
                  fontFamily: "var(--ts-body)",
                  fontSize: "var(--ts-size)",
                  lineHeight: "var(--ts-leading)",
                  color: "var(--nerv-ink)",
                  display: "flex",
                  flexDirection: "column",
                  gap: "var(--ts-flow)",
                }}
              >
                <div className="site-stack-sm">
                  <span style={{ fontFamily: "var(--ts-mono)", fontSize: "0.78em", color: "var(--nerv-accent)", letterSpacing: "0.1em", textTransform: "uppercase" }}>
                    UNIT KESTREL-04 / SECTOR 07
                  </span>
                  <h2
                    style={{
                      margin: 0,
                      fontFamily: "var(--ts-heading)",
                      fontSize: "2.35em",
                      lineHeight: 1.02,
                      letterSpacing: "0.04em",
                      textTransform: "uppercase",
                      color: "var(--nerv-ink-strong)",
                    }}
                  >
                    Synchronization log, first descent
                  </h2>
                  <div
                    className="nerv-type-title"
                    style={{ fontSize: "1.25em", color: "var(--nerv-accent)", letterSpacing: "0.06em" }}
                  >
                    同調試験記録
                  </div>
                </div>

                <p style={{ margin: 0 }}>
                  The operator reached a sync ratio of 41.8 percent before the umbilical cable
                  reported a drop in load. The run was held, not aborted.
                </p>

                <div className="site-row">
                  <Badge tone="accent" variant="subtle" showGlyph={false}>SYNC</Badge>
                  <Badge tone="nominal" variant="subtle" showGlyph={false}>POWER</Badge>
                  <Badge tone="info" variant="subtle" showGlyph={false}>TELEMETRY</Badge>
                  <Badge tone="neutral" variant="outline" showGlyph={false}>SECTOR 07</Badge>
                </div>

                <h3
                  style={{
                    margin: 0,
                    fontFamily: "var(--ts-heading)",
                    fontSize: "1.35em",
                    letterSpacing: "0.06em",
                    textTransform: "uppercase",
                    color: "var(--nerv-ink-strong)",
                  }}
                >
                  Entry conditions
                </h3>

                <p style={{ margin: 0 }}>
                  Telemetry was nominal at launch. Set{" "}
                  <code
                    style={{
                      fontFamily: "var(--ts-mono)",
                      fontSize: "0.88em",
                      padding: "0.1em 0.35em",
                      border: "1px solid var(--nerv-border-soft)",
                      background: "var(--nerv-surface-2)",
                      color: "var(--nerv-accent)",
                    }}
                  >
                    bus.lock = true
                  </code>{" "}
                  before the cage releases, or the first frame will arrive out of order.
                </p>

                <pre
                  style={{
                    margin: 0,
                    padding: "var(--nerv-space-3)",
                    border: "1px solid var(--nerv-border)",
                    background: "var(--nerv-bg)",
                    fontFamily: "var(--ts-mono)",
                    fontSize: "0.86em",
                    color: "var(--nerv-nominal)",
                    overflowX: "auto",
                  }}
                >
                  <code>{`kestrel.sync({ target: 0.418, hold: 90 })\numbilical.watch((w) => log(w.load))`}</code>
                </pre>

                <blockquote
                  style={{
                    margin: 0,
                    padding: "var(--nerv-space-3) var(--nerv-space-4)",
                    borderLeft: "3px solid var(--nerv-accent)",
                    background: "var(--nerv-surface-2)",
                    display: "flex",
                    flexWrap: "wrap",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: "var(--nerv-space-4)",
                  }}
                >
                  <span style={{ fontStyle: "italic", maxWidth: "42ch" }}>
                    &ldquo;A number that rises on its own is not a result. It is a question.&rdquo;
                  </span>
                  <div style={{ display: "flex", alignItems: "baseline", gap: "0.35rem" }}>
                    <strong
                      className="nerv-type-display"
                      style={{ fontSize: "2.6em", lineHeight: 0.9, color: "var(--nerv-accent)" }}
                    >
                      41.8
                    </strong>
                    <span style={{ fontFamily: "var(--ts-mono)", fontSize: "0.75em", color: "var(--nerv-ink-muted)" }}>
                      % SYNC RATIO
                    </span>
                  </div>
                </blockquote>

                <div className="site-table-wrap">
                  <table className="site-table">
                    <thead>
                      <tr>
                        <th>CHANNEL</th>
                        <th>VALUE</th>
                        <th>UNIT</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr><td>SYNC</td><td>41.8</td><td>%</td></tr>
                      <tr><td>POWER</td><td>240</td><td>s</td></tr>
                      <tr><td>LATENCY</td><td>11.6</td><td>ms</td></tr>
                    </tbody>
                  </table>
                </div>
              </article>
            </Card>

            {/* Type Scale Specimen Reference */}
            <Card title="TYPE SCALE REFERENCE">
              <div className="site-table-wrap">
                <table className="site-table">
                  <thead>
                    <tr>
                      <th>ROLE</th>
                      <th>FACE</th>
                      <th>SIZE / WT</th>
                      <th>TRACK</th>
                      <th>SPECIMEN</th>
                    </tr>
                  </thead>
                  <tbody>
                    {TYPE_SCALE_ROWS.map(([role, face, sizeWt, track, sample]) => (
                      <tr key={role}>
                        <td style={{ color: "var(--nerv-accent)", fontWeight: 700 }}>{role}</td>
                        <td>{face}</td>
                        <td>{sizeWt}</td>
                        <td style={{ color: "var(--nerv-ink-muted)" }}>{track}</td>
                        <td>{sample}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>

            <CodeTabs
              title="USE IT IN 3 STEPS"
              tabs={[
                { id: "css", label: "1. Copy CSS", code: editorialCssExport },
                { id: "next", label: "2. Load Fonts", code: nextFontsExport },
                { id: "link", label: "3. Google Fonts <link>", code: `<link rel="stylesheet" href="${NERV_GOOGLE_FONTS_URL}" />` },
              ]}
            />
          </div>
        </div>
      )}
    </div>
  );
}
