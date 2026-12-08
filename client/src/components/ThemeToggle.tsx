import { Monitor, Moon, Sun } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { themeLabels, useTheme, type ThemePreference } from '@/lib/theme';

const icons: Record<ThemePreference, typeof Sun> = {
  light: Sun,
  dark: Moon,
  system: Monitor,
};

export function ThemeToggle({ className }: { className?: string }) {
  const { theme, resolvedTheme, cycleTheme } = useTheme();
  const description =
    theme === 'system' ? `System (${resolvedTheme})` : themeLabels[theme];
  const Icon = icons[theme];

  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      onClick={cycleTheme}
      title={`Theme: ${description}`}
      aria-label={`Theme: ${description}. Activate to change.`}
      className={className}
    >
      <Icon aria-hidden="true" className="h-4 w-4" />
      {themeLabels[theme]}
    </Button>
  );
}
