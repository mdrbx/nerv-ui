import { forwardRef, type HTMLAttributes, type ReactNode } from "react";
import type { NervTone } from "../theme";
import { Badge } from "../components/Badge";
import { Progress } from "../telemetry/Progress";
import { cx } from "../utils/cx";

export interface UnitDossierField {
  label: string;
  value: ReactNode;
  tone?: NervTone;
}

export interface UnitDossierProps extends HTMLAttributes<HTMLDivElement> {
  code: string;
  name: string;
  role?: string;
  status?: string;
  /** Optional entry plug / terminal identifier (e.g. "PLUG-01"). */
  plugNumber?: string;
  /** Optional clearance / check status plate (e.g. "CLEARED // LEVEL 4"). */
  clearance?: string;
  /** Optional operator portrait URL displayed inside an optical capture frame. */
  imageUrl?: string;
  tone?: NervTone;
  syncRatio?: number;
  fields?: UnitDossierField[];
  avatar?: ReactNode;
}

const FIELD_GLYPH: Partial<Record<NervTone, string>> = {
  nominal: "●",
  warning: "◆",
  alert: "▲",
  info: "■",
};

/**
 * Structured operator / unit dossier card with code plate, optional optical portrait,
 * sync meter, clearance badge, and tone-coded key-value telemetry grid.
 */
export const UnitDossier = forwardRef<HTMLDivElement, UnitDossierProps>(
  function UnitDossier(
    {
      code,
      name,
      role = "ASSIGNED OPERATOR",
      status = "ACTIVE",
      plugNumber,
      clearance,
      imageUrl,
      tone = "nominal",
      syncRatio,
      fields = [],
      avatar,
      className,
      ...rest
    },
    ref
  ) {
    return (
      <div ref={ref} data-tone={tone} className={cx("nerv-dossier", className)} {...rest}>
        <div className="nerv-dossier-visual">
          {avatar ? (
            avatar
          ) : imageUrl ? (
            <div className="nerv-dossier-photo-frame">
              <img src={imageUrl} alt={name} className="nerv-dossier-photo" />
            </div>
          ) : (
            <svg width="64" height="64" viewBox="0 0 64 64" aria-hidden="true">
              <rect x="2" y="2" width="60" height="60" fill="none" stroke="var(--nerv-border)" strokeWidth="1" />
              <path d="M2 12 L2 2 L12 2 M52 2 L62 2 L62 12 M2 52 L2 62 L12 62 M52 62 L62 62 L62 52" fill="none" stroke="var(--_tone)" strokeWidth="1.6" />
              <line x1="32" y1="6" x2="32" y2="58" stroke="var(--nerv-border-soft)" strokeWidth="0.7" strokeDasharray="2 2" />
              <line x1="6" y1="32" x2="58" y2="32" stroke="var(--nerv-border-soft)" strokeWidth="0.7" strokeDasharray="2 2" />
              <circle cx="32" cy="23" r="9.5" fill="none" stroke="var(--_tone)" strokeWidth="1.5" />
              <path d="M14 55 C16 40 48 40 50 55" fill="none" stroke="var(--_tone)" strokeWidth="1.5" />
            </svg>
          )}
          <span className="nerv-type-mono" style={{ fontSize: "0.625rem", color: "var(--nerv-accent)", fontWeight: 700 }}>
            {code}
          </span>
          {plugNumber && (
            <span className="nerv-type-mono" style={{ fontSize: "0.56rem", color: "var(--nerv-ink-muted)" }}>
              {plugNumber}
            </span>
          )}
        </div>

        <div style={{ padding: "var(--nerv-space-3)", display: "flex", flexDirection: "column", gap: "var(--nerv-space-3)" }}>
          <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: "0.5rem" }}>
            <div>
              <div className="nerv-type-display" style={{ fontSize: "1.35rem", color: "var(--nerv-ink-strong)" }}>
                {name}
              </div>
              <div className="nerv-type-mono" style={{ fontSize: "var(--nerv-text-2xs)", color: "var(--nerv-ink-muted)" }}>
                {role}
              </div>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: "0.35rem", flexWrap: "wrap" }}>
              {clearance && (
                <Badge tone="accent" variant="subtle" showGlyph={false}>
                  {clearance}
                </Badge>
              )}
              <Badge tone={tone} variant="outline">
                {status}
              </Badge>
            </div>
          </div>

          {syncRatio !== undefined && (
            <Progress
              label="NEURAL SYNC RATIO"
              value={syncRatio}
              tone={syncRatio < 40 ? "alert" : syncRatio < 65 ? "warning" : "nominal"}
            />
          )}

          {fields.length > 0 && (
            <div className="nerv-dossier-fields">
              {fields.map((f) => {
                const glyph = f.tone ? FIELD_GLYPH[f.tone] : undefined;
                return (
                  <div
                    key={f.label}
                    data-tone={f.tone}
                    style={{
                      borderTop: `1px solid ${f.tone ? "var(--_tone)" : "var(--nerv-border-soft)"}`,
                      paddingTop: "0.25rem",
                    }}
                  >
                    <div className="nerv-type-label" style={{ fontSize: "0.5625rem", color: "var(--nerv-ink-subtle)" }}>
                      {f.label}
                    </div>
                    <div
                      className="nerv-type-mono"
                      style={{
                        fontSize: "var(--nerv-text-xs)",
                        color: f.tone ? "var(--_tone)" : "var(--nerv-ink)",
                        fontWeight: f.tone ? 700 : 400,
                      }}
                    >
                      {glyph ? `${glyph} ` : ""}
                      {f.value}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    );
  }
);
