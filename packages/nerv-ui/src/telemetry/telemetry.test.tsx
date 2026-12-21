import { describe, it, expect } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import axe from "axe-core";
import {
  NervShell,
  StatTile,
  StatusPlate,
  Progress,
  Meter,
  LevelBars,
  PhaseStatusStack,
  GradientStatusBar,
  BarChart,
  LineChart,
  AreaChart,
  Gauge,
  PieChart,
  SevenSegment,
  Countdown,
  DataGrid,
} from "../index";

describe("Phase 2 Telemetry & Theme-Morphing Charts", () => {
  it("renders StatTile, StatusPlate, Progress, Meter, LevelBars, PhaseStatusStack, and GradientStatusBar", () => {
    render(
      <NervShell theme="original">
        <StatTile
          label="SYNCHRO RATIO"
          jpLabel="同調率"
          value="73.4"
          unit="%"
          delta="+2.1%"
          sparkline={[60, 64, 68, 71, 73.4]}
        />
        <StatusPlate label="IN PHASE" jpLabel="同期" tone="nominal" />
        <StatusPlate label="BREACH" tone="alert" />
        <Progress label="UPLOAD" value={62} box />
        <Progress label="LINKING" value={null} />
        <Meter label="CORE LOAD" value={88} low={30} high={80} optimum={20} box />
        <LevelBars
          title="LIFE METERS"
          threshold={55}
          channels={[
            { id: "c1", label: "CRAN", value: 90 },
            { id: "c2", label: "CORE", value: 42 },
          ]}
        />
        <PhaseStatusStack
          title="PHASE RAILS"
          phases={[
            { id: "p1", label: "LINK-01", status: "nominal", value: 94, readout: "OK" },
            { id: "p2", label: "LINK-02", status: "alert", value: 35, readout: "DRIFT" },
          ]}
        />
        <GradientStatusBar label="THERMAL SPECTRUM" value={76} />
      </NervShell>
    );

    expect(screen.getByText("73.4")).toBeInTheDocument();
    expect(screen.getByText("IN PHASE")).toBeInTheDocument();
    expect(screen.getByText("62%")).toBeInTheDocument();
    expect(screen.getByText("SYNCING...")).toBeInTheDocument();
    expect(screen.getByText("88%")).toBeInTheDocument();
    expect(screen.getByRole("meter", { name: "CORE" })).toHaveAttribute("data-tone", "alert");
    expect(screen.getByRole("meter", { name: "CRAN" })).toHaveAttribute("data-tone", "nominal");
    expect(screen.getByRole("meter", { name: "THERMAL SPECTRUM" })).toHaveAttribute(
      "aria-valuenow",
      "76"
    );
  });

  it("renders theme-morphing BarChart, LineChart, AreaChart with range toggle, Gauge, and PieChart", () => {
    render(
      <NervShell theme="modern">
        <BarChart
          title="CORE OUTPUT"
          threshold={85}
          unit="MW"
          data={[
            { label: "01", value: 42 },
            { label: "02", value: 91 },
          ]}
        />
        <LineChart
          title="PHASE OFFSET"
          labels={["T0", "T1", "T2", "T3"]}
          min={-30}
          max={30}
          threshold={20}
          series={[{ id: "s1", label: "CH-01", values: [-10, 5, 24, 12] }]}
        />
        <AreaChart
          title="POWER DRAW"
          labels={["D1", "D2", "D3", "D4", "D5", "D6"]}
          ranges={[
            { value: "6d", label: "6D", points: 6 },
            { value: "3d", label: "3D", points: 3 },
          ]}
          series={[
            { id: "ext", label: "EXTERNAL", values: [40, 48, 52, 46, 55, 60] },
            { id: "int", label: "INTERNAL", values: [12, 14, 18, 22, 16, 15] },
          ]}
        />
        <Gauge label="PRESSURE" value={84} threshold={80} unit="%" />
        <PieChart
          title="ALLOCATION"
          slices={[
            { id: "a", label: "COOLING", value: 60 },
            { id: "b", label: "SHIELD", value: 40 },
          ]}
        />
      </NervShell>
    );

    expect(screen.getByRole("img", { name: "CORE OUTPUT" })).toBeInTheDocument();
    expect(screen.getByRole("img", { name: "PHASE OFFSET" })).toBeInTheDocument();
    expect(screen.getByRole("meter", { name: "PRESSURE" })).toHaveAttribute("data-tone", "alert");
    fireEvent.click(screen.getByRole("button", { name: "3D" }));
    expect(screen.getByRole("img", { name: "POWER DRAW" })).toBeInTheDocument();
  });

  it("renders SevenSegment and Countdown with power source & tempo controls", () => {
    render(
      <NervShell theme="original">
        <SevenSegment value="04:59:88" />
        <Countdown initialSeconds={300} defaultTempo="stop" />
      </NervShell>
    );

    expect(screen.getByRole("img", { name: "04:59:88" })).toBeInTheDocument();
    expect(screen.getByRole("img", { name: "05:00:00" })).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "EXTERNAL" }));
    expect(screen.getByText("UMBILICAL // EXTERNAL")).toBeInTheDocument();
  });

  it("supports accessible sorting, searching, selection, and virtualization in DataGrid v2", async () => {
    const rows = Array.from({ length: 120 }, (_, i) => ({
      id: `K4-${String(i + 1).padStart(3, "0")}`,
      sector: i === 0 ? "CRANIAL A10 LINK" : `SECTOR ${i + 1}`,
      temp: 40 + (i % 90),
      status: i % 10 === 0 ? "CRITICAL" : "NOMINAL",
    }));

    const { container } = render(
      <NervShell theme="blueprint">
        <main>
          <DataGrid
            title="SECTOR TELEMETRY"
            searchable
            selectable
            virtualized
            rowHeight={32}
            maxHeight={200}
            rows={rows}
            getRowStatus={(r) => (r.status === "CRITICAL" ? "critical" : "nominal")}
            columns={[
              { key: "id", header: "CODE", sortable: true },
              { key: "sector", header: "SECTOR", sortable: true },
              { key: "temp", header: "TEMP", sortable: true, align: "right" },
              { key: "status", header: "STATUS" },
            ]}
          />
        </main>
      </NervShell>
    );

    // Virtualization caps rendered DOM rows far below 120
    expect(screen.getByText(/SHOWING 120 \/ 120/)).toBeInTheDocument();
    expect(container.querySelectorAll("tbody tr.nerv-datagrid-row").length).toBeLessThan(35);

    // Accessible sort button sets aria-sort
    const tempSortBtn = screen.getByRole("button", { name: /TEMP/ });
    fireEvent.click(tempSortBtn);
    expect(tempSortBtn.closest("th")).toHaveAttribute("aria-sort", "ascending");

    // Live filter narrows dataset
    fireEvent.change(screen.getByRole("searchbox"), { target: { value: "CRANIAL" } });
    expect(screen.getByText(/SHOWING 1 \/ 120/)).toBeInTheDocument();

    // Zero axe violations
    const results = await axe.run(container, {
      rules: { "color-contrast": { enabled: false } },
    });
    expect(results.violations).toEqual([]);
  });
});
