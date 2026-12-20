import {
  forwardRef,
  useEffect,
  useRef,
  useState,
  type HTMLAttributes,
  type PointerEvent as ReactPointerEvent,
} from "react";
import { subscribeNervClock, usePrefersReducedMotion } from "../clock";
import { useNervShell } from "../theme";
import { Button } from "../components/Button";
import { cx } from "../utils/cx";

export interface WunderHudProps extends HTMLAttributes<HTMLDivElement> {
  title?: string;
  jpLabel?: string;
  vesselName?: string;
  /** Base altitude in meters (default: 12400). */
  altitudeM?: number;
  /** Base airspeed in Mach (default: 1.42). */
  mach?: number;
  height?: number;
  interactive?: boolean;
}

const FLEET_SHIPS = [
  { id: "WUNDER", status: "FLAGSHIP" },
  { id: "ERBSÜNDE", status: "ESCORT-01" },
  { id: "ERLÖSUNG", status: "ESCORT-02" },
  { id: "GEBET", status: "ESCORT-03" },
];

/**
 * Rebuild 3.33 / 3.0+1.01 AAA Wunder Spherical AR Bridge HUD ("AAA WUNDER // WILLE").
 * Renders an interactive aeronautical pitch/roll artificial horizon, scrolling altitude
 * & velocity ladders, main-engine ignition turbine vectors, and NHG fleet strip.
 */
export const WunderHud = forwardRef<HTMLDivElement, WunderHudProps>(
  function WunderHud(
    {
      title = "AAA WUNDER // SPHERICAL AR BRIDGE",
      jpLabel = "ヴィレ艦橋HUD",
      vesselName = "AAA WUNDER · MAIN ENGINE",
      altitudeM = 12400,
      mach = 1.42,
      height = 300,
      interactive = true,
      className,
      ...rest
    },
    ref
  ) {
    const { skin, theme, playSfx } = useNervShell();
    const reduced = usePrefersReducedMotion();
    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const [ignition, setIgnition] = useState(false);
    const ignitionRef = useRef(false);
    ignitionRef.current = ignition;
    const tiltRef = useRef({ pitch: 0, roll: 0, active: false });

    useEffect(() => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      const isLight = theme === "blueprint";

      const draw = (tSec: number) => {
        const dpr = window.devicePixelRatio || 1;
        const w = canvas.clientWidth || 580;
        const h = canvas.clientHeight || height;
        if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
          canvas.width = Math.round(w * dpr);
          canvas.height = Math.round(h * dpr);
        }

        ctx.save();
        ctx.scale(dpr, dpr);
        ctx.fillStyle = skin.background;
        ctx.fillRect(0, 0, w, h);

        const cx0 = w * 0.5;
        const cy0 = h * 0.5;
        const isBoost = ignitionRef.current;
        const primary = isBoost ? skin.accent : skin.info;
        const secondary = isBoost ? skin.alert : skin.nominal;

        const pitchDeg = tiltRef.current.active
          ? tiltRef.current.pitch
          : Math.sin(tSec * 0.55) * 9;
        const rollRad = tiltRef.current.active
          ? (tiltRef.current.roll * Math.PI) / 180
          : Math.sin(tSec * 0.38) * 0.14;

        // 1. Spherical AR Horizon & Pitch Ladder (rotated by roll, shifted by pitch)
        ctx.save();
        ctx.beginPath();
        ctx.rect(64, 24, w - 128, h - 48);
        ctx.clip();

        ctx.translate(cx0, cy0);
        ctx.rotate(rollRad);

        const pxPerDeg = 4.5;
        const pitchOffset = pitchDeg * pxPerDeg;

        // Artificial Horizon line
        ctx.strokeStyle = secondary;
        ctx.globalAlpha = 0.85;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(-w * 0.34, pitchOffset);
        ctx.lineTo(-28, pitchOffset);
        ctx.moveTo(28, pitchOffset);
        ctx.lineTo(w * 0.34, pitchOffset);
        ctx.stroke();

        // Pitch degree rungs (-30 .. +30 every 10 deg)
        ctx.font = `700 8.5px ${skin.monoFont}`;
        ctx.fillStyle = primary;
        ctx.strokeStyle = primary;
        for (let deg = -30; deg <= 30; deg += 10) {
          if (deg === 0) continue;
          const ry = pitchOffset - deg * pxPerDeg;
          const rungW = Math.abs(deg) % 20 === 0 ? 54 : 34;
          ctx.globalAlpha = 0.62;
          ctx.lineWidth = 1.1;
          if (deg < 0) ctx.setLineDash([4, 3]);
          else ctx.setLineDash([]);
          ctx.beginPath();
          ctx.moveTo(-rungW, ry); ctx.lineTo(-18, ry);
          ctx.moveTo(18, ry); ctx.lineTo(rungW, ry);
          ctx.stroke();
          ctx.setLineDash([]);

          ctx.textAlign = "right";
          ctx.fillText(`${deg > 0 ? `+${deg}` : deg}`, -rungW - 5, ry + 3);
          ctx.textAlign = "left";
          ctx.fillText(`${deg > 0 ? `+${deg}` : deg}`, rungW + 5, ry + 3);
        }
        ctx.restore();

        // 2. Central Spherical Concentric AR Rings & Main Engine Turbine Arcs
        const ringR = Math.min(w - 140, h - 64) * 0.42;
        ctx.strokeStyle = primary;
        ctx.globalAlpha = isLight ? 0.45 : 0.36;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(cx0, cy0, ringR, 0, Math.PI * 2);
        ctx.stroke();

        // Spinning turbine arc segments
        const turbSpin = tSec * (isBoost ? 3.2 : 0.9);
        ctx.strokeStyle = secondary;
        ctx.globalAlpha = isBoost ? 0.92 : 0.65;
        ctx.lineWidth = isBoost ? 2.6 : 1.8;
        for (let k = 0; k < 3; k += 1) {
          const a0 = turbSpin + (k * Math.PI * 2) / 3;
          ctx.beginPath();
          ctx.arc(cx0, cy0, ringR * 0.72, a0, a0 + 0.85);
          ctx.stroke();
        }

        // Fixed aircraft boresight chevron W
        ctx.strokeStyle = skin.accent;
        ctx.globalAlpha = 0.95;
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(cx0 - 20, cy0);
        ctx.lineTo(cx0 - 8, cy0);
        ctx.lineTo(cx0 - 4, cy0 + 6);
        ctx.lineTo(cx0, cy0);
        ctx.lineTo(cx0 + 4, cy0 + 6);
        ctx.lineTo(cx0 + 8, cy0);
        ctx.lineTo(cx0 + 20, cy0);
        ctx.stroke();

        // 3. Left Altitude Ladder & Right Velocity/Mach Ladder
        const drawLadder = (side: "left" | "right", value: number, unit: string) => {
          const xEdge = side === "left" ? 54 : w - 54;
          const dir = side === "left" ? -1 : 1;
          ctx.strokeStyle = primary;
          ctx.globalAlpha = 0.6;
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.moveTo(xEdge, 24);
          ctx.lineTo(xEdge, h - 24);
          ctx.stroke();

          const scroll = (tSec * (isBoost ? 48 : 16)) % 18;
          for (let y = 30 + scroll; y < h - 26; y += 18) {
            ctx.beginPath();
            ctx.moveTo(xEdge, y);
            ctx.lineTo(xEdge + dir * 7, y);
            ctx.stroke();
          }

          // Center digital tape readout box
          const bx = side === "left" ? 6 : w - 50;
          ctx.globalAlpha = 0.94;
          ctx.fillStyle = skin.background;
          ctx.fillRect(bx, cy0 - 11, 44, 22);
          ctx.strokeStyle = secondary;
          ctx.strokeRect(bx + 0.5, cy0 - 10.5, 43, 21);
          ctx.fillStyle = secondary;
          ctx.font = `700 9px ${skin.monoFont}`;
          ctx.textAlign = "center";
          ctx.fillText(side === "left" ? `${Math.round(value)}` : value.toFixed(2), bx + 22, cy0 - 1);
          ctx.fillStyle = skin.inkMuted;
          ctx.font = `7px ${skin.monoFont}`;
          ctx.fillText(unit, bx + 22, cy0 + 8);
        };

        const liveAlt = altitudeM + Math.sin(tSec * 0.7) * 42 + (isBoost ? tSec * 12 : 0);
        const liveMach = mach + (isBoost ? 0.68 : 0) + Math.sin(tSec * 1.1) * 0.03;
        drawLadder("left", liveAlt, "ALT M");
        drawLadder("right", liveMach, "MACH");

        // Top heading compass tape
        ctx.globalAlpha = 0.85;
        ctx.fillStyle = primary;
        ctx.font = `700 8.5px ${skin.monoFont}`;
        ctx.textAlign = "center";
        ctx.fillText(
          `HDG ${String(Math.round((270 + Math.sin(tSec * 0.2) * 14) % 360)).padStart(3, "0")}° · PITCH ${pitchDeg >= 0 ? "+" : ""}${pitchDeg.toFixed(1)}° · ${isBoost ? "MAIN ENGINE IGNITION" : "CRUISE VECTOR"}`,
          cx0,
          15
        );

        ctx.restore();
      };

      draw(0);
      if (reduced) return;
      return subscribeNervClock((frame) => draw(frame.nowMs / 1000));
    }, [skin, theme, altitudeM, mach, height, reduced]);

    const handlePointerMove = (e: ReactPointerEvent<HTMLCanvasElement>) => {
      if (!interactive) return;
      const rect = e.currentTarget.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / Math.max(1, rect.width) - 0.5;
      const ny = (e.clientY - rect.top) / Math.max(1, rect.height) - 0.5;
      tiltRef.current = {
        pitch: -ny * 38,
        roll: nx * 36,
        active: true,
      };
    };

    return (
      <div
        ref={ref}
        data-ignition={ignition ? "true" : "false"}
        className={cx("nerv-instrument-frame nerv-wunder-frame", className)}
        {...rest}
      >
        <div className="nerv-instrument-head">
          <div style={{ display: "flex", alignItems: "baseline", gap: "0.5rem" }}>
            <span className="nerv-chart-title">{title}</span>
            <span className="nerv-chart-jp">{jpLabel}</span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "0.45rem" }}>
            <span className="nerv-chart-sub">{vesselName}</span>
            <Button
              size="sm"
              variant={ignition ? "danger" : "primary"}
              onClick={() => {
                setIgnition((prev) => {
                  playSfx(!prev ? "breach" : "confirm");
                  return !prev;
                });
              }}
            >
              {ignition ? "CUT THRUST" : "MAIN ENGINE START"}
            </Button>
          </div>
        </div>

        <canvas
          ref={canvasRef}
          data-bloom="box"
          className="nerv-instrument-canvas"
          style={{ height, cursor: interactive ? "crosshair" : undefined }}
          onPointerMove={handlePointerMove}
          onPointerLeave={() => {
            tiltRef.current.active = false;
          }}
          aria-label={`${title} (${ignition ? "main engine ignition" : "cruise vector"})`}
        />

        <div className="nerv-wunder-fleet" aria-label="NHG fleet formation">
          {FLEET_SHIPS.map((ship, idx) => (
            <div key={ship.id} className="nerv-wunder-ship" data-primary={idx === 0 ? "true" : undefined}>
              <strong>{ship.id}</strong>
              <span>{ship.status}</span>
            </div>
          ))}
        </div>
      </div>
    );
  }
);
