import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-base font-semibold transition-colors focus:outline-none focus:outline-2 focus:outline-offset-2 focus:outline-[#1D4ED8] data-[calm]:focus:outline-[#2563EB] disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        // Primary for Accept buttons - Normal: green on white, Calm: light green on dark green
        primary: "bg-[#16A34A] text-white hover:bg-[#15803D] active:bg-[#14532D] data-[calm]:bg-[#86EFAC] data-[calm]:text-[#064E3B] data-[calm]:hover:bg-[#4ADE80]",
        
        // Secondary outline for Decline buttons - Consistent across modes
        outline: "bg-white text-[#111827] border-2 border-[#111827] hover:bg-[#F3F4F6] hover:text-[#000000] active:bg-[#E5E7EB] data-[calm]:bg-white data-[calm]:text-[#374151] data-[calm]:border-[#D1D5DB] data-[calm]:hover:bg-[#F3F4F6]",
        
        // Secondary for Customize buttons - Normal: purple/blue, Calm: baby blue/navy
        secondary: "bg-[#EEF2FF] text-[#3730A3] border-2 border-[#3730A3] hover:bg-[#E0E7FF] hover:text-[#312E81] active:bg-[#C7D2FE] data-[calm]:bg-[#BAE6FD] data-[calm]:text-[#1E3A8A] data-[calm]:border-[#1E3A8A] data-[calm]:hover:bg-[#7DD3FC]",
        
        // Ghost for minimal actions - Calm mode gets specific styling
        ghost: "bg-transparent text-[#111827] hover:bg-[#F3F4F6] hover:text-[#000000] active:bg-[#E5E7EB] data-[calm]:bg-white data-[calm]:text-[#374151] data-[calm]:border data-[calm]:border-[#D1D5DB] data-[calm]:hover:bg-[#F3F4F6]",
        
        // Destructive for dangerous actions (WCAG AA: white on red = 5.25:1)
        destructive: "bg-[#DC2626] text-white hover:bg-[#B91C1C] active:bg-[#991B1B] data-[calm]:bg-[#DC2626] data-[calm]:hover:bg-[#B91C1C]",
        
        // Link style
        link: "text-[#1D4ED8] underline-offset-4 hover:underline hover:text-[#1E40AF] active:text-[#1E3A8A] data-[calm]:text-[#1D4ED8] data-[calm]:hover:text-[#1E40AF]",
      },
      size: {
        // WCAG AA requirement: minimum 44px height, 16px horizontal padding
        default: "h-11 px-4 py-2 min-h-[44px]",
        sm: "h-10 px-4 py-2 min-h-[40px] text-sm",
        lg: "h-12 px-6 py-3 min-h-[44px] text-lg",
        icon: "h-11 w-11 min-h-[44px] min-w-[44px]",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "default",
    },
  }
)

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button"
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    )
  }
)
Button.displayName = "Button"

export { Button, buttonVariants }
