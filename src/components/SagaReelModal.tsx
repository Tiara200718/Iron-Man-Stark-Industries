import { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion, useMotionValue } from 'framer-motion';
import { useScrollLock } from '../hooks/smoothScroll';
import { useReducedMotionPref } from '../hooks/useMedia';
import { ArcReactor, EASE } from './fx';

const REEL_SLIDES = [
  {
    kicker: 'PHASE 1 · 2008–2012',
    title: 'THE GENESIS OF HEROES',
    lines: ['Tony Stark sparks an age of legends in a cave.', 'Six strangers assemble to defend New York.'],
    chips: ['Iron Man (2008)', 'Thor', 'Captain America', 'The Avengers (2012)'],
    accent: '#f5c451',
  },
  {
    kicker: 'PHASE 2 · 2013–2015',
    title: 'THE UNIVERSE EXPANDS',
    lines: ['S.H.I.E.L.D. falls from within while the galaxy opens wide.', 'Ultron forces Earth’s Mightiest to reckon with consequence.'],
    chips: ['Winter Soldier', 'Guardians of the Galaxy', 'Age of Ultron', 'Ant-Man'],
    accent: '#38bdf8',
  },
  {
    kicker: 'PHASE 3 · 2016–2019',
    title: 'INFINITY & ENDGAME',
    lines: ['Divided by the Accords, united by cosmic annihilation.', 'Five years after the Blip, one final snap seals the Infinity Saga.'],
    chips: ['Civil War', 'Black Panther', 'Infinity War', 'Avengers: Endgame'],
    accent: '#c084fc',
  },
  {
    kicker: 'PHASES 4 & 5 · 2021–2025',
    title: 'THE MULTIVERSE FRACTURES',
    lines: ['Hexes, Variant timelines, and Incursions shatter the Sacred Timeline.', 'New heroes and Thunderbolts rise into the chaos.'],
    chips: ['WandaVision', 'Loki', 'No Way Home', 'Brave New World', 'Thunderbolts*'],
    accent: '#ff3d5a',
  },
  {
    kicker: 'PHASE 6 · 2025–2026',
    title: 'THE ROAD TO DOOMSDAY',
    lines: ['The Fantastic Four take their first steps.', 'All realities converge against Doctor Doom on December 18, 2026.'],
    chips: ['Fantastic Four: First Steps', 'Spider-Man: Brand New Day', 'Avengers: Doomsday'],
    accent: '#2dd4bf',
  },
];

const SLIDE_MS = 3800;

export default function SagaReelModal({ onClose }: { onClose: () => void }) {
  useScrollLock(true);
  const reduced = useReducedMotionPref();
  const [phase, setPhase] = useState<'zoom' | 'reel' | 'end'>(reduced ? 'reel' : 'zoom');
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const progress = useMotionValue(0);

  useEffect(() => {
    if (phase !== 'zoom') return;
    const t = window.setTimeout(() => setPhase('reel'), 1400);
    return () => clearTimeout(t);
  }, [phase]);

  const next = useCallback(() => {
    setIndex((i) => {
      if (i >= REEL_SLIDES.length - 1) {
        setPhase('end');
        return i;
      }
      return i + 1;
    });
    progress.set(0);
  }, [progress]);

  const prev = useCallback(() => {
    setIndex((i) => Math.max(0, i - 1));
    progress.set(0);
  }, [progress]);

  useEffect(() => {
    if (phase !== 'reel' || paused) return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const v = progress.get() + (now - last) / SLIDE_MS;
      last = now;
      if (v >= 1) {
        next();
        return;
      }
      progress.set(v);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [phase, paused, index, next, progress]);

  useEffect(() => {
    if (phase !== 'end') return;
    const t = window.setTimeout(onClose, 2000);
    return () => clearTimeout(t);
  }, [phase, onClose]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') next();
      if (e.key === 'ArrowLeft') prev();
      if (e.key === ' ') {
        e.preventDefault();
        setPaused((p) => !p);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose, next, prev]);

  const slide = REEL_SLIDES[index];

  return (
    <motion.div
      className="fixed inset-0 z-[150] overflow-hidden bg-black"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, filter: 'blur(10px)' }}
      transition={{ duration: 0.55 }}
      role="dialog"
      aria-modal="true"
      aria-label="MCU Saga Highlight Reel"
    >
      {/* Zoom into Arc Reactor */}
      <motion.div
        aria-hidden
        className="absolute inset-0 flex items-center justify-center"
        initial={{ scale: 0.9, opacity: 1 }}
        animate={phase === 'zoom' ? { scale: [0.9, 1.15, 2.4], opacity: [0.9, 1, 0.1] } : { opacity: 0.16, scale: 1.3 }}
        transition={{ duration: 1.4, ease: EASE }}
      >
        <ArcReactor size={320} boosted />
      </motion.div>

      <div aria-hidden className="absolute inset-0 bg-[radial-gradient(60%_60%_at_50%_45%,rgba(229,19,43,0.22),transparent_72%)]" />

      {/* Progress bars */}
      {phase !== 'zoom' && (
        <div className="absolute inset-x-0 top-0 z-20 flex gap-1.5 px-4 pt-5 sm:px-10">
          {REEL_SLIDES.map((s, i) => (
            <div key={s.kicker} className="h-[3px] flex-1 overflow-hidden rounded bg-white/15">
              <motion.div
                className="h-full origin-left bg-stark-gold"
                style={{ scaleX: i === index && phase === 'reel' ? progress : i < index || phase === 'end' ? 1 : 0 }}
              />
            </div>
          ))}
        </div>
      )}

      {/* Slides */}
      <div className="relative z-10 flex h-full items-center justify-center px-6 text-center">
        <AnimatePresence mode="wait">
          {phase === 'reel' && (
            <motion.div
              key={index}
              className="max-w-4xl"
              initial={{ opacity: 0, scale: 1.05, filter: 'blur(12px)' }}
              animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
              exit={{ opacity: 0, scale: 0.96, filter: 'blur(10px)' }}
              transition={{ duration: 0.65, ease: EASE }}
            >
              <p className="mb-4 text-[11px] font-bold uppercase tracking-[0.46em] sm:text-xs" style={{ color: slide.accent }}>
                Chapter {String(index + 1).padStart(2, '0')} · {slide.kicker}
              </p>
              <h2 className="font-display leading-[0.88] text-bone" style={{ fontSize: 'clamp(2.8rem, 9.5vw, 7.8rem)' }}>
                {slide.title}
              </h2>
              <div className="mt-6 space-y-2">
                {slide.lines.map((l, i) => (
                  <motion.p
                    key={l}
                    className="text-base text-bone/85 sm:text-xl"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.25 + i * 0.14, duration: 0.55, ease: EASE }}
                  >
                    {l}
                  </motion.p>
                ))}
              </div>
              <div className="mt-7 flex flex-wrap justify-center gap-2">
                {slide.chips.map((c, i) => (
                  <motion.span
                    key={c}
                    className="glass rounded-full px-3.5 py-1.5 text-xs font-semibold tracking-wide text-bone"
                    initial={{ opacity: 0, scale: 0.85 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.45 + i * 0.06 }}
                  >
                    {c}
                  </motion.span>
                ))}
              </div>
            </motion.div>
          )}
          {phase === 'end' && (
            <motion.div
              key="end"
              initial={{ opacity: 0, letterSpacing: '0.5em' }}
              animate={{ opacity: 1, letterSpacing: '0.18em' }}
              transition={{ duration: 1, ease: EASE }}
            >
              <p className="font-display text-5xl text-stark-gold sm:text-7xl">THE SAGA AWAITS</p>
              <p className="mt-3 text-xs font-semibold tracking-[0.38em] text-mist">2008 — 2026</p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {phase === 'reel' && (
        <>
          <button type="button" aria-label="Previous slide" className="absolute inset-y-0 left-0 z-[5] w-1/4" onClick={prev} />
          <button type="button" aria-label="Next slide" data-cursor="play" className="absolute inset-y-0 right-0 z-[5] w-1/4" onClick={next} />
        </>
      )}

      <div className="absolute inset-x-0 bottom-0 z-20 flex items-center justify-between px-4 pb-6 sm:px-10 sm:pb-8">
        <div className="flex items-center gap-3">
          {phase === 'reel' && (
            <button
              type="button"
              onClick={() => setPaused((p) => !p)}
              aria-label={paused ? 'Resume' : 'Pause'}
              className="flex h-11 w-11 items-center justify-center rounded-full border border-white/25 text-bone transition hover:bg-white/10"
            >
              {paused ? '▶' : '❚❚'}
            </button>
          )}
          <span className="hidden text-[11px] tracking-[0.2em] text-smoke sm:block">SPACE · ← → · ESC</span>
        </div>
        <button
          type="button"
          onClick={onClose}
          data-cursor="close"
          className="rounded-full bg-bone px-5 py-2.5 text-xs font-bold tracking-[0.18em] text-ink transition hover:bg-white"
        >
          EXIT REEL
        </button>
      </div>
    </motion.div>
  );
}
