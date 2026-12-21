import { forwardRef, useEffect, useRef, useState, type HTMLAttributes } from "react";
import { subscribeNervClock } from "../clock";
import { useNervSfx, type NervTone } from "../theme";
import { SegmentedControl } from "../components/SegmentedControl";
import { Button } from "../components/Button";
import { SevenSegment } from "./SevenSegment";
import { cx } from "../utils/cx";

export type CountdownPowerSource = "internal" | "external";
export type CountdownTempo = "stop" | "slow" | "normal" | "racing" | "danger";

export interface CountdownProps extends HTMLAttributes<HTMLDivElement> {
  /** Initial countdown duration in seconds (default: 300 = 5 minutes). */
  initialSeconds?: number;
  label?: string;
  jpLabel?: string;
  powerSource?: CountdownPowerSource;
  defaultPowerSource?: CountdownPowerSource;
  onPowerSourceChange?: (source: CountdownPowerSource) => void;
  tempo?: CountdownTempo;
  defaultTempo?: CountdownTempo;
  onTempoChange?: (tempo: CountdownTempo) => void;
  showControls?: boolean;
  digitHeight?: number;
  onExpire?: () => void;
}

const TEMPO_SPEED: Record<CountdownTempo, number> = {
  stop: 0,
  slow: 0.5,
  normal: 1,
  racing: 2,
  danger: 4,
};

const TEMPO_ITEMS: Array<{ value: CountdownTempo; label: string; jp: string }> = [
  { value: "stop", label: "STOP", jp: "停止" },
  { value: "slow", label: "SLOW", jp: "低速" },
  { value: "normal", label: "NORMAL", jp: "通常" },
  { value: "racing", label: "RACING", jp: "急速" },
  { value: "danger", label: "DANGER", jp: "限界" },
];

function splitCountdown(ms: number): { main: string; cs: string } {
  const clamped = Math.max(0, ms);
  const mins = Math.floor(clamped / 60000);
  const secs = Math.floor((clamped % 60000) / 1000);
  const cs = Math.floor((clamped % 1000) / 10);
  return {
    main: `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`,
    cs: `:${String(cs).padStart(2, "0")}`,
  };
}

export const Countdown = forwardRef<HTMLDivElement, CountdownProps>(function Countdown(
  {
    initialSeconds = 300,
    label = "ACTIVE TIME REMAINING",
    jpLabel = "活動限界まで",
    powerSource: controlledPower,
    defaultPowerSource = "internal",
    onPowerSourceChange,
    tempo: controlledTempo,
    defaultTempo = "normal",
    onTempoChange,
    showControls = true,
    digitHeight = 58,
    onExpire,
    className,
    ...rest
  },
  ref
) {
  const totalMs = Math.max(0, initialSeconds * 1000);
  const [remainingMs, setRemainingMs] = useState(totalMs);
  const [internalPower, setInternalPower] = useState<CountdownPowerSource>(defaultPowerSource);
  const [internalTempo, setInternalTempo] = useState<CountdownTempo>(defaultTempo);
  const { play } = useNervSfx();

  const power = controlledPower ?? internalPower;
  const tempo = controlledTempo ?? internalTempo;

  const remainingRef = useRef(totalMs);
  const expiredRef = useRef(false);
  const onExpireRef = useRef(onExpire);
  onExpireRef.current = onExpire;

  useEffect(() => {
    remainingRef.current = totalMs;
    expiredRef.current = false;
    setRemainingMs(totalMs);
  }, [totalMs]);

  useEffect(() => {
    const speed = power === "external" ? 0 : TEMPO_SPEED[tempo];
    if (speed <= 0 || remainingRef.current <= 0) return;

    let lastRender = 0;
    return subscribeNervClock((frame) => {
      if (remainingRef.current <= 0) return;
      const next = Math.max(0, remainingRef.current - frame.deltaMs * speed);
      remainingRef.current = next;

      // Throttle React state updates to ~30 fps while keeping sub-frame accuracy
      if (frame.nowMs - lastRender >= 33 || next === 0) {
        lastRender = frame.nowMs;
        setRemainingMs(next);
      }

      if (next === 0 && !expiredRef.current) {
        expiredRef.current = true;
        play("breach");
        onExpireRef.current?.();
      }
    });
  }, [power, tempo, play]);

  const pct = totalMs > 0 ? (remainingMs / totalMs) * 100 : 0;
  const tone: NervTone =
    power === "external"
      ? "nominal"
      : remainingMs <= 10000 || tempo === "danger"
        ? "alert"
        : remainingMs <= 60000 || tempo === "racing"
          ? "warning"
          : "accent";

  const isUrgent = power === "internal" && remainingMs > 0 && remainingMs <= 10000;
  const isCrisis = tone === "alert";
  const parts = splitCountdown(remainingMs);
  const csHeight = Math.max(24, Math.round(digitHeight * 0.62));

  const setPower = (next: CountdownPowerSource) => {
    if (controlledPower === undefined) setInternalPower(next);
    onPowerSourceChange?.(next);
  };

  const setTempo = (next: CountdownTempo) => {
    if (controlledTempo === undefined) setInternalTempo(next);
    onTempoChange?.(next);
  };

  const handleReset = () => {
    remainingRef.current = totalMs;
    expiredRef.current = false;
    setRemainingMs(totalMs);
    play("confirm");
  };

  return (
    <div
      ref={ref}
      data-tone={tone}
      data-power={power}
      className={cx("nerv-countdown", className)}
      {...rest}
    >
      {isCrisis && <div className="nerv-hazard-tape nerv-hazard-animated" style={{ height: 6 }} aria-hidden="true" />}

      <div className="nerv-countdown-top">
        <div className="nerv-countdown-title-group">
          <span className="nerv-countdown-jp">{jpLabel}</span>
          <span className="nerv-type-label" style={{ color: "var(--nerv-ink-strong)" }}>
            {label}
          </span>
        </div>
        <div className="nerv-countdown-source-plates" aria-hidden="true">
          <span className="nerv-countdown-plate" data-active={power === "internal"} data-tone={power === "internal" ? tone : "neutral"}>
            内部 INTERNAL
          </span>
          <span className="nerv-countdown-plate" data-active={power === "external"} data-tone={power === "external" ? "nominal" : "neutral"}>
            外部 EXTERNAL
          </span>
        </div>
      </div>

      <div className="nerv-countdown-stage">
        <div className="nerv-countdown-readout-shell" data-bloom="box text">
          <div
            role="img"
            aria-label={`${parts.main}${parts.cs}`}
            className={cx("nerv-countdown-digits", isUrgent && "nerv-blink-fast")}
          >
            <div aria-hidden="true">
              <SevenSegment value={parts.main} height={digitHeight} tone={tone} />
            </div>
            <div className="nerv-countdown-cs" aria-hidden="true">
              <SevenSegment value={parts.cs} height={csHeight} tone={tone} />
              <span className="nerv-countdown-unit-tag">
                {power === "external" ? "UMBILICAL" : `${pct.toFixed(0)}%`}
              </span>
            </div>
          </div>

          {/* Broadcast Console Mode Lamp Row */}
          <div className="nerv-countdown-lamps" aria-hidden="true">
            {TEMPO_ITEMS.map((item) => {
              const active = power === "internal" && tempo === item.value;
              const lampTone: NervTone =
                item.value === "danger"
                  ? "alert"
                  : item.value === "racing"
                    ? "warning"
                    : item.value === "stop"
                      ? "neutral"
                      : "accent";
              return (
                <span
                  key={item.value}
                  className="nerv-countdown-lamp"
                  data-active={active}
                  data-tone={active ? lampTone : "neutral"}
                >
                  <span>{item.label}</span>
                  <span className="nerv-countdown-lamp-jp">{item.jp}</span>
                </span>
              );
            })}
          </div>
        </div>

        <div className="nerv-countdown-battery-wrap">
          <div className="nerv-countdown-battery" aria-hidden="true">
            {Array.from({ length: 24 }, (_, idx) => {
              const cellThreshold = ((idx + 1) / 24) * 100;
              const lit = power === "external" || pct >= cellThreshold;
              const cellTone: NervTone =
                power === "external"
                  ? "nominal"
                  : cellThreshold <= 25
                    ? "alert"
                    : cellThreshold <= 60
                      ? "warning"
                      : "nominal";
              return (
                <div
                  key={idx}
                  data-tone={cellTone}
                  className="nerv-countdown-cell"
                  style={{ background: lit ? "var(--_tone)" : undefined }}
                />
              );
            })}
          </div>
          <div className="nerv-countdown-battery-meta">
            <span>0% LIMIT</span>
            <span>{power === "external" ? "UMBILICAL // EXTERNAL" : `CELL RESERVE ${pct.toFixed(1)}%`}</span>
            <span>100%</span>
          </div>
        </div>
      </div>

      {showControls && (
        <div className="nerv-countdown-controls">
          <SegmentedControl
            ariaLabel="Power source"
            value={power}
            onValueChange={(v) => setPower(v as CountdownPowerSource)}
            options={[
              { value: "internal", label: "INTERNAL" },
              { value: "external", label: "EXTERNAL" },
            ]}
          />

          <SegmentedControl
            ariaLabel="Countdown tempo"
            value={tempo}
            onValueChange={(v) => setTempo(v as CountdownTempo)}
            options={[
              { value: "stop", label: "STOP" },
              { value: "slow", label: "SLOW" },
              { value: "normal", label: "NORMAL" },
              { value: "racing", label: "RACING" },
              { value: "danger", label: "DANGER" },
            ]}
          />

          <Button size="sm" variant="ghost" onClick={handleReset}>
            RESET
          </Button>
        </div>
      )}
    </div>
  );
});
