import { useCallback, useEffect, useMemo, useState } from 'react';
import { CalendarCheck, CircleCheck, Clock } from 'lucide-react';

import type { BookingConfirmation, ConsultationSlot } from '@swaddle/types';

import { Callout, HelpPanel } from '@/components/Guide';
import {
  EmptyState,
  ErrorState,
  LoadingState,
  PageHeader,
} from '@/components/UI';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { bookSlot, getSlots } from '@/lib/api';
import { cn } from '@/lib/utils';

function dayLabel(iso: string) {
  const date = new Date(iso);
  const today = new Date();
  const tomorrow = new Date();
  tomorrow.setDate(today.getDate() + 1);
  const sameDay = (a: Date, b: Date) => a.toDateString() === b.toDateString();
  if (sameDay(date, today)) return 'Today';
  if (sameDay(date, tomorrow)) return 'Tomorrow';
  return date.toLocaleDateString(undefined, {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });
}

function timeLabel(iso: string) {
  return new Date(iso).toLocaleTimeString(undefined, {
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function ConsultPage() {
  const [slots, setSlots] = useState<ConsultationSlot[]>([]);
  const [selected, setSelected] = useState<number | null>(null);
  const [confirmation, setConfirmation] = useState<BookingConfirmation | null>(
    null,
  );
  const [loading, setLoading] = useState(true);
  const [booking, setBooking] = useState(false);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      setSlots(await getSlots());
    } catch (reason) {
      setError(
        reason instanceof Error
          ? reason.message
          : 'We could not load the available times.',
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function book() {
    if (selected === null) return;
    setBooking(true);
    setError('');
    try {
      const result = await bookSlot(selected);
      setConfirmation(result);
      setSlots((current) =>
        current.map((slot) =>
          slot.id === selected ? { ...slot, status: 'booked' } : slot,
        ),
      );
    } catch (reason) {
      setError(
        reason instanceof Error
          ? reason.message
          : 'That time could not be booked.',
      );
    } finally {
      setBooking(false);
    }
  }

  /** Grouped by day so a parent scans dates, not a flat wall of times. */
  const days = useMemo(() => {
    const groups = new Map<string, ConsultationSlot[]>();
    for (const slot of slots) {
      const key = dayLabel(slot.slotTime);
      groups.set(key, [...(groups.get(key) ?? []), slot]);
    }
    return [...groups.entries()];
  }, [slots]);

  const chosen = slots.find((slot) => slot.id === selected) ?? null;

  return (
    <>
      <PageHeader eyebrow="Consult" title="Find a time to talk">
        Pick a slot that works around naps and feeds. You can see who you will
        be speaking to before you confirm.
      </PageHeader>

      <Callout className="mb-6" title="This booking is a demo">
        Choosing a time here reserves it in the demo data and shows you a
        confirmation. No real appointment is made and nobody is contacted. Live
        video consultations are planned, not built.
      </Callout>

      {confirmation ? (
        <Card className="mx-auto max-w-xl border-emerald-200 bg-emerald-50 dark:border-emerald-900/60 dark:bg-emerald-950/40">
          <CardContent className="p-8 text-center">
            <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-emerald-600 text-white dark:bg-emerald-500 dark:text-slate-950">
              <CircleCheck aria-hidden="true" className="h-8 w-8" />
            </span>
            <h2 className="mt-5 font-display text-2xl font-bold text-emerald-950 dark:text-emerald-50">
              You are booked in
            </h2>
            <p className="mt-2 text-emerald-900 dark:text-emerald-100">
              {confirmation.pediatricianName}
            </p>
            <p className="font-bold text-emerald-950 dark:text-emerald-50">
              {dayLabel(confirmation.slotTime)} at{' '}
              {timeLabel(confirmation.slotTime)}
            </p>
            <p className="mt-4 text-xs font-semibold tracking-wider text-emerald-800 dark:text-emerald-200">
              Reference {confirmation.confirmationId}
            </p>
            <Button
              variant="outline"
              onClick={() => {
                setConfirmation(null);
                setSelected(null);
              }}
              className="mt-6"
            >
              Book another time
            </Button>
          </CardContent>
        </Card>
      ) : loading ? (
        <LoadingState label="Checking which times are free." cards={6} />
      ) : error && slots.length === 0 ? (
        <ErrorState message={error} retry={() => void load()} />
      ) : slots.length === 0 ? (
        <EmptyState>
          No times have been opened up yet. Please try again later.
        </EmptyState>
      ) : (
        <>
          <div className="space-y-7">
            {days.map(([day, daySlots]) => (
              <section key={day}>
                <h2 className="mb-3 flex items-center gap-2 font-display text-lg font-bold">
                  <CalendarCheck
                    aria-hidden="true"
                    className="h-5 w-5 text-primary"
                  />
                  {day}
                </h2>
                <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                  {daySlots.map((slot) => {
                    const taken = slot.status === 'booked';
                    const active = selected === slot.id;
                    return (
                      <button
                        key={slot.id}
                        type="button"
                        disabled={taken}
                        onClick={() => setSelected(slot.id)}
                        aria-pressed={active}
                        className={cn(
                          'rounded-lg border p-5 text-left transition disabled:cursor-not-allowed disabled:opacity-50',
                          active
                            ? 'border-primary bg-accent ring-2 ring-ring'
                            : 'border-border bg-card hover:border-primary/40',
                        )}
                      >
                        <p className="flex items-center gap-2 font-display text-lg font-bold">
                          <Clock
                            aria-hidden="true"
                            className="h-4 w-4 text-muted-foreground"
                          />
                          {timeLabel(slot.slotTime)}
                        </p>
                        <p className="mt-2 text-sm text-muted-foreground">
                          {slot.pediatricianName}
                        </p>
                        <Badge
                          variant={taken ? 'secondary' : 'default'}
                          className="mt-3"
                        >
                          {taken ? 'Already taken' : 'Free'}
                        </Badge>
                      </button>
                    );
                  })}
                </div>
              </section>
            ))}
          </div>

          {error && (
            <div className="mt-5">
              <ErrorState message={error} />
            </div>
          )}

          {/* Sticky so the chosen time and the confirm button stay together. */}
          <div className="sticky bottom-20 z-10 mt-7 rounded-lg border bg-card/95 p-4 backdrop-blur lg:bottom-4">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <p className="text-sm">
                {chosen ? (
                  <>
                    <span className="text-muted-foreground">You picked </span>
                    <span className="font-semibold">
                      {dayLabel(chosen.slotTime)} at{' '}
                      {timeLabel(chosen.slotTime)}
                    </span>
                    <span className="text-muted-foreground">
                      {' '}
                      with {chosen.pediatricianName}
                    </span>
                  </>
                ) : (
                  <span className="text-muted-foreground">
                    Choose a time above to continue.
                  </span>
                )}
              </p>
              <Button
                size="lg"
                disabled={selected === null || booking}
                onClick={() => void book()}
              >
                {booking ? 'Booking it' : 'Confirm this time'}
              </Button>
            </div>
          </div>
        </>
      )}

      <HelpPanel question="What happens after I confirm?" className="mt-6">
        <p>
          In this demo the slot is marked as taken and you get a reference
          number. In a finished product this is where a calendar invite and a
          reminder would go out, and the call itself would open in the app.
        </p>
      </HelpPanel>
    </>
  );
}
