import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import axe from "axe-core";
import {
  NervShell,
  PatternSpectrum,
  PlugDepthGauge,
  DummyOverride,
  HelixMonitor,
  LaunchSequence,
  SealingGlyphs,
  AntiLBarrier,
  LimiterRelease,
  WunderHud,
} from "../index";

describe("Canon Evangelion Instruments (TV 1995 / EoE / Rebuild)", () => {
  it("renders all 5 TV/EoE instruments with interactive state transitions", () => {
    const onLaunch = vi.fn();
    const onPattern = vi.fn();

    render(
      <NervShell theme="original">
        <PatternSpectrum pattern="blue" onPatternChange={onPattern} animated={false} />
        <PlugDepthGauge depth={-135} bpm={118} animated={false} />
        <DummyOverride mode="dummy" defaultActive />
        <HelixMonitor syncRatio={92.5} contamination={0.14} animated={false} />
        <LaunchSequence activeStage={undefined} onLaunchComplete={onLaunch} />
      </NervShell>
    );

    expect(screen.getByLabelText(/BLOOD TYPE ANALYSIS: PATTERN: BLUE/)).toBeInTheDocument();
    expect(screen.getByLabelText("Entry plug depth -135.0 meters")).toBeInTheDocument();
    expect(screen.getByText(/PILOT LINK SEVERED/)).toBeInTheDocument();
    expect(screen.getByLabelText(/A10 NERVE \/\/ DNA HELIX/)).toBeInTheDocument();
    expect(screen.getByText("CATAPULT LAUNCH SEQUENCE")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "RED" }));
    expect(onPattern).toHaveBeenCalledWith("red");

    fireEvent.click(screen.getByRole("button", { name: "ABORT OVERRIDE" }));
    expect(screen.getByText(/MANUAL PILOT/)).toBeInTheDocument();
  });

  it("renders all 4 Rebuild instruments and passes axe-core accessibility audit", async () => {
    const onRelease = vi.fn();

    const { container } = render(
      <NervShell theme="wille">
        <main>
          <SealingGlyphs variant="pillar" sealed animated={false} />
          <AntiLBarrier progress={62} />
          <LimiterRelease protocol="beast" defaultReleasedCount={2} onReleaseChange={onRelease} />
          <WunderHud />
        </main>
      </NervShell>
    );

    expect(screen.getByLabelText(/ANGEL-SEALING HEX GLYPHS/)).toBeInTheDocument();
    expect(screen.getByLabelText(/ANTI-L SYSTEM \/\/ RESTORATION: 62% purified/)).toBeInTheDocument();
    expect(screen.getByText(/2 OF 6 RESTRAINT RODS RELEASED/)).toBeInTheDocument();
    expect(screen.getByLabelText(/AAA WUNDER \/\/ SPHERICAL AR BRIDGE/)).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "EJECT NEXT ROD" }));
    expect(onRelease).toHaveBeenCalledWith(3);

    fireEvent.click(screen.getByRole("button", { name: "MAIN ENGINE START" }));
    expect(screen.getByRole("button", { name: "CUT THRUST" })).toBeInTheDocument();

    const results = await axe.run(container, {
      rules: { "color-contrast": { enabled: false } },
    });
    expect(results.violations).toEqual([]);
  });
});
