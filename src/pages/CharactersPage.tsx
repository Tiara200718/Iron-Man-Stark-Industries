import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Search, Shield, Sparkles, User } from 'lucide-react';
import { characters } from '../data/characters';
import { getTitleById } from '../data/mcuTitles';
import type { CharacterProfile, MCUTitle } from '../types/mcu';
import { EASE, SectionHeading, Tilt } from '../components/fx';
import { TitleArt } from '../components/PosterArt';
import { useScrollLock } from '../hooks/smoothScroll';

export default function CharactersPage({ onOpenTitle }: { onOpenTitle: (t: MCUTitle) => void }) {
  const [searchParams, setSearchParams] = useSearchParams();
  const [query, setQuery] = useState('');
  const [teamFilter, setTeamFilter] = useState('All');
  const [selected, setSelected] = useState<CharacterProfile | null>(null);

  const teamOptions = ['All', 'Avengers', 'S.H.I.E.L.D.', 'Asgard', 'Wakanda', 'TVA', 'Baxter Foundation'];

  useEffect(() => {
    window.scrollTo(0, 0);
    document.title = 'Character Universe — MCU Heroes & Teams | The Complete Saga';
  }, []);

  useEffect(() => {
    const focusId = searchParams.get('focus');
    if (focusId) {
      const hit = characters.find((c) => c.id === focusId);
      if (hit) setSelected(hit);
    }
  }, [searchParams]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return characters.filter((c) => {
      const teamOk = teamFilter === 'All' || c.affiliation.toLowerCase().includes(teamFilter.toLowerCase());
      const queryOk =
        !q ||
        c.name.toLowerCase().includes(q) ||
        c.alias.toLowerCase().includes(q) ||
        c.actor.toLowerCase().includes(q) ||
        c.affiliation.toLowerCase().includes(q);
      return teamOk && queryOk;
    });
  }, [query, teamFilter]);

  const closeDossier = () => {
    setSelected(null);
    if (searchParams.has('focus')) {
      setSearchParams({});
    }
  };

  return (
    <div className="min-h-screen bg-ink pb-24 pt-28">
      <SectionHeading
        gold
        headingAs="h1"
        kicker="Earth-616 & Multiverse Dossiers"
        title="Character Universe"
        aside={
          <div className="flex w-full items-center gap-3 rounded-full border border-white/15 bg-ink-2 px-4 py-2.5 sm:w-80">
            <Search className="h-4 w-4 text-stark-gold" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              aria-label="Search MCU characters"
              placeholder="Search hero, actor, or team..."
              className="w-full bg-transparent text-sm text-bone placeholder:text-smoke focus:outline-none"
            />
          </div>
        }
      />

      <div className="gutter mb-7 flex flex-wrap gap-2">
        {teamOptions.map((team) => (
          <button
            key={team}
            type="button"
            onClick={() => setTeamFilter(team)}
            className={`rounded-full border px-4 py-1.5 text-xs font-bold uppercase tracking-[0.15em] transition ${
              teamFilter === team
                ? 'border-stark-gold bg-stark-gold text-ink'
                : 'border-white/15 bg-ink-2 text-mist hover:text-bone'
            }`}
          >
            {team}
          </button>
        ))}
      </div>

      <div className="gutter">
        {filtered.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-white/15 bg-ink-2/60 p-12 text-center">
            <p className="font-display text-3xl text-bone">No Characters Found</p>
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setTeamFilter('All');
              }}
              className="mt-4 rounded-full bg-stark-gold px-5 py-2 text-xs font-bold uppercase text-ink"
            >
              Show All {characters.length} Profiles
            </button>
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((char, idx) => (
              <motion.article
                key={char.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.55, delay: Math.min(idx, 5) * 0.05, ease: EASE }}
              >
                <Tilt max={5} className="group h-full rounded-2xl">
                  <div
                    role="button"
                    tabIndex={0}
                    data-cursor="view"
                    onClick={() => setSelected(char)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setSelected(char);
                      }
                    }}
                    className="focus-ring relative flex h-full min-h-[360px] flex-col justify-between overflow-hidden rounded-2xl border border-white/12 p-6 transition hover:border-stark-gold/60"
                  >
                    <TitleArt
                      id={`char-${char.id}`}
                      title={char.alias}
                      year={char.debutYear}
                      palette={char.palette}
                      motif={char.motif}
                    />

                    <div className="relative z-10 flex items-center justify-between text-[10px] font-bold uppercase tracking-[0.24em]">
                      <span className="rounded bg-black/55 px-2.5 py-1 text-stark-gold backdrop-blur">
                        Debut {char.debutYear}
                      </span>
                      <span className="rounded border border-white/20 bg-black/40 px-2.5 py-1 text-bone backdrop-blur">
                        {char.appearances.length} Titles
                      </span>
                    </div>

                    <div className="relative z-10 [transform:translateZ(26px)]">
                      <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-mist">{char.name}</p>
                      <h2 className="font-display text-4xl leading-none tracking-wide text-bone">{char.alias}</h2>
                      <p className="mt-1 text-xs font-medium text-stark-gold">{char.actor}</p>
                      <p className="mt-3 line-clamp-2 text-xs leading-relaxed text-bone/80">{char.bio}</p>
                      <p className="mt-4 text-[11px] font-bold uppercase tracking-[0.2em] text-bone/90 group-hover:text-stark-gold">
                        Open Character File →
                      </p>
                    </div>
                  </div>
                </Tilt>
              </motion.article>
            ))}
          </div>
        )}
      </div>

      <AnimatePresence>
        {selected && <CharacterDossierModal char={selected} onClose={closeDossier} onOpenTitle={onOpenTitle} />}
      </AnimatePresence>
    </div>
  );
}

function CharacterDossierModal({
  char,
  onClose,
  onOpenTitle,
}: {
  char: CharacterProfile;
  onClose: () => void;
  onOpenTitle: (t: MCUTitle) => void;
}) {
  useScrollLock(true);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const titles = char.appearances.map((id) => getTitleById(id)).filter((t): t is MCUTitle => Boolean(t));

  return (
    <motion.div className="fixed inset-0 z-[145]" role="dialog" aria-modal="true" aria-label={`${char.alias} dossier`}>
      <motion.div
        className="absolute inset-0 bg-black/85 backdrop-blur-md"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
      />

      <div data-lenis-prevent className="absolute inset-0 overflow-y-auto overscroll-contain p-4 sm:p-10" onClick={onClose}>
        <motion.div
          onClick={(e) => e.stopPropagation()}
          initial={{ opacity: 0, y: 24, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 20 }}
          transition={{ duration: 0.4, ease: EASE }}
          className="relative mx-auto max-w-4xl overflow-hidden rounded-2xl border border-white/15 bg-ink-2 shadow-2xl"
        >
          <div className="relative h-64 overflow-hidden sm:h-72">
            <TitleArt id={`modal-char-${char.id}`} title={char.alias} year={char.debutYear} palette={char.palette} motif={char.motif} />
            <button
              type="button"
              onClick={onClose}
              aria-label="Close character dossier"
              className="absolute right-4 top-4 z-10 flex h-10 w-10 items-center justify-center rounded-full border border-white/25 bg-black/60 text-bone hover:bg-black"
            >
              ✕
            </button>
            <div className="absolute inset-x-0 bottom-0 p-6 sm:p-8">
              <p className="text-[11px] font-bold uppercase tracking-[0.28em] text-stark-gold">{char.affiliation}</p>
              <h2 className="mt-1 font-display text-5xl leading-none text-bone sm:text-6xl">{char.alias}</h2>
              <p className="mt-1 text-sm text-mist">
                {char.name} · Portrayed by <span className="text-bone">{char.actor}</span>
              </p>
            </div>
          </div>

          <div className="space-y-8 p-6 sm:p-8">
            <blockquote className="border-l-2 border-stark-gold pl-4 font-serif text-xl italic text-stark-gold">
              {char.quote}
            </blockquote>

            <div className="grid gap-6 md:grid-cols-[1.4fr_1fr]">
              <div>
                <h3 className="mb-2 flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.26em] text-crimson-2">
                  <User className="h-3.5 w-3.5" /> Biography
                </h3>
                <p className="text-sm leading-relaxed text-bone/85 sm:text-base">{char.bio}</p>
                <p className="mt-4 inline-flex items-center gap-2 rounded-full border border-white/15 bg-ink px-3.5 py-1.5 text-xs text-mist">
                  <Sparkles className="h-3.5 w-3.5 text-stark-gold" /> Status: <strong className="text-bone">{char.status}</strong>
                </p>
              </div>

              <div>
                <h3 className="mb-3 flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.26em] text-stark-gold">
                  <Shield className="h-3.5 w-3.5" /> Key Capabilities
                </h3>
                <ul className="space-y-2.5">
                  {char.abilities.map((a) => (
                    <li key={a} className="flex items-start gap-2.5 text-xs leading-relaxed text-bone/85 sm:text-sm">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-stark-gold" />
                      {a}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="border-t border-white/10 pt-6">
              <h3 className="mb-3 text-[11px] font-bold uppercase tracking-[0.26em] text-mist">
                MCU Appearances ({titles.length}) — Click any chapter
              </h3>
              <div className="flex flex-wrap gap-2">
                {titles.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenTitle(t);
                    }}
                    className="glass rounded-full px-3.5 py-1.5 text-xs font-semibold text-bone transition hover:border-stark-gold hover:text-stark-gold"
                  >
                    {t.title} ({t.year})
                  </button>
                ))}
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
}
