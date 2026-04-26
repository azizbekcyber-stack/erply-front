import { ButtonHTMLAttributes, forwardRef } from "react";
import { cn } from "../../../lib/utils";

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "ghost" | "danger" | "purple";
  size?: "sm" | "md" | "lg";
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "primary", size = "md", children, ...props }, ref) => {
    const baseStyles = "inline-flex items-center justify-center gap-2 font-medium transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed";

    const variants = {
      primary: "bg-blue-600 text-white hover:bg-blue-500 active:scale-[0.98]",
      ghost: "bg-transparent text-navy-900 hover:bg-cream-100 border border-border-default",
      danger: "bg-danger-600 text-white hover:bg-danger-700 active:scale-[0.98]",
      purple: "bg-ai-purple-600 text-white hover:bg-ai-purple-700 active:scale-[0.98]",
    };

    const sizes = {
      sm: "px-3 py-1.5 text-sm h-8",
      md: "px-4 py-2 h-10",
      lg: "px-6 py-3 h-12",
    };

    const radius = "rounded-[10px]";

    return (
      <button
        ref={ref}
        className={cn(
          baseStyles,
          variants[variant],
          sizes[size],
          radius,
          className
        )}
        {...props}
      >
        {children}
      </button>
    );
  }
);

Button.displayName = "Button";
