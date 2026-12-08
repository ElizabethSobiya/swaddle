import { useState } from 'react';

import type { BabyProfile } from '@swaddle/types';

import { AppShell, type PageName } from '@/components/AppShell';
import { BabyAvatar } from '@/components/illustrations';
import { ConsultPage } from '@/pages/ConsultPage';
import { DashboardPage } from '@/pages/DashboardPage';
import { LibraryPage } from '@/pages/LibraryPage';
import { PrescriptionsPage } from '@/pages/PrescriptionsPage';
import { ShopPage } from '@/pages/ShopPage';
import { SymptomCheckPage } from '@/pages/SymptomCheckPage';
import { cn } from '@/lib/utils';

type DemoBaby = BabyProfile & { ageMonths: number };

function birthDateMonthsAgo(months: number) {
  const date = new Date();
  date.setMonth(date.getMonth() - months);
  return date.toISOString().slice(0, 10);
}

const babies: DemoBaby[] = [
  {
    id: 1,
    name: 'Aarav',
    birthDate: birthDateMonthsAgo(2),
    sex: 'male',
    ageMonths: 2,
  },
  {
    id: 2,
    name: 'Maya',
    birthDate: birthDateMonthsAgo(8),
    sex: 'female',
    ageMonths: 8,
  },
  {
    id: 3,
    name: 'Noah',
    birthDate: birthDateMonthsAgo(18),
    sex: 'male',
    ageMonths: 18,
  },
];

function ageLabel(months: number) {
  if (months < 12) return `${months} months old`;
  const years = Math.floor(months / 12);
  const rest = months % 12;
  const yearPart = years === 1 ? '1 year' : `${years} years`;
  return rest === 0 ? `${yearPart} old` : `${yearPart} ${rest} months old`;
}

export function App() {
  const [page, setPage] = useState<PageName>('Dashboard');
  const [babyId, setBabyId] = useState(babies[0].id);
  const baby = babies.find((profile) => profile.id === babyId) ?? babies[0];
  const ageMonths = baby.ageMonths;
  const pages = {
    Dashboard: (
      <DashboardPage baby={baby} ageMonths={ageMonths} onNavigate={setPage} />
    ),
    'Symptom Check': <SymptomCheckPage baby={baby} ageMonths={ageMonths} />,
    Prescriptions: <PrescriptionsPage baby={baby} />,
    Shop: <ShopPage baby={baby} />,
    Library: <LibraryPage ageMonths={ageMonths} />,
    Consult: <ConsultPage />,
  } satisfies Record<PageName, React.ReactNode>;

  return (
    <AppShell page={page} onNavigate={setPage}>
      <section
        aria-label="Choose a baby"
        className="mb-7 rounded-lg border bg-card p-3"
      >
        <p className="px-2 pb-2 text-xs font-semibold text-muted-foreground">
          Who are you here for? Everything on the next screens follows this
          choice.
        </p>
        <div className="flex flex-wrap gap-2">
          {babies.map((profile, index) => {
            const active = profile.id === baby.id;
            return (
              <button
                key={profile.id}
                type="button"
                onClick={() => setBabyId(profile.id)}
                aria-pressed={active}
                className={cn(
                  'flex flex-1 items-center gap-3 rounded-md px-3 py-2 text-left transition sm:flex-none',
                  active
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-secondary text-secondary-foreground hover:bg-accent hover:text-accent-foreground',
                )}
              >
                <BabyAvatar
                  name={profile.name}
                  variant={index}
                  className="h-9 w-9"
                />
                <span className="min-w-0">
                  <span className="block text-sm font-bold">
                    {profile.name}
                  </span>
                  <span className="block text-xs opacity-80">
                    {ageLabel(profile.ageMonths)}
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      </section>
      {pages[page]}
    </AppShell>
  );
}
