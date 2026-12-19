import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Bookmark, Calendar, ExternalLink, Film, Sparkles, Users } from 'lucide-react';
import { getTitleById } from '../data/mcuTitles';
import type { MCUTitle } from '../types/mcu';
import { EASE, Magnetic, Particles } from '../components/fx';
import { TitleArt } from '../components/PosterArt';

const RELEASE_TARGET = new Date('2026-12-18T00:00:00-05:00').getTime();

function getTimeRemaining() {
  const diff = Math.max(0, RELEASE_TARGET - Date.now());
  return {
    days: Math.floor(diff / (1000 * 60 * 60 * 24)),
    hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((diff / (1000 * 60)) % 60),
    seconds: Math.floor((diff / 1000) % 60),
    released: diff === 0,
  };
}

export default function DoomsdayPage({
  isInWatchlist,
  onToggleWatchlist,
  onOpenTitle,
}: {
  isInWatchlist: (id: string) => boolean;
  onToggleWatchlist: (id: string) => void;
  onOpenTitle: (t: MCUTitle) => void;
}) {
  const doomsday = getTitleById('avengers-doomsday')!;
  const related = doomsday.relatedIds.map((id) => getTitleById(id)).filter((t): t is MCUTitle => Boolean(t));
  const [countdown, setCountdown] = useState(getTimeRemaining);

  useEffect(() => {
    window.scrollTo(0, 0);
    document.title = 'Avengers: Doomsday (2026) — The Finale | MCU Complete Saga';
    const iv = window.setInterval(() => setCountdown(getTimeRemaining()), 1000);
    return () => clearInterval(iv);
  }, []);

  const saved = isInWatchlist(doomsday.id);

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#040507] pb-24 pt-24">
      {/* Dark emerald-steel & crimson Doomsday atmosphere */}
      <div
        aria-hidden
        className="pointer-events-none fixed inset-0 bg-[radial-gradient(65%_55%_at_50%_20%,rgba(45,212,191,0.16),rgba(229,19,43,0.16)_48%,transparent_78%)]"
      />
      <Particles count={56} color="45,212,191" />

      <div className="gutter relative z-10">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.24em] text-mist transition hover:text-doom"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to Complete Saga
        </Link>

        {/* Dramatic Finale Hero */}
        <motion.section
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: EASE }}
          className="mt-8 overflow-hidden rounded-3xl border border-doom/35 bg-ink-2/85 shadow-[0_0_120px_rgba(45,212,191,0.15)]"
        >
          <div className="grid lg:grid-cols-[1.1fr_1fr]">
            <div className="p-7 sm:p-12">
              <div className="inline-flex items-center gap-2 rounded-full border border-doom/45 bg-doom/10 px-4 py-1 text-[11px] font-bold uppercase tracking-[0.3em] text-doom">
                <Sparkles className="h-3.5 w-3.5" /> UPCOMING PHASE 6 EVENT · 39TH MCU FILM
              </div>

              <h1 className="mt-5 font-display text-[clamp(3.2rem,8vw,6.8rem)] leading-[0.84] tracking-wide text-bone">
                AVENGERS:
                <br />
                <span className="bg-gradient-to-r from-silver via-doom to-crimson-2 bg-clip-text text-transparent">
                  DOOMSDAY
                </span>
              </h1>

              <p className="mt-4 font-serif text-xl italic text-silver">
                “As the Multiverse fractures, Doctor Doom arrives.”
              </p>

              <p className="mt-4 text-sm leading-relaxed text-bone/85 sm:text-base">{doomsday.overview}</p>

              {/* Verified Release Countdown */}
              <div className="mt-8 rounded-2xl border border-white/10 bg-ink/80 p-5">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="flex items-center gap-2 font-bold uppercase tracking-[0.22em] text-doom">
                    <Calendar className="h-4 w-4" /> Official US Release: December 18, 2026
                  </span>
                  <span className="text-mist">Verified Schedule</span>
                </div>

                {countdown.released ? (
                  <p className="font-display text-3xl text-stark-gold">NOW IN THEATERS WORLDWIDE</p>
                ) : (
                  <div className="grid grid-cols-4 gap-2 text-center">
                    {[
                      { val: countdown.days, label: 'DAYS' },
                      { val: countdown.hours, label: 'HOURS' },
                      { val: countdown.minutes, label: 'MINS' },
                      { val: countdown.seconds, label: 'SECS' },
                    ].map((unit) => (
                      <div key={unit.label} className="rounded-xl border border-doom/25 bg-ink-2 py-3">
                        <p className="font-display text-3xl leading-none text-bone sm:text-4xl">
                          {String(unit.val).padStart(2, '0')}
                        </p>
                        <p className="mt-1 text-[10px] font-bold tracking-[0.2em] text-doom">{unit.label}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <Magnetic>
                  <button
                    type="button"
                    onClick={() => onToggleWatchlist(doomsday.id)}
                    className={`flex min-h-12 items-center gap-2 rounded-md px-6 text-sm font-extrabold tracking-wide transition ${
                      saved
                        ? 'bg-doom text-ink'
                        : 'bg-gradient-to-r from-silver to-doom text-ink hover:brightness-110'
                    }`}
                  >
                    <Bookmark className={`h-4 w-4 ${saved ? 'fill-ink' : ''}`} />
                    {saved ? 'In Watchlist' : 'Add to Watchlist'}
                  </button>
                </Magnetic>

                <a
                  href={doomsday.trailerUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="glass flex min-h-12 items-center gap-2 rounded-md px-5 text-sm font-semibold text-bone transition hover:border-doom hover:text-doom"
                >
                  Official Marvel Updates <ExternalLink className="h-4 w-4" />
                </a>
              </div>
            </div>

            <div className="relative min-h-[340px] overflow-hidden border-t border-white/10 lg:border-l lg:border-t-0">
              <TitleArt
                id="doomsday-hero-art"
                title={doomsday.title}
                year={doomsday.year}
                type={doomsday.type}
                palette={doomsday.palette}
                motif="doomsday"
                preferBackdrop
              />
              <div className="absolute inset-x-0 bottom-0 p-6 sm:p-8">
                <p className="text-[11px] font-bold uppercase tracking-[0.26em] text-doom">Directed By</p>
                <p className="font-display text-3xl text-bone">{doomsday.director}</p>
                <p className="mt-1 text-xs text-mist">Screenplay by Stephen McFeely &amp; Michael Waldron</p>
              </div>
            </div>
          </div>
        </motion.section>

        {/* Verified Cast & Milestones */}
        <div className="mt-10 grid gap-6 lg:grid-cols-2">
          <div className="rounded-2xl border border-white/10 bg-ink-2/90 p-6 sm:p-8">
            <h2 className="mb-4 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.28em] text-doom">
              <Users className="h-4 w-4" /> Confirmed Ensemble &amp; Returning Legends
            </h2>
            <div className="flex flex-wrap gap-2">
              {doomsday.cast.map((actor) => (
                <span
                  key={actor}
                  className={`rounded-lg border px-3 py-1.5 text-xs font-medium ${
                    actor.includes('Doctor Doom')
                      ? 'border-doom/60 bg-doom/15 text-doom font-bold'
                      : 'border-white/10 bg-ink text-bone/90'
                  }`}
                >
                  {actor}
                </span>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-white/10 bg-ink-2/90 p-6 sm:p-8">
            <h2 className="mb-4 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.28em] text-crimson-2">
              <Film className="h-4 w-4" /> Verified Production Milestones
            </h2>
            <ul className="space-y-3">
              {doomsday.keyMilestones.map((m) => (
                <li key={m} className="flex items-start gap-3 text-sm text-bone/85">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-doom" />
                  {m}
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Road to Doomsday: Essential Prelude Titles */}
        <section className="mt-14">
          <h2 className="mb-5 font-display text-4xl tracking-wide text-bone">Essential Road to Doomsday</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {related.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onOpenTitle(item)}
                className="group relative aspect-video overflow-hidden rounded-xl border border-white/15 text-left transition hover:border-doom"
              >
                <TitleArt id={`doom-rel-${item.id}`} title={item.title} year={item.year} type={item.type} palette={item.palette} motif={item.motif} />
                <div className="absolute inset-x-0 bottom-0 p-4">
                  <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-doom">
                    Phase {item.phase} · {item.year}
                  </p>
                  <p className="font-display text-2xl leading-none text-bone group-hover:text-doom">{item.title}</p>
                </div>
              </button>
            ))}
          </div>
        </section>

        {/* Dramatic Final Transition */}
        <div className="mt-20 border-t border-white/10 pt-12 text-center">
          <p className="font-serif text-xl italic text-mist">“Part of the journey is the end.”</p>
          <p className="mt-2 font-display text-4xl tracking-wider text-bone sm:text-5xl">FROM IRON MAN (2008) TO DOOMSDAY (2026)</p>
          <div className="mt-6 flex flex-wrap justify-center gap-4">
            <Link
              to="/iron-man"
              className="rounded-full border border-stark-gold/40 px-6 py-2.5 text-xs font-bold uppercase tracking-[0.2em] text-stark-gold transition hover:bg-stark-gold hover:text-ink"
            >
              Revisit Iron Man (2008)
            </Link>
            <Link
              to="/timeline"
              className="rounded-full border border-white/20 px-6 py-2.5 text-xs font-bold uppercase tracking-[0.2em] text-bone transition hover:border-white/50"
            >
              View Full Timeline
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
