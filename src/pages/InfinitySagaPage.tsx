import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Gem, Sparkles } from 'lucide-react';
import { infinityStones } from '../data/infinityStones';
import { getTitleById, mcuTitles } from '../data/mcuTitles';
import type { MCUTitle } from '../types/mcu';
import { audioEngine } from '../utils/audioEngine';
import { EASE, Particles, RevealText } from '../components/fx';
import MovieCard from '../components/MovieCard';

export default function InfinitySagaPage({
  onOpenTitle,
  isInWatchlist,
  onToggleWatchlist,
}: {
  onOpenTitle: (t: MCUTitle) => void;
  isInWatchlist: (id: string) => boolean;
  onToggleWatchlist: (id: string) => void;
}) {
  const [activeStoneId, setActiveStoneId] = useState(infinityStones[0].id);
  const [phaseView, setPhaseView] = useState<1 | 2 | 3>(1);

  useEffect(() => {
    window.scrollTo(0, 0);
    document.title = 'The Infinity Saga & Stones (Phases 1–3) | MCU Legacy';
  }, []);

  const stone = infinityStones.find((s) => s.id === activeStoneId) ?? infinityStones[0];
  const phaseTitles = mcuTitles.filter((t) => t.saga === 'The Infinity Saga' && t.phase === phaseView);

  const selectStone = (id: string) => {
    setActiveStoneId(id);
    audioEngine.playArcPulse();
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#05040b] pb-24">
      {/* Cosmic dynamic glow matching selected Infinity Stone */}
      <div
        aria-hidden
        className="pointer-events-none fixed inset-0 transition-all duration-1000"
        style={{
          background: `radial-gradient(65% 55% at 50% 18%, ${stone.glow.replace('0.55', '0.2')}, rgba(13,10,28,0.4) 55%, transparent 82%)`,
        }}
      />
      <Particles count={52} color="245,196,81" />

      {/* Cosmic Header */}
      <section className="relative overflow-hidden pb-16 pt-32">
        <div className="gutter relative z-10 grid items-center gap-10 lg:grid-cols-[1.1fr_0.9fr]">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full border border-stark-gold/40 bg-stark-gold/10 px-4 py-1 text-[10px] font-bold uppercase tracking-[0.3em] text-stark-gold">
              <Sparkles className="h-3.5 w-3.5" /> Phases One, Two &amp; Three · 2008–2019
            </p>
            <RevealText
              as="h1"
              text="THE INFINITY SAGA"
              className="mt-4 font-display text-[clamp(3.3rem,8.5vw,7.4rem)] leading-[0.84] tracking-wide text-bone"
            />
            <p className="mt-4 max-w-xl font-serif text-xl italic text-bone/85 sm:text-2xl">
              Six cosmic singularities. Twenty-three interconnected films. One unforgettable finale.
            </p>
          </div>

          <div className="relative mx-auto w-full max-w-lg overflow-hidden rounded-3xl border border-white/15 shadow-2xl">
            <img src="/assets/gauntlet.jpg" alt="Infinity Gauntlet visual" className="aspect-[3/2] w-full object-cover" />
            <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
            <span className="absolute bottom-4 left-5 font-mono text-[10px] font-bold uppercase tracking-[0.28em] text-stark-gold">
              Six Singularities · One Destiny
            </span>
          </div>
        </div>
      </section>

      {/* Interactive Infinity Stones Collection */}
      <section className="gutter relative z-10 py-10">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.32em] text-stark-gold">Interactive Archive</p>
            <h2 className="mt-1 font-display text-4xl tracking-wide text-bone sm:text-5xl">The Six Infinity Stones</h2>
          </div>
          <span className="font-mono text-[11px] text-mist">Select any stone to inspect lore &amp; appearances</span>
        </div>

        {/* Stone Selector Orbs */}
        <div className="mb-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {infinityStones.map((s) => {
            const active = s.id === stone.id;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => selectStone(s.id)}
                className={`group relative flex flex-col items-center gap-3 rounded-2xl border p-5 transition hover:-translate-y-1 ${
                  active ? 'bg-white/[0.06]' : 'border-white/10 bg-ink-2/70 hover:border-white/30'
                }`}
                style={{
                  borderColor: active ? s.color : undefined,
                  boxShadow: active ? `0 0 36px ${s.glow.replace('0.55', '0.35')}` : undefined,
                }}
              >
                <motion.span
                  className="flex h-12 w-12 items-center justify-center rounded-full"
                  style={{
                    background: `radial-gradient(circle, #ffffff 0%, ${s.color} 45%, transparent 78%)`,
                    boxShadow: `0 0 24px ${s.glow}`,
                  }}
                  animate={active ? { scale: [1, 1.14, 1] } : undefined}
                  transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
                >
                  <Gem className="h-5 w-5 text-white drop-shadow" />
                </motion.span>
                <span className="font-display text-xl tracking-wide text-bone">{s.name.replace(' Stone', '')}</span>
              </button>
            );
          })}
        </div>

        {/* Active Stone Detail Panel */}
        <AnimatePresence mode="wait">
          <motion.div
            key={stone.id}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.45, ease: EASE }}
            className="rounded-3xl border bg-[#0b0916]/85 p-7 backdrop-blur-xl sm:p-10"
            style={{
              borderColor: `${stone.color}66`,
              boxShadow: `0 24px 80px -24px ${stone.glow}`,
            }}
          >
            <div className="grid gap-8 lg:grid-cols-[1.2fr_0.8fr]">
              <div>
                <p className="font-mono text-xs font-bold uppercase tracking-[0.28em]" style={{ color: stone.color }}>
                  {stone.aspect} · Container: {stone.container}
                </p>
                <h3 className="mt-2 font-display text-5xl tracking-wide text-bone sm:text-6xl">{stone.name}</h3>
                <p className="mt-4 text-sm leading-relaxed text-bone/85 sm:text-base">{stone.lore}</p>
                <p className="mt-4 text-sm leading-relaxed text-mist">
                  <strong className="text-bone">Saga Significance:</strong> {stone.significance}
                </p>
              </div>

              <div className="space-y-5">
                <div>
                  <p className="mb-2 font-mono text-[10px] font-bold uppercase tracking-[0.24em] text-mist">
                    First Appearance
                  </p>
                  <p className="text-sm font-semibold text-bone">{stone.firstAppearance}</p>
                </div>

                <div>
                  <p className="mb-2 font-mono text-[10px] font-bold uppercase tracking-[0.24em] text-mist">
                    Key Holders &amp; Vessels
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {stone.keyHolders.map((h) => (
                      <span key={h} className="rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs text-bone">
                        {h}
                      </span>
                    ))}
                  </div>
                </div>

                <div>
                  <p className="mb-2 font-mono text-[10px] font-bold uppercase tracking-[0.24em] text-mist">
                    Related Appearances
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {stone.titleIds.map((id) => {
                      const t = getTitleById(id);
                      if (!t) return null;
                      return (
                        <button
                          key={id}
                          type="button"
                          onClick={() => onOpenTitle(t)}
                          className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-black/50 px-3 py-1 text-xs font-medium text-bone transition hover:border-stark-gold hover:text-stark-gold"
                        >
                          {t.title} <ArrowRight className="h-3 w-3" />
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </section>

      {/* Infinity Saga Phase Browser */}
      <section className="gutter relative z-10 mt-16">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <h2 className="font-display text-4xl tracking-wide text-bone sm:text-5xl">Infinity Saga Chapters</h2>
          <div className="flex gap-2">
            {([1, 2, 3] as const).map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setPhaseView(p)}
                className={`rounded-full border px-5 py-2 text-xs font-bold uppercase tracking-[0.18em] transition ${
                  phaseView === p
                    ? 'border-stark-gold bg-stark-gold text-ink'
                    : 'border-white/15 bg-ink-2 text-mist hover:text-bone'
                }`}
              >
                Phase {p}
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {phaseTitles.map((item, idx) => (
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
      </section>
    </div>
  );
}
