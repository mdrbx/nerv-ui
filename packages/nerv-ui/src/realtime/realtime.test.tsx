import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import axe from "axe-core";
import {
  NervShell,
  createSyncEngine,
  SyncBlock,
  Waveform,
  HexField,
  Connectors,
  EmergencyHex,
  EmergencyTakeover,
  AlertFlash,
} from "../index";

describe("Phase 3 Real-Time & Crisis Instruments", () => {
  it("computes deterministic phase convergence, fault injection, and realignment in SyncEngine", () => {
    const engine = createSyncEngine({ channelCount: 4, limitDeg: 30, scenario: "locked" });
    let snap = engine.getSnapshot();
    expect(snap.channels).toHaveLength(4);
    expect(snap.syncRatioPct).toBeGreaterThan(95);
    expect(snap.status).toBe("in-phase");

    // Inject perturbation and step physics forward
    engine.setScenario("perturbation");
    engine.injectPerturbation(1);
    for (let i = 0; i < 40; i += 1) {
      snap = engine.step(0.05);
    }
    expect(Math.abs(snap.worstOffsetDeg)).toBeGreaterThan(10);

    // Realign locks channels back toward 0°
    engine.realignAll();
    snap = engine.getSnapshot();
    expect(snap.scenario).toBe("locked");
    expect(snap.syncRatioPct).toBeGreaterThan(85);
  });

  it("renders SyncBlock, Waveform, HexField, and interactive Connectors schematic & strip", async () => {
    const onToggle = vi.fn();

    const { container } = render(
      <NervShell theme="wille">
        <SyncBlock scenario="paused" channelCount={4} />
        <Waveform phaseOffsetDeg={20} animated={false} />
        <HexField mode="neutralizing" strength={82} />
        <Connectors count={6} sequence="idle" onColumnToggle={onToggle} />
        <Connectors title="CANON A10" sequence="seating" scrolling={false} />
        <Connectors title="COMPACT STRIP" layout="strip" count={4} rows={1} sequence="locked" scrolling={false} />
      </NervShell>
    );

    expect(screen.getByText("SYNCHRONIZATION")).toBeInTheDocument();
    expect(screen.getByLabelText("PHASE HARMONICS dual-phase waveform")).toBeInTheDocument();
    expect(screen.getByLabelText("A.T. Field monitor (neutralizing)")).toBeInTheDocument();
    expect(screen.getByText("67/95")).toBeInTheDocument();
    expect(screen.getAllByText("BORDER-LINE").length).toBeGreaterThanOrEqual(1);

    const e13Buttons = screen.getAllByRole("button", { name: /Connector E13/ });
    fireEvent.click(e13Buttons[0]!);
    expect(onToggle).toHaveBeenCalledWith(0, "locked");

    const results = await axe.run(container, {
      rules: { "color-contrast": { enabled: false } },
    });
    expect(results.violations).toEqual([]);
  });

  it("enforces the WCAG 2.3.1 <= 3 Hz clamp in AlertFlash and dismisses EmergencyTakeover", async () => {
    const onDismiss = vi.fn();

    const { container } = render(
      <NervShell theme="original">
        <main>
          <AlertFlash word="PATTERN BLUE" rateHz={12} />
          <EmergencyHex label="WARNING" tone="warning" />
          <EmergencyTakeover open contained onDismiss={onDismiss} />
        </main>
      </NervShell>
    );

    const flash = screen.getByRole("alert");
    expect(flash).toHaveAttribute("data-clamped-hz", "3");
    expect(flash.style.getPropertyValue("--_flash-period")).toBe("333ms");

    fireEvent.click(screen.getByRole("button", { name: "ACKNOWLEDGE & STAND DOWN" }));
    expect(onDismiss).toHaveBeenCalledTimes(1);

    const results = await axe.run(container, {
      rules: { "color-contrast": { enabled: false } },
    });
    expect(results.violations).toEqual([]);
  });
});
