import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Play, Shield, Sparkles, X } from 'lucide-react';
import { characters } from '../data/characters';
import { getTitleById } from '../data/mcuTitles';
import type { MCUTitle } from '../types/mcu';
import { audioEngine } from '../utils/audioEngine';
import { CinematicImage, EASE, Magnetic, Particles, RevealText } from '../components/fx';
import { TitleArt } from '../components/PosterArt';

const TEAMS = ['All', 'Avengers', 'Founding Six', 'Cosmic', 'Multiverse'] as const;

const FOUNDING_IDS = ['tony-stark', 'steve-rogers', 'thor-odinson', 'bruce-banner', 'natasha-romanoff', 'clint-barton'];

const ASSEMBLE_SLIDES = [
  { id: 'tony-stark', title: 'IRON MAN', subtitle: 'The Architect', color: '#f5c451' },
  { id: 'steve-rogers', title: 'CAPTAIN AMERICA', subtitle: 'The Compass', color: '#60a5fa' },
  { id: 'thor-odinson', title: 'THOR', subtitle: 'The Thunder', color: '#38bdf8' },
  { id: 'bruce-banner', title: 'THE HULK', subtitle: 'The Force', color: '#4ade80' },
  { id: 'natasha-romanoff', title: 'BLACK WIDOW', subtitle: 'The Heart', color: '#f43f5e' },
  { id: 'clint-barton', title: 'HAWKEYE', subtitle: 'The Precision', color: '#c084fc' },
];

export default function AvengersPage({ onOpenTitle }: { onOpenTitle: (t: MCUTitle) => void }) {
  const [team, setTeam] = useState<(typeof TEAMS)[number]>('All');
  const [assembleOpen, setAssembleOpen] = useState(false);

  useEffect(() => {
    window.scrollTo(0, 0);
    document.title = 'Avengers Experience — Earth’s Mightiest Heroes | MCU Legacy';
  }, []);

  const filtered = useMemo(() => {
    if (team === 'All') return characters;
    if (team === 'Founding Six') return characters.filter((c) => FOUNDING_IDS.includes(c.id));
    if (team === 'Avengers') return characters.filter((c) => c.affiliation.toLowerCase().includes('avengers'));
    if (team === 'Cosmic') return characters.filter((c) => ['thor-odinson', 'guardians-of-the-galaxy-team'].includes(c.id));
    return characters.filter((c) => ['stephen-strange', 'wanda-maximoff', 'loki-laufeyson', 'fantastic-four-team'].includes(c.id));
  }, [team]);

  const avengersFilms = ['the-avengers', 'avengers-age-of-ultron', 'captain-america-civil-war', 'avengers-infinity-war', 'avengers-endgame', 'avengers-doomsday']
    .map((id) => getTitleById(id))
    .filter((t): t is MCUTitle => Boolean(t));

  const launchAssemble = () => {
    setAssembleOpen(true);
    audioEngine.playHeroicSwell();
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-ink pb-24">
      {/* Epic Hero Banner */}
      <section className="relative flex min-h-[78svh] items-end overflow-hidden pb-16 pt-28 sm:items-center">
        <div aria-hidden className="pointer-events-none absolute inset-0">
          <img
            src="/assets/rdj-avengers.jpg"
            alt=""
            className="h-full w-full object-cover object-top opacity-30"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/65 to-ink/80" />
          <div className="absolute inset-0 bg-[radial-gradient(60%_50%_at_50%_40%,rgba(229,19,43,0.18),rgba(56,189,248,0.12)_50%,transparent_75%)]" />
        </div>
        <Particles count={42} color="125,211,252" />

        <div className="gutter relative z-10 max-w-4xl">
          <p className="inline-flex items-center gap-2 rounded-full border border-stark-gold/40 bg-stark-gold/10 px-4 py-1 text-[10px] font-bold uppercase tracking-[0.3em] text-stark-gold">
            <Shield className="h-3.5 w-3.5" /> Earth’s Mightiest Heroes
          </p>
          <RevealText
            as="h1"
            text="THE AVENGERS UNIVERSE"
            className="mt-4 font-display text-[clamp(3.2rem,8.8vw,7.6rem)] leading-[0.84] tracking-wide text-bone"
          />
          <p className="mt-4 max-w-2xl font-serif text-xl italic text-silver sm:text-2xl">
            Born from a bold initiative. Tested by sacrifice. United whenever no single hero is enough.
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <Magnetic>
              <button
                type="button"
                data-cursor="play"
                onClick={launchAssemble}
                className="inline-flex min-h-12 items-center gap-2.5 rounded-full bg-gradient-to-r from-crimson via-[#ef4444] to-stark-gold px-7 text-xs font-extrabold uppercase tracking-[0.18em] text-white shadow-[0_0_40px_rgba(229,19,43,0.4)] transition hover:brightness-110"
              >
                <Play className="h-4 w-4 fill-white" /> Launch Assemble Experience
              </button>
            </Magnetic>
            <Link
              to="/characters"
              className="glass inline-flex min-h-12 items-center gap-2 rounded-full px-6 text-xs font-bold uppercase tracking-[0.16em] text-bone transition hover:border-stark-gold hover:text-stark-gold"
            >
              Open Full Roster <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Major Avengers Convergence Films */}
      <section className="gutter py-12">
        <p className="mb-4 text-[11px] font-bold uppercase tracking-[0.3em] text-stark-gold">The Convergence Events</p>
        <div className="rail flex snap-x snap-mandatory gap-4 overflow-x-auto pb-4">
          {avengersFilms.map((film) => (
            <button
              key={film.id}
              type="button"
              onClick={() => onOpenTitle(film)}
              className="group relative aspect-[16/10] w-[280px] shrink-0 snap-start overflow-hidden rounded-2xl border border-white/15 text-left transition hover:border-stark-gold/70 sm:w-[320px]"
            >
              <TitleArt id={`avg-film-${film.id}`} title={film.title} year={film.year} type={film.type} palette={film.palette} motif={film.motif} preferBackdrop />
              <div className="absolute inset-x-0 bottom-0 p-5">
                <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-stark-gold">
                  Phase {film.phase} · {film.year}
                </p>
                <p className="font-display text-2xl leading-none text-bone group-hover:text-stark-gold">{film.title}</p>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Team Filtering & Hero Gallery */}
      <section className="gutter pt-10">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.3em] text-crimson-2">Team Affiliations</p>
            <h2 className="mt-1 font-display text-4xl tracking-wide text-bone sm:text-5xl">Hero Profiles</h2>
          </div>

          <div className="flex flex-wrap gap-2">
            {TEAMS.map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => {
                  setTeam(t);
                  audioEngine.playUiTick();
                }}
                className={`rounded-full border px-4 py-1.5 text-xs font-bold uppercase tracking-[0.15em] transition ${
                  team === t
                    ? 'border-stark-gold bg-stark-gold text-ink'
                    : 'border-white/15 bg-ink-2 text-mist hover:text-bone'
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((hero, idx) => (
            <motion.article
              key={hero.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.55, delay: Math.min(idx, 5) * 0.05, ease: EASE }}
              className="group relative flex min-h-[340px] flex-col justify-between overflow-hidden rounded-2xl border border-white/12 p-6 transition hover:border-stark-gold/60"
            >
              {hero.id === 'tony-stark' ? (
                <>
                  <CinematicImage src="/assets/rdj-stark.jpg" alt={hero.alias} className="absolute inset-0 h-full w-full" imgClassName="object-cover object-top" />
                  <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/45 to-black/25" />
                </>
              ) : (
                <TitleArt id={`avg-char-${hero.id}`} title={hero.alias} year={hero.debutYear} palette={hero.palette} motif={hero.motif} />
              )}

              <div className="relative z-10 flex items-center justify-between text-[10px] font-bold uppercase tracking-[0.22em]">
                <span className="rounded bg-black/60 px-2.5 py-1 text-stark-gold backdrop-blur">{hero.affiliation}</span>
                <span className="rounded border border-white/20 bg-black/45 px-2 py-0.5 text-bone backdrop-blur">{hero.debutYear}</span>
              </div>

              <div className="relative z-10">
                <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-mist">{hero.name}</p>
                <h3 className="font-display text-4xl leading-none tracking-wide text-bone">{hero.alias}</h3>
                <p className="mt-1 text-xs font-medium text-stark-gold">{hero.actor}</p>
                <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-bone/80">{hero.bio}</p>
                <Link
                  to={`/characters?focus=${hero.id}`}
                  className="mt-4 inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.2em] text-bone transition group-hover:text-stark-gold"
                >
                  Open Profile <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </motion.article>
          ))}
        </div>
      </section>

      {/* Optional Full-Screen Interactive Avengers Assemble Sequence */}
      <AnimatePresence>
        {assembleOpen && <AssembleExperience onClose={() => setAssembleOpen(false)} />}
      </AnimatePresence>
    </div>
  );
}

function AssembleExperience({ onClose }: { onClose: () => void }) {
  const [step, setStep] = useState(0);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    const iv = window.setInterval(() => {
      setStep((s) => {
        if (s >= ASSEMBLE_SLIDES.length) return s;
        if (s < ASSEMBLE_SLIDES.length - 1) audioEngine.playPanelTick();
        else audioEngine.playHeroicSwell();
        return s + 1;
      });
    }, 1500);
    return () => {
      window.removeEventListener('keydown', onKey);
      clearInterval(iv);
    };
  }, [onClose]);

  const isFinal = step >= ASSEMBLE_SLIDES.length;
  const current = !isFinal ? ASSEMBLE_SLIDES[step] : null;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[165] flex flex-col items-center justify-center overflow-hidden bg-black px-6 text-center"
      role="dialog"
      aria-modal="true"
      aria-label="Avengers Assemble Cinematic Tribute"
    >
      <Particles count={54} color={current ? '245,196,81' : '125,211,252'} />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 transition-all duration-1000"
        style={{
          background: current
            ? `radial-gradient(60% 55% at 50% 50%, ${current.color}2e, transparent 70%)`
            : 'radial-gradient(65% 60% at 50% 50%, rgba(245,196,81,0.22), rgba(229,19,43,0.18) 45%, transparent 75%)',
        }}
      />

      <button
        type="button"
        onClick={onClose}
        aria-label="Close Assemble experience"
        className="absolute right-6 top-6 z-20 flex h-11 w-11 items-center justify-center rounded-full border border-white/25 bg-black/50 text-bone transition hover:border-stark-gold hover:text-stark-gold"
      >
        <X className="h-5 w-5" />
      </button>

      <AnimatePresence mode="wait">
        {current ? (
          <motion.div
            key={current.id}
            initial={{ opacity: 0, scale: 1.12, filter: 'blur(14px)' }}
            animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
            exit={{ opacity: 0, scale: 0.94, filter: 'blur(10px)' }}
            transition={{ duration: 0.65, ease: EASE }}
            className="relative z-10"
          >
            <p className="font-mono text-xs font-bold uppercase tracking-[0.42em]" style={{ color: current.color }}>
              {String(step + 1).padStart(2, '0')} / 06 · {current.subtitle}
            </p>
            <h2 className="mt-4 font-display text-[clamp(3.6rem,12vw,9.2rem)] leading-[0.84] tracking-wide text-bone">
              {current.title}
            </h2>
          </motion.div>
        ) : (
          <motion.div
            key="final"
            initial={{ opacity: 0, scale: 0.9, filter: 'blur(10px)' }}
            animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
            transition={{ duration: 0.9, ease: EASE }}
            className="relative z-10 max-w-4xl"
          >
            <Sparkles className="mx-auto mb-4 h-8 w-8 text-stark-gold" />
            <p className="font-mono text-xs font-bold uppercase tracking-[0.44em] text-stark-gold">
              Six Heroes · One Purpose
            </p>
            <h2 className="mt-3 font-display text-[clamp(3.6rem,12vw,9.5rem)] leading-[0.84] text-bone">
              <span className="shimmer-gold">UNITED</span> FOREVER
            </h2>
            <p className="mt-4 font-serif text-xl italic text-silver sm:text-2xl">
              An original tribute celebrating Earth’s Mightiest Heroes.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={() => {
                  setStep(0);
                  audioEngine.playHeroicSwell();
                }}
                className="rounded-full border border-stark-gold/50 px-6 py-2.5 text-xs font-bold uppercase tracking-[0.2em] text-stark-gold transition hover:bg-stark-gold hover:text-ink"
              >
                Replay Tribute
              </button>
              <button
                type="button"
                onClick={onClose}
                className="rounded-full bg-bone px-6 py-2.5 text-xs font-extrabold uppercase tracking-[0.2em] text-ink"
              >
                Return to Roster
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Progress dots */}
      <div className="absolute bottom-8 flex items-center gap-2">
        {ASSEMBLE_SLIDES.map((s, idx) => (
          <span
            key={s.id}
            className="h-1.5 rounded-full transition-all duration-500"
            style={{
              width: idx === step ? 28 : 8,
              backgroundColor: idx <= step ? s.color : 'rgba(255,255,255,0.2)',
            }}
          />
        ))}
      </div>
    </motion.div>
  );
}
