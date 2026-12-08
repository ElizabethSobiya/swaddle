import type { ReactNode } from 'react';
import { HelpCircle, Info, ShieldAlert } from 'lucide-react';

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { cn } from '@/lib/utils';

/** Numbered steps, for pages where the order of actions is not obvious. */
export function StepGuide({
  steps,
  className,
}: {
  steps: { title: string; detail: string }[];
  className?: string;
}) {
  return (
    <ol className={cn('grid gap-3 sm:grid-cols-3', className)}>
      {steps.map((step, index) => (
        <li
          key={step.title}
          className="rounded-lg border bg-card p-4 text-card-foreground"
        >
          <span className="grid h-7 w-7 place-items-center rounded-full bg-primary text-sm font-bold text-primary-foreground">
            {index + 1}
          </span>
          <p className="mt-3 font-semibold">{step.title}</p>
          <p className="mt-1 text-sm leading-6 text-muted-foreground">
            {step.detail}
          </p>
        </li>
      ))}
    </ol>
  );
}

const calloutTones = {
  info: {
    box: 'border-sky-200 bg-sky-50 text-sky-900 dark:border-sky-900/60 dark:bg-sky-950/40 dark:text-sky-100',
    icon: 'text-sky-600 dark:text-sky-400',
    Glyph: Info,
  },
  safety: {
    box: 'border-amber-200 bg-amber-50 text-amber-900 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-100',
    icon: 'text-amber-600 dark:text-amber-400',
    Glyph: ShieldAlert,
  },
};

/** A short aside that sits next to an action, not a modal that interrupts it. */
export function Callout({
  tone = 'info',
  title,
  children,
  className,
}: {
  tone?: keyof typeof calloutTones;
  title?: string;
  children: ReactNode;
  className?: string;
}) {
  const { box, icon, Glyph } = calloutTones[tone];
  return (
    <aside className={cn('flex gap-3 rounded-lg border p-4', box, className)}>
      <Glyph
        aria-hidden="true"
        className={cn('mt-0.5 h-5 w-5 shrink-0', icon)}
      />
      <div className="min-w-0 text-sm leading-6">
        {title && <p className="font-semibold">{title}</p>}
        <div className={cn(title && 'mt-1')}>{children}</div>
      </div>
    </aside>
  );
}

/**
 * Collapsed help. Parents who already know the flow are not slowed down by it,
 * and first-time users still have somewhere to look.
 */
export function HelpPanel({
  question,
  children,
  className,
}: {
  question: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <Accordion
      type="single"
      collapsible
      className={cn('rounded-lg border bg-card px-4', className)}
    >
      <AccordionItem value="help" className="border-none">
        <AccordionTrigger className="gap-2 text-sm font-semibold hover:no-underline">
          <span className="flex items-center gap-2">
            <HelpCircle aria-hidden="true" className="h-4 w-4 text-primary" />
            {question}
          </span>
        </AccordionTrigger>
        <AccordionContent className="text-sm leading-6 text-muted-foreground">
          {children}
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}
