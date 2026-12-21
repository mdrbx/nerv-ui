/**
 * Selective DOM Bloom Emitter Collector.
 *
 * Scans opt-in data attributes inside the active scope:
 * - [data-bloom]          -> emitter box/canvas/SVG ("box" | "text" | "box text" | "")
 * - [data-bloom-skip]     -> excluded inner region (punched out to keep text legible)
 * - [data-bloom-occlude]  -> opaque sticky chrome hiding glow behind it
 * - [data-bloom-cover]    -> full-viewport takeover isolating bloom exclusively to its subtree
 */

export interface BloomCollectStats {
  emitterCount: number;
  occluderCount: number;
  hasCover: boolean;
}

function isOpaqueColor(color: string | null | undefined): boolean {
  if (!color) return false;
  const c = color.trim().toLowerCase();
  return c !== "transparent" && c !== "rgba(0, 0, 0, 0)" && c !== "none";
}

function isVisibleRect(rect: DOMRect, vw: number, vh: number): boolean {
  return (
    rect.width > 1 &&
    rect.height > 1 &&
    rect.bottom > 0 &&
    rect.right > 0 &&
    rect.top < vh &&
    rect.left < vw
  );
}

/**
 * Rasterizes all visible [data-bloom] emitters into an offscreen 2D buffer
 * scaled down by `scale` (default 0.35x) for fast GPU upload & wide bloom radius.
 */
export function collectBloomEmitters(
  root: ParentNode,
  ctx: CanvasRenderingContext2D,
  viewportWidth: number,
  viewportHeight: number,
  scale: number,
  fallbackAccent: string
): BloomCollectStats {
  const bw = Math.max(1, Math.round(viewportWidth * scale));
  const bh = Math.max(1, Math.round(viewportHeight * scale));
  if (ctx.canvas.width !== bw || ctx.canvas.height !== bh) {
    ctx.canvas.width = bw;
    ctx.canvas.height = bh;
  }

  ctx.clearRect(0, 0, bw, bh);

  // If a full-viewport cover (e.g. EmergencyTakeover / AlertFlash) is mounted, isolate bloom to it
  const covers = root.querySelectorAll<HTMLElement>("[data-bloom-cover]");
  const activeCover = covers.length > 0 ? covers[covers.length - 1]! : null;
  const scanRoot: ParentNode = activeCover ?? root;

  const emitters = scanRoot.querySelectorAll<HTMLElement>("[data-bloom]");
  let emitterCount = 0;

  ctx.save();
  ctx.scale(scale, scale);

  for (const el of emitters) {
    const rect = el.getBoundingClientRect();
    if (!isVisibleRect(rect, viewportWidth, viewportHeight)) continue;

    emitterCount += 1;
    const mode = (el.getAttribute("data-bloom") ?? "box").toLowerCase();
    const wantsText = mode.includes("text");
    const wantsBox = mode === "" || mode.includes("box");

    // Direct canvas emitter: blit its live pixels straight into the bloom buffer
    if (el instanceof HTMLCanvasElement && el.width > 0 && el.height > 0) {
      try {
        ctx.drawImage(el, rect.left, rect.top, rect.width, rect.height);
      } catch {
        // Ignore tainted or zero-size canvases safely
      }
      continue;
    }

    // Nested canvas inside an emitter container (e.g. HexField / TopoMap)
    const nestedCanvas = el.querySelector("canvas");
    if (nestedCanvas && nestedCanvas.width > 0 && nestedCanvas.height > 0) {
      const cr = nestedCanvas.getBoundingClientRect();
      if (isVisibleRect(cr, viewportWidth, viewportHeight)) {
        try {
          ctx.drawImage(nestedCanvas, cr.left, cr.top, cr.width, cr.height);
        } catch {
          // ignore
        }
      }
    }

    const cs = window.getComputedStyle(el);
    const borderCol = isOpaqueColor(cs.borderTopColor) ? cs.borderTopColor : fallbackAccent;
    const bgCol = isOpaqueColor(cs.backgroundColor) ? cs.backgroundColor : null;
    const textCol = isOpaqueColor(cs.color) ? cs.color : fallbackAccent;

    if (wantsBox) {
      if (bgCol && bgCol !== "rgb(6, 4, 5)" && bgCol !== "rgb(9, 9, 11)" && bgCol !== "rgb(8, 8, 8)") {
        ctx.globalAlpha = 0.42;
        ctx.fillStyle = bgCol;
        ctx.fillRect(rect.left, rect.top, rect.width, rect.height);
      }
      ctx.globalAlpha = 0.85;
      ctx.strokeStyle = borderCol;
      ctx.lineWidth = Math.max(2, 1 / scale);
      ctx.strokeRect(rect.left, rect.top, rect.width, rect.height);
    }

    if (wantsText) {
      ctx.globalAlpha = 0.65;
      ctx.fillStyle = textCol;
      const padX = Math.min(rect.width * 0.12, 14);
      const barH = Math.min(rect.height * 0.42, 22);
      ctx.fillRect(
        rect.left + padX,
        rect.top + (rect.height - barH) * 0.5,
        Math.max(4, rect.width - padX * 2),
        barH
      );
    }
  }

  // Punch out [data-bloom-skip] regions
  const skips = scanRoot.querySelectorAll<HTMLElement>("[data-bloom-skip]");
  for (const el of skips) {
    const r = el.getBoundingClientRect();
    if (isVisibleRect(r, viewportWidth, viewportHeight)) {
      ctx.clearRect(r.left, r.top, r.width, r.height);
    }
  }

  // Punch out [data-bloom-occlude] sticky chrome unless inside an active cover
  let occluderCount = 0;
  if (!activeCover) {
    const occluders = root.querySelectorAll<HTMLElement>("[data-bloom-occlude]");
    for (const el of occluders) {
      const r = el.getBoundingClientRect();
      if (isVisibleRect(r, viewportWidth, viewportHeight)) {
        occluderCount += 1;
        ctx.clearRect(r.left, r.top, r.width, r.height);
      }
    }
  }

  ctx.restore();

  return {
    emitterCount,
    occluderCount,
    hasCover: Boolean(activeCover),
  };
}
