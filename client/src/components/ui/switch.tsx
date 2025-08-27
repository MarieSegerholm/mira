import * as React from "react"
import * as SwitchPrimitives from "@radix-ui/react-switch"

import { cn } from "@/lib/utils"

const Switch = React.forwardRef<
  React.ElementRef<typeof SwitchPrimitives.Root>,
  React.ComponentPropsWithoutRef<typeof SwitchPrimitives.Root>
>(({ className, ...props }, ref) => {
  console.log('Switch rendered with props:', props);
  return (
  <SwitchPrimitives.Root
    className={cn(
      "peer inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border-2 border-transparent transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:cursor-not-allowed disabled:opacity-50 data-[state=checked]:bg-primary data-[state=unchecked]:bg-input",
      "new-theme-enabled:h-6 new-theme-enabled:w-11 new-theme-enabled:transition-[var(--transition-fast)]",
      "new-theme-enabled:data-[state=checked]:bg-[var(--color-accent)] new-theme-enabled:data-[state=unchecked]:bg-[var(--color-muted)] new-theme-enabled:data-[state=unchecked]:bg-opacity-30",
      "new-theme-enabled:focus-visible:ring-[var(--color-accent)] new-theme-enabled:focus-visible:ring-opacity-50",
      className
    )}
    {...props}
    ref={ref}
    onClick={(e) => {
      console.log('Switch clicked!', e);
      if (props.onClick) props.onClick(e);
    }}
  >
    <SwitchPrimitives.Thumb
      className={cn(
        "pointer-events-none block h-5 w-5 rounded-full bg-background shadow-lg ring-0 transition-transform data-[state=checked]:translate-x-5 data-[state=unchecked]:translate-x-0",
        "new-theme-enabled:bg-[var(--color-bg)] new-theme-enabled:transition-[var(--transition-fast)]",
        "new-theme-enabled:shadow-[var(--shadow-card)]"
      )}
    />
  </SwitchPrimitives.Root>
  );
})
Switch.displayName = SwitchPrimitives.Root.displayName

export { Switch }
