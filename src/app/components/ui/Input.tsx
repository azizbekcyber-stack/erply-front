import { InputHTMLAttributes, forwardRef } from "react";
import { cn } from "../../../lib/utils";

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  error?: boolean;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className, error = false, ...props }, ref) => {
    return (
      <input
        ref={ref}
        className={cn(
          "w-full px-4 py-2.5 rounded-[10px] border bg-card text-foreground",
          "transition-all duration-200",
          "placeholder:text-text-tertiary",
          error
            ? "border-danger-600 focus:border-danger-600 focus:ring-2 focus:ring-danger-100"
            : "border-border-default focus:border-blue-600 focus:ring-2 focus:ring-blue-100",
          "outline-none",
          "disabled:opacity-50 disabled:cursor-not-allowed",
          className
        )}
        {...props}
      />
    );
  }
);

Input.displayName = "Input";
