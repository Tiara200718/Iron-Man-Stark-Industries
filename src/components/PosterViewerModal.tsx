import { useEffect } from 'react';
import { motion } from 'framer-motion';
import type { MCUTitle } from '../types/mcu';
import { useScrollLock } from '../hooks/smoothScroll';
import { TitleArt } from './PosterArt';
import { EASE } from './fx';

export default function PosterViewerModal({ item, onClose }: { item: MCUTitle; onClose: () => void }) {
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
      className="fixed inset-0 z-[170] flex items-center justify-center bg-black/95 p-4 backdrop-blur-xl sm:p-8"
      role="dialog"
      aria-modal="true"
      aria-label={`Full-screen poster for ${item.title}`}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
    >
      <button
        type="button"
        onClick={onClose}
        aria-label="Close full-screen poster"
        className="absolute right-5 top-5 z-20 flex h-11 w-11 items-center justify-center rounded-full border border-white/25 bg-black/70 text-lg text-bone transition hover:border-stark-gold hover:text-stark-gold"
      >
        ✕
      </button>

      <motion.div
        onClick={(e) => e.stopPropagation()}
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.92, opacity: 0 }}
        transition={{ duration: 0.45, ease: EASE }}
        className="relative aspect-[2/3] h-[min(86vh,760px)] max-w-full overflow-hidden rounded-2xl border border-white/20 shadow-[0_0_90px_rgba(229,19,43,0.3)]"
      >
        <TitleArt id={item.id} title={item.title} year={item.year} type={item.type} palette={item.palette} motif={item.motif} />

        <div className="relative z-10 flex h-full flex-col justify-between p-6 sm:p-8">
          <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-[0.3em] text-bone/85">
            <span>{item.saga}</span>
            <span className="rounded border border-stark-gold/50 px-2 py-0.5 text-stark-gold">PHASE {item.phase}</span>
          </div>

          <div className="text-center">
            <p className="mb-2 font-serif text-sm italic text-stark-gold sm:text-base">{item.tagline}</p>
            <h2 className="font-display text-[clamp(2.4rem,6vw,4.5rem)] leading-[0.86] tracking-wide text-bone drop-shadow-xl">
              {item.title}
            </h2>
            <p className="mt-4 text-[11px] font-semibold uppercase tracking-[0.26em] text-mist">
              {item.director} · {item.year}
            </p>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
