import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Orbit, Sparkles } from 'lucide-react';
import { mcuTitles } from '../data/mcuTitles';
import type { MCUTitle } from '../types/mcu';
import { audioEngine } from '../utils/audioEngine';
import { EASE, Particles, RevealText } from '../components/fx';
import MovieCard from '../components/MovieCard';

const FICTIONAL_REALITIES = [
  {
    code: 'EARTH-616',
    name: 'The Sacred Timeline',
    status: 'Primary Continuity',
    color: '#7dd3fc',
    desc: 'Home to Tony Stark, the Avengers, Wakanda, Kamar-Taj, and the entire core Infinity Saga archive.',
  },
  {
    code: 'EARTH-838',
    name: 'Illuminati Reality',
    status: 'Incursion Observed',
    color: '#a855f7',
    desc: 'An alternate world glimpsed in Multiverse of Madness featuring its own assembly of protectors.',
  },
  {
    code: 'EARTH-828',
    name: 'Retro-Futuristic Frontier',
    status: 'Phase 6 Anchor',
    color: '#38bdf8',
    desc: 'The 1960s-inspired world introducing Marvel’s First Family in The Fantastic Four: First Steps.',
  },
  {
    code: 'THE VOID',
    name: 'End of Time',
    status: 'TVA Anomaly',
    color: '#2dd4bf',
    desc: 'The pruned graveyard of timelines and gateway leading toward the multiversal convergence of Doomsday.',
  },
];

export default function MultiversePage({
  onOpenTitle,
  isInWatchlist,
  onToggleWatchlist,
}: {
  onOpenTitle: (t: MCUTitle) => void;
  isInWatchlist: (id: string) => boolean;
  onToggleWatchlist: (id: string) => void;
}) {
  const [phaseView, setPhaseView] = useState<4 | 5 | 6>(4);
  const [activeReality, setActiveReality] = useState(0);

  useEffect(() => {
    window.scrollTo(0, 0);
    document.title = 'The Multiverse Saga (Phases 4–6) | MCU Legacy';
  }, []);

  const phaseTitles = mcuTitles.filter((t) => t.saga === 'The Multiverse Saga' && t.phase === phaseView);
  const reality = FICTIONAL_REALITIES[activeReality];

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#06040e] pb-24">
      {/* Cosmic purple, blue & emerald portal backdrop */}
      <div
        aria-hidden
        className="pointer-events-none fixed inset-0 bg-[radial-gradient(60%_55%_at_25%_20%,rgba(168,85,247,0.18),transparent_70%),radial-gradient(55%_50%_at_80%_75%,rgba(45,212,191,0.16),transparent_70%),radial-gradient(45%_45%_at_55%_45%,rgba(56,189,248,0.08),transparent_70%)]"
      />
      <Particles count={56} color="168,85,247" />

      {/* Portal Header */}
      <section className="relative overflow-hidden pb-16 pt-32">
        <div className="gutter relative z-10 grid items-center gap-12 lg:grid-cols-[1.15fr_0.85fr]">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full border border-cosmic/45 bg-cosmic/10 px-4 py-1 text-[10px] font-bold uppercase tracking-[0.3em] text-cosmic">
              <Orbit className="h-3.5 w-3.5" /> Phases Four, Five &amp; Six · 2021–2026
            </p>
            <RevealText
              as="h1"
              text="THE MULTIVERSE SAGA"
              className="mt-4 font-display text-[clamp(3.3rem,8.4vw,7.2rem)] leading-[0.84] tracking-wide text-bone"
            />
            <p className="mt-4 max-w-xl font-serif text-xl italic text-silver sm:text-2xl">
              Branching realities, fractured timelines, and the looming collision of Avengers: Doomsday.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                to="/doomsday"
                className="inline-flex min-h-11 items-center gap-2 rounded-full bg-gradient-to-r from-cosmic via-arc to-doom px-6 text-xs font-extrabold uppercase tracking-[0.16em] text-ink transition hover:brightness-110"
              >
                Enter Doomsday Finale <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          {/* Animated Dimensional Portal Visualization (Original Vector SVG) */}
          <div className="relative mx-auto flex aspect-square w-full max-w-[360px] items-center justify-center">
            {[0, 1, 2, 3].map((ring) => (
              <motion.div
                key={ring}
                aria-hidden
                className="absolute rounded-full border"
                style={{
                  width: `${94 - ring * 18}%`,
                  height: `${94 - ring * 18}%`,
                  borderColor: ring % 2 === 0 ? reality.color : '#a855f7',
                  borderStyle: ring % 2 === 0 ? 'solid' : 'dashed',
                  opacity: 0.35 + ring * 0.14,
                  boxShadow: `0 0 36px ${reality.color}33`,
                }}
                animate={{ rotate: ring % 2 === 0 ? 360 : -360, scale: [0.98, 1.03, 0.98] }}
                transition={{
                  rotate: { duration: 22 - ring * 3, repeat: Infinity, ease: 'linear' },
                  scale: { duration: 4 + ring, repeat: Infinity, ease: 'easeInOut' },
                }}
              />
            ))}
            <div className="relative z-10 text-center">
              <p className="font-mono text-[10px] font-bold uppercase tracking-[0.3em]" style={{ color: reality.color }}>
                {reality.code}
              </p>
              <p className="mt-1 font-display text-3xl text-bone">{reality.name}</p>
              <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.2em] text-mist">
                {reality.status}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Multiverse Branch Explorer (Clearly Labeled Fictional Visualization) */}
      <section className="gutter relative z-10 py-8">
        <div className="glass-cosmic rounded-3xl p-6 sm:p-9">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.28em] text-cosmic">
                Fictional Multiverse Visualization · Interactive Diagram
              </p>
              <h2 className="mt-1 font-display text-3xl text-bone sm:text-4xl">Explore Branching Realities</h2>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-black/40 px-3 py-1 font-mono text-[10px] text-silver">
              <Sparkles className="h-3 w-3 text-doom" /> Conceptual Archive Map
            </span>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {FICTIONAL_REALITIES.map((r, i) => {
              const active = i === activeReality;
              return (
                <motion.button
                  key={r.code}
                  type="button"
                  onClick={() => {
                    setActiveReality(i);
                    audioEngine.playUiTick();
                  }}
                  whileHover={{ y: -3 }}
                  transition={{ duration: 0.25, ease: EASE }}
                  className={`rounded-2xl border p-5 text-left transition ${
                    active ? 'bg-white/[0.07]' : 'border-white/10 bg-black/40 hover:border-white/25'
                  }`}
                  style={{ borderColor: active ? r.color : undefined }}
                >
                  <p className="font-mono text-xs font-bold tracking-[0.2em]" style={{ color: r.color }}>
                    {r.code}
                  </p>
                  <p className="mt-1 font-display text-2xl text-bone">{r.name}</p>
                  <p className="mt-2 text-xs leading-relaxed text-mist">{r.desc}</p>
                </motion.button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Multiverse Saga Phase Browser */}
      <section className="gutter relative z-10 mt-14">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <h2 className="font-display text-4xl tracking-wide text-bone sm:text-5xl">Multiverse Releases</h2>
          <div className="flex gap-2">
            {([4, 5, 6] as const).map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setPhaseView(p)}
                className={`rounded-full border px-5 py-2 text-xs font-bold uppercase tracking-[0.18em] transition ${
                  phaseView === p
                    ? 'border-doom bg-doom text-ink'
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
