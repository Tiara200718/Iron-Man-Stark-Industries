import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Volume2, VolumeX, Play, RotateCcw } from 'lucide-react';
import { useReducedMotionPref } from '../hooks/useMedia';
import { audioEngine } from '../utils/audioEngine';
import { ArcReactor, EASE, Magnetic, Particles } from './fx';

const TIMELINE = [
  { at: 350, beat: 1 }, // Darkness + subtle ambient pulse
  { at: 1350, beat: 2 }, // Arc Reactor core ignites
  { at: 2650, beat: 3 }, // Energy builds & metallic rings reveal
  { at: 4050, beat: 4 }, // Project identity reveals
  { at: 5050, beat: 5 }, // Enter button ready
];

export default function OpeningSequence({
  onDone,
  muted,
  onToggleMute,
}: {
  onDone: () => void;
  muted: boolean;
  onToggleMute: () => void;
}) {
  const reduced = useReducedMotionPref();
  const [beat, setBeat] = useState(reduced ? 5 : 0);

  useEffect(() => {
    if (reduced) return;
    const timers = TIMELINE.map(({ at, beat: b }) => window.setTimeout(() => setBeat(b), at));
    return () => timers.forEach(clearTimeout);
  }, [reduced]);

  useEffect(() => {
    if (beat === 2 && !muted) {
      audioEngine.playArcPulse();
    }
    if (beat === 4 && !muted) {
      audioEngine.playOpeningFanfare();
    }
  }, [beat, muted]);

  const handleToggleSound = () => {
    onToggleMute();
    if (muted) {
      // Just turned sound ON
      window.setTimeout(() => audioEngine.playOpeningFanfare(), 40);
    } else {
      audioEngine.stopAll();
    }
  };

  const handleFinish = () => {
    if (!muted) audioEngine.playArcPulse();
    onDone();
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') handleFinish();
      if (e.key === 'Enter' && beat >= 4) handleFinish();
      if (e.key.toLowerCase() === 'm') handleToggleSound();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const handleReplay = () => {
    if (reduced) return;
    setBeat(0);
    TIMELINE.forEach(({ at, beat: b }) => window.setTimeout(() => setBeat(b), at));
  };

  return (
    <motion.div
      className="fixed inset-0 z-[120] overflow-hidden bg-black select-none"
      exit={{ opacity: 0, scale: 1.04, filter: 'blur(14px)' }}
      transition={{ duration: 0.9, ease: EASE }}
      role="dialog"
      aria-modal="true"
      aria-label="Iron Man & MCU Cinematic Opening Sequence"
    >
      {/* Letterbox bars */}
      <motion.div
        className="absolute inset-x-0 top-0 z-30 h-[6.5vh] bg-black"
        initial={{ y: 0 }}
        animate={{ y: beat >= 5 ? '-100%' : 0 }}
        transition={{ duration: 1.1, ease: EASE }}
      />
      <motion.div
        className="absolute inset-x-0 bottom-0 z-30 h-[6.5vh] bg-black"
        initial={{ y: 0 }}
        animate={{ y: beat >= 5 ? '100%' : 0 }}
        transition={{ duration: 1.1, ease: EASE }}
      />

      {/* Atmospheric background lighting */}
      <motion.div
        aria-hidden
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(58% 52% at 50% 50%, rgba(125,211,252,0.16), rgba(229,19,43,0.16) 44%, rgba(245,196,81,0.06) 66%, transparent 82%)',
        }}
        initial={{ opacity: 0 }}
        animate={{ opacity: beat >= 2 ? (beat >= 4 ? 0.95 : 0.65) : 0.12 }}
        transition={{ duration: 1.4 }}
      />

      {beat >= 2 && <Particles count={36} color={beat >= 4 ? '245,196,81' : '125,211,252'} />}

      {/* Top Controls: Mute (Default OFF), Replay, Skip */}
      <div className="absolute inset-x-0 top-[max(1rem,7vh)] z-40 flex items-center justify-between px-4 sm:px-8">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleToggleSound}
            className="glass flex items-center gap-2 rounded-full px-4 py-2 text-[11px] font-semibold tracking-[0.2em] text-bone transition hover:border-stark-gold/60"
          >
            {!muted ? <Volume2 className="h-3.5 w-3.5 text-stark-gold" /> : <VolumeX className="h-3.5 w-3.5 text-mist" />}
            <span>{!muted ? 'AUDIO ON' : 'AUDIO OFF'}</span>
          </button>
          {beat >= 5 && !reduced && (
            <button
              type="button"
              onClick={handleReplay}
              className="hidden items-center gap-1.5 rounded-full border border-white/15 bg-black/50 px-3.5 py-2 text-[11px] font-semibold tracking-[0.18em] text-mist backdrop-blur transition hover:border-white/40 hover:text-bone sm:inline-flex"
            >
              <RotateCcw className="h-3 w-3" /> REPLAY
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={handleFinish}
          className="rounded-full border border-white/25 bg-black/50 px-4 py-2 font-sans text-[11px] font-semibold tracking-[0.22em] text-mist backdrop-blur transition hover:border-stark-gold hover:text-bone"
        >
          SKIP INTRO
        </button>
      </div>

      {/* Beat 1: Subtle darkness ambient cue */}
      <AnimatePresence>
        {beat === 1 && (
          <motion.div
            key="beat-1"
            className="absolute inset-0 flex flex-col items-center justify-center px-6 text-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, filter: 'blur(8px)' }}
            transition={{ duration: 0.6 }}
          >
            <motion.p
              className="font-sans text-[11px] font-semibold uppercase text-silver/80 sm:text-xs"
              initial={{ letterSpacing: '0.2em', opacity: 0 }}
              animate={{ letterSpacing: '0.58em', opacity: 1 }}
              transition={{ duration: 1.0, ease: EASE }}
            >
              STARK INDUSTRIES · ARCHIVE PROTOCOL
            </motion.p>
          </motion.div>
        )}

        {/* Beat 2 & 3: Arc Reactor Core Appears → Energy Builds → Metallic Reveal */}
        {(beat === 2 || beat === 3) && (
          <motion.div
            key="beat-reactor"
            className="absolute inset-0 flex flex-col items-center justify-center px-6 text-center"
            initial={{ opacity: 0, scale: 0.78 }}
            animate={{ opacity: 1, scale: beat === 3 ? 1.08 : 0.96 }}
            exit={{ opacity: 0, scale: 1.22, filter: 'blur(14px)' }}
            transition={{ duration: 0.9, ease: EASE }}
          >
            <div className="relative flex items-center justify-center">
              <ArcReactor size={beat === 3 ? 250 : 190} boosted={beat === 3} variant={beat === 3 ? 'mk85' : 'mk6'} />
              {beat === 3 && (
                <motion.div
                  aria-hidden
                  initial={{ scale: 0.6, opacity: 0.8 }}
                  animate={{ scale: 2.1, opacity: 0 }}
                  transition={{ duration: 1.1, ease: 'easeOut' }}
                  className="pointer-events-none absolute h-40 w-40 rounded-full border border-arc"
                />
              )}
            </div>

            <motion.p
              key={beat === 2 ? 'ign' : 'sync'}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="mt-8 font-mono text-[11px] uppercase tracking-[0.42em] text-arc"
            >
              {beat === 2 ? 'ARC CORE IGNITION · INITIALIZING' : 'PROOF THAT TONY STARK HAS A HEART'}
            </motion.p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Beat 4 & 5: Project Identity Reveals + Enter */}
      {beat >= 4 && (
        <div className="relative z-10 flex h-full flex-col items-center justify-center px-6 text-center">
          <motion.div
            aria-hidden
            initial={{ opacity: 0, scale: 0.75 }}
            animate={{ opacity: 0.28, scale: 1 }}
            transition={{ duration: 1.4, ease: EASE }}
            className="pointer-events-none absolute"
          >
            <ArcReactor size={420} variant="mk6" />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: EASE }}
            className="relative z-10 mb-5 inline-flex items-center gap-3 rounded-full border border-stark-gold/35 bg-black/50 px-5 py-1.5 backdrop-blur"
          >
            <span className="h-2 w-2 rounded-full bg-arc shadow-[0_0_12px_#7dd3fc]" />
            <span className="text-[11px] font-bold uppercase tracking-[0.36em] text-stark-gold">2008 — 2026 · PHASES 1 TO 6</span>
          </motion.div>

          <motion.h1
            className="relative z-10 font-display leading-[0.84] tracking-[0.03em] text-bone drop-shadow-[0_12px_45px_rgba(0,0,0,0.9)]"
            style={{ fontSize: 'clamp(3.3rem, 12vw, 9rem)' }}
            initial={{ opacity: 0, scale: 1.12, filter: 'blur(14px)' }}
            animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
            transition={{ duration: 1.0, ease: EASE }}
          >
            <span className="shimmer-text">IRON MAN</span>
            <br />
            <span className="text-bone">&amp; THE MCU LEGACY</span>
          </motion.h1>

          <motion.p
            className="relative z-10 mt-4 font-serif text-lg italic text-silver sm:text-2xl"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25, duration: 0.8 }}
          >
            “One man. One armor. An infinite legacy.”
          </motion.p>

          {beat === 4 && (
            <div className="relative z-10 mt-8 flex items-center gap-3 text-[11px] tracking-[0.3em] text-mist">
              <span className="h-3 w-3 animate-spin rounded-full border-2 border-arc border-t-transparent" />
              CALIBRATING ARCHIVE...
            </div>
          )}

          {beat >= 5 && (
            <motion.div
              className="relative z-10 mt-9 flex flex-wrap items-center justify-center gap-4"
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, ease: EASE }}
            >
              <Magnetic>
                <button
                  type="button"
                  data-cursor="play"
                  onClick={handleFinish}
                  className="group flex items-center gap-3 rounded-full bg-gradient-to-r from-bone via-white to-stark-gold px-9 py-4 font-sans text-sm font-extrabold tracking-[0.16em] text-ink shadow-[0_0_50px_rgba(245,196,81,0.35)] transition hover:scale-[1.02]"
                >
                  <Play className="h-4 w-4 fill-ink transition-transform group-hover:scale-110" />
                  ENTER THE UNIVERSE
                </button>
              </Magnetic>
            </motion.div>
          )}
        </div>
      )}
    </motion.div>
  );
}
