import type { ReactNode } from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

import { EmptyBasketScene } from '@/components/illustrations';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';

export function PageHeader({
  eyebrow,
  title,
  children,
  aside,
}: {
  eyebrow: string;
  title: string;
  children: ReactNode;
  aside?: ReactNode;
}) {
  return (
    <header className="mb-7 flex flex-wrap items-start justify-between gap-5">
      <div>
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-primary">
          {eyebrow}
        </p>
        <h1 className="mt-2 font-display text-3xl font-bold text-foreground sm:text-4xl">
          {title}
        </h1>
        <p className="mt-2 max-w-2xl leading-7 text-muted-foreground">
          {children}
        </p>
      </div>
      {aside}
    </header>
  );
}

/**
 * Card-shaped skeletons rather than a spinner. The page keeps its layout while
 * loading, so content does not jump once it lands.
 */
export function LoadingState({
  label,
  cards = 3,
}: {
  label: string;
  cards?: number;
}) {
  return (
    <div>
      <p aria-live="polite" className="mb-4 text-sm text-muted-foreground">
        {label}
      </p>
      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: cards }, (_, index) => (
          <Card key={index}>
            <CardContent className="space-y-3 p-6">
              <Skeleton className="h-10 w-10 rounded-md" />
              <Skeleton className="h-5 w-3/4" />
              <Skeleton className="h-4 w-1/2" />
              <Skeleton className="h-16 w-full" />
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

export function ErrorState({
  message,
  retry,
}: {
  message: string;
  retry?: () => void;
}) {
  return (
    <div
      role="alert"
      className="rounded-lg border border-destructive/40 bg-destructive/10 p-5"
    >
      <div className="flex gap-3">
        <AlertTriangle
          aria-hidden="true"
          className="mt-0.5 h-5 w-5 shrink-0 text-destructive"
        />
        <div className="min-w-0">
          <p className="font-semibold text-foreground">That did not work</p>
          <p className="mt-1 text-sm leading-6 text-muted-foreground">
            {message}
          </p>
          {retry && (
            <Button
              variant="outline"
              size="sm"
              onClick={retry}
              className="mt-4 gap-2"
            >
              <RotateCcw aria-hidden="true" className="h-4 w-4" />
              Try again
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}

export function EmptyState({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        'rounded-lg border border-dashed bg-card p-10 text-center',
        className,
      )}
    >
      <EmptyBasketScene className="text-muted-foreground" />
      <p className="mt-4 text-sm leading-6 text-muted-foreground">{children}</p>
    </div>
  );
}
