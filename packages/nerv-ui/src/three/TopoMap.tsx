import {
  forwardRef,
  useEffect,
  useMemo,
  useRef,
  useState,
  type HTMLAttributes,
  type PointerEvent as ReactPointerEvent,
  type WheelEvent as ReactWheelEvent,
} from "react";
import * as THREE from "three";
import { usePrefersReducedMotion } from "../clock";
import { useNervShell, type NervTone } from "../theme";
import { cx } from "../utils/cx";

export type TopoTerrainPreset = "geofront" | "caldera" | "ridge";

export interface TopoTarget {
  id: string;
  label: string;
  /** Normalized terrain coordinates in [-1, 1]. */
  x: number;
  z: number;
  tone?: NervTone;
}

export interface TopoSpike {
  id: string;
  x: number;
  z: number;
  intensity?: number;
  tone?: NervTone;
}

export interface TopoZone {
  id: string;
  x: number;
  z: number;
  /** Normalized radius in [0.05..1]. */
  radius: number;
  tone?: NervTone;
}

export interface TopoMapProps extends HTMLAttributes<HTMLDivElement> {
  title?: string;
  jpLabel?: string;
  preset?: TopoTerrainPreset;
  /** Optional custom 2D height matrix (values roughly in [-2, 2]) overriding procedural preset. */
  matrix?: number[][];
  targets?: TopoTarget[];
  /** Optional sharp 3D energy/signal spikes rendered on the terrain. */
  spikes?: TopoSpike[];
  /** Optional concentric circular tactical perimeter zones projected onto the terrain. */
  zones?: TopoZone[];
  /** Optional subsurface stacked contour strata count (default: 1). */
  stackedLayers?: number;
  height?: number;
  autoRotate?: boolean;
  onTargetSelect?: (target: TopoTarget) => void;
}

const DEFAULT_TARGETS: TopoTarget[] = [
  { id: "t-01", label: "PATTERN BLUE // SERAPHIM", x: 0.24, z: -0.18, tone: "alert" },
  { id: "t-02", label: "CENTRAL DOGMA SHAFT", x: 0, z: 0, tone: "accent" },
  { id: "t-03", label: "RELAY PYLON 07", x: -0.45, z: 0.34, tone: "nominal" },
];

/** Deterministic multi-octave terrain height function in world units. */
export function evaluateTerrainElevation(
  nx: number,
  nz: number,
  preset: TopoTerrainPreset
): number {
  const r = Math.hypot(nx, nz);
  const fbm =
    Math.sin(nx * 4.2 + 0.6) * Math.cos(nz * 3.8 - 0.3) * 0.45 +
    Math.sin((nx + nz) * 7.5) * 0.16 +
    Math.cos((nx - nz * 1.3) * 5.2) * 0.22;

  if (preset === "geofront") {
    // Iconic deep central GeoFront dome basin ringed by alpine perimeter ridges
    const basin = -1.25 * Math.exp(-(r * r) / 0.18);
    const rim = 1.45 * Math.exp(-Math.pow(r - 0.66, 2) / 0.065);
    return basin + rim + fbm * 0.65;
  }
  if (preset === "caldera") {
    const peak = 1.8 * Math.exp(-(r * r) / 0.28);
    const crater = -0.95 * Math.exp(-(r * r) / 0.045);
    return peak + crater + fbm * 0.55;
  }
  // Alpine tactical ridge
  const ridge = Math.exp(-Math.pow(nx * 0.7 - nz * 0.45, 2) / 0.14) * 1.55;
  return ridge + fbm * 0.85 - 0.3;
}

/**
 * Interactive 3D Topographic Contour Map built on Three.js.
 * Renders wireframe elevation mesh, multi-tier elevation contour isolines,
 * 3D vertical target beacons, drag orbit, wheel zoom, and live 5-theme skinning.
 */
export const TopoMap = forwardRef<HTMLDivElement, TopoMapProps>(function TopoMap(
  {
    title = "TOPOGRAPHIC TACTICAL MAP",
    jpLabel = "地形図",
    preset = "geofront",
    matrix,
    targets = DEFAULT_TARGETS,
    spikes = [],
    zones = [],
    stackedLayers = 1,
    height = 380,
    autoRotate = true,
    onTargetSelect,
    className,
    ...rest
  },
  ref
) {
  const { skin, playSfx } = useNervShell();
  const reduced = usePrefersReducedMotion();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [webglFallback, setWebglFallback] = useState(false);
  const [selectedId, setSelectedId] = useState<string>(targets[0]?.id ?? "");

  const orbitRef = useRef({
    yaw: 0.68,
    pitch: 0.62,
    distance: 13.5,
    dragging: false,
    lastX: 0,
    lastY: 0,
  });

  // Keep skin ref updated so WebGL materials recolor live without rebuilding geometry
  const materialsRef = useRef<{
    scene?: THREE.Scene;
    wireMat?: THREE.LineBasicMaterial;
    contourMats: THREE.LineBasicMaterial[];
  }>({ contourMats: [] });

  useEffect(() => {
    const { scene, wireMat, contourMats } = materialsRef.current;
    if (scene) {
      scene.background = new THREE.Color(skin.background);
    }
    if (wireMat) {
      wireMat.color.set(skin.topoContourSecondary);
      wireMat.opacity = skin.colorScheme === "light" ? 0.35 : 0.24;
    }
    contourMats.forEach((mat, idx) => {
      const ratio = idx / Math.max(1, contourMats.length - 1);
      const col =
        ratio > 0.75
          ? skin.topoPeak
          : ratio > 0.35
            ? skin.topoContourPrimary
            : skin.topoContourSecondary;
      mat.color.set(col);
    });
  }, [skin]);

  useEffect(() => {
    const mount = containerRef.current;
    if (!mount) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
    } catch {
      setWebglFallback(true);
      return;
    }

    const width = mount.clientWidth || 640;
    const h = mount.clientHeight || height;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, h);
    renderer.domElement.className = "nerv-topo-canvas";
    mount.innerHTML = "";
    mount.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(skin.background);

    const camera = new THREE.PerspectiveCamera(42, width / h, 0.1, 100);

    const sampleHeight = (nx: number, nz: number): number => {
      if (matrix && matrix.length >= 2 && (matrix[0]?.length ?? 0) >= 2) {
        const rows = matrix.length;
        const cols = matrix[0]!.length;
        const u = Math.max(0, Math.min(1, (nx + 1) * 0.5)) * (cols - 1);
        const v = Math.max(0, Math.min(1, (nz + 1) * 0.5)) * (rows - 1);
        const c0 = Math.floor(u);
        const r0 = Math.floor(v);
        const c1 = Math.min(cols - 1, c0 + 1);
        const r1 = Math.min(rows - 1, r0 + 1);
        const fu = u - c0;
        const fv = v - r0;
        const h00 = matrix[r0]?.[c0] ?? 0;
        const h10 = matrix[r0]?.[c1] ?? 0;
        const h01 = matrix[r1]?.[c0] ?? 0;
        const h11 = matrix[r1]?.[c1] ?? 0;
        return (h00 * (1 - fu) + h10 * fu) * (1 - fv) + (h01 * (1 - fu) + h11 * fu) * fv;
      }
      return evaluateTerrainElevation(nx, nz, preset);
    };

    // Build terrain wireframe grid (44 x 44)
    const segs = 44;
    const size = 10;
    const heights: number[][] = [];
    let minH = Infinity;
    let maxH = -Infinity;

    for (let iz = 0; iz <= segs; iz += 1) {
      const row: number[] = [];
      for (let ix = 0; ix <= segs; ix += 1) {
        const nx = (ix / segs) * 2 - 1;
        const nz = (iz / segs) * 2 - 1;
        const y = sampleHeight(nx, nz);
        row.push(y);
        if (y < minH) minH = y;
        if (y > maxH) maxH = y;
      }
      heights.push(row);
    }

    const wireVerts: number[] = [];
    const coord = (i: number) => (i / segs - 0.5) * size;

    for (let iz = 0; iz <= segs; iz += 2) {
      for (let ix = 0; ix < segs; ix += 1) {
        wireVerts.push(coord(ix), heights[iz]![ix]!, coord(iz));
        wireVerts.push(coord(ix + 1), heights[iz]![ix + 1]!, coord(iz));
      }
    }
    for (let ix = 0; ix <= segs; ix += 2) {
      for (let iz = 0; iz < segs; iz += 1) {
        wireVerts.push(coord(ix), heights[iz]![ix]!, coord(iz));
        wireVerts.push(coord(ix), heights[iz + 1]![ix]!, coord(iz + 1));
      }
    }

    const wireGeo = new THREE.BufferGeometry();
    wireGeo.setAttribute("position", new THREE.Float32BufferAttribute(wireVerts, 3));
    const wireMat = new THREE.LineBasicMaterial({
      color: new THREE.Color(skin.topoContourSecondary),
      transparent: true,
      opacity: skin.colorScheme === "light" ? 0.35 : 0.24,
    });
    scene.add(new THREE.LineSegments(wireGeo, wireMat));

    // Build real marching-squares elevation contour isolines (10 elevation bands)
    const levelCount = 10;
    const contourMats: THREE.LineBasicMaterial[] = [];
    const disposableGeos: THREE.BufferGeometry[] = [wireGeo];

    for (let lvl = 0; lvl < levelCount; lvl += 1) {
      const ratio = lvl / (levelCount - 1);
      const iso = minH + (maxH - minH) * (0.08 + ratio * 0.84);
      const segPts: number[] = [];

      for (let iz = 0; iz < segs; iz += 1) {
        for (let ix = 0; ix < segs; ix += 1) {
          const x0 = coord(ix);
          const x1 = coord(ix + 1);
          const z0 = coord(iz);
          const z1 = coord(iz + 1);
          const h00 = heights[iz]![ix]!;
          const h10 = heights[iz]![ix + 1]!;
          const h11 = heights[iz + 1]![ix + 1]!;
          const h01 = heights[iz + 1]![ix]!;

          const crossings: Array<[number, number]> = [];
          const interp = (a: number, b: number) => (iso - a) / (b - a);

          if ((h00 < iso) !== (h10 < iso)) crossings.push([x0 + (x1 - x0) * interp(h00, h10), z0]);
          if ((h10 < iso) !== (h11 < iso)) crossings.push([x1, z0 + (z1 - z0) * interp(h10, h11)]);
          if ((h11 < iso) !== (h01 < iso)) crossings.push([x1 + (x0 - x1) * interp(h11, h01), z1]);
          if ((h01 < iso) !== (h00 < iso)) crossings.push([x0, z1 + (z0 - z1) * interp(h01, h00)]);

          if (crossings.length >= 2) {
            segPts.push(crossings[0]![0], iso + 0.02, crossings[0]![1]);
            segPts.push(crossings[1]![0], iso + 0.02, crossings[1]![1]);
          }
        }
      }

      const cGeo = new THREE.BufferGeometry();
      cGeo.setAttribute("position", new THREE.Float32BufferAttribute(segPts, 3));
      disposableGeos.push(cGeo);
      const col =
        ratio > 0.75
          ? skin.topoPeak
          : ratio > 0.35
            ? skin.topoContourPrimary
            : skin.topoContourSecondary;
      const cMat = new THREE.LineBasicMaterial({ color: new THREE.Color(col) });
      contourMats.push(cMat);
      scene.add(new THREE.LineSegments(cGeo, cMat));
    }

    // 3D target beacons
    const beaconMats: THREE.Material[] = [];
    for (const target of targets) {
      const tx = target.x * (size * 0.5);
      const tz = target.z * (size * 0.5);
      const ty = sampleHeight(target.x, target.z);
      const colorHex =
        target.tone === "alert"
          ? skin.alert
          : target.tone === "nominal"
            ? skin.nominal
            : skin.accent;

      const lineGeo = new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(tx, ty, tz),
        new THREE.Vector3(tx, ty + 2.2, tz),
      ]);
      disposableGeos.push(lineGeo);
      const lineMat = new THREE.LineBasicMaterial({ color: new THREE.Color(colorHex) });
      beaconMats.push(lineMat);
      scene.add(new THREE.Line(lineGeo, lineMat));

      const diamondGeo = new THREE.OctahedronGeometry(0.24, 0);
      disposableGeos.push(diamondGeo);
      const diamondMat = new THREE.MeshBasicMaterial({
        color: new THREE.Color(colorHex),
        wireframe: true,
      });
      beaconMats.push(diamondMat);
      const mesh = new THREE.Mesh(diamondGeo, diamondMat);
      mesh.position.set(tx, ty + 2.35, tz);
      scene.add(mesh);
    }

    // Optional subsurface stacked contour strata
    const layerTotal = Math.max(1, Math.min(4, Math.round(stackedLayers)));
    for (let layer = 1; layer < layerTotal; layer += 1) {
      const yOffset = -layer * 1.15;
      const ghostGeo = wireGeo.clone();
      ghostGeo.translate(0, yOffset, 0);
      disposableGeos.push(ghostGeo);
      const ghostMat = new THREE.LineBasicMaterial({
        color: new THREE.Color(skin.topoContourSecondary),
        transparent: true,
        opacity: Math.max(0.08, 0.18 - layer * 0.04),
      });
      beaconMats.push(ghostMat);
      scene.add(new THREE.LineSegments(ghostGeo, ghostMat));
    }

    // Optional 3D anomaly spikes
    for (const sp of spikes) {
      const sx = sp.x * (size * 0.5);
      const sz = sp.z * (size * 0.5);
      const sy = sampleHeight(sp.x, sp.z);
      const spH = 1.4 + (sp.intensity ?? 1) * 1.6;
      const col = sp.tone === "nominal" ? skin.nominal : sp.tone === "accent" ? skin.accent : skin.alert;
      const coneGeo = new THREE.ConeGeometry(0.28, spH, 6, 1, true);
      disposableGeos.push(coneGeo);
      const coneMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(col), wireframe: true });
      beaconMats.push(coneMat);
      const cone = new THREE.Mesh(coneGeo, coneMat);
      cone.position.set(sx, sy + spH * 0.5, sz);
      scene.add(cone);
    }

    // Optional tactical perimeter zones projected onto terrain height
    for (const zone of zones) {
      const col = zone.tone === "alert" ? skin.alert : zone.tone === "nominal" ? skin.nominal : skin.accent;
      const ringPts: THREE.Vector3[] = [];
      const steps = 48;
      for (let i = 0; i <= steps; i += 1) {
        const ang = (i / steps) * Math.PI * 2;
        const zx = Math.max(-1, Math.min(1, zone.x + Math.cos(ang) * zone.radius));
        const zz = Math.max(-1, Math.min(1, zone.z + Math.sin(ang) * zone.radius));
        ringPts.push(new THREE.Vector3(zx * (size * 0.5), sampleHeight(zx, zz) + 0.08, zz * (size * 0.5)));
      }
      const zGeo = new THREE.BufferGeometry().setFromPoints(ringPts);
      disposableGeos.push(zGeo);
      const zMat = new THREE.LineBasicMaterial({ color: new THREE.Color(col) });
      beaconMats.push(zMat);
      scene.add(new THREE.Line(zGeo, zMat));
    }

    materialsRef.current = { scene, wireMat, contourMats };

    let rafId = 0;
    const renderLoop = () => {
      const o = orbitRef.current;
      if (autoRotate && !o.dragging && !reduced) {
        o.yaw += 0.0028;
      }
      camera.position.set(
        Math.cos(o.yaw) * Math.cos(o.pitch) * o.distance,
        Math.sin(o.pitch) * o.distance,
        Math.sin(o.yaw) * Math.cos(o.pitch) * o.distance
      );
      camera.lookAt(0, 0, 0);
      renderer.render(scene, camera);
      rafId = requestAnimationFrame(renderLoop);
    };
    renderLoop();

    const ro = new ResizeObserver(() => {
      const nw = mount.clientWidth;
      const nh = mount.clientHeight;
      if (nw > 0 && nh > 0) {
        camera.aspect = nw / nh;
        camera.updateProjectionMatrix();
        renderer.setSize(nw, nh);
      }
    });
    ro.observe(mount);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      disposableGeos.forEach((g) => g.dispose());
      wireMat.dispose();
      contourMats.forEach((m) => m.dispose());
      beaconMats.forEach((m) => m.dispose());
      renderer.dispose();
    };
  }, [preset, targets, height, autoRotate, reduced]);

  const selectedTarget = useMemo(
    () => targets.find((t) => t.id === selectedId) ?? targets[0],
    [targets, selectedId]
  );

  const onPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    orbitRef.current.dragging = true;
    orbitRef.current.lastX = e.clientX;
    orbitRef.current.lastY = e.clientY;
  };

  const onPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!orbitRef.current.dragging) return;
    const dx = e.clientX - orbitRef.current.lastX;
    const dy = e.clientY - orbitRef.current.lastY;
    orbitRef.current.lastX = e.clientX;
    orbitRef.current.lastY = e.clientY;
    orbitRef.current.yaw += dx * 0.008;
    orbitRef.current.pitch = Math.max(0.22, Math.min(1.38, orbitRef.current.pitch + dy * 0.007));
  };

  const onPointerUp = () => {
    orbitRef.current.dragging = false;
  };

  const onWheel = (e: ReactWheelEvent<HTMLDivElement>) => {
    orbitRef.current.distance = Math.max(
      7,
      Math.min(24, orbitRef.current.distance + e.deltaY * 0.01)
    );
  };

  return (
    <div ref={ref} className={cx("nerv-topo-map", className)} {...rest}>
      <div className="nerv-instrument-head">
        <div style={{ display: "flex", alignItems: "baseline", gap: "0.5rem" }}>
          <span className="nerv-chart-title">{title}</span>
          <span className="nerv-type-title" style={{ fontSize: "var(--nerv-text-2xs)", color: "var(--nerv-ink-muted)" }}>
            {jpLabel}
          </span>
        </div>
        <span className="nerv-chart-sub">
          TERRAIN: {preset.toUpperCase()} · DRAG TO ORBIT · SCROLL TO ZOOM
        </span>
      </div>

      <div
        className="nerv-topo-stage"
        style={{ height }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerLeave={onPointerUp}
        onWheel={onWheel}
      >
        {webglFallback ? (
          <svg
            viewBox="0 0 400 240"
            width="100%"
            height="100%"
            role="img"
            aria-label={`${title} contour preview`}
          >
            {[95, 76, 58, 42, 26].map((r, i) => (
              <ellipse
                key={r}
                cx="200"
                cy="125"
                rx={r * 1.7}
                ry={r * 0.85}
                fill="none"
                stroke={i > 3 ? "var(--nerv-alert)" : "var(--nerv-accent)"}
                strokeWidth="1.2"
              />
            ))}
          </svg>
        ) : (
          <div
            ref={containerRef}
            data-bloom="box"
            style={{ width: "100%", height: "100%" }}
            aria-label={`${title} 3D WebGL view`}
          />
        )}

        <div className="nerv-topo-hud">
          <div className="nerv-topo-hud-row">
            <span className="nerv-topo-tag" data-tone="accent">
              3D CONTOUR ENGINE // THREE.JS
            </span>
            {selectedTarget && (
              <span className="nerv-topo-tag" data-tone={selectedTarget.tone ?? "accent"}>
                LOCK: {selectedTarget.label} ({(selectedTarget.x * 500).toFixed(0)}m, {(selectedTarget.z * 500).toFixed(0)}m)
              </span>
            )}
          </div>

          <div className="nerv-topo-targets">
            {targets.map((t) => (
              <button
                key={t.id}
                type="button"
                data-tone={t.tone ?? "accent"}
                aria-pressed={selectedId === t.id}
                className="nerv-topo-target-btn"
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedId(t.id);
                  playSfx("lockOn");
                  onTargetSelect?.(t);
                }}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
});
