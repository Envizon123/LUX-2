import React from "react";
import { cn } from "@/lib/utils";

interface LoaderProps {
  size?: "sm" | "md" | "lg";
  label?: string;
  className?: string;
}

export function Loader({ size = "md", label, className }: LoaderProps) {
  const sizes = {
    sm: "h-5 w-5 border-2",
    md: "h-8 w-8 border-3",
    lg: "h-12 w-12 border-4",
  };

  return (
    <div className={cn("flex flex-col items-center justify-center p-6 space-y-3", className)}>
      <div
        className={cn(
          "animate-spin rounded-full border-solid border-primary border-t-transparent",
          sizes[size]
        )}
      />
      {label && (
        <p className="text-xs text-muted-foreground font-medium animate-pulse">
          {label}
        </p>
      )}
    </div>
  );
}

export default Loader;
