import { useState, type FormEvent } from 'react';
import {
  CheckCircle2,
  HeartPulse,
  Home,
  PhoneCall,
  Stethoscope,
  TriangleAlert,
} from 'lucide-react';

import type { BabyProfile, SymptomCheckResult } from '@swaddle/types';

import { Callout, HelpPanel } from '@/components/Guide';
import { ErrorState, PageHeader } from '@/components/UI';
import { VoiceInput } from '@/components/VoiceInput';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import { Textarea } from '@/components/ui/textarea';
import { checkSymptoms } from '@/lib/api';

/** Plain-language meaning for each level, so the colour is not the only signal. */
const alertLevels = {
  low: {
    label: 'Keep an eye on it',
    meaning: 'Nothing here suggests you need to rush anywhere.',
    box: 'border-emerald-200 bg-emerald-50 dark:border-emerald-900/60 dark:bg-emerald-950/40',
    text: 'text-emerald-900 dark:text-emerald-100',
    Icon: CheckCircle2,
  },
  medium: {
    label: 'Worth a call today',
    meaning: 'Ring your clinic for advice when you get a moment.',
    box: 'border-amber-200 bg-amber-50 dark:border-amber-900/60 dark:bg-amber-950/40',
    text: 'text-amber-900 dark:text-amber-100',
    Icon: PhoneCall,
  },
  high: {
    label: 'Get seen now',
    meaning: 'Contact a doctor or emergency service straight away.',
    box: 'border-rose-300 bg-rose-50 dark:border-rose-900/60 dark:bg-rose-950/40',
    text: 'text-rose-900 dark:text-rose-100',
    Icon: TriangleAlert,
  },
};

/** Starting points, because a blank box is hard to fill at 3am. */
const examples = [
  'Dry cough since last night, still feeding well',
  'Warm forehead and more sleepy than usual',
  'Nappy rash that looks redder today',
  'Crying after every feed and pulling legs up',
];

export function SymptomCheckPage({
  baby,
  ageMonths,
}: {
  baby: BabyProfile;
  ageMonths: number;
}) {
  const [symptoms, setSymptoms] = useState('');
  const [result, setResult] = useState<SymptomCheckResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function submit(event: FormEvent) {
    event.preventDefault();
    setLoading(true);
    setError('');
    setResult(null);
    try {
      setResult(await checkSymptoms(baby.id, ageMonths, symptoms));
    } catch (reason) {
      setError(
        reason instanceof Error
          ? reason.message
          : 'We could not check the symptoms just now.',
      );
    } finally {
      setLoading(false);
    }
  }

  const level = result ? alertLevels[result.alertLevel] : null;

  return (
    <>
      <PageHeader eyebrow="Symptom check" title={`How is ${baby.name} doing?`}>
        Tell us what you are seeing, in your own words. You will get things to
        watch for and a clear signal about when to call someone. This does not
        diagnose anything.
      </PageHeader>

      <Card>
        <CardContent className="p-6">
          <form onSubmit={submit}>
            <Label htmlFor="symptoms" className="text-base">
              What have you noticed?
            </Label>
            <p className="mt-1 text-sm text-muted-foreground">
              Helpful to include: how long it has been going on, whether feeding
              and sleeping changed, and anything you measured.
            </p>
            <Textarea
              id="symptoms"
              required
              minLength={3}
              value={symptoms}
              onChange={(event) => setSymptoms(event.target.value)}
              placeholder="For example: dry cough since yesterday evening, feeding normally, no fever that I can tell"
              className="mt-3 min-h-36 text-base"
            />

            <VoiceInput
              value={symptoms}
              onChange={setSymptoms}
              label="Speak instead of typing"
              className="mt-4"
            />

            {symptoms.trim().length === 0 && (
              <div className="mt-5">
                <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Or start from one of these
                </p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {examples.map((example) => (
                    <Button
                      key={example}
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => setSymptoms(example)}
                      className="h-auto whitespace-normal py-2 text-left text-xs"
                    >
                      {example}
                    </Button>
                  ))}
                </div>
              </div>
            )}

            <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t pt-5">
              <p className="text-xs text-muted-foreground">
                Sent with this: age {ageMonths} months
              </p>
              <Button
                type="submit"
                size="lg"
                disabled={loading || symptoms.trim().length < 3}
                className="gap-2"
              >
                <HeartPulse aria-hidden="true" className="h-4 w-4" />
                {loading ? 'Looking at this' : 'Check symptoms'}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <Callout tone="safety" className="mt-5">
        Call a doctor without waiting for this tool if {baby.name} is under
        three months with a fever, is struggling to breathe, is hard to wake, or
        you simply feel something is badly wrong.
      </Callout>

      <div className="mt-6">
        {loading && (
          <Card>
            <CardContent className="space-y-4 p-6">
              <p aria-live="polite" className="text-sm text-muted-foreground">
                Reading what you wrote and checking it against age guidance.
              </p>
              <Skeleton className="h-16 w-full" />
              <div className="grid gap-4 lg:grid-cols-3">
                <Skeleton className="h-32" />
                <Skeleton className="h-32" />
                <Skeleton className="h-32" />
              </div>
            </CardContent>
          </Card>
        )}

        {error && <ErrorState message={error} />}

        {result && level && (
          <div className="space-y-5">
            <div className={`rounded-lg border p-5 ${level.box}`}>
              <div className="flex items-start gap-3">
                <level.Icon
                  aria-hidden="true"
                  className={`mt-0.5 h-6 w-6 shrink-0 ${level.text}`}
                />
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className={`text-lg font-bold ${level.text}`}>
                      {level.label}
                    </p>
                    <Badge variant="outline" className="capitalize">
                      {result.alertLevel} concern
                    </Badge>
                  </div>
                  <p className={`mt-1 text-sm ${level.text}`}>
                    {level.meaning}
                  </p>
                  <p className="mt-3 text-xs leading-5 text-muted-foreground">
                    {result.disclaimer}
                  </p>
                </div>
              </div>
            </div>

            <div className="grid gap-4 lg:grid-cols-3">
              <ResponseCard
                title="What this might be"
                note="General possibilities, not a diagnosis."
                Icon={Stethoscope}
                items={result.possibleCauses}
              />
              <ResponseCard
                title="What you can do at home"
                note="Comfort measures only. No medicine doses."
                Icon={Home}
                items={result.homeCare}
              />
              <ResponseCard
                title="Call a doctor if you see"
                note="Any one of these is reason enough."
                Icon={TriangleAlert}
                items={result.redFlags}
                urgent
              />
            </div>
          </div>
        )}
      </div>

      <HelpPanel question="Where do these answers come from?" className="mt-6">
        <p>
          Your description and the baby’s age go to an AI model that returns
          general information. The server checks the result against fixed safety
          rules first, so certain situations are always raised to the highest
          level no matter what the model says.
        </p>
        <p className="mt-3">
          Nothing you see here is a prescription or a diagnosis, and it never
          suggests medicine or doses.
        </p>
      </HelpPanel>
    </>
  );
}

function ResponseCard({
  title,
  note,
  items,
  Icon,
  urgent = false,
}: {
  title: string;
  note: string;
  items: string[];
  Icon: typeof Stethoscope;
  urgent?: boolean;
}) {
  return (
    <Card className={urgent ? 'border-rose-300 dark:border-rose-900/60' : ''}>
      <CardContent className="p-6">
        <div className="flex items-center gap-2">
          <Icon
            aria-hidden="true"
            className={`h-5 w-5 ${urgent ? 'text-destructive' : 'text-primary'}`}
          />
          <h2 className="font-display text-lg font-bold">{title}</h2>
        </div>
        <p className="mt-1 text-xs text-muted-foreground">{note}</p>
        <ul className="mt-4 space-y-3 text-sm leading-6">
          {items.map((item) => (
            <li key={item} className="flex gap-2">
              <span
                aria-hidden="true"
                className={`mt-2 h-1.5 w-1.5 shrink-0 rounded-full ${urgent ? 'bg-destructive' : 'bg-primary'}`}
              />
              {item}
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}
