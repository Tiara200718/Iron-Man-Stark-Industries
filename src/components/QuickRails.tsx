import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Compass, Flame, Sparkles } from 'lucide-react';
import { getTitleById, mcuTitles } from '../data/mcuTitles';
import { mcuCollections } from '../data/collections';
import type { MCUTitle } from '../types/mcu';
import { SectionHeading } from './fx';
import MovieCard from './MovieCard';
import { PosterBackdrop } from './PosterArt';

export default function QuickRails({
  watchlist,
  recentlyViewed,
  isInWatchlist,
  onToggleWatchlist,
  onOpenTitle,
}: {
  watchlist: string[];
  recentlyViewed: string[];
  isInWatchlist: (id: string) => boolean;
  onToggleWatchlist: (id: string) => void;
  onOpenTitle: (t: MCUTitle) => void;
}) {
  const continueItems = useMemo(() => {
    const ids = recentlyViewed.length > 0 ? recentlyViewed : ['iron-man', 'the-avengers', 'avengers-infinity-war', 'avengers-doomsday'];
    return ids.map((id) => getTitleById(id)).filter((t): t is MCUTitle => Boolean(t)).slice(0, 6);
  }, [recentlyViewed]);

  const recommendedItems = useMemo(() => {
    const seedIds = new Set([...watchlist, ...recentlyViewed]);
    const seeds = Array.from(seedIds).map((id) => getTitleById(id)).filter((t): t is MCUTitle => Boolean(t));
    const relatedPool = new Set<string>();
    seeds.forEach((s) => s.relatedIds.forEach((r) => !seedIds.has(r) && relatedPool.add(r)));

    const recs = Array.from(relatedPool)
      .map((id) => getTitleById(id))
      .filter((t): t is MCUTitle => Boolean(t));

    if (recs.length < 4) {
      mcuTitles
        .filter((t) => (t.isAvengersCrossover || t.phase === 6) && !seedIds.has(t.id))
        .forEach((t) => {
          if (!recs.some((r) => r.id === t.id)) recs.push(t);
        });
    }
    return recs.slice(0, 4);
  }, [watchlist, recentlyViewed]);

  return (
    <div className="space-y-20 py-14 sm:py-20">
      {/* Continue Exploring / Recently Viewed */}
      <section>
        <SectionHeading
          kicker={recentlyViewed.length > 0 ? 'Recently Viewed' : 'Recommended Starting Points'}
          title={recentlyViewed.length > 0 ? 'Continue Exploring' : 'Essential Saga Milestones'}
          aside={
            <Link
              to="/watchlist"
              className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.22em] text-mist transition hover:text-stark-gold"
            >
              My Watchlist ({watchlist.length}) <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          }
        />
        <div className="rail gutter flex snap-x snap-mandatory gap-4 overflow-x-auto pb-4">
          {continueItems.map((item, idx) => (
            <div key={item.id} className="w-[76vw] shrink-0 snap-start sm:w-[44vw] lg:w-[27vw]">
              <MovieCard
                item={item}
                index={idx}
                compact
                inWatchlist={isInWatchlist(item.id)}
                onToggleWatchlist={onToggleWatchlist}
                onOpen={onOpenTitle}
              />
            </div>
          ))}
        </div>
      </section>

      {/* Featured Avengers & Saga Collections */}
      <section>
        <SectionHeading
          gold
          kicker="Curated Viewing Paths"
          title="Featured Saga Collections"
          aside={
            <Link
              to="/timeline"
              className="inline-flex items-center gap-2 rounded-full border border-white/20 px-4 py-2 text-xs font-semibold uppercase tracking-[0.2em] text-bone transition hover:border-stark-gold hover:text-stark-gold"
            >
              <Compass className="h-3.5 w-3.5 text-stark-gold" /> Full 2008–2026 Timeline
            </Link>
          }
        />
        <div className="gutter grid gap-5 md:grid-cols-2">
          {mcuCollections.map((col) => {
            const firstTitle = getTitleById(col.titleIds[0]);
            return (
              <div
                key={col.id}
                className="group relative overflow-hidden rounded-2xl border border-white/12 p-6 sm:p-8"
              >
                <PosterBackdrop palette={col.palette} />
                <div className="relative z-10 flex h-full flex-col justify-between gap-6">
                  <div>
                    <p className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.28em] text-stark-gold">
                      <Flame className="h-3.5 w-3.5" /> {col.kicker}
                    </p>
                    <h3 className="mt-2 font-display text-4xl leading-none tracking-wide text-bone sm:text-5xl">
                      {col.title}
                    </h3>
                    <p className="mt-2 max-w-md text-sm text-bone/80">{col.description}</p>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {col.titleIds.map((id) => {
                      const t = getTitleById(id);
                      if (!t) return null;
                      return (
                        <button
                          key={id}
                          type="button"
                          onClick={() => onOpenTitle(t)}
                          className="glass rounded-full px-3 py-1 text-xs font-medium text-bone transition hover:border-stark-gold hover:text-stark-gold"
                        >
                          {t.title} ({t.year})
                        </button>
                      );
                    })}
                  </div>

                  {firstTitle && (
                    <div>
                      <button
                        type="button"
                        onClick={() => onOpenTitle(firstTitle)}
                        className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.22em] text-stark-gold transition hover:translate-x-1"
                      >
                        Start With {firstTitle.title} <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Recommended Next Watch */}
      <section>
        <SectionHeading
          kicker="Tailored To Your Journey"
          title="Recommended Next Chapters"
          aside={
            <span className="inline-flex items-center gap-1.5 text-xs text-mist">
              <Sparkles className="h-3.5 w-3.5 text-stark-gold" /> Based on your activity
            </span>
          }
        />
        <div className="gutter grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {recommendedItems.map((item, idx) => (
            <MovieCard
              key={item.id}
              item={item}
              index={idx}
              compact
              inWatchlist={isInWatchlist(item.id)}
              onToggleWatchlist={onToggleWatchlist}
              onOpen={onOpenTitle}
            />
          ))}
        </div>
      </section>
    </div>
  );
}
