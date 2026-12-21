import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import axe from "axe-core";
import {
  NervShell,
  SystemMap,
  SurveillanceWall,
  MonitorOverlay,
  TargetingReticle,
  TerminalConsole,
  TitleScreen,
  SeeleMonolith,
  StatusStamp,
  UnitDossier,
  WireframeLoader,
} from "../index";
import { TopoMap, evaluateTerrainElevation } from "../three";

describe("Phase 4 — 3D, Topology & NERV-UI Signature Exclusives", () => {
  it("evaluates deterministic 3D terrain elevation and falls back gracefully without WebGL", () => {
    const centerGeo = evaluateTerrainElevation(0, 0, "geofront");
    const rimGeo = evaluateTerrainElevation(0.66, 0, "geofront");
    // GeoFront central basin is lower than the surrounding perimeter rim
    expect(centerGeo).toBeLessThan(rimGeo);

    render(
      <NervShell theme="original">
        <TopoMap preset="geofront" />
      </NervShell>
    );
    expect(screen.getByText("TOPOGRAPHIC TACTICAL MAP")).toBeInTheDocument();
  });

  it("cycles MAGI Triad votes and renders Fleet mode in SystemMap", () => {
    const onVote = vi.fn();
    const { rerender } = render(
      <NervShell theme="wille">
        <SystemMap mode="triad" onTriadVoteChange={onVote} />
      </NervShell>
    );

    const balthasar = screen.getByRole("button", { name: /BALTHASAR-2/ });
    fireEvent.click(balthasar);
    expect(onVote).toHaveBeenCalledWith("balthasar", "rejected");

    rerender(
      <NervShell theme="modern">
        <SystemMap mode="fleet" />
      </NervShell>
    );
    expect(screen.getByText("CLUSTER & FLEET TOPOLOGY")).toBeInTheDocument();
    expect(screen.getByText("GATEWAY-A10")).toBeInTheDocument();
  });

  it("supports interactive TerminalConsole REPL commands, TargetingReticle lock-on, and SurveillanceWall focus", () => {
    const onLock = vi.fn();

    render(
      <NervShell theme="original">
        <TerminalConsole />
        <TargetingReticle onLockChange={onLock} />
        <SurveillanceWall
          feeds={[
            { id: "CAM-01", label: "CENTRAL DOGMA", status: "active" },
            { id: "CAM-02", label: "PYLON BAY 03", status: "signal-lost" },
          ]}
        />
      </NervShell>
    );

    const input = screen.getByLabelText("Terminal command input");
    fireEvent.change(input, { target: { value: "status" } });
    fireEvent.submit(input.closest("form")!);
    expect(screen.getByText(/MELCHIOR-01: NOMINAL/)).toBeInTheDocument();

    const reticle = screen.getByRole("button", { name: /OPTICAL TARGETING/ });
    fireEvent.click(reticle);
    expect(onLock).toHaveBeenCalledWith(true, expect.any(Object));

    fireEvent.click(screen.getByRole("button", { name: /CAM-01/ }));
    expect(screen.getByRole("button", { name: /ALL FEEDS/ })).toBeInTheDocument();
  });

  it("renders TitleScreen, SeeleMonolith, StatusStamp, UnitDossier, MonitorOverlay, and WireframeLoader with zero axe violations", async () => {
    const { container } = render(
      <NervShell theme="blueprint">
        <main>
          <div style={{ position: "relative" }}>
            <MonitorOverlay label="CAM-A" secondaryLabel="LIVE" />
            <TitleScreen
              template="episode"
              blocks={[
                { role: "label", text: "EPISODE: 24" },
                { role: "hero", text: ["THE FINAL", "MESSENGER"] },
              ]}
            />
          </div>
          <SeeleMonolith number={1} speaking />
          <StatusStamp text="APPROVED" tone="nominal" />
          <UnitDossier
            code="UNIT-04"
            name="KESTREL"
            syncRatio={74}
            fields={[{ label: "SECTOR", value: "07" }]}
          />
          <WireframeLoader shape="octahedron" label="SCANNING" />
        </main>
      </NervShell>
    );

    expect(screen.getByText("THE FINAL")).toBeInTheDocument();
    expect(screen.getByText("APPROVED")).toBeInTheDocument();
    expect(screen.getByText("KESTREL")).toBeInTheDocument();

    const results = await axe.run(container, {
      rules: { "color-contrast": { enabled: false } },
    });
    expect(results.violations).toEqual([]);
  });

  it("renders TitleScreen across multi-aspect formats (4/3, 16/9, 21/9) and templates with Matisse-EB compression", () => {
    const { container } = render(
      <NervShell theme="original">
        <TitleScreen
          template="finale"
          aspect="16/9"
          palette="canonical"
          matisseCompression={0.76}
          blocks={[
            { role: "masthead", text: ["NEON", "GENESIS"] },
            { role: "hero", text: "EVANGELION" },
            { role: "label", text: "FINALE:" },
            { role: "quote", text: "Take care of yourself." },
          ]}
        />
        <TitleScreen
          template="eyecatch"
          aspect="21/9"
          blocks={[
            { role: "label", text: "第弐拾六話" },
            { role: "hero", text: "SYNAPSE LOCKED" },
          ]}
        />
      </NervShell>
    );

    const stages = container.querySelectorAll("[data-title-screen]");
    expect(stages).toHaveLength(2);
    expect(stages[0]).toHaveAttribute("data-aspect", "16/9");
    expect(stages[1]).toHaveAttribute("data-aspect", "21/9");
    const heroLine = screen.getByText("EVANGELION");
    expect(heroLine.style.transform).toBe("scaleX(0.76)");
  });
});
