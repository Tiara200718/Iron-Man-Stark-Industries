import { useEffect } from 'react';
import { motion } from 'framer-motion';
import { ExternalLink, Play } from 'lucide-react';
import type { MCUTitle } from '../types/mcu';
import { useScrollLock } from '../hooks/smoothScroll';
import { EASE } from './fx';

export default function TrailerModal({ item, onClose }: { item: MCUTitle; onClose: () => void }) {
  useScrollLock(true);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <motion.div
      className="fixed inset-0 z-[160] flex items-center justify-center p-4 sm:p-8"
      role="dialog"
      aria-modal="true"
      aria-label={`Official trailer for ${item.title}`}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.35, ease: EASE }}
    >
      <div className="absolute inset-0 bg-black/90 backdrop-blur-lg" onClick={onClose} />

      <motion.div
        className="relative z-10 w-full max-w-4xl overflow-hidden rounded-2xl border border-white/15 bg-ink-2 shadow-2xl"
        initial={{ scale: 0.94, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.96, opacity: 0 }}
        transition={{ duration: 0.35, ease: EASE }}
      >
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-3.5">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.28em] text-stark-gold">
              Official Trailer · Phase {item.phase} ({item.year})
            </p>
            <h3 className="font-display text-2xl tracking-wide text-bone">{item.title}</h3>
          </div>
          <div className="flex items-center gap-2">
            <a
              href={item.trailerUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full border border-white/20 px-3.5 py-1.5 text-xs font-semibold text-bone transition hover:border-stark-gold hover:text-stark-gold"
            >
              YouTube <ExternalLink className="h-3.5 w-3.5" />
            </a>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close trailer"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-white/20 text-bone transition hover:bg-white/10"
            >
              ✕
            </button>
          </div>
        </div>

        {item.trailerYoutubeId ? (
          <div className="relative aspect-video w-full bg-black">
            <iframe
              src={`https://www.youtube-nocookie.com/embed/${item.trailerYoutubeId}?autoplay=1&rel=0`}
              title={`${item.title} Official Trailer`}
              className="h-full w-full"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          </div>
        ) : (
          <div className="flex aspect-video flex-col items-center justify-center gap-4 bg-gradient-to-br from-ink to-ink-3 p-8 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-full border border-stark-gold/40 bg-stark-gold/10 text-stark-gold">
              <Play className="h-7 w-7 fill-stark-gold" />
            </div>
            <h4 className="font-display text-3xl tracking-wide text-bone">{item.title} — Official Trailer</h4>
            <p className="max-w-md text-sm text-mist">
              Watch the official promotional trailer directly on Marvel Entertainment’s verified YouTube channel.
            </p>
            <a
              href={item.trailerUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-bone to-stark-gold px-6 py-3 text-sm font-bold text-ink transition hover:brightness-105"
            >
              Watch Official Trailer on YouTube <ExternalLink className="h-4 w-4" />
            </a>
          </div>
        )}
      </motion.div>
    </motion.div>
  );
}
