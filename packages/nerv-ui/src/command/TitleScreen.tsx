import { forwardRef, type CSSProperties, type HTMLAttributes } from "react";
import { cx } from "../utils/cx";

export type TitleScreenTemplate =
  | "stacked"
  | "episode"
  | "finale"
  | "eyecatch"
  | "freeform";
export type TitleScreenAspect = "4/3" | "16/9" | "21/9" | "1/1";
export type TitleScreenAppearance = "plain" | "glow";
export type TitleScreenPalette = "canonical" | "theme" | "crimson";
export type TitleScreenReveal = "none" | "minimal";
export type TitleScreenAnchor =
  | "top-left"
  | "top-center"
  | "top-right"
  | "middle-left"
  | "center"
  | "middle-right"
  | "bottom-left"
  | "bottom-center"
  | "bottom-right";
export type TitleScreenRole =
  | "masthead"
  | "lead"
  | "hero"
  | "label"
  | "quote"
  | "support"
  | "footer";
export type TitleScreenWidth = "content" | "narrow" | "medium" | "wide" | "full";
export type TitleScreenFont = "title" | "display" | "mono";
export type TitleScreenTone = "primary" | "secondary" | "muted";
export type TitleScreenSize = "xs" | "sm" | "md" | "lg" | "xl" | "display";

export interface TitleScreenBlock {
  id?: string;
  text: string | string[];
  role: TitleScreenRole;
  anchor?: TitleScreenAnchor;
  offsetX?: string;
  offsetY?: string;
  width?: TitleScreenWidth;
  font?: TitleScreenFont;
  tone?: TitleScreenTone;
  size?: TitleScreenSize;
  align?: "left" | "center" | "right";
  italic?: boolean;
  uppercase?: boolean;
  /** Optional override for horizontal Matisse-EB mechanical compression (0.65..1.0). */
  compressX?: number;
  /** Optional manual coordinates when template="freeform". */
  top?: string;
  bottom?: string;
  left?: string;
  right?: string;
}

export interface TitleScreenProps
  extends Omit<HTMLAttributes<HTMLDivElement>, "title"> {
  /** Canonical layout preset: finale (Ep.26), episode, stacked, eyecatch, or 9-anchor freeform. */
  template?: TitleScreenTemplate;
  /** Stage format: 4/3 (1995 broadcast), 16/9 (Rebuild cinema), 21/9 (scope), or 1/1 (square). */
  aspect?: TitleScreenAspect;
  /** Ordered typographic blocks rendered on the ceremonial stage. */
  blocks: TitleScreenBlock[];
  /** Visual glow treatment: plain (stark print) or glow (subtle CRT phosphor halation). */
  appearance?: TitleScreenAppearance;
  /** Color polarity: canonical (pure stark monochrome), theme (active NERV theme), or crimson (red card). */
  palette?: TitleScreenPalette;
  /** Staggered pure-CSS entrance reveal (honors prefers-reduced-motion). */
  reveal?: TitleScreenReveal;
  /** Horizontal Matisse-EB compression factor for title blocks (default 0.78). */
  matisseCompression?: number;
  /** Render full viewport height or contained aspect-ratio stage (default: false). */
  fullScreen?: boolean;
  /** Shorthand alias for appearance="glow" kept for backwards compatibility. */
  glow?: boolean;
}

const FONT_VAR: Record<TitleScreenFont, string> = {
  title: "var(--nerv-font-title)",
  display: "var(--nerv-font-display)",
  mono: "var(--nerv-font-mono)",
};

/**
 * Multi-aspect safe container-query scale:
 * Using `min(cqw, cqh)` guarantees that 4:3, 16:9, 21:9, and 1:1 stages stay
 * faithful to original Matisse-EB broadcast proportions without EVER overflowing
 * vertically on wide cinema formats or horizontally on narrow/square cards.
 */
const SIZE_SCALE: Record<TitleScreenSize, string> = {
  xs: "min(2.1cqw, 2.8cqh)",
  sm: "min(2.9cqw, 3.8cqh)",
  md: "min(4.1cqw, 5.4cqh)",
  lg: "min(6.4cqw, 8.6cqh)",
  xl: "min(9.4cqw, 12.6cqh)",
  display: "min(14.8cqw, 19.8cqh)",
};

const WIDTH_MAP: Record<TitleScreenWidth, string> = {
  content: "auto",
  narrow: "28%",
  medium: "46%",
  wide: "68%",
  full: "90%",
};

const DEFAULT_ROLE_STYLE: Record<
  TitleScreenRole,
  {
    font: TitleScreenFont;
    size: TitleScreenSize;
    tone: TitleScreenTone;
    align: "left" | "center" | "right";
    width: TitleScreenWidth;
    anchor: TitleScreenAnchor;
  }
> = {
  masthead: {
    font: "title",
    size: "lg",
    tone: "primary",
    align: "left",
    width: "narrow",
    anchor: "top-left",
  },
  lead: {
    font: "title",
    size: "xl",
    tone: "primary",
    align: "left",
    width: "medium",
    anchor: "top-left",
  },
  hero: {
    font: "title",
    size: "display",
    tone: "primary",
    align: "left",
    width: "full",
    anchor: "middle-left",
  },
  label: {
    font: "display",
    size: "md",
    tone: "primary",
    align: "left",
    width: "content",
    anchor: "top-left",
  },
  quote: {
    font: "title",
    size: "lg",
    tone: "primary",
    align: "right",
    width: "wide",
    anchor: "bottom-right",
  },
  support: {
    font: "title",
    size: "md",
    tone: "secondary",
    align: "center",
    width: "wide",
    anchor: "bottom-center",
  },
  footer: {
    font: "mono",
    size: "sm",
    tone: "secondary",
    align: "left",
    width: "medium",
    anchor: "bottom-left",
  },
};

const ANCHOR_PLACEMENTS: Record<
  TitleScreenAnchor,
  {
    top?: string;
    right?: string;
    bottom?: string;
    left?: string;
    align: "left" | "center" | "right";
    transform?: string;
  }
> = {
  "top-left": { top: "7%", left: "6%", align: "left" },
  "top-center": { top: "7%", left: "50%", align: "center", transform: "translateX(-50%)" },
  "top-right": { top: "7%", right: "6%", align: "right" },
  "middle-left": { top: "50%", left: "6%", align: "left", transform: "translateY(-50%)" },
  center: { top: "50%", left: "50%", align: "center", transform: "translate(-50%, -50%)" },
  "middle-right": { top: "50%", right: "6%", align: "right", transform: "translateY(-50%)" },
  "bottom-left": { bottom: "8%", left: "6%", align: "left" },
  "bottom-center": { bottom: "8%", left: "50%", align: "center", transform: "translateX(-50%)" },
  "bottom-right": { bottom: "8%", right: "6%", align: "right" },
};

function getLetterSpacing(font: TitleScreenFont, size: TitleScreenSize): string {
  if (font === "mono") return "0.1em";
  if (font === "display") return size === "xs" || size === "sm" ? "0.12em" : "0.08em";
  return size === "display" ? "-0.055em" : "-0.04em";
}

function getLineHeight(font: TitleScreenFont, size: TitleScreenSize): number {
  if (font === "mono") return 1.15;
  if (font === "display") return 0.96;
  return size === "display" ? 0.86 : 0.92;
}

function getTransformOrigin(align: "left" | "center" | "right"): string {
  if (align === "right") return "right center";
  if (align === "center") return "center center";
  return "left center";
}

function normalizeLines(text: string | string[]): string[] {
  const raw = Array.isArray(text) ? text : text.split("\n");
  return raw.filter((line) => line.length > 0);
}

/**
 * Ceremonial Matisse-EB Title-Card Stage (4:3, 16:9, 21:9, 1:1).
 *
 * Faithful to Hideaki Anno's stark Gainax / Studio Khara typographic cards:
 * - Mechanical horizontal Matisse-EB compression (~78% X-scale) with tight interlocking tracking
 * - Collision-free structural CSS Grid zones for canonical templates (`finale`, `episode`, `stacked`, `eyecatch`)
 * - Full 9-anchor `freeform` precision mode with `offsetX` / `offsetY`
 * - Zero Framer Motion (pure CSS transitions) & full 5-theme polarity support (including Blueprint light paper)
 */
export const TitleScreen = forwardRef<HTMLDivElement, TitleScreenProps>(function TitleScreen(
  {
    template = "finale",
    aspect = "4/3",
    blocks,
    appearance,
    palette = "canonical",
    reveal = "none",
    matisseCompression = 0.78,
    fullScreen = false,
    glow = false,
    className,
    style,
    ...rest
  },
  ref
) {
  const resolvedAppearance: TitleScreenAppearance =
    appearance ?? (glow ? "glow" : "plain");
  const clampedCompress = Math.max(0.65, Math.min(1, matisseCompression));
  let headingClaimed = false;

  const renderBlock = (
    block: TitleScreenBlock,
    idx: number,
    zoneOverride?: {
      align?: "left" | "center" | "right";
      size?: TitleScreenSize;
      gridArea?: string;
    }
  ) => {
    const lines = normalizeLines(block.text);
    if (lines.length === 0) return null;

    const defaults = DEFAULT_ROLE_STYLE[block.role];
    const font = block.font ?? defaults.font;
    const size = block.size ?? zoneOverride?.size ?? defaults.size;
    const tone = block.tone ?? defaults.tone;
    const align = block.align ?? zoneOverride?.align ?? defaults.align;
    const compress =
      block.compressX ?? (font === "title" ? clampedCompress : 1);

    const isHeroHeading = block.role === "hero" && !headingClaimed;
    if (isHeroHeading) headingClaimed = true;
    const Tag = isHeroHeading ? "h1" : "div";

    // Mathematically fit display/title blocks so long copy never clips off-stage at any aspect ratio
    const longestLine = Math.max(1, ...lines.map((l) => l.length));
    let fontSizeExpr = SIZE_SCALE[size];
    if (!block.size && (block.role === "hero" || block.role === "lead" || block.role === "quote" || block.role === "masthead")) {
      const charFactor = font === "mono" ? 0.62 : font === "display" ? 0.52 : 0.76 * compress;
      const maxWidthPct = template === "eyecatch" ? 44 : 84;
      const fitCqw = maxWidthPct / (longestLine * charFactor);
      const baseLimits: Record<string, [number, number]> = {
        hero: lines.length >= 2 ? [13.2, 15.2] : [15.4, 20.4],
        lead: [9.2, 12.2],
        masthead: [6.8, 9.2],
        quote: [6.8, 9.2],
      };
      const [capW, capH] = baseLimits[block.role] ?? [9.2, 12.2];
      const safeW = Math.max(2.6, Math.min(capW, fitCqw));
      const safeH = lines.length >= 3 ? capH * 0.78 : capH;
      fontSizeExpr = `min(${safeW.toFixed(2)}cqw, ${safeH.toFixed(2)}cqh)`;
    }

    const baseTypography: CSSProperties = {
      fontFamily: FONT_VAR[font],
      fontSize: fontSizeExpr,
      fontWeight: font === "mono" ? 500 : font === "display" ? 700 : 800,
      fontStyle: block.italic ? "italic" : "normal",
      textTransform: block.uppercase ? "uppercase" : "none",
      lineHeight: getLineHeight(font, size),
      letterSpacing: getLetterSpacing(font, size),
      textAlign: align,
      margin: 0,
      animationDelay: reveal === "minimal" ? `${idx * 70}ms` : undefined,
    };

    // Freeform mode: exact 9-anchor absolute positioning (100% compatible with v1)
    if (template === "freeform") {
      const anchorKey = block.anchor ?? defaults.anchor;
      const placement = ANCHOR_PLACEMENTS[anchorKey];
      const widthKey = block.width ?? defaults.width;
      const baseT = placement.transform;
      const offsetT =
        block.offsetX || block.offsetY
          ? `translate(${block.offsetX ?? "0px"}, ${block.offsetY ?? "0px"})`
          : undefined;
      const combinedT = [baseT, offsetT].filter(Boolean).join(" ") || undefined;

      const freeStyle: CSSProperties = {
        ...baseTypography,
        position: "absolute",
        top: block.top ?? placement.top,
        right: block.right ?? placement.right,
        bottom: block.bottom ?? placement.bottom,
        left: block.left ?? placement.left,
        width: WIDTH_MAP[widthKey],
        maxWidth: "90%",
        transform: combinedT,
      };

      return (
        <Tag
          key={block.id ?? `${block.role}-${idx}`}
          data-role={block.role}
          data-tone-level={tone}
          data-anchor={anchorKey}
          className={cx("nerv-ts-block", reveal === "minimal" && "nerv-ts-reveal")}
          style={freeStyle}
        >
          {lines.map((line, li) => (
            <span
              key={li}
              className="nerv-ts-line"
              style={
                compress < 0.99
                  ? {
                      transform: `scaleX(${compress})`,
                      transformOrigin: getTransformOrigin(align),
                    }
                  : undefined
              }
            >
              {line}
            </span>
          ))}
        </Tag>
      );
    }

    // Structural CSS Grid Zone rendering — guaranteed 0 overlap across 4:3, 16:9, 21:9, 1:1
    return (
      <Tag
        key={block.id ?? `${block.role}-${idx}`}
        data-role={block.role}
        data-tone-level={tone}
        className={cx("nerv-ts-block", reveal === "minimal" && "nerv-ts-reveal")}
        style={{
          ...baseTypography,
          gridArea: zoneOverride?.gridArea,
        }}
      >
        {lines.map((line, li) => (
          <span
            key={li}
            className="nerv-ts-line"
            style={
              compress < 0.99
                ? {
                    transform: `scaleX(${compress})`,
                    transformOrigin: getTransformOrigin(align),
                  }
                : undefined
            }
          >
            {line}
          </span>
        ))}
      </Tag>
    );
  };

  // Partition blocks cleanly into structural zones for canonical templates
  const byRoles = (...roles: TitleScreenRole[]) =>
    blocks
      .map((block, idx) => ({ block, idx }))
      .filter(({ block }) => roles.includes(block.role));

  return (
    <div
      ref={ref}
      data-title-screen=""
      data-template={template}
      data-aspect={aspect}
      data-appearance={resolvedAppearance}
      data-palette={palette}
      className={cx("nerv-title-screen", className)}
      style={fullScreen ? { minHeight: "100vh", ...style } : style}
      {...rest}
    >
      <div
        className="nerv-title-screen-stage"
        data-aspect={aspect}
        style={{
          aspectRatio: aspect,
          ...(fullScreen ? { maxHeight: "100vh", width: "auto", maxWidth: "100%" } : {}),
        }}
      >
        {template === "freeform" ? (
          <div className="nerv-ts-freeform-layer">
            {blocks.map((block, idx) => renderBlock(block, idx))}
          </div>
        ) : template === "episode" ? (
          /* Canonical Episode Card: top-left (label + lead) -> lower-right (hero) -> clean bottom bar (footer + quote) */
          <div className="nerv-ts-grid nerv-ts-grid-episode">
            <div className="nerv-ts-zone-top">
              {byRoles("masthead", "label", "lead", "support").map(({ block, idx }) =>
                renderBlock(block, idx, { align: "left" })
              )}
            </div>
            <div className="nerv-ts-zone-hero-right">
              {byRoles("hero").map(({ block, idx }) =>
                renderBlock(block, idx, { align: "right" })
              )}
            </div>
            {(byRoles("footer", "quote").length > 0) && (
              <div className="nerv-ts-zone-bottom-split">
                <div className="nerv-ts-zone-bottom-left">
                  {byRoles("footer").map(({ block, idx }) =>
                    renderBlock(block, idx, { align: "left" })
                  )}
                </div>
                <div className="nerv-ts-zone-bottom-right">
                  {byRoles("quote").map(({ block, idx }) =>
                    renderBlock(block, idx, { align: "right" })
                  )}
                </div>
              </div>
            )}
          </div>
        ) : template === "eyecatch" ? (
          /* Classic Mid-Episode Split Eyecatch: Left Japanese/Episode Stack | Hairline Rule | Right English Title */
          <div className="nerv-ts-grid nerv-ts-grid-eyecatch">
            <div className="nerv-ts-eye-left">
              {byRoles("label", "masthead", "lead", "footer").map(({ block, idx }) =>
                renderBlock(block, idx, { align: "left" })
              )}
            </div>
            <div className="nerv-ts-eye-rule" aria-hidden="true" />
            <div className="nerv-ts-eye-right">
              {byRoles("hero", "support", "quote").map(({ block, idx }) =>
                renderBlock(block, idx, { align: "right" })
              )}
            </div>
          </div>
        ) : (
          /* Canonical Finale (Ep.26) & Stacked Cards: Masthead/Lead -> Full-Width Hero -> Bottom Split (Label/Footer + Quote/Support) */
          <div className="nerv-ts-grid nerv-ts-grid-finale">
            <div className="nerv-ts-zone-top">
              {byRoles("masthead", "lead").map(({ block, idx }) =>
                renderBlock(block, idx, { align: "left" })
              )}
            </div>
            <div className="nerv-ts-zone-hero-center">
              {byRoles("hero").map(({ block, idx }) =>
                renderBlock(block, idx, { align: "left" })
              )}
            </div>
            <div className="nerv-ts-zone-bottom-split">
              <div className="nerv-ts-zone-bottom-left">
                {byRoles("label", "footer").map(({ block, idx }) =>
                  renderBlock(block, idx, { align: "left" })
                )}
              </div>
              <div className="nerv-ts-zone-bottom-right">
                {byRoles("quote", "support").map(({ block, idx }) =>
                  renderBlock(block, idx, { align: "right" })
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
});
