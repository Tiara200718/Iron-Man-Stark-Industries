import { useEffect, useMemo, useState } from 'react';
import { Heart, RotateCcw, Search, SlidersHorizontal } from 'lucide-react';
import { mcuTitles } from '../data/mcuTitles';
import { characters } from '../data/characters';
import type { MCUTitle, PhaseNumber, ReleaseType, SagaName } from '../types/mcu';
import { SectionHeading } from './fx';
import MovieCard from './MovieCard';

const PHASES: (PhaseNumber | 'all')[] = ['all', 1, 2, 3, 4, 5, 6];
const TYPES: (ReleaseType | 'all')[] = ['all', 'Movie', 'Series', 'Special', 'Upcoming'];
const SAGAS: (SagaName | 'all')[] = ['all', 'The Infinity Saga', 'The Multiverse Saga'];

export default function PhaseCatalog({
  isInWatchlist,
  isFavorite,
  onToggleWatchlist,
  onToggleFavorite,
  onOpenTitle,
}: {
  isInWatchlist: (id: string) => boolean;
  isFavorite?: (id: string) => boolean;
  onToggleWatchlist: (id: string) => void;
  onToggleFavorite?: (id: string) => void;
  onOpenTitle: (t: MCUTitle) => void;
}) {
  const [phase, setPhase] = useState<PhaseNumber | 'all'>('all');
  const [saga, setSaga] = useState<SagaName | 'all'>('all');
  const [typeFilter, setTypeFilter] = useState<ReleaseType | 'all'>('all');
  const [genre, setGenre] = useState<string>('all');
  const [charFilter, setCharFilter] = useState<string>('all');
  const [favOnly, setFavOnly] = useState(false);
  const [query, setQuery] = useState('');
  const [sortOrder, setSortOrder] = useState<'release' | 'chronological'>('release');
  const [loadingSkeleton, setLoadingSkeleton] = useState(false);

  const allGenres = useMemo(() => {
    const set = new Set<string>();
    mcuTitles.forEach((t) => t.genres.forEach((g) => set.add(g)));
    return ['all', ...Array.from(set).sort()];
  }, []);

  const selectedChar = useMemo(
    () => (charFilter === 'all' ? null : characters.find((c) => c.id === charFilter) ?? null),
    [charFilter],
  );

  const handlePhaseChange = (p: PhaseNumber | 'all') => {
    setPhase(p);
    setLoadingSkeleton(true);
  };

  useEffect(() => {
    if (!loadingSkeleton) return;
    const t = window.setTimeout(() => setLoadingSkeleton(false), 160);
    return () => clearTimeout(t);
  }, [loadingSkeleton]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return mcuTitles
      .filter((t) => (saga === 'all' ? true : t.saga === saga))
      .filter((t) => (phase === 'all' ? true : t.phase === phase))
      .filter((t) => (typeFilter === 'all' ? true : t.type === typeFilter))
      .filter((t) => (genre === 'all' ? true : t.genres.includes(genre)))
      .filter((t) => (selectedChar ? selectedChar.appearances.includes(t.id) : true))
      .filter((t) => (favOnly && isFavorite ? isFavorite(t.id) : true))
      .filter((t) => {
        if (!q) return true;
        return (
          t.title.toLowerCase().includes(q) ||
          t.director.toLowerCase().includes(q) ||
          t.cast.some((c) => c.toLowerCase().includes(q)) ||
          t.saga.toLowerCase().includes(q) ||
          String(t.year).includes(q)
        );
      })
      .sort((a, b) =>
        sortOrder === 'release' ? a.releaseOrder - b.releaseOrder : a.chronologicalOrder - b.chronologicalOrder,
      );
  }, [saga, phase, typeFilter, genre, selectedChar, favOnly, isFavorite, query, sortOrder]);

  const hasFilters = phase !== 'all' || saga !== 'all' || typeFilter !== 'all' || genre !== 'all' || charFilter !== 'all' || favOnly || Boolean(query);

  const resetAll = () => {
    setPhase('all');
    setSaga('all');
    setTypeFilter('all');
    setGenre('all');
    setCharFilter('all');
    setFavOnly(false);
    setQuery('');
    setSortOrder('release');
  };

  return (
    <section id="collection" className="py-16 sm:py-24">
      <SectionHeading
        kicker={`Official Archive · ${mcuTitles.length} Titles`}
        title="The Complete MCU Collection"
        aside={
          <div className="flex items-center gap-2 rounded-full border border-white/15 bg-ink-2 p-1 text-xs">
            <button
              type="button"
              onClick={() => setSortOrder('release')}
              className={`rounded-full px-3.5 py-1.5 font-semibold transition ${
                sortOrder === 'release' ? 'bg-crimson text-white' : 'text-mist hover:text-bone'
              }`}
            >
              Release Order
            </button>
            <button
              type="button"
              onClick={() => setSortOrder('chronological')}
              className={`rounded-full px-3.5 py-1.5 font-semibold transition ${
                sortOrder === 'chronological' ? 'bg-stark-gold text-ink' : 'text-mist hover:text-bone'
              }`}
            >
              Chronological
            </button>
          </div>
        }
      />

      {/* Filter Bar */}
      <div className="gutter mb-8 space-y-4">
        {/* Saga + Phase Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filter by MCU Phase">
            {PHASES.map((p) => {
              const active = phase === p;
              return (
                <button
                  key={String(p)}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => handlePhaseChange(p)}
                  className={`rounded-full border px-4 py-2 text-xs font-bold uppercase tracking-[0.16em] transition ${
                    active
                      ? 'border-stark-gold bg-stark-gold text-ink shadow-[0_0_24px_rgba(245,196,81,0.28)]'
                      : 'border-white/15 bg-ink-2 text-mist hover:border-white/35 hover:text-bone'
                  }`}
                >
                  {p === 'all' ? 'All Phases' : `Phase ${p}`}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap gap-1.5">
            {SAGAS.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setSaga(s)}
                className={`rounded-full border px-3 py-1.5 text-[11px] font-semibold transition ${
                  saga === s
                    ? s === 'The Multiverse Saga'
                      ? 'border-cosmic/60 bg-cosmic/20 text-bone'
                      : 'border-stark-gold/60 bg-stark-gold/15 text-stark-gold'
                    : 'border-white/10 bg-ink-2 text-mist hover:text-bone'
                }`}
              >
                {s === 'all' ? 'Both Sagas' : s.replace('The ', '')}
              </button>
            ))}
          </div>
        </div>

        {/* Search + Release Type + Genre + Character */}
        <div className="grid gap-3 rounded-2xl border border-white/10 bg-ink-2/90 p-4 lg:grid-cols-[1.2fr_auto_auto_auto]">
          <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-ink px-3.5 py-2.5">
            <Search className="h-4 w-4 shrink-0 text-stark-gold" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              aria-label="Filter movies and series"
              placeholder="Search title, director, actor, or year..."
              className="w-full bg-transparent text-sm text-bone placeholder:text-smoke focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {TYPES.map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTypeFilter(t)}
                className={`rounded-lg px-2.5 py-2 text-xs font-semibold transition ${
                  typeFilter === t ? 'bg-crimson text-white' : 'bg-ink text-mist hover:text-bone'
                }`}
              >
                {t === 'all' ? 'All' : t}
              </button>
            ))}
            {onToggleFavorite && (
              <button
                type="button"
                onClick={() => setFavOnly((v) => !v)}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-2 text-xs font-semibold transition ${
                  favOnly
                    ? 'border-crimson-2 bg-crimson/20 text-crimson-2'
                    : 'border-white/10 bg-ink text-mist hover:text-bone'
                }`}
              >
                <Heart className={`h-3.5 w-3.5 ${favOnly ? 'fill-crimson-2' : ''}`} /> Favorites
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            <SlidersHorizontal className="h-4 w-4 shrink-0 text-mist" />
            <select
              aria-label="Filter by genre"
              value={genre}
              onChange={(e) => setGenre(e.target.value)}
              className="w-full rounded-xl border border-white/15 bg-ink px-3 py-2.5 text-xs font-semibold text-bone focus:outline-none"
            >
              {allGenres.map((g) => (
                <option key={g} value={g} className="bg-ink text-bone">
                  {g === 'all' ? 'All Genres' : g}
                </option>
              ))}
            </select>
          </div>

          <select
            aria-label="Filter by character"
            value={charFilter}
            onChange={(e) => setCharFilter(e.target.value)}
            className="w-full rounded-xl border border-white/15 bg-ink px-3 py-2.5 text-xs font-semibold text-bone focus:outline-none"
          >
            <option value="all" className="bg-ink text-bone">All Heroes</option>
            {characters.map((c) => (
              <option key={c.id} value={c.id} className="bg-ink text-bone">
                {c.alias} ({c.name})
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-mist">
          <span>
            Showing <strong className="text-bone">{filtered.length}</strong> of {mcuTitles.length} entries · Sorted by{' '}
            <strong className="text-stark-gold">{sortOrder === 'release' ? 'Release Order' : 'Chronological Order'}</strong>
          </span>
          {hasFilters && (
            <button
              type="button"
              onClick={resetAll}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-crimson-2 hover:text-bone"
            >
              <RotateCcw className="h-3.5 w-3.5" /> Reset Filters
            </button>
          )}
        </div>
      </div>

      {/* Grid / Skeleton / Empty */}
      <div className="gutter">
        {loadingSkeleton ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="h-[380px] animate-pulse rounded-2xl border border-white/10 bg-ink-2 p-5">
                <div className="flex justify-between">
                  <div className="h-5 w-24 rounded bg-white/10" />
                  <div className="h-8 w-8 rounded-full bg-white/10" />
                </div>
                <div className="mt-48 h-8 w-3/4 rounded bg-white/10" />
                <div className="mt-3 h-4 w-full rounded bg-white/5" />
                <div className="mt-2 h-4 w-2/3 rounded bg-white/5" />
              </div>
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-white/15 bg-ink-2/60 px-6 py-16 text-center">
            <p className="font-display text-4xl text-bone">No Titles Match Those Filters</p>
            <p className="mt-2 text-sm text-mist">
              Adjust your search query, hero filter, saga, or release format to explore the archive.
            </p>
            <button
              type="button"
              onClick={resetAll}
              className="mt-6 inline-flex items-center gap-2 rounded-full bg-stark-gold px-6 py-2.5 text-xs font-bold uppercase tracking-wider text-ink"
            >
              <RotateCcw className="h-3.5 w-3.5" /> Show All {mcuTitles.length} Entries
            </button>
          </div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filtered.map((item, idx) => (
              <MovieCard
                key={item.id}
                item={item}
                index={idx}
                inWatchlist={isInWatchlist(item.id)}
                isFavorite={isFavorite ? isFavorite(item.id) : false}
                onToggleWatchlist={onToggleWatchlist}
                onToggleFavorite={onToggleFavorite}
                onOpen={onOpenTitle}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
