import { forwardRef, type HTMLAttributes } from "react";
import type { NervTone } from "../theme";
import { cx } from "../utils/cx";

export interface StatusStampProps extends HTMLAttributes<HTMLDivElement> {
  /** Primary stamp text (e.g., "REFUSED", "APPROVED", "EMERGENCY"). */
  text?: string;
  /** Alias for `text` for ergonomic usage. */
  label?: string;
  /** Optional secondary line printed beneath the primary stamp word. */
  subtitle?: string;
  tone?: NervTone;
  /** Tilt angle in degrees (default: -6). */
  rotateDeg?: number;
  /** Render the iconic Evangelion tiled repeating REFUSED / ACCESS DENIED wall. */
  repeat?: boolean;
  /** Grid rows when `repeat` is enabled (default: 4). */
  repeatRows?: number;
  /** Grid columns when `repeat` is enabled (default: 3). */
  repeatCols?: number;
  /** Blink the stamp at WCAG-safe 1 Hz beat. */
  blink?: boolean;
  /** Double-frame outline (default: true). */
  doubleBordered?: boolean;
}

export const StatusStamp = forwardRef<HTMLDivElement, StatusStampProps>(
  function StatusStamp(
    {
      text,
      label,
      subtitle,
      tone = "alert",
      rotateDeg = -6,
      repeat = false,
      repeatRows = 4,
      repeatCols = 3,
      blink = false,
      doubleBordered = true,
      className,
      style,
      ...rest
    },
    ref
  ) {
    const content = text ?? label ?? "REFUSED";

    if (repeat) {
      const rows = Math.max(1, Math.min(8, Math.round(repeatRows)));
      const cols = Math.max(1, Math.min(6, Math.round(repeatCols)));
      return (
        <div
          ref={ref}
          data-tone={tone}
          data-repeat="true"
          className={cx("nerv-stamp-wall", className)}
          style={style}
          {...rest}
        >
          <div
            className="nerv-stamp-wall-grid"
            style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}
          >
            {Array.from({ length: rows * cols }, (_, idx) => {
              const row = Math.floor(idx / cols);
              const col = idx % cols;
              const alt = (row + col) % 2 === 1;
              return (
                <div
                  key={idx}
                  className={cx("nerv-stamp-tile", blink && !alt && "nerv-blink")}
                  data-alt={alt ? "true" : "false"}
                >
                  <span className="nerv-stamp-tile-word">{content}</span>
                  {subtitle && <span className="nerv-stamp-tile-sub">{subtitle}</span>}
                </div>
              );
            })}
          </div>
        </div>
      );
    }

    return (
      <div
        ref={ref}
        data-tone={tone}
        data-double={doubleBordered ? "true" : "false"}
        className={cx("nerv-stamp", blink && "nerv-blink", className)}
        style={{ transform: `rotate(${rotateDeg}deg)`, ...style }}
        {...rest}
      >
        <span className="nerv-stamp-word">{content}</span>
        {subtitle && <span className="nerv-stamp-sub">{subtitle}</span>}
      </div>
    );
  }
);
