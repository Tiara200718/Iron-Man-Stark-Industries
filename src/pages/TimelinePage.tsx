import { useEffect, useMemo, useRef, useState } from 'react';
import { motion, useScroll, useSpring } from 'framer-motion';
import { Calendar, Columns, List, Sparkles } from 'lucide-react';
import { mcuTitles } from '../data/mcuTitles';
import type { MCUTitle, PhaseNumber, SagaName } from '../types/mcu';
import { EASE, SectionHeading } from '../components/fx';

export default function TimelinePage({ onOpenTitle }: { onOpenTitle: (t: MCUTitle) => void }) {
  const [mode, setMode] = useState<'release' | 'chronological'>('release');
  const [layout, setLayout] = useState<'vertical' | 'horizontal'>('vertical');
  const [phaseFilter, setPhaseFilter] = useState<PhaseNumber | 'all'>('all');
  const [sagaFilter, setSagaFilter] = useState<SagaName | 'all'>('all');
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    window.scrollTo(0, 0);
    document.title = 'MCU Interactive Timeline (2008–2026) | The Complete Saga';
  }, []);

  const { scrollYProgress } = useScroll({ target: containerRef, offset: ['start center', 'end end'] });
  const scaleY = useSpring(scrollYProgress, { stiffness: 140, damping: 24 });

  const sorted = useMemo(() => {
    return mcuTitles
      .filter((t) => (sagaFilter === 'all' ? true : t.saga === sagaFilter))
      .filter((t) => (phaseFilter === 'all' ? true : t.phase === phaseFilter))
      .slice()
      .sort((a, b) => (mode === 'release' ? a.releaseOrder - b.releaseOrder : a.chronologicalOrder - b.chronologicalOrder));
  }, [mode, phaseFilter, sagaFilter]);

  return (
    <div className="min-h-screen bg-ink pb-24 pt-28">
      <SectionHeading
        gold
        headingAs="h1"
        kicker="2008 — 2026 · Dual Viewing Modes"
        title="MCU Interactive Timeline"
        aside={
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex rounded-full border border-white/15 bg-ink-2 p-1 text-xs" role="group" aria-label="Timeline ordering mode">
              <button
                type="button"
                onClick={() => setMode('release')}
                className={`rounded-full px-4 py-1.5 font-semibold transition ${
                  mode === 'release' ? 'bg-crimson text-white' : 'text-mist hover:text-bone'
                }`}
              >
                Release Order
              </button>
              <button
                type="button"
                onClick={() => setMode('chronological')}
                className={`rounded-full px-4 py-1.5 font-semibold transition ${
                  mode === 'chronological' ? 'bg-stark-gold text-ink' : 'text-mist hover:text-bone'
                }`}
              >
                Chronological Story Order
              </button>
            </div>

            <div className="flex rounded-full border border-white/15 bg-ink-2 p-1 text-xs" role="group" aria-label="Timeline layout">
              <button
                type="button"
                onClick={() => setLayout('vertical')}
                aria-label="Vertical timeline"
                className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 font-semibold transition ${
                  layout === 'vertical' ? 'bg-white/15 text-bone' : 'text-mist hover:text-bone'
                }`}
              >
                <List className="h-3.5 w-3.5" /> Vertical
              </button>
              <button
                type="button"
                onClick={() => setLayout('horizontal')}
                aria-label="Horizontal timeline"
                className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 font-semibold transition ${
                  layout === 'horizontal' ? 'bg-white/15 text-bone' : 'text-mist hover:text-bone'
                }`}
              >
                <Columns className="h-3.5 w-3.5" /> Horizontal
              </button>
            </div>
          </div>
        }
      />

      {/* Mode Explanation + Phase Filter */}
      <div className="gutter mb-10 space-y-4">
        <div className="glass-gold flex flex-wrap items-center justify-between gap-3 rounded-xl px-5 py-3.5 text-xs sm:text-sm">
          <span className="font-semibold text-bone">
            Active Mode:{' '}
            <strong className="text-stark-gold">
              {mode === 'release' ? 'Official Theatrical & Disney+ Release Order (2008–2026)' : 'In-Universe Chronological Story Order (1943–2026)'}
            </strong>
          </span>
          <span className="text-mist">{sorted.length} milestones mapped</span>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            {(['all', 1, 2, 3, 4, 5, 6] as const).map((p) => (
              <button
                key={String(p)}
                type="button"
                onClick={() => setPhaseFilter(p)}
                className={`rounded-full border px-3.5 py-1.5 text-xs font-bold uppercase tracking-[0.18em] transition ${
                  phaseFilter === p
                    ? 'border-stark-gold bg-stark-gold text-ink'
                    : 'border-white/15 bg-ink-2 text-mist hover:text-bone'
                }`}
              >
                {p === 'all' ? 'All Phases' : `Phase ${p}`}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap gap-2">
            {(['all', 'The Infinity Saga', 'The Multiverse Saga'] as const).map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setSagaFilter(s)}
                className={`rounded-full border px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-[0.14em] transition ${
                  sagaFilter === s
                    ? s === 'The Multiverse Saga'
                      ? 'border-cosmic bg-cosmic/20 text-bone'
                      : 'border-crimson-2 bg-crimson/20 text-bone'
                    : 'border-white/15 bg-ink-2 text-mist hover:text-bone'
                }`}
              >
                {s === 'all' ? 'All Sagas' : s.replace('The ', '')}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Horizontal View */}
      {layout === 'horizontal' ? (
        <div className="rail gutter flex snap-x snap-mandatory gap-5 overflow-x-auto pb-8 pt-4">
          {sorted.map((item, idx) => (
            <motion.button
              key={item.id}
              type="button"
              onClick={() => onOpenTitle(item)}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.45, delay: Math.min(idx, 5) * 0.04, ease: EASE }}
              className={`group relative flex w-[280px] shrink-0 snap-start flex-col justify-between rounded-2xl border p-5 text-left transition hover:-translate-y-1 ${
                item.isAvengersCrossover
                  ? 'border-stark-gold/55 bg-gradient-to-b from-crimson/20 to-ink-2'
                  : 'border-white/12 bg-ink-2 hover:border-white/35'
              }`}
            >
              <div>
                <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-[0.22em]">
                  <span className="text-crimson-2">Phase {item.phase}</span>
                  <span className="text-stark-gold">
                    #{mode === 'release' ? item.releaseOrder : item.chronologicalOrder}
                  </span>
                </div>
                <p className="mt-2 font-display text-3xl text-bone">{item.year}</p>
                <h3 className="mt-1 font-display text-2xl leading-tight tracking-wide text-bone group-hover:text-stark-gold">
                  {item.title}
                </h3>
                <p className="mt-2 line-clamp-3 text-xs leading-relaxed text-mist">{item.overview}</p>
              </div>
              <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-3 text-[11px] text-mist">
                <span>{item.type}</span>
                {item.isAvengersCrossover && (
                  <span className="inline-flex items-center gap-1 font-bold text-stark-gold">
                    <Sparkles className="h-3 w-3" /> Crossover
                  </span>
                )}
              </div>
            </motion.button>
          ))}
        </div>
      ) : (
        /* Vertical Animated Progression Timeline */
        <div ref={containerRef} className="gutter relative max-w-5xl">
          <div aria-hidden className="absolute bottom-0 left-7 top-0 w-[2px] bg-white/10 sm:left-10" />
          <motion.div
            aria-hidden
            style={{ scaleY }}
            className="absolute bottom-0 left-7 top-0 w-[2px] origin-top bg-gradient-to-b from-stark-gold via-crimson to-doom sm:left-10"
          />

          <div className="space-y-6">
            {sorted.map((item, idx) => {
              const prev = idx > 0 ? sorted[idx - 1] : null;
              const showPhaseBanner = !prev || prev.phase !== item.phase;
              return (
                <div key={item.id}>
                  {showPhaseBanner && (
                    <div className="relative mb-4 ml-12 sm:ml-16">
                      <span className="inline-flex items-center gap-2 rounded-full border border-stark-gold/40 bg-ink-2 px-4 py-1 text-[11px] font-bold uppercase tracking-[0.28em] text-stark-gold">
                        Phase {item.phase} · {item.saga}
                      </span>
                    </div>
                  )}

                  <motion.div
                    initial={{ opacity: 0, x: -16 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true, margin: '0px 0px -40px 0px' }}
                    transition={{ duration: 0.5, ease: EASE }}
                    className="relative pl-12 sm:pl-16"
                  >
                    {/* Node dot */}
                    <span
                      aria-hidden
                      className={`absolute left-[11px] top-6 h-4 w-4 rounded-full border-2 sm:left-[23px] ${
                        item.isAvengersCrossover
                          ? 'border-stark-gold bg-crimson shadow-[0_0_16px_#f5c451]'
                          : 'border-white/50 bg-ink'
                      }`}
                    />

                    <button
                      type="button"
                      onClick={() => onOpenTitle(item)}
                      className={`group w-full rounded-2xl border p-5 text-left transition hover:border-stark-gold/60 sm:p-6 ${
                        item.isAvengersCrossover
                          ? 'border-stark-gold/40 bg-gradient-to-r from-crimson/15 via-ink-2 to-ink-2'
                          : 'border-white/10 bg-ink-2/90'
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2 text-xs">
                          <span className="font-mono font-bold text-stark-gold">
                            #{String(mode === 'release' ? item.releaseOrder : item.chronologicalOrder).padStart(2, '0')}
                          </span>
                          <span className="inline-flex items-center gap-1 text-mist">
                            <Calendar className="h-3.5 w-3.5 text-crimson-2" /> {item.releaseDate}
                          </span>
                          <span className="rounded bg-white/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-bone">
                            {item.type}
                          </span>
                          {item.isAvengersCrossover && (
                            <span className="inline-flex items-center gap-1 rounded bg-crimson px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
                              <Sparkles className="h-2.5 w-2.5" /> Avengers Crossover
                            </span>
                          )}
                        </div>
                        <span className="text-xs font-semibold text-stark-gold opacity-0 transition group-hover:opacity-100">
                          Inspect Chapter →
                        </span>
                      </div>

                      <h3 className="mt-2 font-display text-3xl tracking-wide text-bone transition group-hover:text-stark-gold sm:text-4xl">
                        {item.title}
                      </h3>
                      <p className="mt-1.5 text-sm leading-relaxed text-mist">{item.overview}</p>
                    </button>
                  </motion.div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
