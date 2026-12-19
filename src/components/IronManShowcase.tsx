import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Cpu, Play, ShieldAlert, Zap } from 'lucide-react';
import { getTitleById } from '../data/mcuTitles';
import type { MCUTitle } from '../types/mcu';
import { audioEngine } from '../utils/audioEngine';
import { ArcReactor, EASE, Magnetic, SectionHeading } from './fx';

const STARK_TRILOGY_IDS = ['iron-man', 'iron-man-2', 'the-avengers', 'iron-man-3'];

const MARK_SPECS = [
  { mark: 'MARK I', year: '2008', location: 'Afghan Cave', power: 'Palladium Core (3 GJ/s)', note: 'Crude iron armor forged with Ho Yinsen to escape the Ten Rings.' },
  { mark: 'MARK III', year: '2008', location: 'Stark Mansion', power: 'Gold-Titanium Alloy', note: 'Iconic hot-rod crimson & gold armor with flight stabilizers and repulsors.' },
  { mark: 'MARK VI', year: '2010–12', location: 'Stark Expo / NY', power: 'New Clean Element', note: 'Triangular vibranium-synthesized core powering the Battle of New York.' },
  { mark: 'MARK LXXXV', year: '2019', location: 'Avengers Compound', power: 'Nanotech Housing', note: 'Final armor engineered to channel all six Infinity Stones.' },
];

export default function IronManShowcase({
  onOpenTitle,
  onWatchTrailer,
  standalone = false,
}: {
  onOpenTitle: (t: MCUTitle) => void;
  onWatchTrailer: (t: MCUTitle) => void;
  standalone?: boolean;
}) {
  const ironMan = getTitleById('iron-man')!;
  const trilogy = STARK_TRILOGY_IDS.map((id) => getTitleById(id)).filter((t): t is MCUTitle => Boolean(t));
  const [activeMark, setActiveMark] = useState(1);
  const [overdrive, setOverdrive] = useState(false);

  const selectMark = (idx: number) => {
    setActiveMark(idx);
    setOverdrive(true);
    audioEngine.playArcPulse();
    window.setTimeout(() => setOverdrive(false), 900);
  };

  return (
    <section id="iron-man-genesis" className={`relative overflow-hidden ${standalone ? 'pb-20 pt-28' : 'py-16 sm:py-24'}`}>
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_50%_at_20%_30%,rgba(229,19,43,0.14),transparent_70%),radial-gradient(50%_50%_at_80%_70%,rgba(245,196,81,0.1),transparent_70%)]"
      />

      <SectionHeading
        gold
        headingAs={standalone ? 'h1' : 'h2'}
        kicker="Flagship Origin · May 2, 2008"
        title="Iron Man — Where the MCU Began"
        aside={
          !standalone && (
            <Link
              to="/iron-man"
              className="inline-flex items-center gap-2 rounded-full border border-stark-gold/40 px-4 py-2 text-xs font-bold uppercase tracking-[0.2em] text-stark-gold transition hover:bg-stark-gold hover:text-ink"
            >
              Full Stark Dossier <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          )
        }
      />

      <div className="gutter grid gap-8 lg:grid-cols-[1.05fr_1fr] lg:items-center">
        {/* Cinematic Poster + Interactive Arc Reactor Overlay */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.75, ease: EASE }}
          className="relative overflow-hidden rounded-2xl border border-stark-gold/30 bg-ink-2 shadow-[0_30px_90px_rgba(229,19,43,0.22)]"
        >
          <div className="relative aspect-[16/11] overflow-hidden sm:aspect-[16/10]">
            <img
              src="/assets/mark-1.jpg"
              alt="Iron Man Mark I Prototype"
              loading="lazy"
              className="h-full w-full object-cover object-center opacity-70 transition-transform duration-[1.2s] hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-ink-2 via-ink-2/45 to-ink/30" />

            {/* Live Interactive Arc Reactor */}
            <div className="absolute right-4 top-4 sm:right-8 sm:top-8">
              <ArcReactor size={116} boosted={overdrive} variant="mk6" onClick={() => selectMark((activeMark + 1) % MARK_SPECS.length)} />
            </div>

            <div className="absolute inset-x-0 bottom-0 p-6 sm:p-8">
              <div className="mb-2 flex flex-wrap items-center gap-2 text-[10px] font-bold uppercase tracking-[0.28em]">
                <span className="rounded bg-crimson px-2.5 py-0.5 text-white">PHASE 1 OPENER</span>
                <span className="text-stark-gold">DIRECTED BY {ironMan.director.toUpperCase()}</span>
              </div>
              <h3 className="font-display text-[clamp(2.8rem,6vw,5rem)] leading-[0.85] text-bone">IRON MAN (2008)</h3>
              <p className="mt-2 max-w-lg text-sm leading-relaxed text-bone/85">{ironMan.overview}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/10 bg-ink/80 px-6 py-4">
            <div className="flex flex-wrap gap-3">
              <Magnetic>
                <button
                  type="button"
                  data-cursor="play"
                  onClick={() => onWatchTrailer(ironMan)}
                  className="inline-flex items-center gap-2 rounded-md bg-gradient-to-r from-bone to-stark-gold px-5 py-2.5 text-xs font-extrabold uppercase tracking-wider text-ink transition hover:brightness-105"
                >
                  <Play className="h-3.5 w-3.5 fill-ink" /> Watch 2008 Trailer
                </button>
              </Magnetic>
              <button
                type="button"
                onClick={() => onOpenTitle(ironMan)}
                className="inline-flex items-center gap-2 rounded-md border border-white/20 px-4 py-2.5 text-xs font-semibold text-bone transition hover:border-stark-gold hover:text-stark-gold"
              >
                Full Movie Details
              </button>
            </div>
            <span className="text-xs font-medium text-mist">Runtime: {ironMan.runtime} · Release #1</span>
          </div>
        </motion.div>

        {/* Tony Stark Introduction & Interactive Armor Diagnostics */}
        <div className="space-y-6">
          <div className="glass-gold rounded-2xl p-6 sm:p-7">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-bold uppercase tracking-[0.3em] text-stark-gold">Character Genesis</span>
              <span className="rounded-full bg-crimson/25 px-3 py-0.5 text-[10px] font-bold uppercase tracking-[0.2em] text-crimson-2">
                Robert Downey Jr.
              </span>
            </div>
            <h4 className="mt-2 font-display text-4xl tracking-wide text-bone">TONY STARK · GENIUS &amp; ARCHITECT</h4>
            <p className="mt-3 text-sm leading-relaxed text-bone/80 sm:text-[15px]">
              Captured by the Ten Rings and kept alive only by a car-battery electromagnet, Tony Stark forged the Mark I armor with
              Ho Yinsen—discovering a purpose beyond weapons manufacturing. His final line at the press podium,{' '}
              <em className="font-serif text-base text-stark-gold">“The truth is... I am Iron Man,”</em> shattered superhero convention
              and ignited an interconnected cinematic universe.
            </p>
            <div className="mt-5 grid grid-cols-2 gap-3 text-xs">
              <div className="rounded-xl border border-white/10 bg-ink/70 p-3">
                <Cpu className="mb-1.5 h-4 w-4 text-arc" />
                <p className="font-semibold text-bone">J.A.R.V.I.S. &amp; Stark Tech</p>
                <p className="mt-0.5 text-mist">Flight telemetry, heads-up targeting, and clean arc energy.</p>
              </div>
              <div className="rounded-xl border border-white/10 bg-ink/70 p-3">
                <ShieldAlert className="mb-1.5 h-4 w-4 text-crimson-2" />
                <p className="font-semibold text-bone">Avengers Initiative</p>
                <p className="mt-0.5 text-mist">Post-credits Nick Fury briefing launches Earth’s Mightiest Heroes.</p>
              </div>
            </div>
          </div>

          {/* Interactive Mark Armor Selector */}
          <div className="rounded-2xl border border-white/10 bg-ink-2 p-5 sm:p-6">
            <div className="mb-3 flex items-center justify-between">
              <p className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.26em] text-stark-gold">
                <Zap className="h-3.5 w-3.5" /> Armor Evolution Telemetry
              </p>
              <span className="text-[11px] text-mist">Click any suit</span>
            </div>

            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {MARK_SPECS.map((m, idx) => (
                <button
                  key={m.mark}
                  type="button"
                  onClick={() => selectMark(idx)}
                  className={`rounded-xl border px-3 py-2 text-left transition ${
                    activeMark === idx
                      ? 'border-stark-gold bg-stark-gold/15 text-bone'
                      : 'border-white/10 bg-ink text-mist hover:border-white/25 hover:text-bone'
                  }`}
                >
                  <p className="font-display text-lg leading-none">{m.mark}</p>
                  <p className="mt-1 text-[10px] text-stark-gold">{m.year}</p>
                </button>
              ))}
            </div>

            <div className="mt-4 rounded-xl border border-white/10 bg-ink p-4">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-bold text-stark-gold">{MARK_SPECS[activeMark].power}</span>
                <span className="text-mist">{MARK_SPECS[activeMark].location}</span>
              </div>
              <p className="mt-1.5 text-sm text-bone/85">{MARK_SPECS[activeMark].note}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Connected Iron Man Trilogy & Avengers Timeline */}
      <div className="gutter mt-12">
        <p className="mb-4 text-[11px] font-bold uppercase tracking-[0.3em] text-mist">
          The Iron Man Trilogy &amp; Avengers Bridge (2008 — 2013)
        </p>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {trilogy.map((movie, idx) => (
            <button
              key={movie.id}
              type="button"
              onClick={() => onOpenTitle(movie)}
              className="group relative overflow-hidden rounded-xl border border-white/12 bg-ink-2 p-5 text-left transition hover:border-stark-gold/60 hover:-translate-y-1"
            >
              <div className="mb-3 flex items-center justify-between">
                <span className="rounded bg-crimson/20 px-2 py-0.5 text-[10px] font-bold text-crimson-2">
                  CHAPTER 0{idx + 1}
                </span>
                <span className="font-display text-2xl text-stark-gold">{movie.year}</span>
              </div>
              <h5 className="font-display text-2xl leading-none tracking-wide text-bone group-hover:text-stark-gold transition">
                {movie.title}
              </h5>
              <p className="mt-2 line-clamp-2 text-xs text-mist">{movie.tagline}</p>
              <p className="mt-3 text-[11px] font-semibold text-bone/75">Dir. {movie.director}</p>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
