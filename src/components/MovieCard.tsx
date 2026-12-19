import { motion } from 'framer-motion';
import { Bookmark, Heart, Play, Sparkles } from 'lucide-react';
import type { MCUTitle } from '../types/mcu';
import { EASE, Tilt } from './fx';
import { TitleArt } from './PosterArt';

export default function MovieCard({
  item,
  index = 0,
  inWatchlist,
  isFavorite = false,
  onToggleWatchlist,
  onToggleFavorite,
  onOpen,
  compact = false,
}: {
  item: MCUTitle;
  index?: number;
  inWatchlist: boolean;
  isFavorite?: boolean;
  onToggleWatchlist: (id: string) => void;
  onToggleFavorite?: (id: string) => void;
  onOpen: (item: MCUTitle) => void;
  compact?: boolean;
}) {
  const typeBadgeColor =
    item.type === 'Upcoming'
      ? 'border-doom/50 bg-doom/15 text-doom'
      : item.type === 'Series'
        ? 'border-sky-400/40 bg-sky-400/10 text-sky-300'
        : item.type === 'Special'
          ? 'border-purple-400/40 bg-purple-400/10 text-purple-300'
          : 'border-stark-gold/35 bg-stark-gold/10 text-stark-gold';

  return (
    <motion.article
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '0px 0px -30px 0px' }}
      transition={{ duration: 0.6, delay: Math.min(index, 6) * 0.045, ease: EASE }}
      className="h-full"
    >
      <Tilt max={5} className="group h-full rounded-2xl">
        <div
          role="button"
          tabIndex={0}
          data-cursor="view"
          onClick={() => onOpen(item)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              onOpen(item);
            }
          }}
          aria-label={`Open details for ${item.title} (${item.year})`}
          className={`focus-ring relative flex h-full flex-col justify-between overflow-hidden rounded-2xl ring-1 transition duration-500 group-hover:shadow-[0_32px_70px_-18px_rgba(0,0,0,0.92)] ${
            item.isAvengersCrossover
              ? 'ring-stark-gold/35 group-hover:ring-stark-gold/75'
              : 'ring-white/12 group-hover:ring-white/30'
          } ${compact ? 'min-h-[300px]' : 'min-h-[370px] sm:min-h-[410px]'}`}
        >
          <div className="absolute inset-0 overflow-hidden rounded-2xl">
            <div className="absolute inset-0 transition-transform duration-[1.3s] ease-[var(--ease-cine)] group-hover:scale-[1.07]">
              <TitleArt id={item.id} title={item.title} year={item.year} type={item.type} palette={item.palette} motif={item.motif} />
            </div>
          </div>

          {/* Collectible Top Bar */}
          <div className="relative z-10 flex items-start justify-between gap-2 p-4 sm:p-5">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="rounded-md bg-black/60 px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.18em] text-bone backdrop-blur">
                Phase {item.phase}
              </span>
              <span className={`rounded-md border px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.15em] backdrop-blur ${typeBadgeColor}`}>
                {item.type}
              </span>
              {item.isAvengersCrossover && (
                <span className="inline-flex items-center gap-1 rounded-md bg-crimson/85 px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.14em] text-white">
                  <Sparkles className="h-2.5 w-2.5" /> Event
                </span>
              )}
            </div>

            <div className="flex items-center gap-1.5">
              {onToggleFavorite && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onToggleFavorite(item.id);
                  }}
                  aria-label={isFavorite ? `Remove ${item.title} from favorites` : `Mark ${item.title} as favorite`}
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border backdrop-blur transition ${
                    isFavorite
                      ? 'border-crimson-2 bg-crimson text-white'
                      : 'border-white/20 bg-black/50 text-mist hover:border-crimson-2 hover:text-crimson-2'
                  }`}
                >
                  <Heart className={`h-3.5 w-3.5 ${isFavorite ? 'fill-white' : ''}`} />
                </button>
              )}
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onToggleWatchlist(item.id);
                }}
                aria-label={inWatchlist ? `Remove ${item.title} from watchlist` : `Add ${item.title} to watchlist`}
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border backdrop-blur transition ${
                  inWatchlist
                    ? 'border-stark-gold bg-stark-gold text-ink'
                    : 'border-white/20 bg-black/50 text-bone hover:border-stark-gold hover:text-stark-gold'
                }`}
              >
                <Bookmark className={`h-3.5 w-3.5 ${inWatchlist ? 'fill-ink' : ''}`} />
              </button>
            </div>
          </div>

          {/* Bottom info */}
          <div className="relative z-10 p-4 sm:p-5 [transform:translateZ(30px)]">
            <div className="mb-1.5 flex items-center gap-2 text-[11px] font-semibold tracking-[0.2em] text-mist">
              <span className="text-stark-gold">{item.year}</span>
              <span>·</span>
              <span className="truncate">{item.genres.slice(0, 2).join(' · ')}</span>
            </div>

            <h3 className="font-display text-[clamp(1.75rem,3.1vw,2.3rem)] leading-[0.9] tracking-wide text-bone drop-shadow">
              {item.title}
            </h3>

            {!compact && (
              <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-bone/75 sm:text-[13px]">
                {item.overview}
              </p>
            )}

            <div className="mt-4 flex items-center justify-between gap-2 border-t border-white/10 pt-3 text-[11px] text-mist">
              <span className="truncate">{item.runtime ?? item.saga}</span>
              <span className="inline-flex shrink-0 items-center gap-1 font-bold tracking-[0.16em] text-stark-gold transition group-hover:translate-x-0.5">
                <Play className="h-3 w-3 fill-stark-gold" /> DETAILS
              </span>
            </div>
          </div>
        </div>
      </Tilt>
    </motion.article>
  );
}
