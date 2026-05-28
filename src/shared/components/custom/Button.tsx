import React from "react";
import { cn } from "@/lib/utils";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "outline" | "ghost" | "danger" | "soft";
  size?: "sm" | "md" | "lg";
  loading?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "primary", size = "md", loading, children, ...props }, ref) => {
    const variants = {
      primary: "bg-primary text-primary-foreground shadow-md hover:bg-primary/95 hover:shadow-lg active:scale-[0.98] transition-all duration-250",
      secondary: "bg-muted text-muted-foreground hover:bg-muted/80 active:scale-[0.98] transition-all duration-250",
      outline: "border border-input bg-background hover:bg-accent hover:text-accent-foreground active:scale-[0.98] transition-all duration-250",
      ghost: "hover:bg-accent hover:text-accent-foreground active:scale-[0.98] transition-all duration-250",
      danger: "bg-destructive text-destructive-foreground hover:bg-destructive/90 hover:shadow-md active:scale-[0.98] transition-all duration-250",
      soft: "bg-primary-soft text-primary hover:bg-primary-soft/80 active:scale-[0.98] transition-all duration-250",
    };

    const sizes = {
      sm: "h-8 px-3 text-xs rounded-md",
      md: "h-10 px-4 py-2 text-sm rounded-lg",
      lg: "h-12 px-6 text-base rounded-xl",
    };

    return (
      <button
        ref={ref}
        className={cn(
          "inline-flex items-center justify-center font-medium ring-offset-background select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 gap-2",
          variants[variant],
          sizes[size],
          className
        )}
        disabled={loading || props.disabled}
        {...props}
      >
        {loading ? (
          <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent shrink-0" />
        ) : null}
        {children}
      </button>
    );
  }
);
Button.displayName = "Button";
export default Button;
