import { forwardRef, type HTMLAttributes, type ReactNode } from "react";
import type { NervTone } from "../theme";
import { cx } from "../utils/cx";

export type CardVariant = "chassis" | "telemetry" | "monolith" | "vote" | "episode";

export interface CardProps extends Omit<HTMLAttributes<HTMLDivElement>, "title"> {
  variant?: CardVariant;
  tone?: NervTone;
  title?: ReactNode;
  subtitle?: ReactNode;
  headerAction?: ReactNode;
  footer?: ReactNode;
  bracketed?: boolean;
}

export const Card = forwardRef<HTMLDivElement, CardProps>(function Card(
  {
    variant = "chassis",
    tone = "accent",
    title,
    subtitle,
    headerAction,
    footer,
    bracketed = false,
    className,
    children,
    ...rest
  },
  ref
) {
  const hasHeader = Boolean(title || subtitle || headerAction);

  return (
    <div
      ref={ref}
      data-variant={variant}
      data-tone={tone}
      className={cx("nerv-card", bracketed && "nerv-bracketed", className)}
      {...rest}
    >
      {hasHeader && (
        <div className="nerv-card-header">
          <div className="nerv-card-title-group">
            {title && <h3 className="nerv-card-title">{title}</h3>}
            {subtitle && <p className="nerv-card-subtitle">{subtitle}</p>}
          </div>
          {headerAction}
        </div>
      )}
      <div className="nerv-card-body">{children}</div>
      {footer && <div className="nerv-card-footer">{footer}</div>}
    </div>
  );
});
