import { Moon, Sun } from "lucide-react";
import { useTheme } from "@/contexts/ThemeContext";
import { useLocale } from "@/contexts/LocaleContext";
import { cn } from "@/lib/utils";

/**
 * Single-action light/dark switch. The theme system also follows the OS when
 * the visitor has no explicit choice yet.
 */
export function ThemeToggle({
  className,
  subtle = false,
}: {
  className?: string;
  subtle?: boolean;
}) {
  const { resolvedTheme, toggleTheme, switchable } = useTheme();
  const { t } = useLocale();
  if (!switchable) return null;

  const isDark = resolvedTheme === "dark";
  const label = t(isDark ? "common.lightMode" : "common.darkMode");

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={label}
      title={label}
      className={cn(
        "press inline-flex size-10 shrink-0 items-center justify-center rounded-full border border-border text-foreground",
        subtle
          ? "bg-transparent hover:bg-accent"
          : "bg-card shadow-card hover:bg-accent",
        className
      )}
    >
      {isDark ? (
        <Sun className="size-[18px]" strokeWidth={1.75} />
      ) : (
        <Moon className="size-[18px]" strokeWidth={1.75} />
      )}
    </button>
  );
}
