import { forwardRef, type HTMLAttributes, type ReactNode } from "react";
import { cx } from "../utils/cx";

export interface DividerProps extends HTMLAttributes<HTMLDivElement> {
  label?: ReactNode;
  orientation?: "horizontal" | "vertical";
  dashed?: boolean;
}

export const Divider = forwardRef<HTMLDivElement, DividerProps>(function Divider(
  { label, orientation = "horizontal", dashed = false, className, ...rest },
  ref
) {
  if (orientation === "vertical") {
    return (
      <div
        ref={ref}
        role="separator"
        aria-orientation="vertical"
        data-orientation="vertical"
        className={cx("nerv-divider", className)}
        {...rest}
      />
    );
  }

  return (
    <div
      ref={ref}
      role="separator"
      aria-orientation="horizontal"
      data-orientation="horizontal"
      data-dashed={dashed ? "true" : undefined}
      className={cx("nerv-divider", className)}
      {...rest}
    >
      <span className="nerv-divider-line" aria-hidden="true" />
      {label && <span className="nerv-divider-label">{label}</span>}
      {label && <span className="nerv-divider-line" aria-hidden="true" />}
    </div>
  );
});
