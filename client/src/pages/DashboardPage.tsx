import {
  CalendarClock,
  FileText,
  HeartPulse,
  type LucideIcon,
} from 'lucide-react';

import type { BabyProfile } from '@swaddle/types';

import type { PageName } from '@/components/AppShell';
import { Callout, HelpPanel } from '@/components/Guide';
import { SleepingBabyScene } from '@/components/illustrations';
import { PageHeader } from '@/components/UI';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';

const actions: {
  page: PageName;
  title: string;
  copy: string;
  Icon: LucideIcon;
  tint: string;
}[] = [
  {
    page: 'Symptom Check',
    title: 'Something feels off',
    copy: 'Describe it out loud or type it, and see what to watch for and when to call a doctor.',
    Icon: HeartPulse,
    tint: 'bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300',
  },
  {
    page: 'Prescriptions',
    title: 'Read a prescription',
    copy: 'Photograph the paper slip and get the medicine names typed out for a pharmacist to confirm.',
    Icon: FileText,
    tint: 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300',
  },
  {
    page: 'Consult',
    title: 'Talk to a pediatrician',
    copy: 'Pick a time that works around naps and feeds.',
    Icon: CalendarClock,
    tint: 'bg-sky-100 text-sky-800 dark:bg-sky-950/60 dark:text-sky-300',
  },
];

function greeting(hour: number) {
  if (hour < 5) return 'Still up';
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

export function DashboardPage({
  baby,
  ageMonths,
  onNavigate,
}: {
  baby: BabyProfile;
  ageMonths: number;
  onNavigate: (page: PageName) => void;
}) {
  return (
    <>
      <PageHeader
        eyebrow="Your home screen"
        title={`${greeting(new Date().getHours())}, ${baby.name}’s family`}
      >
        Three things you can do right now. Nothing here replaces your doctor,
        and we say so clearly wherever it matters.
      </PageHeader>

      <Card className="overflow-hidden border-0 bg-primary text-primary-foreground">
        <CardContent className="flex flex-wrap items-center justify-between gap-6 p-7 sm:p-9">
          <div className="min-w-0">
            <p className="text-sm font-semibold opacity-90">Caring for</p>
            <h2 className="mt-1 font-display text-4xl font-bold">
              {baby.name}
            </h2>
            <p className="mt-2 capitalize opacity-90">
              {baby.sex}, born {new Date(baby.birthDate).toLocaleDateString()}
            </p>
            <Badge
              variant="secondary"
              className="mt-4 bg-primary-foreground/15 text-primary-foreground hover:bg-primary-foreground/15"
            >
              {ageMonths} months old
            </Badge>
          </div>
          <SleepingBabyScene className="w-44 shrink-0 text-primary-foreground sm:w-52" />
        </CardContent>
      </Card>

      <h2 className="mb-4 mt-9 font-display text-xl font-bold">
        What do you need?
      </h2>
      <div className="grid gap-4 md:grid-cols-3">
        {actions.map(({ page, title, copy, Icon, tint }) => (
          <Card
            key={page}
            role="button"
            tabIndex={0}
            onClick={() => onNavigate(page)}
            onKeyDown={(event) => {
              if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault();
                onNavigate(page);
              }
            }}
            className="cursor-pointer transition hover:-translate-y-1 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <CardContent className="p-6">
              <span
                className={`grid h-11 w-11 place-items-center rounded-md ${tint}`}
              >
                <Icon aria-hidden="true" className="h-6 w-6" />
              </span>
              <h3 className="mt-5 text-lg font-bold">{title}</h3>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                {copy}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      <Callout
        tone="safety"
        title="If you are worried right now"
        className="mt-8"
      >
        Trust yourself and call your doctor or emergency services. A baby under
        three months with a fever, trouble breathing, or who is hard to wake
        needs a person, not an app.
      </Callout>

      <HelpPanel
        question="First time here? Here is how it fits together"
        className="mt-4"
      >
        <p>
          Pick the baby at the top of the screen first. The shop and the play
          library then only show things that suit that age, and the symptom
          check sends the age along so the advice matches.
        </p>
        <p className="mt-3">
          Anything written by AI carries a note saying so. The prescription
          reader never tells you a dose, it only types out what the paper says
          so a pharmacist can check it.
        </p>
      </HelpPanel>
    </>
  );
}
