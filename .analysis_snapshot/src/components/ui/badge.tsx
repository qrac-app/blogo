import * as React from "react";
import { cn } from "~/lib/utils";

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: "default" | "secondary" | "outline" | "success" | "warning" | "destructive";
}

const variants: Record<NonNullable<BadgeProps["variant"]>, string> = {
  default: "bg-gray-900 text-white",
  secondary: "bg-gray-100 text-gray-900 border border-gray-200",
  outline: "border border-gray-300 text-gray-900",
  success: "bg-green-100 text-green-900 border border-green-200",
  warning: "bg-yellow-100 text-yellow-900 border border-yellow-200",
  destructive: "bg-red-100 text-red-900 border border-red-200",
};

export function Badge({ className, variant = "default", ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium",
        variants[variant],
        className,
      )}
      {...props}
    />
  );
}
