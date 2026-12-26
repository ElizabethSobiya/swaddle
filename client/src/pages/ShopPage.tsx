import { useCallback, useEffect, useMemo, useState } from 'react';
import { Search, Sparkles, X } from 'lucide-react';

import type { BabyProfile, ProductRecommendation } from '@swaddle/types';

import { HelpPanel } from '@/components/Guide';
import {
  EmptyState,
  ErrorState,
  LoadingState,
  PageHeader,
} from '@/components/UI';
import { VoiceInput } from '@/components/VoiceInput';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { getProducts } from '@/lib/api';
import { cn } from '@/lib/utils';

const categoryTint: Record<string, string> = {
  pharmacy:
    'bg-emerald-100 text-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-200',
  toy: 'bg-fuchsia-100 text-fuchsia-900 dark:bg-fuchsia-950/60 dark:text-fuchsia-200',
  supplies: 'bg-sky-100 text-sky-900 dark:bg-sky-950/60 dark:text-sky-200',
  feeding:
    'bg-orange-100 text-orange-900 dark:bg-orange-950/60 dark:text-orange-200',
  sleep:
    'bg-indigo-100 text-indigo-900 dark:bg-indigo-950/60 dark:text-indigo-200',
  diapering: 'bg-cyan-100 text-cyan-900 dark:bg-cyan-950/60 dark:text-cyan-200',
  bath: 'bg-sky-100 text-sky-900 dark:bg-sky-950/60 dark:text-sky-200',
  teething: 'bg-rose-100 text-rose-900 dark:bg-rose-950/60 dark:text-rose-200',
  health:
    'bg-emerald-100 text-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-200',
  grooming:
    'bg-violet-100 text-violet-900 dark:bg-violet-950/60 dark:text-violet-200',
  play: 'bg-fuchsia-100 text-fuchsia-900 dark:bg-fuchsia-950/60 dark:text-fuchsia-200',
  safety: 'bg-red-100 text-red-900 dark:bg-red-950/60 dark:text-red-200',
  learning:
    'bg-amber-100 text-amber-900 dark:bg-amber-950/60 dark:text-amber-200',
  travel: 'bg-lime-100 text-lime-900 dark:bg-lime-950/60 dark:text-lime-200',
};

const fallbackTint = 'bg-secondary text-secondary-foreground';

export function ShopPage({ baby }: { baby: BabyProfile }) {
  const [items, setItems] = useState<ProductRecommendation[]>([]);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      // Load the deterministic ranking immediately. AI re-ranking remains an
      // explicit API demo option and must not block the product grid.
      setItems(await getProducts(baby.id, false));
    } catch (reason) {
      setError(
        reason instanceof Error
          ? reason.message
          : 'We could not load the suggestions.',
      );
    } finally {
      setLoading(false);
    }
  }, [baby.id]);

  useEffect(() => {
    void load();
  }, [load]);

  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return items;
    return items.filter((product) =>
      [product.name, product.category, ...product.tags]
        .join(' ')
        .toLowerCase()
        .includes(needle),
    );
  }, [items, query]);

  return (
    <>
      <PageHeader eyebrow="Shop" title={`Suited to ${baby.name} right now`}>
        Everything below fits {baby.name}’s age. Items also move up the list
        when they relate to something you asked about recently.
      </PageHeader>

      <Card className="mb-6">
        <CardContent className="p-5">
          <Label htmlFor="product-search">
            Looking for something specific?
          </Label>
          <div className="relative mt-2">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
            />
            <input
              id="product-search"
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="teething, nappy rash, bottle"
              className="h-12 w-full rounded-md border border-input bg-background pl-9 pr-10 text-base outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
            {query && (
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => setQuery('')}
                aria-label="Clear the search"
                className="absolute right-1 top-1/2 h-8 w-8 -translate-y-1/2"
              >
                <X aria-hidden="true" className="h-4 w-4" />
              </Button>
            )}
          </div>
          <VoiceInput
            value={query}
            onChange={setQuery}
            label="Say what you need"
            className="mt-3"
          />
        </CardContent>
      </Card>

      {loading ? (
        <LoadingState label={`Picking things that suit ${baby.name}.`} />
      ) : error ? (
        <ErrorState message={error} retry={() => void load()} />
      ) : items.length === 0 ? (
        <EmptyState>
          Nothing is stocked for this age yet. Try another baby at the top of
          the screen.
        </EmptyState>
      ) : visible.length === 0 ? (
        <EmptyState>
          Nothing here matches &ldquo;{query}&rdquo;. Try a simpler word, like
          sleep or feeding.
        </EmptyState>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {visible.map((product) => {
            const tint =
              categoryTint[product.category.toLowerCase()] ?? fallbackTint;
            return (
              <Card key={product.id} className="flex flex-col">
                <CardContent className="flex flex-1 flex-col p-6">
                  <div className="flex items-start justify-between gap-3">
                    <Badge className={cn('capitalize', tint)}>
                      {product.category}
                    </Badge>
                    <span className="font-display text-lg font-bold">
                      ${Number(product.price).toFixed(2)}
                    </span>
                  </div>

                  <h2 className="mt-4 font-display text-xl font-bold">
                    {product.name}
                  </h2>

                  <p className="mt-2 text-xs text-muted-foreground">
                    Made for {product.ageMinMonths} to {product.ageMaxMonths}{' '}
                    months
                  </p>

                  {(product.explanation || product.matchedTags.length > 0) && (
                    <div className="mt-5 flex flex-1 items-start gap-2 rounded-md bg-accent p-4 text-sm leading-6 text-accent-foreground">
                      <Sparkles
                        aria-hidden="true"
                        className="mt-1 h-4 w-4 shrink-0"
                      />
                      <p>
                        {product.explanation ??
                          `Suggested because it covers ${product.matchedTags.join(', ')}.`}
                      </p>
                    </div>
                  )}

                  <div className="mt-4 flex flex-wrap gap-x-3 gap-y-1">
                    {product.tags.map((tag) => (
                      <span key={tag} className="text-xs text-muted-foreground">
                        {tag}
                      </span>
                    ))}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      <HelpPanel
        question="Why am I seeing these particular things?"
        className="mt-6"
      >
        <p>
          Two things decide the order. First, the age range on the product has
          to include {baby.name}. Second, if you ran a symptom check recently,
          items tagged for that concern move up.
        </p>
        <p className="mt-3">
          This is a demo catalogue, so nothing can actually be bought, and no
          product here is a treatment recommendation.
        </p>
      </HelpPanel>
    </>
  );
}
