import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import axe from "axe-core";
import {
  NervShell,
  Card,
  Badge,
  Accordion,
  Collapsible,
  Tabs,
  Breadcrumb,
  Pagination,
  Stepper,
  Divider,
  Skeleton,
  EmergencyBanner,
} from "../index";

describe("Phase 1 Display & Navigation Primitives", () => {
  it("supports Accordion, Collapsible, Tabs, Pagination, and EmergencyBanner interactions", () => {
    const onPageChange = vi.fn();
    const onDismiss = vi.fn();

    render(
      <NervShell theme="mono">
        <EmergencyBanner
          title="PATTERN BLUE"
          subtitle="Sector 07 alert"
          onDismiss={onDismiss}
        />
        <Breadcrumb items={[{ label: "HQ", href: "#" }, { label: "Deck" }]} />
        <Card title="MAGI NODE" subtitle="ONLINE" footer={<span>OK</span>}>
          <Badge tone="alert" variant="solid">CRITICAL</Badge>
          <Divider label="STATUS" />
          <Skeleton width="80%" height="12px" />
        </Card>
        <Accordion
          items={[
            { value: "a", title: "Melchior", content: "Scientist logic" },
            { value: "b", title: "Casper", content: "Intuition logic" },
          ]}
        />
        <Collapsible title="Secret Log">Hidden telemetry payload</Collapsible>
        <Tabs
          defaultValue="t1"
          items={[
            { value: "t1", label: "Tab One", content: "Panel One" },
            { value: "t2", label: "Tab Two", content: "Panel Two" },
          ]}
        />
        <Stepper
          steps={[
            { id: "1", label: "Init", status: "completed" },
            { id: "2", label: "Sync", status: "active" },
          ]}
        />
        <Pagination page={2} totalPages={5} onPageChange={onPageChange} />
      </NervShell>
    );

    expect(screen.getByRole("alert")).toHaveTextContent("PATTERN BLUE");
    fireEvent.click(screen.getByRole("button", { name: "Dismiss alert" }));
    expect(onDismiss).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole("button", { name: /Melchior/ }));
    expect(screen.getByText("Scientist logic")).toBeVisible();

    fireEvent.click(screen.getByRole("button", { name: /Secret Log/ }));
    expect(screen.getByText("Hidden telemetry payload")).toBeVisible();

    fireEvent.click(screen.getByRole("tab", { name: "Tab Two" }));
    expect(screen.getByText("Panel Two")).toBeVisible();

    fireEvent.click(screen.getByRole("button", { name: "Next page" }));
    expect(onPageChange).toHaveBeenCalledWith(3);
  });

  it.each([
    ["alert", "▲ ALERT"],
    ["warning", "◆ WARN"],
    ["info", "◇ INFO"],
    ["nominal", "● NOMINAL"],
  ] as const)("matches EmergencyBanner code and both hazard bands to %s", (tone, label) => {
    render(<NervShell><EmergencyBanner tone={tone} /></NervShell>);

    const banner = screen.getByRole("alert");
    expect(banner).toHaveTextContent(label);
    const bands = banner.querySelectorAll(".nerv-hazard-tape");
    expect(bands).toHaveLength(2);
    for (const band of bands) {
      expect(band).toHaveAttribute("data-tone", tone);
      expect(band).toHaveClass("nerv-hazard-animated");
    }
    expect(bands[0]).not.toHaveClass("nerv-hazard-reverse");
    expect(bands[1]).toHaveClass("nerv-hazard-reverse");
  });

  it("preserves custom banner codes and supports static or hidden stripes", () => {
    const { rerender } = render(
      <NervShell>
        <EmergencyBanner tone="nominal" code="CODE 601" animateStripes={false} />
      </NervShell>
    );

    const banner = screen.getByRole("alert");
    expect(screen.getByText("CODE 601")).not.toHaveAttribute("aria-hidden", "true");
    expect(banner).not.toHaveTextContent("NOMINAL");
    expect(banner.querySelectorAll(".nerv-hazard-tape")).toHaveLength(2);
    expect(banner.querySelector(".nerv-hazard-animated")).toBeNull();

    rerender(<NervShell><EmergencyBanner hazardStripes={false} /></NervShell>);
    expect(screen.getByRole("alert").querySelector(".nerv-hazard-tape")).toBeNull();
  });

  it("passes axe-core checks on Display & Navigation primitives", async () => {
    const { container } = render(
      <NervShell theme="wille">
        <main>
          <Breadcrumb items={[{ label: "Root", href: "#root" }, { label: "Current" }]} />
          <EmergencyBanner tone="nominal" title="System online" />
          <Card title="Telemetry">
            <Badge tone="nominal">Nominal</Badge>
            <Divider label="Split" />
            <Stepper steps={[{ id: "s1", label: "Phase 1", status: "active" }]} />
          </Card>
          <Tabs
            defaultValue="one"
            items={[{ value: "one", label: "Overview", content: "Active view" }]}
          />
          <Pagination page={1} totalPages={3} onPageChange={() => {}} />
        </main>
      </NervShell>
    );

    const results = await axe.run(container, {
      rules: { "color-contrast": { enabled: false } },
    });
    expect(results.violations).toEqual([]);
  });
});
