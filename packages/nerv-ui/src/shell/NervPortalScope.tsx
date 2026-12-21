import type { ReactNode } from "react";
import { useNervShell } from "../theme";

/**
 * Re-attaches active NervShell theme, density, FX, halation, and font tokens
 * inside Base UI Portals mounted on document.body without leaking global styles
 * or trapping fixed/floating positioning.
 */
export function NervPortalScope({ children }: { children: ReactNode }) {
  const { theme, meta, density, fx, fontClassName } = useNervShell();
  const halation = fx !== "off" && meta.supportsHalation ? "on" : "off";
  const classes = ["nerv-shell", "nerv-portal-scope", fontClassName]
    .filter(Boolean)
    .join(" ");

  return (
    <div
      className={classes}
      data-theme={theme}
      data-density={density}
      data-fx={fx}
      data-halation={halation}
    >
      {children}
    </div>
  );
}
