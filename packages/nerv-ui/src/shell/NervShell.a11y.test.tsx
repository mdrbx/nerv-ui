import { describe, it, expect } from "vitest";
import { render } from "@testing-library/react";
import axe from "axe-core";
import { NervShell, NERV_THEMES } from "../index";

describe("NervShell accessibility baseline (axe-core)", () => {
  it.each(NERV_THEMES)("has zero axe violations in theme %s", async (theme) => {
    const { container } = render(
      <NervShell theme={theme}>
        <main>
          <h1>NERV-UI Command Shell</h1>
          <button type="button">Execute Override</button>
        </main>
      </NervShell>
    );

    const results = await axe.run(container, {
      rules: {
        // jsdom does not compute visual layout/color contrast
        "color-contrast": { enabled: false },
      },
    });
    expect(results.violations).toEqual([]);
  });
});
