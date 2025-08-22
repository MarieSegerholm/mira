import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

const badgeVariants = cva(
  "inline-flex items-center gap-1 rounded-full border-2 px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2",
  {
    variants: {
      variant: {
        default:
          "border-primary bg-primary text-primary-foreground hover:bg-primary/80",
        secondary:
          "border-secondary bg-secondary text-secondary-foreground hover:bg-secondary/80",
        destructive:
          "border-destructive bg-destructive text-destructive-foreground hover:bg-destructive/80 status-danger",
        outline: "text-foreground border-border",
        success:
          "border-2 border-green-600 bg-green-600 text-white hover:bg-green-700 status-success",
        warning:
          "border-2 border-orange-600 bg-orange-600 text-white hover:bg-orange-700 status-warning", 
        info:
          "border-2 border-blue-600 bg-blue-600 text-white hover:bg-blue-700 status-info",
        danger:
          "border-2 border-red-600 bg-red-600 text-white hover:bg-red-700 status-danger",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

const statusIcons = {
  success: "✓",
  warning: "⚠",
  danger: "✕",
  info: "ℹ",
  default: "",
  secondary: "",
  destructive: "✕",
  outline: "",
} as const;

const statusLabels = {
  success: "Lyckades",
  warning: "Varning", 
  danger: "Fel",
  info: "Info",
  default: "",
  secondary: "",
  destructive: "Fel",
  outline: "",
} as const;

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {
  showIcon?: boolean;
  showLabel?: boolean;
  customIcon?: string;
  customLabel?: string;
}

function Badge({ 
  className, 
  variant, 
  showIcon = false, 
  showLabel = false, 
  customIcon,
  customLabel,
  children,
  ...props 
}: BadgeProps) {
  const icon = customIcon || (variant ? statusIcons[variant] : "");
  const label = customLabel || (variant ? statusLabels[variant] : "");
  
  return (
    <div className={cn(badgeVariants({ variant }), className)} {...props}>
      {showIcon && icon && (
        <span className="inline-block" role="img" aria-hidden="true">
          {icon}
        </span>
      )}
      {showLabel && label && (
        <span className="sr-only">{label}</span>
      )}
      {children}
    </div>
  )
}

export { Badge, badgeVariants }
