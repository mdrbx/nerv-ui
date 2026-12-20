import { forwardRef, type HTMLAttributes } from "react";
import { cx } from "../utils/cx";

export interface SkeletonProps extends HTMLAttributes<HTMLSpanElement> {
  width?: string | number;
  height?: string | number;
}

export const Skeleton = forwardRef<HTMLSpanElement, SkeletonProps>(function Skeleton(
  { width = "100%", height = "1rem", style, className, ...rest },
  ref
) {
  return (
    <span
      ref={ref}
      aria-hidden="true"
      className={cx("nerv-skeleton", className)}
      style={{ width, height, ...style }}
      {...rest}
    />
  );
});
