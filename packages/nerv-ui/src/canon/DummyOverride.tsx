import { forwardRef, useEffect, useState, type HTMLAttributes } from "react";
import { useNervBeat } from "../clock";
import { useNervSfx } from "../theme";
import { Button } from "../components/Button";
import { cx } from "../utils/cx";

export type DummyOverrideMode = "dummy" | "firewall-666";

export interface DummyOverrideProps extends HTMLAttributes<HTMLDivElement> {
  /** "dummy" = Ep.18-19 Dummy System override cascade; "firewall-666" = EoE 5-MAGI intrusion defense. */
  mode?: DummyOverrideMode;
  /** Whether the override or firewall lockdown is engaged. */
  active?: boolean;
  defaultActive?: boolean;
  onActiveChange?: (active: boolean) => void;
  /** Label stamped onto overtaken Dummy System tiles (default: "DUMMY SYSTEM"). */
  overrideLabel?: string;
  /** Optional Japanese subtitle (default: "ダミーシステム"). */
  jpLabel?: string;
}

const DUMMY_SUB_LABELS = [
  "THINKING",
  "LOAD 01",
  "SIGNAL CUT",
  "A10 LOCK",
  "SYNC SIM",
  "REI-01",
  "OVERRIDE",
  "LCL BYPASS",
  "THINKING",
  "LOAD 02",
  "NEURAL HUB",
  "ACTIVE",
];

const EXTERNAL_MAGI_NODES = [
  { id: "magi-02", name: "MAGI-02", site: "MATSUSHIRO", baseLoad: 94 },
  { id: "magi-03", name: "MAGI-03", site: "BERLIN", baseLoad: 88 },
  { id: "magi-04", name: "MAGI-04", site: "HAMBURG", baseLoad: 82 },
  { id: "magi-05", name: "MAGI-05", site: "BEIJING", baseLoad: 76 },
  { id: "magi-06", name: "MAGI-06", site: "MASSACHUSETTS", baseLoad: 91 },
];

/**
 * Iconic NERV Dummy System Override Matrix (Ep. 18–19) & MAGI Type-666 Firewall Defense
 * (The End of Evangelion 5-MAGI simultaneous intrusion).
 */
export const DummyOverride = forwardRef<HTMLDivElement, DummyOverrideProps>(
  function DummyOverride(
    {
      mode = "dummy",
      active: controlledActive,
      defaultActive = true,
      onActiveChange,
      overrideLabel = "DUMMY SYSTEM",
      jpLabel = "ダミーシステム",
      className,
      ...rest
    },
    ref
  ) {
    const { play } = useNervSfx();
    const [uncontrolledActive, setUncontrolledActive] = useState(defaultActive);
    const active = controlledActive ?? uncontrolledActive;
    const { beatIndex } = useNervBeat(active);
    const [cascadeStep, setCascadeStep] = useState(active ? 12 : 0);

    useEffect(() => {
      if (!active) {
        setCascadeStep(0);
        return;
      }
      setCascadeStep((prev) => (prev < 12 ? prev + 2 : 12));
    }, [active, beatIndex]);

    const toggle = () => {
      const next = !active;
      if (controlledActive === undefined) setUncontrolledActive(next);
      setCascadeStep(next ? 2 : 0);
      play(next ? "breach" : "confirm");
      onActiveChange?.(next);
    };

    if (mode === "firewall-666") {
      return (
        <div
          ref={ref}
          data-mode="firewall-666"
          data-active={active ? "true" : "false"}
          className={cx("nerv-instrument-frame nerv-dummy-frame", className)}
          {...rest}
        >
          {active && <div className="nerv-hazard-tape nerv-hazard-animated" style={{ height: 6 }} aria-hidden="true" />}
          <div className="nerv-instrument-head">
            <div style={{ display: "flex", alignItems: "baseline", gap: "0.5rem" }}>
              <span className="nerv-chart-title">MAGI TYPE-666 FIREWALL</span>
              <span className="nerv-chart-jp">防壁展開 // 666</span>
            </div>
            <Button size="sm" variant={active ? "danger" : "primary"} onClick={toggle}>
              {active ? "RELEASE TYPE-666" : "EXECUTE TYPE-666"}
            </Button>
          </div>

          <div className="nerv-fw666-stage">
            <div className="nerv-fw666-attackers">
              {EXTERNAL_MAGI_NODES.map((node, idx) => {
                const wave = active ? Math.max(12, node.baseLoad - ((beatIndex * 7 + idx * 13) % 45)) : node.baseLoad;
                const blocked = active && wave < 68;
                return (
                  <div
                    key={node.id}
                    className="nerv-fw666-row"
                    data-tone={blocked ? "nominal" : "alert"}
                  >
                    <div className="nerv-fw666-row-meta">
                      <strong>{node.name} // {node.site}</strong>
                      <span>{blocked ? "SEALED" : `INTRUSION ${wave}%`}</span>
                    </div>
                    <div className="nerv-fw666-bar-track">
                      <div
                        className="nerv-fw666-bar-fill"
                        style={{ width: `${wave}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="nerv-fw666-core" data-tone={active ? "accent" : "alert"} data-bloom="box text">
              <span className="nerv-fw666-code">CODE 666</span>
              <strong className="nerv-fw666-title">TOKYO-3 MAGI-01</strong>
              <span className="nerv-fw666-status">
                {active ? "COUNTER-BARRIER LOCKED" : "▲ EXTERNAL BREACH ACTIVE"}
              </span>
            </div>
          </div>
        </div>
      );
    }

    return (
      <div
        ref={ref}
        data-mode="dummy"
        data-active={active ? "true" : "false"}
        className={cx("nerv-instrument-frame nerv-dummy-frame", className)}
        {...rest}
      >
        {active && <div className="nerv-hazard-tape nerv-hazard-animated" style={{ height: 6 }} aria-hidden="true" />}

        <div className="nerv-instrument-head">
          <div style={{ display: "flex", alignItems: "baseline", gap: "0.5rem" }}>
            <span className="nerv-chart-title">{overrideLabel}</span>
            <span className="nerv-chart-jp">{jpLabel}</span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
            <span className="nerv-chart-pill" data-tone={active ? "alert" : "nominal"}>
              {active ? "▲ PILOT LINK SEVERED" : "● MANUAL PILOT"}
            </span>
            <Button size="sm" variant={active ? "outline" : "danger"} onClick={toggle}>
              {active ? "ABORT OVERRIDE" : "ENGAGE DUMMY"}
            </Button>
          </div>
        </div>

        <div className="nerv-dummy-grid" role="status" aria-live="polite">
          {DUMMY_SUB_LABELS.map((sub, idx) => {
            const overtaken = active && idx < cascadeStep;
            const pulse = overtaken && (idx + beatIndex) % 3 === 0;
            return (
              <div
                key={`${sub}-${idx}`}
                className="nerv-dummy-tile"
                data-overtaken={overtaken ? "true" : "false"}
                data-pulse={pulse ? "true" : "false"}
                data-bloom={overtaken ? "box" : undefined}
              >
                <span className="nerv-dummy-tile-idx">CH-{String(idx + 1).padStart(2, "0")}</span>
                <strong className="nerv-dummy-tile-main">
                  {overtaken ? overrideLabel : "PILOT LINK"}
                </strong>
                <span className="nerv-dummy-tile-sub">
                  {overtaken ? sub : "SYNCHRONIZED"}
                </span>
              </div>
            );
          })}
        </div>

        {active && <div className="nerv-hazard-tape nerv-hazard-animated" style={{ height: 6 }} aria-hidden="true" />}
      </div>
    );
  }
);
