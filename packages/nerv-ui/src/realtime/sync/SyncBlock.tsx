import { forwardRef, type HTMLAttributes } from "react";
import { useNervSfx } from "../../theme";
import { Button } from "../../components/Button";
import { SegmentedControl } from "../../components/SegmentedControl";
import { StatTile } from "../../telemetry/StatTile";
import { StatusPlate } from "../../telemetry/StatusPlate";
import {
  SyncProvider,
  useSyncModel,
  type SyncModelOptions,
  type SyncScenario,
} from "./sync-model";
import { PhasePlot } from "./PhasePlot";
import { Scope } from "./Scope";
import { OffsetStrips } from "./OffsetStrips";
import { cx } from "../../utils/cx";

export interface SyncBlockProps
  extends Omit<HTMLAttributes<HTMLDivElement>, "title">,
    SyncModelOptions {
  unitLabel?: string;
  title?: string;
  jpLabel?: string;
  showControls?: boolean;
}

function SyncBlockInner({
  unitLabel = "KESTREL-04 · PHASE MONITOR",
  title = "SYNCHRONIZATION",
  jpLabel = "同期",
  showControls = true,
  className,
  ...rest
}: Omit<SyncBlockProps, keyof SyncModelOptions>) {
  const { snapshot, setScenario, injectPerturbation, realignAll } = useSyncModel();
  const { play } = useNervSfx();

  const statusTone =
    snapshot.status === "out-of-phase"
      ? "alert"
      : snapshot.status === "drifting"
        ? "warning"
        : "nominal";

  const statusText =
    snapshot.status === "out-of-phase"
      ? "OUT OF PHASE"
      : snapshot.status === "drifting"
        ? "DRIFTING"
        : "IN PHASE";

  const statusJp =
    snapshot.status === "out-of-phase"
      ? "逸脱"
      : snapshot.status === "drifting"
        ? "偏差"
        : "同期";

  return (
    <section className={cx("nerv-sync-block", className)} {...rest}>
      <div className="nerv-sync-header">
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "var(--nerv-space-3)" }}>
          <div style={{ display: "flex", alignItems: "baseline", gap: "0.5rem" }}>
            <h2
              className="nerv-type-display"
              style={{ margin: 0, fontSize: "1.45rem", color: "var(--nerv-ink-strong)" }}
            >
              {title}
            </h2>
            <span className="nerv-type-title" style={{ color: "var(--nerv-accent)", fontSize: "0.95rem" }}>
              {jpLabel}
            </span>
          </div>
          <span className="nerv-type-mono" style={{ fontSize: "var(--nerv-text-2xs)", color: "var(--nerv-ink-muted)" }}>
            {unitLabel} · {snapshot.channels.length} CH · REF {snapshot.refHz.toFixed(2)} Hz · LIMIT ±{snapshot.limitDeg}°
          </span>
          <StatusPlate
            label={statusText}
            jpLabel={statusJp}
            tone={statusTone}
            blink={snapshot.status === "out-of-phase"}
          />
        </div>

        {showControls && (
          <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "var(--nerv-space-2)" }}>
            <SegmentedControl
              ariaLabel="Sync scenario"
              value={snapshot.scenario}
              onValueChange={(v) => setScenario(v as SyncScenario)}
              options={[
                { value: "locked", label: "LOCKED" },
                { value: "drift", label: "DRIFT" },
                { value: "perturbation", label: "FAULT" },
                { value: "berserk", label: "BERSERK" },
                { value: "paused", label: "HOLD" },
              ]}
            />
            <Button
              size="sm"
              variant="danger"
              onClick={() => {
                play("breach");
                injectPerturbation();
              }}
            >
              INJECT FAULT
            </Button>
            <Button
              size="sm"
              variant="nominal"
              onClick={() => {
                play("confirm");
                realignAll();
              }}
            >
              REALIGN
            </Button>
          </div>
        )}
      </div>

      {/* 4 Live KPI StatTiles */}
      <div className="nerv-sync-kpis">
        <StatTile
          label="SYNC RATIO"
          jpLabel="同期率"
          value={snapshot.syncRatioPct.toFixed(1)}
          unit="%"
          tone={statusTone}
          caption="MEAN COS Δφ"
        />
        <StatTile
          label="WORST OFFSET"
          jpLabel="最大偏差"
          value={
            snapshot.worstOffsetDeg >= 0
              ? `+${snapshot.worstOffsetDeg.toFixed(1)}`
              : snapshot.worstOffsetDeg.toFixed(1)
          }
          unit="°"
          tone={Math.abs(snapshot.worstOffsetDeg) > snapshot.limitDeg ? "alert" : "accent"}
          caption={`${snapshot.worstOffsetMs.toFixed(1)} ms · ${snapshot.worstChannelId.toUpperCase()}`}
        />
        <StatTile
          label="DRIFT RATE"
          jpLabel="偏差速度"
          value={snapshot.maxDriftRate.toFixed(1)}
          unit="°/s"
          tone={Math.abs(snapshot.maxDriftRate) > 25 ? "warning" : "info"}
          caption={`PEAK · ${snapshot.worstChannelId.toUpperCase()}`}
        />
        <StatTile
          label="OUT OF PHASE"
          jpLabel="逸脱"
          value={`${snapshot.outOfPhaseCount}/${snapshot.channels.length}`}
          tone={snapshot.outOfPhaseCount > 0 ? "alert" : "nominal"}
          caption={`LIMIT ±${snapshot.limitDeg}°`}
        />
      </div>

      {/* PhasePlot + Scope */}
      <div className="nerv-sync-visuals">
        <PhasePlot />
        <Scope />
      </div>

      {/* Offset History Strips */}
      <OffsetStrips />
    </section>
  );
}

export const SyncBlock = forwardRef<HTMLDivElement, SyncBlockProps>(function SyncBlock(
  {
    channelCount = 6,
    channelLabels,
    refHz = 1.0,
    limitDeg = 30,
    scenario = "drift",
    historyLength = 48,
    unitLabel,
    title,
    jpLabel,
    showControls = true,
    className,
    ...rest
  },
  ref
) {
  return (
    <div ref={ref} {...rest}>
      <SyncProvider
        channelCount={channelCount}
        channelLabels={channelLabels}
        refHz={refHz}
        limitDeg={limitDeg}
        scenario={scenario}
        historyLength={historyLength}
      >
        <SyncBlockInner
          unitLabel={unitLabel}
          title={title}
          jpLabel={jpLabel}
          showControls={showControls}
          className={className}
        />
      </SyncProvider>
    </div>
  );
});
