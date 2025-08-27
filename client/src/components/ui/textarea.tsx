import * as React from "react"

import { cn } from "@/lib/utils"

const Textarea = React.forwardRef<
  HTMLTextAreaElement,
  React.ComponentProps<"textarea">
>(({ className, ...props }, ref) => {
  return (
    <textarea
      className={cn(
        "flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-base ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 md:text-sm",
        "new-theme-enabled:min-h-[calc(var(--touch-target)*2)] new-theme-enabled:px-[calc(var(--spacing)/2)] new-theme-enabled:py-[calc(var(--spacing)/3)]",
        "new-theme-enabled:text-[var(--text-base)] new-theme-enabled:text-[var(--color-fg)]",
        "new-theme-enabled:bg-[var(--color-bg)] new-theme-enabled:border-[var(--color-muted)] new-theme-enabled:border-opacity-30",
        "new-theme-enabled:rounded-[calc(var(--radius)/2)] new-theme-enabled:transition-[var(--transition-fast)]",
        "new-theme-enabled:placeholder:text-[var(--color-muted)] new-theme-enabled:focus:border-[var(--color-accent)]",
        className
      )}
      ref={ref}
      {...props}
    />
  )
})
Textarea.displayName = "Textarea"

export { Textarea }
