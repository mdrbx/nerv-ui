import { forwardRef, useEffect, useState, type HTMLAttributes } from "react";
import { useNervBeat } from "../clock";
import { useNervSfx, type NervTone } from "../theme";
import { Button } from "../components/Button";
import { cx } from "../utils/cx";

export type LaunchStageStatus = "standby" | "engaging" | "cleared" | "fault";

export interface LaunchStageItem {
  id: string;
  code: string;
  label: string;
  jpLabel?: string;
  detail?: string;
  /** Battery/capacitor reserve level 0..100 rendered as segmented cells. */
  reservePct?: number;
  status?: LaunchStageStatus;
}

export interface LaunchSequenceProps extends HTMLAttributes<HTMLDivElement> {
  title?: string;
  jpLabel?: string;
  routeCode?: string;
  stages?: LaunchStageItem[];
  /** Controlled active stage index (0..stages.length). */
  activeStage?: number;
  /** Interactive auto-launch & step controls (default: true). */
  interactive?: boolean;
  onLaunchComplete?: () => void;
}

const DEFAULT_STAGES: LaunchStageItem[] = [
  { id: "cage", code: "CAGE-07", label: "UMBILICAL POWER BRIDGE", jpLabel: "電源接続", detail: "EXTERNAL 100%", reservePct: 100 },
  { id: "lock1", code: "BOLT-01", label: "1ST RESTRAINT LOCKS", jpLabel: "第一拘束具", detail: "RELEASE READY", reservePct: 92 },
  { id: "lcl", code: "LCL-04", label: "ENTRY PLUG PRESSURIZATION", jpLabel: "注水完了", detail: "1.02 BAR", reservePct: 88 },
  { id: "lift", code: "LIFT-03", label: "LINEAR SHAFT ROUTE 01", jpLabel: "射出経路", detail: "ELEVATION +0M", reservePct: 84 },
  { id: "lock2", code: "BOLT-02", label: "2ND LOCK RELEASE", jpLabel: "第二拘束解除", detail: "ALL CLEAR", reservePct: 96 },
  { id: "catapult", code: "LAUNCH", label: "LINEAR CATAPULT ENGAGE", jpLabel: "発進", detail: "SURFACE PAD 03", reservePct: 100 },
];

const STATUS_TONE: Record<LaunchStageStatus, NervTone> = {
  standby: "neutral",
  engaging: "accent",
  cleared: "nominal",
  fault: "alert",
};

/**
 * Vertical linked-rail Catapult Launch Sequence & Battery-Cell Reserve List
 * ("CATAPULT ROUTE // 発進シークエンス"). Embodies NERV's linked stacked checklist
 * and segmented battery-cell status displays.
 */
export const LaunchSequence = forwardRef<HTMLDivElement, LaunchSequenceProps>(
  function LaunchSequence(
    {
      title = "CATAPULT LAUNCH SEQUENCE",
      jpLabel = "発進シークエンス",
      routeCode = "ROUTE 01 → PAD 03",
      stages = DEFAULT_STAGES,
      activeStage: controlledStage,
      interactive = true,
      onLaunchComplete,
      className,
      ...rest
    },
    ref
  ) {
    const { play } = useNervSfx();
    const [stageIdx, setStageIdx] = useState(controlledStage ?? 2);
    const [autoRunning, setAutoRunning] = useState(false);
    const { beatIndex } = useNervBeat(autoRunning);

    const current = controlledStage ?? stageIdx;
    const launched = current >= stages.length;

    useEffect(() => {
      if (!autoRunning || controlledStage !== undefined) return;
      setStageIdx((prev) => {
        const next = prev + 1;
        if (next >= stages.length) {
          setAutoRunning(false);
          play("confirm");
          onLaunchComplete?.();
          return stages.length;
        }
        play("cut");
        return next;
      });
    }, [beatIndex, autoRunning, controlledStage, stages.length, play, onLaunchComplete]);

    const stepForward = () => {
      if (controlledStage !== undefined) return;
      setStageIdx((prev) => {
        const next = Math.min(stages.length, prev + 1);
        play(next >= stages.length ? "confirm" : "cut");
        if (next >= stages.length) onLaunchComplete?.();
        return next;
      });
    };

    const reset = () => {
      setAutoRunning(false);
      if (controlledStage === undefined) setStageIdx(0);
      play("select");
    };

    return (
      <div ref={ref} className={cx("nerv-instrument-frame nerv-launch", className)} {...rest}>
        <div className="nerv-instrument-head">
          <div style={{ display: "flex", alignItems: "baseline", gap: "0.5rem" }}>
            <span className="nerv-chart-title">{title}</span>
            <span className="nerv-chart-jp">{jpLabel}</span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "0.45rem" }}>
            <span className="nerv-chart-sub">{routeCode}</span>
            <span className="nerv-chart-pill" data-tone={launched ? "nominal" : autoRunning ? "accent" : "neutral"}>
              {launched ? "● LAUNCHED" : `${Math.min(current, stages.length)} / ${stages.length}`}
            </span>
          </div>
        </div>

        <ol className="nerv-launch-list">
          {stages.map((st, idx) => {
            const resolved: LaunchStageStatus =
              st.status ??
              (idx < current ? "cleared" : idx === current ? "engaging" : "standby");
            const tone = STATUS_TONE[resolved];
            const cells = 10;
            const litCells = Math.round(((st.reservePct ?? 100) / 100) * cells);

            return (
              <li
                key={st.id}
                data-status={resolved}
                data-tone={tone}
                className="nerv-launch-row"
              >
                {/* Linked vertical conduit node */}
                <div className="nerv-launch-spine" aria-hidden="true">
                  <span className={cx("nerv-launch-node", resolved === "engaging" && "nerv-blink")} />
                  {idx < stages.length - 1 && <span className="nerv-launch-rail" />}
                </div>

                {/* Stage telemetry slab */}
                <div className="nerv-launch-slab">
                  <div className="nerv-launch-slab-top">
                    <div className="nerv-launch-id-group">
                      <span className="nerv-launch-code">{st.code}</span>
                      <strong className="nerv-launch-label">{st.label}</strong>
                      {st.jpLabel && <span className="nerv-launch-jp">{st.jpLabel}</span>}
                    </div>
                    <span className="nerv-launch-status-tag">
                      {resolved === "cleared" ? "● CLEARED" : resolved === "engaging" ? "◆ ENGAGING" : resolved === "fault" ? "▲ FAULT" : "○ STANDBY"}
                    </span>
                  </div>

                  {/* Battery-like segmented status cells */}
                  <div className="nerv-launch-slab-bot">
                    <div className="nerv-launch-cells" aria-hidden="true">
                      {Array.from({ length: cells }, (_, ci) => (
                        <span
                          key={ci}
                          className="nerv-launch-cell"
                          data-lit={resolved !== "standby" && ci < litCells ? "true" : "false"}
                        />
                      ))}
                    </div>
                    <span className="nerv-launch-detail">{st.detail ?? `${st.reservePct ?? 100}%`}</span>
                  </div>
                </div>
              </li>
            );
          })}
        </ol>

        {interactive && controlledStage === undefined && (
          <div className="nerv-countdown-controls">
            <div style={{ display: "flex", gap: "0.4rem", flexWrap: "wrap" }}>
              <Button
                size="sm"
                variant="primary"
                disabled={launched}
                onClick={() => {
                  setAutoRunning((r) => !r);
                  play("confirm");
                }}
              >
                {autoRunning ? "HOLD SEQUENCE" : "AUTO LAUNCH"}
              </Button>
              <Button size="sm" variant="outline" disabled={launched} onClick={stepForward}>
                STEP LOCK
              </Button>
            </div>
            <Button size="sm" variant="ghost" onClick={reset}>
              RESET CAGE
            </Button>
          </div>
        )}
      </div>
    );
  }
);
