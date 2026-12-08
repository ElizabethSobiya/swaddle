import type { ReactNode } from 'react';
import {
  Baby,
  BookOpen,
  CalendarClock,
  FileText,
  HeartPulse,
  Home,
  ShoppingBag,
  type LucideIcon,
} from 'lucide-react';

import { ThemeToggle } from './ThemeToggle';
import { cn } from '@/lib/utils';

export type PageName =
  | 'Dashboard'
  | 'Symptom Check'
  | 'Prescriptions'
  | 'Shop'
  | 'Library'
  | 'Consult';

/** Short labels for the phone tab bar, where the full names do not fit. */
const pages: { name: PageName; short: string; Icon: LucideIcon }[] = [
  { name: 'Dashboard', short: 'Home', Icon: Home },
  { name: 'Symptom Check', short: 'Symptoms', Icon: HeartPulse },
  { name: 'Prescriptions', short: 'Scripts', Icon: FileText },
  { name: 'Shop', short: 'Shop', Icon: ShoppingBag },
  { name: 'Library', short: 'Play', Icon: BookOpen },
  { name: 'Consult', short: 'Consult', Icon: CalendarClock },
];

export function AppShell({
  page,
  onNavigate,
  children,
}: {
  page: PageName;
  onNavigate: (page: PageName) => void;
  children: ReactNode;
}) {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="flex items-center gap-3 border-b bg-card px-5 py-4 lg:fixed lg:inset-y-0 lg:left-0 lg:z-20 lg:w-64 lg:flex-col lg:items-stretch lg:border-b-0 lg:border-r lg:px-3 lg:py-5">
        <div className="flex items-center gap-3 lg:px-3">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-md bg-primary text-primary-foreground">
            <Baby aria-hidden="true" className="h-6 w-6" />
          </span>
          <div className="min-w-0">
            <p className="font-display text-xl font-bold leading-none text-foreground">
              Swaddle
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              Everyday baby care
            </p>
          </div>
          <ThemeToggle className="ml-auto lg:hidden" />
        </div>

        {/* Sidebar navigation on wide screens. */}
        <nav
          aria-label="Sections"
          className="mt-6 hidden lg:block lg:space-y-1"
        >
          {pages.map(({ name, Icon }) => (
            <button
              key={name}
              type="button"
              onClick={() => onNavigate(name)}
              aria-current={page === name ? 'page' : undefined}
              className={cn(
                'flex w-full items-center gap-3 rounded-md px-4 py-3 text-sm font-semibold transition',
                page === name
                  ? 'bg-accent text-accent-foreground'
                  : 'text-muted-foreground hover:bg-secondary hover:text-foreground',
              )}
            >
              <Icon aria-hidden="true" className="h-5 w-5 shrink-0" />
              {name}
            </button>
          ))}
        </nav>
        <div className="mt-auto hidden pt-5 lg:block">
          <ThemeToggle className="w-full justify-center" />
        </div>
      </header>

      {/* Extra bottom padding keeps content clear of the phone tab bar. */}
      <main className="min-w-0 p-5 pb-28 sm:p-8 sm:pb-28 lg:ml-64 lg:p-10 lg:pb-10">
        {children}
      </main>

      {/* Thumb-reachable tab bar on phones, where a parent is often one-handed. */}
      <nav
        aria-label="Sections"
        className="fixed inset-x-0 bottom-0 z-20 grid grid-cols-6 border-t bg-card/95 backdrop-blur lg:hidden"
      >
        {pages.map(({ name, short, Icon }) => (
          <button
            key={name}
            type="button"
            onClick={() => onNavigate(name)}
            aria-current={page === name ? 'page' : undefined}
            className={cn(
              'flex flex-col items-center gap-1 px-1 py-2.5 text-[11px] font-semibold transition',
              page === name
                ? 'text-primary'
                : 'text-muted-foreground hover:text-foreground',
            )}
          >
            <Icon aria-hidden="true" className="h-5 w-5" />
            {short}
          </button>
        ))}
      </nav>
    </div>
  );
}
