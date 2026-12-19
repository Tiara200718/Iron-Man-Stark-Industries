import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Bookmark, History, Trash2 } from 'lucide-react';
import { getTitleById } from '../data/mcuTitles';
import type { MCUTitle } from '../types/mcu';
import { SectionHeading } from '../components/fx';
import MovieCard from '../components/MovieCard';

export default function WatchlistPage({
  watchlist,
  recentlyViewed,
  isInWatchlist,
  onToggleWatchlist,
  onOpenTitle,
  onClearRecent,
}: {
  watchlist: string[];
  recentlyViewed: string[];
  isInWatchlist: (id: string) => boolean;
  onToggleWatchlist: (id: string) => void;
  onOpenTitle: (t: MCUTitle) => void;
  onClearRecent: () => void;
}) {
  useEffect(() => {
    window.scrollTo(0, 0);
    document.title = 'My Watchlist & History | MCU Complete Saga';
  }, []);

  const savedItems = watchlist.map((id) => getTitleById(id)).filter((t): t is MCUTitle => Boolean(t));
  const recentItems = recentlyViewed.map((id) => getTitleById(id)).filter((t): t is MCUTitle => Boolean(t));

  return (
    <div className="min-h-screen bg-ink pb-24 pt-28">
      <SectionHeading
        gold
        headingAs="h1"
        kicker="Saved Locally in Browser"
        title="My MCU Watchlist"
        aside={
          <span className="inline-flex items-center gap-2 rounded-full border border-stark-gold/30 bg-stark-gold/10 px-4 py-2 text-xs font-bold text-stark-gold">
            <Bookmark className="h-3.5 w-3.5 fill-stark-gold" /> {savedItems.length} Saved Titles
          </span>
        }
      />

      <div className="gutter">
        {savedItems.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-white/15 bg-ink-2/60 px-6 py-16 text-center">
            <p className="font-display text-4xl text-bone">Your Watchlist Is Empty</p>
            <p className="mt-2 text-sm text-mist">
              Bookmark any MCU movie, series, or upcoming release to build your personal marathon queue.
            </p>
            <Link
              to="/"
              className="mt-6 inline-flex rounded-full bg-stark-gold px-6 py-2.5 text-xs font-bold uppercase tracking-wider text-ink"
            >
              Browse MCU Collection
            </Link>
          </div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {savedItems.map((item, idx) => (
              <MovieCard
                key={item.id}
                item={item}
                index={idx}
                inWatchlist={isInWatchlist(item.id)}
                onToggleWatchlist={onToggleWatchlist}
                onOpen={onOpenTitle}
              />
            ))}
          </div>
        )}
      </div>

      {recentItems.length > 0 && (
        <section className="mt-20">
          <SectionHeading
            kicker="Viewing History"
            title="Recently Viewed"
            aside={
              <button
                type="button"
                onClick={onClearRecent}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/15 px-3.5 py-1.5 text-xs font-semibold text-mist transition hover:border-crimson-2 hover:text-crimson-2"
              >
                <Trash2 className="h-3.5 w-3.5" /> Clear History
              </button>
            }
          />
          <div className="gutter grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {recentItems.map((item, idx) => (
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
      )}

      {recentItems.length === 0 && (
        <div className="gutter mt-16 flex items-center gap-3 text-xs text-smoke">
          <History className="h-4 w-4" /> Titles you open will appear here under Recently Viewed.
        </div>
      )}
    </div>
  );
}
