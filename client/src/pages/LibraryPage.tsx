import { useCallback, useEffect, useState } from 'react';
import {
  Music,
  PartyPopper,
  Play,
  Volume2,
  type LucideIcon,
} from 'lucide-react';

import type { ContentItem, ContentType } from '@swaddle/types';

import { Callout, HelpPanel } from '@/components/Guide';
import { RattleScene } from '@/components/illustrations';
import {
  EmptyState,
  ErrorState,
  LoadingState,
  PageHeader,
} from '@/components/UI';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { getContent } from '@/lib/api';

const filters: { label: string; value: string }[] = [
  { label: 'Everything', value: 'all' },
  { label: 'Rhymes', value: 'rhyme' },
  { label: 'Videos', value: 'video' },
  { label: 'Sounds', value: 'sound' },
  { label: 'Activities', value: 'activity' },
];

const typeLook: Record<ContentType, { Icon: LucideIcon; blurb: string }> = {
  rhyme: { Icon: Music, blurb: 'A short song to play out loud' },
  video: { Icon: Play, blurb: 'A clip to watch together' },
  sound: { Icon: Volume2, blurb: 'A simple tone to listen for' },
  activity: { Icon: PartyPopper, blurb: 'Something to do with your hands' },
};

export function LibraryPage({ ageMonths }: { ageMonths: number }) {
  const [tab, setTab] = useState('all');
  const [items, setItems] = useState<ContentItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const type = tab === 'all' ? undefined : (tab as ContentType);
      setItems(await getContent(ageMonths, type));
    } catch (reason) {
      setError(
        reason instanceof Error
          ? reason.message
          : 'We could not open the library.',
      );
    } finally {
      setLoading(false);
    }
  }, [ageMonths, tab]);

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <>
      <PageHeader eyebrow="Play and learn" title="Things to do together">
        Picked for a {ageMonths} month old. Short enough to fit between a feed
        and a nap.
      </PageHeader>

      <Tabs value={tab} onValueChange={setTab} className="mb-6">
        <TabsList className="h-auto flex-wrap">
          {filters.map((filter) => (
            <TabsTrigger key={filter.value} value={filter.value}>
              {filter.label}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      {loading ? (
        <LoadingState label="Opening the library." />
      ) : error ? (
        <ErrorState message={error} retry={() => void load()} />
      ) : items.length === 0 ? (
        <EmptyState>
          Nothing in this group suits a {ageMonths} month old yet. Try another
          tab.
        </EmptyState>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {items.map((item) => (
            <ContentCard key={item.id} item={item} />
          ))}
        </div>
      )}

      <Callout className="mt-6" title="Screens and small babies">
        Health guidance generally advises no screen time before about 18 months,
        other than video calls with family. The rhymes, sounds, and activities
        here need no screen at all.
      </Callout>

      <HelpPanel question="How are these chosen?" className="mt-4">
        <p>
          Every item carries an age range, and the list only shows the ones
          whose range covers {ageMonths} months. Change the baby at the top of
          the screen and the whole library changes with it.
        </p>
        <RattleScene className="mt-4 text-primary" />
      </HelpPanel>
    </>
  );
}

function ContentCard({ item }: { item: ContentItem }) {
  const [showVideo, setShowVideo] = useState(false);
  const [videoLoading, setVideoLoading] = useState(false);
  const { Icon, blurb } = typeLook[item.type];

  function playGeneratedSound() {
    const context = new AudioContext();
    const rawCues = item.config?.cues;
    const frequencies = Array.isArray(rawCues)
      ? rawCues
          .map((cue) =>
            typeof cue === 'number'
              ? cue
              : typeof cue === 'object' &&
                  cue !== null &&
                  'frequency_hz' in cue &&
                  typeof cue.frequency_hz === 'number'
                ? cue.frequency_hz
                : null,
          )
          .filter((frequency): frequency is number => frequency !== null)
      : typeof item.config?.frequency_hz === 'number'
        ? [item.config.frequency_hz]
        : [392];
    const duration =
      typeof item.config?.duration_ms === 'number'
        ? item.config.duration_ms / 1000
        : 0.4;
    const gainValue =
      typeof item.config?.gain === 'number' ? item.config.gain : 0.1;

    frequencies.forEach((frequency, index) => {
      const start = context.currentTime + index * (duration + 0.15);
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      oscillator.type = 'sine';
      oscillator.frequency.value = frequency;
      gain.gain.setValueAtTime(0, start);
      gain.gain.linearRampToValueAtTime(gainValue, start + 0.03);
      gain.gain.linearRampToValueAtTime(0, start + duration);
      oscillator.connect(gain).connect(context.destination);
      oscillator.start(start);
      oscillator.stop(start + duration);
    });
    window.setTimeout(
      () => void context.close(),
      (frequencies.length * (duration + 0.15) + 0.2) * 1000,
    );
  }

  return (
    <Card className="flex h-full flex-col">
      <CardContent className="flex flex-1 flex-col p-6">
        <div className="grid h-12 w-12 place-items-center rounded-md bg-accent text-accent-foreground">
          <Icon aria-hidden="true" className="h-6 w-6" />
        </div>
        <p className="mt-4 text-xs font-semibold uppercase tracking-wider text-primary">
          {blurb}
        </p>
        <h2 className="mt-1 font-display text-xl font-bold">{item.title}</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Good from {item.ageMinMonths} to {item.ageMaxMonths} months
        </p>

        {item.type === 'activity' && (
          <div className="mt-4 flex-1 rounded-md bg-amber-50 p-4 text-sm leading-6 text-amber-900 dark:bg-amber-950/40 dark:text-amber-100">
            <p className="font-semibold">How to play</p>
            <p className="mt-1">
              {String(item.config?.instructions ?? 'Follow your baby’s lead.')}
            </p>
          </div>
        )}

        {item.type === 'video' && !showVideo && (
          <Button
            type="button"
            onClick={() => {
              setVideoLoading(true);
              setShowVideo(true);
            }}
            className="mt-auto gap-2 self-start"
          >
            <Play aria-hidden="true" className="h-4 w-4" />
            Play video
          </Button>
        )}

        {item.type === 'video' && showVideo && (
          <div className="relative mt-5 aspect-video overflow-hidden rounded-md bg-secondary">
            {videoLoading && (
              <div className="absolute inset-0 grid place-items-center text-sm text-muted-foreground">
                Loading the video
              </div>
            )}
            <iframe
              src={`https://www.youtube-nocookie.com/embed/${item.url}`}
              title={item.title}
              loading="lazy"
              allow="accelerometer; autoplay; encrypted-media; picture-in-picture"
              allowFullScreen
              onLoad={() => setVideoLoading(false)}
              className="absolute inset-0 h-full w-full"
            />
          </div>
        )}

        {item.type === 'rhyme' && (
          <audio controls preload="none" className="mt-auto w-full pt-4">
            <source src={item.url} type="audio/ogg" />
          </audio>
        )}

        {item.type === 'sound' && (
          <div className="flex flex-1 flex-col">
            <p className="mt-4 rounded-md bg-sky-50 p-4 text-sm leading-6 text-sky-900 dark:bg-sky-950/40 dark:text-sky-100">
              {String(item.config?.description ?? 'A short listening game.')}
            </p>
            <div className="mt-auto pt-4">
              <Button
                type="button"
                onClick={playGeneratedSound}
                variant="secondary"
                className="gap-2"
              >
                <Volume2 aria-hidden="true" className="h-4 w-4" />
                Play the sound
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
