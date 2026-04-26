import { HTMLAttributes, forwardRef } from "react";
import { cn } from "../../../lib/utils";

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: "success" | "danger" | "warning" | "info" | "purple" | "default";
}

export const Badge = forwardRef<HTMLSpanElement, BadgeProps>(
  ({ className, variant = "default", children, ...props }, ref) => {
    const variants = {
      success: "bg-success-100 text-success-600",
      danger: "bg-danger-100 text-danger-600",
      warning: "bg-warning-100 text-warning-600",
      info: "bg-info-100 text-info-600",
      purple: "bg-ai-purple-100 text-ai-purple-600",
      default: "bg-cream-100 text-navy-900",
    };

    return (
      <span
        ref={ref}
        className={cn(
          "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[6px] text-sm font-medium",
          variants[variant],
          className
        )}
        {...props}
      >
        {children}
      </span>
    );
  }
);

Badge.displayName = "Badge";
