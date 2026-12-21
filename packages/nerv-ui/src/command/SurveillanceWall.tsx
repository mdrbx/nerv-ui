import { forwardRef, useEffect, useRef, useState, type HTMLAttributes, type ReactNode } from "react";
import { subscribeNervClock, useNervBeat, usePrefersReducedMotion } from "../clock";
import { useNervShell, type NervTone } from "../theme";
import { cx } from "../utils/cx";

export type FeedStatus = "active" | "warning" | "signal-lost" | "offline";
export type FeedVisualMode = "radar" | "thermal" | "lidar" | "wireframe";

export interface SurveillanceFeed {
  id: string;
  label: string;
  subLabel?: string;
  status?: FeedStatus;
  /** Procedural optical sensor style when no videoUrl/imageUrl is supplied. */
  visualMode?: FeedVisualMode;
  videoUrl?: string;
  imageUrl?: string;
  children?: ReactNode;
}

export interface SurveillanceWallProps extends HTMLAttributes<HTMLDivElement> {
  title?: string;
  feeds: SurveillanceFeed[];
  columns?: 2 | 3 | 4;
  showTimecode?: boolean;
  onFeedSelect?: (feed: SurveillanceFeed) => void;
}

const FEED_MODES: FeedVisualMode[] = ["radar", "thermal", "lidar", "wireframe"];

function ProceduralFeedCanvas({
  status,
  seed,
  visualMode,
}: {
  status: FeedStatus;
  seed: number;
  visualMode?: FeedVisualMode;
}) {
  const { skin } = useNervShell();
  const reduced = usePrefersReducedMotion();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const mode = visualMode ?? FEED_MODES[seed % FEED_MODES.length]!;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let lastDraw = 0;
    const draw = (tSec: number) => {
      const w = 220;
      const h = 136;
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }

      ctx.fillStyle = skin.background;
      ctx.fillRect(0, 0, w, h);

      if (status === "signal-lost" || status === "offline") {
        // Procedural analog static snow + horizontal sync tear bands
        ctx.fillStyle = status === "signal-lost" ? skin.warning : skin.inkMuted;
        for (let i = 0; i < 110; i += 1) {
          const rx = ((Math.sin(i * 12.9898 + tSec * 19 + seed) * 43758.5453) % 1 + 1) % 1;
          const ry = ((Math.cos(i * 78.233 + tSec * 11 + seed) * 24634.6345) % 1 + 1) % 1;
          ctx.globalAlpha = 0.14 + rx * 0.25;
          ctx.fillRect(rx * w, ry * h, 5 + rx * 18, 2);
        }
        const tearY = ((tSec * 48 + seed * 29) % h);
        ctx.globalAlpha = 0.35;
        ctx.fillRect(0, tearY, w, 4);
        ctx.globalAlpha = 1;
        return;
      }

      const color = status === "warning" ? skin.alert : skin.nominal;

      // Subtle tactical grid backdrop
      ctx.strokeStyle = skin.grid;
      ctx.lineWidth = 1;
      for (let x = 22; x < w; x += 22) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
        ctx.stroke();
      }
      for (let y = 22; y < h; y += 22) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }

      if (mode === "radar") {
        // Rotating polar radar sweep + contact blips
        const cx0 = w * 0.5;
        const cy0 = h * 0.52;
        ctx.strokeStyle = color;
        ctx.globalAlpha = 0.45;
        for (const r of [18, 36, 54]) {
          ctx.beginPath();
          ctx.arc(cx0, cy0, r, 0, Math.PI * 2);
          ctx.stroke();
        }
        const ang = tSec * 1.45 + seed;
        ctx.globalAlpha = 0.9;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(cx0, cy0);
        ctx.lineTo(cx0 + Math.cos(ang) * 56, cy0 + Math.sin(ang) * 56);
        ctx.stroke();
        // Contact blip
        ctx.fillStyle = status === "warning" ? skin.alert : skin.accent;
        ctx.fillRect(cx0 + Math.cos(seed + 1.1) * 30 - 2.5, cy0 + Math.sin(seed + 1.1) * 26 - 2.5, 5, 5);
      } else if (mode === "thermal") {
        // Thermal hotspot contour ellipses & bar scale
        const hx = w * 0.52 + Math.sin(tSec * 0.6 + seed) * 24;
        const hy = h * 0.5 + Math.cos(tSec * 0.8 + seed) * 14;
        for (let k = 4; k >= 1; k -= 1) {
          ctx.fillStyle = k === 1 ? skin.alert : k === 2 ? skin.warning : color;
          ctx.globalAlpha = 0.14 + (5 - k) * 0.08;
          ctx.beginPath();
          ctx.ellipse(hx, hy, k * 14, k * 9.5, 0.25, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = 0.85;
        ctx.strokeStyle = color;
        ctx.strokeRect(hx - 16, hy - 12, 32, 24);
      } else if (mode === "lidar") {
        // Moving depth elevation profile + scan beam
        ctx.strokeStyle = color;
        ctx.lineWidth = 1.3;
        ctx.globalAlpha = 0.85;
        for (let layer = 0; layer < 3; layer += 1) {
          ctx.beginPath();
          for (let x = 0; x <= w; x += 6) {
            const u = x / w;
            const y =
              h * (0.38 + layer * 0.18) +
              Math.sin(u * 10 + tSec * 1.2 + layer * 1.7 + seed) * 10 +
              Math.cos(u * 19 - tSec * 0.9 + seed) * 4;
            if (x === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.stroke();
        }
      } else {
        // Wireframe corridor perspective vanishing lines (Central Dogma shaft)
        const vx = w * 0.5 + Math.sin(tSec * 0.5 + seed) * 12;
        const vy = h * 0.48 + Math.cos(tSec * 0.7 + seed) * 8;
        ctx.strokeStyle = color;
        ctx.globalAlpha = 0.65;
        ctx.lineWidth = 1;
        for (const s of [0.22, 0.44, 0.72, 0.95]) {
          const rw = w * s;
          const rh = h * s;
          ctx.strokeRect(vx - rw / 2, vy - rh / 2, rw, rh);
        }
        ctx.beginPath();
        ctx.moveTo(0, 0); ctx.lineTo(vx, vy);
        ctx.moveTo(w, 0); ctx.lineTo(vx, vy);
        ctx.moveTo(0, h); ctx.lineTo(vx, vy);
        ctx.moveTo(w, h); ctx.lineTo(vx, vy);
        ctx.stroke();
      }

      // Vertical optical scanline
      const scanY = ((tSec * 34 + seed * 19) % h);
      ctx.fillStyle = color;
      ctx.globalAlpha = 0.22;
      ctx.fillRect(0, scanY, w, 3);
      ctx.globalAlpha = 1;
    };

    draw(0);
    if (reduced) return;
    return subscribeNervClock((frame) => {
      if (frame.nowMs - lastDraw >= 66) {
        lastDraw = frame.nowMs;
        draw(frame.nowMs / 1000);
      }
    });
  }, [skin, status, seed, mode, reduced]);

  return (
    <canvas
      ref={canvasRef}
      style={{ position: "absolute", inset: 0, width: "100%", height: "100%", display: "block" }}
      aria-hidden="true"
    />
  );
}

const STATUS_TONE: Record<FeedStatus, NervTone> = {
  active: "nominal",
  warning: "alert",
  "signal-lost": "warning",
  offline: "neutral",
};

/**
 * Multi-camera intercept wall with procedural Canvas signal/noise synthesis,
 * video/image feed support, click-to-expand inspection, and full 5-theme skinning.
 */
export const SurveillanceWall = forwardRef<HTMLDivElement, SurveillanceWallProps>(
  function SurveillanceWall(
    {
      title = "OPTICAL INTERCEPT WALL // 監視網",
      feeds,
      columns = 3,
      showTimecode = true,
      onFeedSelect,
      className,
      ...rest
    },
    ref
  ) {
    const { beatIndex } = useNervBeat(showTimecode);
    const [focusedId, setFocusedId] = useState<string | null>(null);
    const [timecode, setTimecode] = useState("00:00:00");

    useEffect(() => {
      if (!showTimecode) return;
      const now = new Date();
      setTimecode(
        `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}:${String(now.getSeconds()).padStart(2, "0")}`
      );
    }, [beatIndex, showTimecode]);

    const visibleFeeds = focusedId ? feeds.filter((f) => f.id === focusedId) : feeds;
    const gridCols = focusedId ? 1 : columns;

    return (
      <div ref={ref} className={cx("nerv-surveillance", className)} {...rest}>
        <div className="nerv-instrument-head">
          <span className="nerv-chart-title">{title}</span>
          <div style={{ display: "inline-flex", alignItems: "center", gap: "0.75rem" }}>
            {focusedId && (
              <button
                type="button"
                className="nerv-dialog-close"
                style={{ width: "auto", padding: "0 0.45rem", fontSize: "0.625rem" }}
                onClick={() => setFocusedId(null)}
              >
                ALL FEEDS ({feeds.length})
              </button>
            )}
            {showTimecode && <span className="nerv-chart-sub">TC {timecode}</span>}
          </div>
        </div>

        <div
          className="nerv-surveillance-grid"
          style={{
            gridTemplateColumns: `repeat(${gridCols}, minmax(0, 1fr))`,
          }}
        >
          {visibleFeeds.map((feed, idx) => {
            const status: FeedStatus = feed.status ?? "active";
            const tone = STATUS_TONE[status];

            return (
              <div
                key={feed.id}
                role="button"
                tabIndex={0}
                data-status={status}
                data-tone={tone}
                className="nerv-surveillance-cell"
                aria-label={`${feed.id} ${feed.label} (${status})`}
                onClick={() => {
                  setFocusedId((prev) => (prev === feed.id ? null : feed.id));
                  onFeedSelect?.(feed);
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setFocusedId((prev) => (prev === feed.id ? null : feed.id));
                    onFeedSelect?.(feed);
                  }
                }}
              >
                {feed.videoUrl ? (
                  <video
                    src={feed.videoUrl}
                    autoPlay
                    loop
                    muted
                    playsInline
                    style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }}
                  />
                ) : feed.imageUrl ? (
                  <img
                    src={feed.imageUrl}
                    alt=""
                    style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", opacity: 0.6 }}
                  />
                ) : (
                  <ProceduralFeedCanvas status={status} seed={idx + 1} visualMode={feed.visualMode} />
                )}

                {feed.children && (
                  <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
                    {feed.children}
                  </div>
                )}

                {/* Top camera ID tag */}
                <div
                  className="nerv-type-mono"
                  style={{
                    position: "absolute",
                    top: 6,
                    left: 6,
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "0.35rem",
                    padding: "0.1rem 0.35rem",
                    background: "var(--nerv-overlay)",
                    border: "1px solid var(--_tone)",
                    color: "var(--_tone)",
                    fontSize: "0.625rem",
                  }}
                >
                  <span>●</span>
                  <span>{feed.id}</span>
                </div>

                {/* Top-right live REC & FPS telemetry badge */}
                {status === "active" && (
                  <div
                    className="nerv-type-mono"
                    style={{
                      position: "absolute",
                      top: 6,
                      right: 6,
                      display: "inline-flex",
                      alignItems: "center",
                      gap: "0.3rem",
                      padding: "0.1rem 0.35rem",
                      background: "var(--nerv-overlay)",
                      border: "1px solid var(--nerv-border)",
                      color: "var(--nerv-ink-muted)",
                      fontSize: "0.5625rem",
                    }}
                  >
                    <span className="nerv-blink" style={{ color: "var(--nerv-alert)" }}>●</span>
                    <span>REC 29.97</span>
                  </div>
                )}

                {/* Center status stamp when degraded */}
                {status !== "active" && (
                  <div
                    className={cx("nerv-type-label", status === "warning" && "nerv-blink")}
                    style={{
                      position: "absolute",
                      top: "50%",
                      left: "50%",
                      transform: "translate(-50%, -50%)",
                      padding: "0.2rem 0.55rem",
                      border: "2px solid var(--_tone)",
                      background: "var(--nerv-overlay)",
                      color: "var(--_tone)",
                    }}
                  >
                    {status.replace("-", " ").toUpperCase()}
                  </div>
                )}

                {/* Bottom location bar */}
                <div
                  style={{
                    position: "absolute",
                    left: 0,
                    right: 0,
                    bottom: 0,
                    padding: "0.25rem 0.45rem",
                    background: "var(--nerv-overlay)",
                    borderTop: "1px solid var(--nerv-border-soft)",
                    display: "flex",
                    justifyContent: "space-between",
                    gap: "0.5rem",
                  }}
                >
                  <span className="nerv-type-label" style={{ fontSize: "0.625rem", color: "var(--nerv-ink-strong)" }}>
                    {feed.label}
                  </span>
                  {feed.subLabel && (
                    <span className="nerv-type-mono" style={{ fontSize: "0.5625rem", color: "var(--nerv-ink-muted)" }}>
                      {feed.subLabel}
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }
);
