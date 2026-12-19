import { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, Bookmark, Calendar, Clock, Film, Maximize2, Play, Sparkles, User, Users } from 'lucide-react';
import { getTitleById } from '../data/mcuTitles';
import type { MCUTitle } from '../types/mcu';
import { useScrollLock } from '../hooks/smoothScroll';
import { EASE, Magnetic } from './fx';
import { TitleArt } from './PosterArt';

export default function MovieDetailModal({
  item,
  inWatchlist,
  onToggleWatchlist,
  onClose,
  onSwitch,
  onWatchTrailer,
  onOpenPoster,
}: {
  item: MCUTitle;
  inWatchlist: boolean;
  onToggleWatchlist: (id: string) => void;
  onClose: () => void;
  onSwitch: (item: MCUTitle) => void;
  onWatchTrailer: (item: MCUTitle) => void;
  onOpenPoster: (item: MCUTitle) => void;
}) {
  useScrollLock(true);
  const scroller = useRef<HTMLDivElement>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const prevFocus = document.activeElement as HTMLElement | null;
    closeBtn.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      prevFocus?.focus?.({ preventScroll: true });
    };
  }, [onClose]);

  useEffect(() => {
    scroller.current?.scrollTo({ top: 0 });
  }, [item.id]);

  const related = item.relatedIds
    .map((id) => getTitleById(id))
    .filter((t): t is MCUTitle => Boolean(t));

  return (
    <motion.div className="fixed inset-0 z-[140]" role="dialog" aria-modal="true" aria-labelledby={`modal-title-${item.id}`}>
      <motion.div
        className="absolute inset-0 bg-black/85 backdrop-blur-md"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
      />

      <div ref={scroller} data-lenis-prevent className="absolute inset-0 overflow-y-auto overscroll-contain" onClick={onClose}>
        <motion.div
          className="relative mx-auto min-h-full max-w-5xl bg-ink-2 shadow-2xl ring-1 ring-white/10 sm:my-10 sm:min-h-0 sm:rounded-2xl"
          onClick={(e) => e.stopPropagation()}
          initial={{ opacity: 0, y: 24, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 24, transition: { duration: 0.25 } }}
          transition={{ duration: 0.45, ease: EASE }}
        >
          {/* Hero Poster Header */}
          <div className="relative h-[50vh] min-h-[340px] overflow-hidden sm:rounded-t-2xl">
            <TitleArt
              id={item.id}
              title={item.title}
              year={item.year}
              type={item.type}
              palette={item.palette}
              motif={item.motif}
              preferBackdrop
            />
            <div className="absolute inset-0 bg-gradient-to-t from-ink-2 via-ink-2/35 to-black/30" />

            {/* Top Actions */}
            <div className="absolute inset-x-0 top-0 z-10 flex items-center justify-between p-4 sm:p-6">
              <button
                ref={closeBtn}
                type="button"
                onClick={onClose}
                className="flex items-center gap-2 rounded-full border border-white/20 bg-black/60 px-4 py-2 text-xs font-semibold tracking-[0.18em] text-bone backdrop-blur transition hover:border-stark-gold hover:text-stark-gold"
              >
                <ArrowLeft className="h-3.5 w-3.5" /> BACK TO COLLECTION
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onOpenPoster(item)}
                  aria-label="Open full-screen poster viewer"
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-black/60 text-bone backdrop-blur transition hover:border-stark-gold hover:text-stark-gold"
                >
                  <Maximize2 className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  data-cursor="close"
                  aria-label="Close modal"
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-black/60 text-base text-bone backdrop-blur transition hover:bg-black"
                >
                  ✕
                </button>
              </div>
            </div>

            {/* Bottom Poster Title */}
            <div className="absolute inset-x-0 bottom-0 px-5 pb-6 sm:px-10">
              <div className="mb-2 flex flex-wrap items-center gap-2 text-[11px] font-bold uppercase tracking-[0.28em]">
                <span className="rounded bg-crimson px-2.5 py-0.5 text-white">Phase {item.phase}</span>
                <span className="text-stark-gold">{item.saga}</span>
                <span className="rounded border border-white/25 px-2 py-0.5 text-bone/90">{item.type}</span>
              </div>
              <h2
                id={`modal-title-${item.id}`}
                className="font-display text-[clamp(2.6rem,7vw,5.4rem)] leading-[0.86] tracking-wide text-bone drop-shadow-lg"
              >
                {item.title}
              </h2>
              <p className="mt-2 font-serif text-base italic text-mist sm:text-lg">{item.tagline}</p>
            </div>
          </div>

          {/* Body Content */}
          <div className="px-5 pb-12 pt-4 sm:px-10">
            {/* Verified Upcoming Banner */}
            {item.isUpcoming && item.verifiedStatus && (
              <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-doom/40 bg-doom/10 px-4 py-3 text-xs text-doom">
                <span className="flex items-center gap-2 font-semibold uppercase tracking-[0.2em]">
                  <Sparkles className="h-4 w-4" /> Official Announced Release
                </span>
                <span className="font-medium text-bone">{item.verifiedStatus}</span>
              </div>
            )}

            {/* Metadata strip */}
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-mist">
              <span className="inline-flex items-center gap-1.5 text-bone">
                <Calendar className="h-4 w-4 text-stark-gold" /> {item.releaseDate}
              </span>
              {item.runtime && (
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="h-4 w-4 text-crimson-2" /> {item.runtime}
                </span>
              )}
              <span className="inline-flex items-center gap-1.5">
                <Film className="h-4 w-4 text-silver" /> Release #{item.releaseOrder} · Chronology #{item.chronologicalOrder}
              </span>
            </div>

            {/* Action Buttons */}
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Magnetic>
                <button
                  type="button"
                  data-cursor="play"
                  onClick={() => onWatchTrailer(item)}
                  className="flex min-h-12 items-center gap-2.5 rounded-md bg-gradient-to-r from-bone to-stark-gold px-6 text-sm font-extrabold tracking-wide text-ink shadow-[0_0_30px_rgba(245,196,81,0.25)] transition hover:brightness-105"
                >
                  <Play className="h-4 w-4 fill-ink" /> Watch Trailer
                </button>
              </Magnetic>

              <button
                type="button"
                onClick={() => onToggleWatchlist(item.id)}
                className={`flex min-h-12 items-center gap-2 rounded-md border px-5 text-sm font-semibold transition ${
                  inWatchlist
                    ? 'border-stark-gold bg-stark-gold/15 text-stark-gold'
                    : 'border-white/25 bg-white/5 text-bone hover:border-stark-gold hover:text-stark-gold'
                }`}
              >
                <Bookmark className={`h-4 w-4 ${inWatchlist ? 'fill-stark-gold' : ''}`} />
                {inWatchlist ? 'Saved in Watchlist' : 'Add to Favourites'}
              </button>

              <button
                type="button"
                onClick={() => onOpenPoster(item)}
                className="flex min-h-12 items-center gap-2 rounded-md border border-white/20 bg-white/5 px-5 text-sm font-medium text-mist transition hover:border-white/45 hover:text-bone"
              >
                <Maximize2 className="h-4 w-4" /> Full Poster
              </button>
            </div>

            {/* Overview */}
            <p className="mt-7 max-w-3xl text-base leading-relaxed text-bone/90 sm:text-lg">{item.overview}</p>

            {/* Genres */}
            <div className="mt-5 flex flex-wrap gap-2">
              {item.genres.map((g) => (
                <span key={g} className="glass rounded-full px-3 py-1 text-xs font-medium text-bone">
                  {g}
                </span>
              ))}
            </div>

            {/* Grid: Director, Cast & Key Milestones */}
            <div className="mt-10 grid gap-8 border-t border-white/10 pt-8 lg:grid-cols-2">
              <div className="space-y-6">
                <div>
                  <h3 className="mb-2 flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.28em] text-crimson-2">
                    <User className="h-3.5 w-3.5" /> Director / Showrunner
                  </h3>
                  <p className="text-base font-semibold text-bone">{item.director}</p>
                </div>

                <div>
                  <h3 className="mb-3 flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.28em] text-crimson-2">
                    <Users className="h-3.5 w-3.5" /> Featured Cast
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {item.cast.map((actor) => (
                      <span key={actor} className="rounded-lg border border-white/10 bg-ink px-3 py-1.5 text-xs font-medium text-bone/90">
                        {actor}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div>
                <h3 className="mb-3 text-[11px] font-bold uppercase tracking-[0.28em] text-stark-gold">
                  Saga Milestones
                </h3>
                <ul className="space-y-3">
                  {item.keyMilestones.map((m) => (
                    <li key={m} className="flex items-start gap-3 text-sm leading-relaxed text-bone/85">
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-stark-gold" />
                      {m}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Related MCU Titles */}
            {related.length > 0 && (
              <section className="mt-12 border-t border-white/10 pt-8">
                <h3 className="mb-4 font-sans text-base font-semibold tracking-wide text-bone">Related MCU Chapters</h3>
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {related.map((rel) => (
                    <button
                      key={rel.id}
                      type="button"
                      data-cursor="view"
                      onClick={() => onSwitch(rel)}
                      className="group relative aspect-video overflow-hidden rounded-xl text-left ring-1 ring-white/12 transition hover:ring-stark-gold/60"
                    >
                      <div className="absolute inset-0 transition-transform duration-700 group-hover:scale-110">
                        <TitleArt id={rel.id} title={rel.title} year={rel.year} type={rel.type} palette={rel.palette} motif={rel.motif} />
                      </div>
                      <div className="absolute inset-x-0 bottom-0 p-3.5">
                        <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-stark-gold">
                          Phase {rel.phase} · {rel.year}
                        </p>
                        <p className="font-display text-2xl leading-none tracking-wide text-bone">{rel.title}</p>
                      </div>
                    </button>
                  ))}
                </div>
              </section>
            )}
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
}
