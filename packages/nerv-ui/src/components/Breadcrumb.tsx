import { forwardRef, type HTMLAttributes, type ReactNode } from "react";
import { cx } from "../utils/cx";

export interface BreadcrumbItem {
  label: ReactNode;
  href?: string;
  onClick?: () => void;
}

export interface BreadcrumbProps extends HTMLAttributes<HTMLElement> {
  items: BreadcrumbItem[];
  separator?: ReactNode;
}

export const Breadcrumb = forwardRef<HTMLElement, BreadcrumbProps>(function Breadcrumb(
  { items, separator = "//", className, ...rest },
  ref
) {
  return (
    <nav ref={ref} aria-label="Breadcrumb" className={className} {...rest}>
      <ol className="nerv-breadcrumb-list">
        {items.map((item, idx) => {
          const isLast = idx === items.length - 1;
          return (
            <li key={idx} className="nerv-breadcrumb-item">
              {isLast ? (
                <span className="nerv-breadcrumb-current" aria-current="page">
                  {item.label}
                </span>
              ) : item.href ? (
                <a
                  href={item.href}
                  className="nerv-breadcrumb-link"
                  onClick={item.onClick}
                >
                  {item.label}
                </a>
              ) : (
                <button
                  type="button"
                  className="nerv-breadcrumb-link"
                  style={{ border: 0, background: "transparent", padding: 0, cursor: "pointer" }}
                  onClick={item.onClick}
                >
                  {item.label}
                </button>
              )}
              {!isLast && (
                <span className="nerv-breadcrumb-sep" aria-hidden="true">
                  {separator}
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
});
