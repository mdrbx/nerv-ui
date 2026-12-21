import { forwardRef, type HTMLAttributes, type ReactNode } from "react";
import { cx } from "../utils/cx";

export type StepStatus = "pending" | "active" | "completed" | "error";

export interface StepItem {
  id: string;
  label: ReactNode;
  description?: ReactNode;
  status: StepStatus;
}

export interface StepperProps extends HTMLAttributes<HTMLOListElement> {
  steps: StepItem[];
  orientation?: "horizontal" | "vertical";
}

function stepMarker(status: StepStatus, index: number): string {
  if (status === "completed") return "✓";
  if (status === "error") return "!";
  return String(index + 1).padStart(2, "0");
}

export const Stepper = forwardRef<HTMLOListElement, StepperProps>(function Stepper(
  { steps, orientation = "horizontal", className, ...rest },
  ref
) {
  return (
    <ol
      ref={ref}
      data-orientation={orientation}
      className={cx("nerv-stepper", className)}
      {...rest}
    >
      {steps.map((step, idx) => (
        <li
          key={step.id}
          data-status={step.status}
          aria-current={step.status === "active" ? "step" : undefined}
          className="nerv-step"
        >
          <span className="nerv-step-index" aria-hidden="true">
            {stepMarker(step.status, idx)}
          </span>
          <span className="nerv-step-body">
            <span className="nerv-step-label">{step.label}</span>
            {step.description && <span className="nerv-step-desc">{step.description}</span>}
          </span>
        </li>
      ))}
    </ol>
  );
});
