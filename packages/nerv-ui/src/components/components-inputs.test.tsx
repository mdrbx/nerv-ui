import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import axe from "axe-core";
import {
  NervShell,
  Button,
  Input,
  Textarea,
  Checkbox,
  Switch,
  RadioGroup,
  Slider,
  SegmentedControl,
  ToggleGroup,
  Select,
  Combobox,
  FileUpload,
} from "../index";

describe("Phase 1 Input Primitives", () => {
  it("handles Button click, loading, and aria-busy", () => {
    const onClick = vi.fn();
    const { rerender } = render(
      <NervShell>
        <Button onClick={onClick}>EXECUTE</Button>
      </NervShell>
    );
    fireEvent.click(screen.getByRole("button", { name: "EXECUTE" }));
    expect(onClick).toHaveBeenCalledTimes(1);

    rerender(
      <NervShell>
        <Button loading onClick={onClick}>
          EXECUTE
        </Button>
      </NervShell>
    );
    const btn = screen.getByRole("button");
    expect(btn).toBeDisabled();
    expect(btn).toHaveAttribute("aria-busy", "true");
  });

  it("wires Input labels, clear button, error alerts, and Textarea character count", () => {
    const onClear = vi.fn();
    render(
      <NervShell>
        <Input
          label="Callsign"
          defaultValue="UNIT-01"
          clearable
          onClear={onClear}
          error="Required field"
        />
        <Textarea label="Notes" defaultValue="Nominal" showCount maxLength={50} />
      </NervShell>
    );

    const input = screen.getByLabelText("Callsign");
    expect(input).toHaveValue("UNIT-01");
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(screen.getByRole("alert")).toHaveTextContent("Required field");

    fireEvent.click(screen.getByRole("button", { name: "Clear Callsign" }));
    expect(onClear).toHaveBeenCalledTimes(1);
    expect(input).toHaveValue("");

    expect(screen.getByText("7 / 50")).toBeInTheDocument();
  });

  it("toggles Checkbox, Switch, RadioGroup, SegmentedControl, and ToggleGroup", () => {
    const onCheck = vi.fn();
    const onSwitch = vi.fn();
    const onRadio = vi.fn();
    const onSeg = vi.fn();
    const onToggle = vi.fn();

    render(
      <NervShell>
        <Checkbox label="LCL Seal" onCheckedChange={onCheck} />
        <Switch label="Auto Lock" onCheckedChange={onSwitch} />
        <RadioGroup
          label="Quorum"
          defaultValue="a"
          onValueChange={onRadio}
          options={[
            { value: "a", label: "Triad" },
            { value: "b", label: "Override" },
          ]}
        />
        <SegmentedControl
          ariaLabel="Power"
          defaultValue="ext"
          onValueChange={onSeg}
          options={[
            { value: "ext", label: "External" },
            { value: "int", label: "Internal" },
          ]}
        />
        <ToggleGroup
          ariaLabel="Circuits"
          defaultValue={["c1"]}
          onValueChange={onToggle}
          options={[
            { value: "c1", label: "A10" },
            { value: "c2", label: "LCL" },
          ]}
        />
      </NervShell>
    );

    fireEvent.click(screen.getByRole("checkbox", { name: "LCL Seal" }));
    expect(onCheck).toHaveBeenCalledWith(true);

    fireEvent.click(screen.getByRole("switch", { name: "Auto Lock" }));
    expect(onSwitch).toHaveBeenCalledWith(true);

    fireEvent.click(screen.getByRole("radio", { name: "Override" }));
    expect(onRadio).toHaveBeenCalledWith("b");

    fireEvent.click(screen.getByRole("button", { name: "Internal" }));
    expect(onSeg).toHaveBeenCalledWith("int");

    fireEvent.click(screen.getByRole("button", { name: "LCL" }));
    expect(onToggle).toHaveBeenCalledWith(["c1", "c2"]);
  });

  it("renders Slider, Select, Combobox, and FileUpload with zero axe violations", async () => {
    const { container } = render(
      <NervShell theme="blueprint">
        <main>
          <Slider label="Sync Gain" defaultValue={65} threshold={80} unit="%" />
          <Select
            label="Unit"
            defaultValue="u1"
            options={[
              { value: "u1", label: "Unit 01" },
              { value: "u2", label: "Unit 02" },
            ]}
          />
          <Combobox
            label="Sector"
            options={[
              { value: "s1", label: "Sector 01" },
              { value: "s2", label: "Sector 02" },
            ]}
          />
          <FileUpload label="Telemetry File" />
        </main>
      </NervShell>
    );

    expect(screen.getByText("65%")).toBeInTheDocument();
    expect(screen.getByRole("combobox", { name: "Unit" })).toBeInTheDocument();

    const results = await axe.run(container, {
      rules: { "color-contrast": { enabled: false } },
    });
    expect(results.violations).toEqual([]);
  });
});
