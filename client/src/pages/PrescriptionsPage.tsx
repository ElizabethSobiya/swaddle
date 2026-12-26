import { useState, type FormEvent } from 'react';
import { Camera, CircleCheck, Flag, ScanLine, Upload, X } from 'lucide-react';

import type {
  BabyProfile,
  PrescriptionExtraction,
  PrescriptionStatus,
} from '@swaddle/types';

import { Callout, HelpPanel, StepGuide } from '@/components/Guide';
import { ErrorState, PageHeader } from '@/components/UI';
import { VoiceInput } from '@/components/VoiceInput';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';
import { extractPrescription, reviewPrescription } from '@/lib/api';

const statusLook: Record<
  PrescriptionStatus,
  { label: string; className: string }
> = {
  pending_review: {
    label: 'Waiting for a pharmacist',
    className:
      'bg-amber-100 text-amber-900 dark:bg-amber-950/60 dark:text-amber-200',
  },
  reviewed: {
    label: 'Checked by a pharmacist',
    className:
      'bg-emerald-100 text-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-200',
  },
  flagged: {
    label: 'Flagged for a second look',
    className:
      'bg-rose-100 text-rose-900 dark:bg-rose-950/60 dark:text-rose-200',
  },
};

const steps = [
  {
    title: 'Photograph the slip',
    detail:
      'Lay it flat in good light and fill the frame. A phone photo is fine.',
  },
  {
    title: 'We type out the text',
    detail:
      'Medicine names, dosage lines, and timing are pulled out and shown separately.',
  },
  {
    title: 'A pharmacist confirms',
    detail:
      'Nothing counts as checked until a person marks it so. We never tell you a dose.',
  },
];

export function PrescriptionsPage({ baby }: { baby: BabyProfile }) {
  const [file, setFile] = useState<File | null>(null);
  const [item, setItem] = useState<PrescriptionExtraction | null>(null);
  const [reviewer, setReviewer] = useState(false);
  const [note, setNote] = useState('');
  const [dragging, setDragging] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function upload(event: FormEvent) {
    event.preventDefault();
    if (!file) return;
    setLoading(true);
    setError('');
    try {
      setItem(await extractPrescription(baby.id, file));
    } catch (reason) {
      setError(
        reason instanceof Error
          ? reason.message
          : 'We could not read that file.',
      );
    } finally {
      setLoading(false);
    }
  }

  async function review(status: 'reviewed' | 'flagged') {
    if (!item) return;
    setLoading(true);
    setError('');
    try {
      await reviewPrescription(item.id, 2, status, note);
      setItem({ ...item, status });
    } catch (reason) {
      setError(
        reason instanceof Error
          ? reason.message
          : 'We could not save that review.',
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <PageHeader
        eyebrow="Prescriptions"
        title="Turn a paper slip into clear text"
      >
        Handwriting on a prescription is hard to read and easy to get wrong.
        Photograph it here and a pharmacist checks what we typed out.
      </PageHeader>

      <StepGuide steps={steps} className="mb-6" />

      <form
        onSubmit={upload}
        onDragOver={(event) => {
          event.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(event) => {
          event.preventDefault();
          setDragging(false);
          setFile(event.dataTransfer.files?.[0] ?? null);
        }}
        className={cn(
          'rounded-lg border-2 border-dashed bg-card p-8 text-center transition',
          dragging ? 'border-primary bg-accent' : 'border-border',
        )}
      >
        <span className="mx-auto grid h-14 w-14 place-items-center rounded-md bg-accent text-accent-foreground">
          <Camera aria-hidden="true" className="h-7 w-7" />
        </span>
        <p className="mt-4 text-lg font-bold">
          Take a photo of {baby.name}’s prescription
        </p>
        <p className="mx-auto mt-1 max-w-md text-sm text-muted-foreground">
          Or drop in a picture or PDF you already have. Clearer photos give
          better results, but a pharmacist checks it either way.
        </p>

        {/* `capture` opens the camera directly on a phone instead of a file browser. */}
        <input
          id="prescription-file"
          required
          type="file"
          accept="image/*,.pdf"
          capture="environment"
          onChange={(event) => setFile(event.target.files?.[0] ?? null)}
          className="sr-only"
        />
        <Button asChild variant="outline" size="lg" className="mt-5 gap-2">
          <label htmlFor="prescription-file" className="cursor-pointer">
            <Upload aria-hidden="true" className="h-4 w-4" />
            {file ? 'Choose a different file' : 'Take photo or choose file'}
          </label>
        </Button>

        {file && (
          <div className="mx-auto mt-4 flex max-w-md items-center justify-between gap-3 rounded-md bg-secondary px-4 py-3 text-left">
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold">{file.name}</p>
              <p className="text-xs text-muted-foreground">
                {(file.size / 1024 / 1024).toFixed(2)} MB
              </p>
            </div>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={() => setFile(null)}
              aria-label="Remove the selected file"
            >
              <X aria-hidden="true" className="h-4 w-4" />
            </Button>
          </div>
        )}

        <Button
          type="submit"
          size="lg"
          disabled={!file || loading}
          className="mx-auto mt-7 gap-2"
        >
          <ScanLine aria-hidden="true" className="h-4 w-4" />
          {loading ? 'Reading the slip' : 'Read this prescription'}
        </Button>
      </form>

      <div className="mt-5 flex items-center justify-end">
        <Button
          type="button"
          variant={reviewer ? 'secondary' : 'ghost'}
          size="sm"
          onClick={() => setReviewer((current) => !current)}
          aria-pressed={reviewer}
        >
          {reviewer ? 'Hide pharmacist controls' : 'I am a pharmacist'}
        </Button>
      </div>

      <div className="mt-4">
        {loading && !item && (
          <Card>
            <CardContent className="space-y-3 p-6">
              <p aria-live="polite" className="text-sm text-muted-foreground">
                Reading the text off the image. This takes a few seconds.
              </p>
              <Skeleton className="h-6 w-1/3" />
              <Skeleton className="h-20 w-full" />
            </CardContent>
          </Card>
        )}

        {error && <ErrorState message={error} />}

        {item && (
          <Card>
            <CardContent className="p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-display text-xl font-bold">
                  What the slip says
                </h2>
                <Badge className={statusLook[item.status].className}>
                  {statusLook[item.status].label}
                </Badge>
              </div>

              <Callout tone="safety" className="mt-4">
                {item.aiDisclaimer}
              </Callout>

              <div className="mt-5 grid gap-5 sm:grid-cols-3">
                <ExtractList title="Medicines" items={item.medicineNames} />
                <ExtractList title="How much" items={item.dosageText} />
                <ExtractList title="How often" items={item.frequencyText} />
              </div>

              {reviewer && item.status === 'pending_review' && (
                <div className="mt-6 border-t pt-5">
                  <Label htmlFor="reviewer-note">
                    Pharmacist note (required)
                  </Label>
                  <Textarea
                    id="reviewer-note"
                    value={note}
                    onChange={(event) => setNote(event.target.value)}
                    placeholder="What you checked, and anything the parent should know."
                    className="mt-2"
                  />
                  <VoiceInput
                    value={note}
                    onChange={setNote}
                    label="Dictate this note"
                    className="mt-3"
                  />
                  <div className="mt-4 flex flex-wrap gap-3">
                    <Button
                      type="button"
                      disabled={!note.trim() || loading}
                      onClick={() => void review('reviewed')}
                      className="gap-2 bg-emerald-600 text-white hover:bg-emerald-700 dark:bg-emerald-500 dark:text-slate-950 dark:hover:bg-emerald-400"
                    >
                      <CircleCheck aria-hidden="true" className="h-4 w-4" />
                      Looks correct
                    </Button>
                    <Button
                      type="button"
                      variant="destructive"
                      disabled={!note.trim() || loading}
                      onClick={() => void review('flagged')}
                      className="gap-2"
                    >
                      <Flag aria-hidden="true" className="h-4 w-4" />
                      Flag a problem
                    </Button>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        )}
      </div>

      <HelpPanel
        question="Why does a person have to check this?"
        className="mt-6"
      >
        <p>
          Text recognition misreads handwriting, and a wrong digit on a baby
          medicine is dangerous. So the app types out what it sees and stops
          there. It does not calculate doses, convert units, or tell you whether
          a medicine suits your baby.
        </p>
        <p className="mt-3">
          If the photo came out blurry, take another one in better light.
          Shadows across the paper cause most of the misreads.
        </p>
      </HelpPanel>
    </>
  );
}

function ExtractList({ title, items }: { title: string; items: string[] }) {
  return (
    <div>
      <h3 className="text-sm font-bold">{title}</h3>
      <ul className="mt-2 space-y-1 text-sm text-muted-foreground">
        {items.length > 0 ? (
          items.map((entry) => <li key={entry}>{entry}</li>)
        ) : (
          <li className="italic">Nothing readable here</li>
        )}
      </ul>
    </div>
  );
}
