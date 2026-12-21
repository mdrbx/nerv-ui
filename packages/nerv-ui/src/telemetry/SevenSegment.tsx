import { forwardRef, type HTMLAttributes } from "react";
import type { NervTone } from "../theme";
import { cx } from "../utils/cx";

export interface SevenSegmentProps extends HTMLAttributes<HTMLDivElement> {
  /** String to display: digits 0-9, ":", ".", "-", or space. */
  value: string;
  /** Digit height in pixels (default: 48). */
  height?: number;
  tone?: NervTone;
}

// Segment map: [a(top), b(tr), c(br), d(bot), e(bl), f(tl), g(mid)]
const DIGIT_MAP: Record<string, readonly number[]> = {
  "0": [1, 1, 1, 1, 1, 1, 0],
  "1": [0, 1, 1, 0, 0, 0, 0],
  "2": [1, 1, 0, 1, 1, 0, 1],
  "3": [1, 1, 1, 1, 0, 0, 1],
  "4": [0, 1, 1, 0, 0, 1, 1],
  "5": [1, 0, 1, 1, 0, 1, 1],
  "6": [1, 0, 1, 1, 1, 1, 1],
  "7": [1, 1, 1, 0, 0, 0, 0],
  "8": [1, 1, 1, 1, 1, 1, 1],
  "9": [1, 1, 1, 1, 0, 1, 1],
  "-": [0, 0, 0, 0, 0, 0, 1],
  " ": [0, 0, 0, 0, 0, 0, 0],
};

// Beveled industrial 7-segment polygons in 28x48 coordinate space
const SEGMENTS: readonly string[] = [
  "4,2 24,2 21,6 7,6",          // a - top
  "25,3 27,5 25,22 22,20 22,7", // b - top right
  "25,26 23,43 21,45 19,41 21,28", // c - bottom right
  "3,46 21,46 18,42 6,42",      // d - bottom
  "3,26 6,28 5,41 2,44 1,42",   // e - bottom left
  "5,5 8,7 7,20 4,22 2,20",     // f - top left
  "5,24 8,21 21,21 24,24 21,27 8,27", // g - middle
];

export const SevenSegment = forwardRef<HTMLDivElement, SevenSegmentProps>(
  function SevenSegment({ value, height = 48, tone = "accent", className, ...rest }, ref) {
    const scale = height / 48;
    const digitW = Math.round(28 * scale);
    const colonW = Math.round(10 * scale);

    return (
      <div
        ref={ref}
        role="img"
        aria-label={value}
        data-tone={tone}
        data-bloom="box"
        className={cx("nerv-seven-seg", className)}
        {...rest}
      >
        {Array.from(value).map((ch, idx) => {
          if (ch === ":") {
            return (
              <svg
                key={idx}
                viewBox="0 0 10 48"
                width={colonW}
                height={height}
                aria-hidden="true"
              >
                <rect x="3" y="13" width="4" height="5" className="nerv-seven-seg-on" />
                <rect x="3" y="30" width="4" height="5" className="nerv-seven-seg-on" />
              </svg>
            );
          }

          if (ch === ".") {
            return (
              <svg
                key={idx}
                viewBox="0 0 10 48"
                width={colonW}
                height={height}
                aria-hidden="true"
              >
                <rect x="3" y="40" width="4" height="5" className="nerv-seven-seg-on" />
              </svg>
            );
          }

          const bits = DIGIT_MAP[ch] ?? DIGIT_MAP[" "]!;
          return (
            <svg
              key={idx}
              viewBox="0 0 28 48"
              width={digitW}
              height={height}
              aria-hidden="true"
            >
              {SEGMENTS.map((pts, segIdx) => (
                <polygon
                  key={segIdx}
                  points={pts}
                  className={bits[segIdx] ? "nerv-seven-seg-on" : "nerv-seven-seg-off"}
                />
              ))}
            </svg>
          );
        })}
      </div>
    );
  }
);
