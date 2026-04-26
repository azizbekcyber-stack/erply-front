import { HTMLAttributes, forwardRef } from "react";
import { cn } from "../../../lib/utils";

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  hover?: boolean;
  noPadding?: boolean;
}

export const Card = forwardRef<HTMLDivElement, CardProps>(
  ({ className, hover = false, noPadding = false, children, ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={cn(
          "bg-card rounded-[14px] border border-border-default transition-shadow duration-200",
          hover ? "hover:shadow-[0_4px_6px_-1px_rgba(11,31,58,0.08),0_2px_4px_-2px_rgba(11,31,58,0.08)]" : "shadow-[0_1px_2px_0_rgba(11,31,58,0.08)]",
          !noPadding && "p-6",
          className
        )}
        {...props}
      >
        {children}
      </div>
    );
  }
);

Card.displayName = "Card";
