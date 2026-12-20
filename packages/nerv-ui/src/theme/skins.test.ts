import { describe, it, expect } from "vitest";
import { NERV_THEMES, NERV_THEME_META, NERV_CANVAS_SKINS, getNervCanvasSkin } from "./index";

describe("5-theme skins & metadata consistency", () => {
  it("defines complete metadata and Canvas skins for every theme", () => {
    for (const theme of NERV_THEMES) {
      const meta = NERV_THEME_META[theme];
      const skin = getNervCanvasSkin(theme);

      expect(meta).toBeDefined();
      expect(meta.id).toBe(theme);
      expect(skin).toBe(NERV_CANVAS_SKINS[theme]);
      expect(skin.theme).toBe(theme);
      expect(skin.colorScheme).toBe(meta.colorScheme);
      expect(skin.accent).toMatch(/^#/);
      expect(skin.background).toMatch(/^#/);
    }
  });

  it("disables glow blur on Mono and Blueprint themes", () => {
    expect(getNervCanvasSkin("mono").glowBlur).toBe(0);
    expect(getNervCanvasSkin("blueprint").glowBlur).toBe(0);
    expect(getNervCanvasSkin("blueprint").colorScheme).toBe("light");
  });
});
