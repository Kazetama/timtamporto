"use client";

import * as React from "react";
import { useTheme } from "next-themes";
import { HugeiconsIcon } from "@hugeicons/react";
import { Moon02Icon, Sun01Icon } from "@hugeicons/core-free-icons";
import { cn } from "@/lib/utils";

interface ThemeToggleProps {
  className?: string;
  compact?: boolean;
}

export function ThemeToggle({ className, compact = false }: ThemeToggleProps) {
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    if (compact) {
      return <div className={cn("h-7 w-14 rounded-full border border-border bg-muted/50", className)} />;
    }
    return (
      <div className={cn("flex items-center justify-between gap-2", className)}>
        <span className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
          THEME
        </span>
        <div className="h-7 w-24 rounded-full border border-border bg-muted/50" />
      </div>
    );
  }

  const isDark = resolvedTheme === "dark";

  const switchButton = (
    <button
      type="button"
      role="switch"
      aria-checked={isDark}
      aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
      onClick={() => setTheme(isDark ? "light" : "dark")}
      className="relative inline-flex h-7 items-center rounded-full border border-border bg-muted/60 p-0.5 transition-colors hover:border-foreground/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer shrink-0"
    >
      <span
        className={cn(
          "px-2 py-0.5 rounded-full font-mono text-[10px] font-bold uppercase tracking-wider transition-all",
          !isDark
            ? "bg-foreground text-background shadow-xs"
            : "text-muted-foreground"
        )}
      >
        L
      </span>
      <span
        className={cn(
          "px-2 py-0.5 rounded-full font-mono text-[10px] font-bold uppercase tracking-wider transition-all",
          isDark
            ? "bg-foreground text-background shadow-xs"
            : "text-muted-foreground"
        )}
      >
        D
      </span>
    </button>
  );

  if (compact) {
    return <div className={cn("flex items-center", className)}>{switchButton}</div>;
  }

  return (
    <div className={cn("flex items-center justify-between gap-2", className)}>
      <div className="flex items-center gap-2 min-w-0">
        <span className="flex size-6 items-center justify-center rounded-full border border-border bg-muted/50 text-foreground shrink-0">
          <HugeiconsIcon
            icon={isDark ? Moon02Icon : Sun01Icon}
            className="size-3.5"
          />
        </span>
        <span className="font-mono text-[10px] font-semibold uppercase tracking-widest text-muted-foreground truncate">
          {isDark ? "DARK.UI" : "LIGHT.UI"}
        </span>
      </div>

      {switchButton}
    </div>
  );
}
