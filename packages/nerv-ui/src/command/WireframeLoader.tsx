import { forwardRef, useEffect, useRef, type HTMLAttributes } from "react";
import { subscribeNervClock, usePrefersReducedMotion } from "../clock";
import { useNervShell, type NervTone } from "../theme";
import { cx } from "../utils/cx";

export type WireframeShape = "octahedron" | "cube" | "prism";

export interface WireframeLoaderProps extends HTMLAttributes<HTMLDivElement> {
  shape?: WireframeShape;
  size?: number;
  label?: string;
  tone?: Extract<NervTone, "accent" | "nominal" | "alert" | "info" | "harmonic">;
}

type Vec3 = readonly [number, number, number];

const SHAPES: Record<WireframeShape, { verts: Vec3[]; edges: Array<[number, number]> }> = {
  octahedron: {
    verts: [
      [0, 1.25, 0],
      [1, 0, 0],
      [0, 0, 1],
      [-1, 0, 0],
      [0, 0, -1],
      [0, -1.25, 0],
    ],
    edges: [
      [0, 1], [0, 2], [0, 3], [0, 4],
      [5, 1], [5, 2], [5, 3], [5, 4],
      [1, 2], [2, 3], [3, 4], [4, 1],
    ],
  },
  cube: {
    verts: [
      [-0.85, -0.85, -0.85], [0.85, -0.85, -0.85], [0.85, 0.85, -0.85], [-0.85, 0.85, -0.85],
      [-0.85, -0.85, 0.85], [0.85, -0.85, 0.85], [0.85, 0.85, 0.85], [-0.85, 0.85, 0.85],
    ],
    edges: [
      [0, 1], [1, 2], [2, 3], [3, 0],
      [4, 5], [5, 6], [6, 7], [7, 4],
      [0, 4], [1, 5], [2, 6], [3, 7],
    ],
  },
  prism: {
    verts: [
      [0, 1.1, 0.9], [-0.9, 1.1, -0.6], [0.9, 1.1, -0.6],
      [0, -1.1, 0.9], [-0.9, -1.1, -0.6], [0.9, -1.1, -0.6],
    ],
    edges: [
      [0, 1], [1, 2], [2, 0],
      [3, 4], [4, 5], [5, 3],
      [0, 3], [1, 4], [2, 5],
    ],
  },
};

/**
 * Lightweight 3D perspective-projected Canvas wireframe loader (zero Three.js dependency).
 * Reacts automatically to all 5 themes via useNervShell().skin.
 */
export const WireframeLoader = forwardRef<HTMLDivElement, WireframeLoaderProps>(
  function WireframeLoader(
    { shape = "octahedron", size = 96, label = "COMPUTING", tone = "accent", className, ...rest },
    ref
  ) {
    const { skin, fx } = useNervShell();
    const reduced = usePrefersReducedMotion();
    const canvasRef = useRef<HTMLCanvasElement | null>(null);

    useEffect(() => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      const geo = SHAPES[shape];
      const stroke =
        tone === "nominal"
          ? skin.nominal
          : tone === "alert"
            ? skin.alert
            : tone === "info"
              ? skin.info
              : tone === "harmonic"
                ? skin.harmonic
                : skin.accent;

      const draw = (tSec: number) => {
        const dpr = window.devicePixelRatio || 1;
        if (canvas.width !== Math.round(size * dpr) || canvas.height !== Math.round(size * dpr)) {
          canvas.width = Math.round(size * dpr);
          canvas.height = Math.round(size * dpr);
        }

        ctx.save();
        ctx.scale(dpr, dpr);
        ctx.clearRect(0, 0, size, size);

        const ay = tSec * 1.15;
        const ax = 0.42 + Math.sin(tSec * 0.65) * 0.22;
        const cosY = Math.cos(ay);
        const sinY = Math.sin(ay);
        const cosX = Math.cos(ax);
        const sinX = Math.sin(ax);

        const projected = geo.verts.map(([vx, vy, vz]) => {
          const rx = vx * cosY - vz * sinY;
          const rz1 = vx * sinY + vz * cosY;
          const ry = vy * cosX - rz1 * sinX;
          const rz = vy * sinX + rz1 * cosX;
          const scale = 2.6 / (3.8 - rz);
          return {
            x: size / 2 + rx * (size * 0.34) * scale,
            y: size / 2 - ry * (size * 0.34) * scale,
            z: rz,
          };
        });

        ctx.strokeStyle = stroke;
        ctx.lineWidth = skin.strokeWidth;
        if (fx !== "off" && skin.glowBlur > 0) {
          ctx.shadowColor = stroke;
          ctx.shadowBlur = skin.glowBlur * 0.8;
        }

        for (const [a, b] of geo.edges) {
          const pa = projected[a]!;
          const pb = projected[b]!;
          ctx.beginPath();
          ctx.moveTo(pa.x, pa.y);
          ctx.lineTo(pb.x, pb.y);
          ctx.stroke();
        }

        // Draw crisp vertices
        ctx.fillStyle = stroke;
        for (const p of projected) {
          ctx.fillRect(p.x - 1.5, p.y - 1.5, 3, 3);
        }

        ctx.restore();
      };

      draw(0.4);
      if (reduced) return;
      return subscribeNervClock((frame) => draw(frame.nowMs / 1000));
    }, [shape, size, tone, skin, fx, reduced]);

    return (
      <div
        ref={ref}
        role="status"
        aria-label={label}
        data-tone={tone}
        className={cx("nerv-wireframe-loader", className)}
        {...rest}
      >
        <canvas
          ref={canvasRef}
          data-bloom="box"
          style={{ width: size, height: size, display: "block" }}
          aria-hidden="true"
        />
        {label && (
          <span className="nerv-type-mono" style={{ fontSize: "var(--nerv-text-2xs)", color: "var(--_tone)" }}>
            {label}
          </span>
        )}
      </div>
    );
  }
);
