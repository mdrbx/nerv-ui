import { describe, it, expect, beforeEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import {
  NervShell,
  useNervShell,
  NERV_THEMES,
  NERV_DENSITIES,
  getNervThemeInitScript,
} from "../index";

function ShellProbe() {
  const { theme, density, fx, sfxEnabled, skin, setTheme, setDensity, setFx, setSfxEnabled } =
    useNervShell();
  return (
    <div>
      <span data-testid="theme">{theme}</span>
      <span data-testid="density">{density}</span>
      <span data-testid="fx">{fx}</span>
      <span data-testid="sfx">{String(sfxEnabled)}</span>
      <span data-testid="skin-accent">{skin.accent}</span>
      <button onClick={() => setTheme("blueprint")}>to-blueprint</button>
      <button onClick={() => setTheme("wille")}>to-wille</button>
      <button onClick={() => setDensity("compact")}>to-compact</button>
      <button onClick={() => setFx("off")}>fx-off</button>
      <button onClick={() => setSfxEnabled(true)}>sfx-on</button>
    </div>
  );
}

describe("NervShell", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("renders scoped .nerv-shell with default attributes for original theme", () => {
    const { container } = render(
      <NervShell>
        <ShellProbe />
      </NervShell>
    );
    const shell = container.firstElementChild as HTMLElement;
    expect(shell).toHaveClass("nerv-shell");
    expect(shell).toHaveAttribute("data-theme", "original");
    expect(shell).toHaveAttribute("data-density", "normal");
    expect(shell).toHaveAttribute("data-fx", "css");
    expect(shell).toHaveAttribute("data-halation", "on");
    expect(screen.getByTestId("theme")).toHaveTextContent("original");
  });

  it("switches themes, densities, fx, and sfx at runtime without remounting", () => {
    const { container } = render(
      <NervShell persistKey="test-nerv">
        <ShellProbe />
      </NervShell>
    );
    const shell = container.firstElementChild as HTMLElement;

    fireEvent.click(screen.getByText("to-blueprint"));
    expect(shell).toHaveAttribute("data-theme", "blueprint");
    expect(shell).toHaveAttribute("data-halation", "off");
    expect(screen.getByTestId("skin-accent")).toHaveTextContent("#134a8e");
    expect(window.localStorage.getItem("test-nerv:theme")).toBe("blueprint");

    fireEvent.click(screen.getByText("to-wille"));
    expect(shell).toHaveAttribute("data-theme", "wille");
    expect(shell).toHaveAttribute("data-halation", "on");
    expect(screen.getByTestId("skin-accent")).toHaveTextContent("#38e8ff");

    fireEvent.click(screen.getByText("to-compact"));
    expect(shell).toHaveAttribute("data-density", "compact");

    fireEvent.click(screen.getByText("fx-off"));
    expect(shell).toHaveAttribute("data-fx", "off");
    expect(shell).toHaveAttribute("data-halation", "off");

    fireEvent.click(screen.getByText("sfx-on"));
    expect(screen.getByTestId("sfx")).toHaveTextContent("true");
  });

  it("toggles fx on P keyboard shortcut when fxShortcut is enabled", () => {
    const { container } = render(
      <NervShell fxShortcut>
        <input aria-label="typing" />
      </NervShell>
    );
    const shell = container.firstElementChild as HTMLElement;
    expect(shell).toHaveAttribute("data-fx", "css");

    // Typing "p" inside an input must NOT trigger the shortcut
    const input = screen.getByLabelText("typing");
    fireEvent.keyDown(input, { key: "p" });
    expect(shell).toHaveAttribute("data-fx", "css");

    // Pressing "p" on window toggles FX off
    fireEvent.keyDown(window, { key: "p" });
    expect(shell).toHaveAttribute("data-fx", "off");

    // Pressing "p" again restores FX
    fireEvent.keyDown(window, { key: "p" });
    expect(shell).toHaveAttribute("data-fx", "css");
  });

  it("supports all 5 themes and all 3 densities", () => {
    expect(NERV_THEMES).toEqual(["original", "modern", "mono", "wille", "blueprint"]);
    expect(NERV_DENSITIES).toEqual(["compact", "normal", "comfortable"]);
  });

  it("generates a valid zero-FOUC bootstrap script", () => {
    const script = getNervThemeInitScript({ storageKey: "nerv-v2", defaultTheme: "modern" });
    expect(script).toContain("nerv-v2");
    expect(script).toContain("blueprint");
    expect(script).toContain("wille");
  });
});
