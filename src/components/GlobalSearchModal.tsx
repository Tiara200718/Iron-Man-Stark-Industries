import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  CornerDownLeft,
  Cpu,
  Film,
  Search,
  User,
} from 'lucide-react';
import { ALL_PAGES } from '../data/navigation';
import { mcuTitles } from '../data/mcuTitles';
import { characters } from '../data/characters';
import { ironManArmors } from '../data/armors';
import type { MCUTitle } from '../types/mcu';
import { useScrollLock, useSmoothScroll } from '../hooks/smoothScroll';
import { useReducedMotionPref } from '../hooks/useMedia';
import { audioEngine } from '../utils/audioEngine';
import { EASE } from './fx';

type ResultKind = 'page' | 'movie' | 'armor' | 'character';

interface CommandResult {
  key: string;
  kind: ResultKind;
  title: string;
  subtitle: string;
  meta: string;
  action: () => void;
}

/** Highlights matching substring occurrences in crisp Arc Reactor cyan. */
function HighlightText({ text, query }: { text: string; query: string }) {
  const q = query.trim();
  if (!q) return <>{text}</>;
  const escaped = q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const parts = text.split(new RegExp(`(${escaped})`, 'gi'));
  return (
    <>
      {parts.map((part, idx) =>
        part.toLowerCase() === q.toLowerCase() ? (
          <mark
            key={idx}
            className="rounded-sm bg-arc/20 px-0.5 text-arc"
          >
            {part}
          </mark>
        ) : (
          <span key={idx}>{part}</span>
        ),
      )}
    </>
  );
}

const SECTION_META: Record<ResultKind, { label: string; color: string }> = {
  page: { label: 'System Pages & Destinations', color: 'text-arc' },
  movie: { label: 'MCU Films, Series & Specials', color: 'text-crimson-2' },
  armor: { label: 'Stark Armor Archive', color: 'text-stark-gold' },
  character: { label: 'Heroes & Team Dossiers', color: 'text-silver' },
};

export default function GlobalSearchModal({
  onClose,
  onSelectTitle,
}: {
  onClose: () => void;
  onSelectTitle: (title: MCUTitle) => void;
}) {
  useScrollLock(true);
  const navigate = useNavigate();
  const { scrollTo } = useSmoothScroll();
  const reduced = useReducedMotionPref();
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);

  const runPageNav = useCallback(
    (to: string) => {
      onClose();
      audioEngine.playUiTick();
      if (to === '/#collection') {
        navigate('/#collection');
        window.setTimeout(() => scrollTo('#collection'), 120);
        return;
      }
      navigate(to);
    },
    [navigate, onClose, scrollTo],
  );

  const groupedResults = useMemo(() => {
    const q = query.trim().toLowerCase();

    const pageHits: CommandResult[] = ALL_PAGES.filter((p) => {
      if (!q) return true;
      return (
        p.label.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.keywords.some((k) => k.includes(q))
      );
    })
      .slice(0, q ? 8 : 6)
      .map((p) => ({
        key: `page-${p.id}`,
        kind: 'page' as const,
        title: p.label,
        subtitle: p.description,
        meta: 'PAGE',
        action: () => runPageNav(p.to),
      }));

    const movieHits: CommandResult[] = mcuTitles
      .filter((t) => {
        if (!q) return t.isFlagship || t.isAvengersCrossover;
        return (
          t.title.toLowerCase().includes(q) ||
          t.director.toLowerCase().includes(q) ||
          t.saga.toLowerCase().includes(q) ||
          t.cast.some((c) => c.toLowerCase().includes(q)) ||
          t.genres.some((g) => g.toLowerCase().includes(q)) ||
          String(t.year).includes(q) ||
          `phase ${t.phase}`.includes(q)
        );
      })
      .slice(0, q ? 7 : 4)
      .map((t) => ({
        key: `movie-${t.id}`,
        kind: 'movie' as const,
        title: t.title,
        subtitle: `Phase ${t.phase} · ${t.type} · ${t.director}`,
        meta: String(t.year),
        action: () => {
          onClose();
          audioEngine.playUiTick();
          onSelectTitle(t);
        },
      }));

    const armorHits: CommandResult[] = ironManArmors
      .filter((a) => {
        if (!q) return ['mark-1', 'mark-3', 'mark-85'].includes(a.id);
        return (
          a.mark.toLowerCase().includes(q) ||
          a.name.toLowerCase().includes(q) ||
          a.nickname.toLowerCase().includes(q) ||
          a.category.toLowerCase().includes(q) ||
          a.firstAppearance.toLowerCase().includes(q) ||
          String(a.year).includes(q)
        );
      })
      .slice(0, q ? 5 : 3)
      .map((a) => ({
        key: `armor-${a.id}`,
        kind: 'armor' as const,
        title: `${a.mark} · ${a.nickname}`,
        subtitle: a.firstAppearance,
        meta: 'ARMOR',
        action: () => {
          onClose();
          audioEngine.playUiTick();
          navigate(`/armors?suit=${a.id}`);
        },
      }));

    const charHits: CommandResult[] = characters
      .filter((c) => {
        if (!q) return ['tony-stark', 'steve-rogers', 'thor-odinson'].includes(c.id);
        return (
          c.name.toLowerCase().includes(q) ||
          c.alias.toLowerCase().includes(q) ||
          c.actor.toLowerCase().includes(q) ||
          c.affiliation.toLowerCase().includes(q)
        );
      })
      .slice(0, q ? 5 : 3)
      .map((c) => ({
        key: `char-${c.id}`,
        kind: 'character' as const,
        title: `${c.alias} (${c.name})`,
        subtitle: `${c.actor} · ${c.affiliation}`,
        meta: 'HERO',
        action: () => {
          onClose();
          audioEngine.playUiTick();
          navigate(`/characters?focus=${c.id}`);
        },
      }));

    const sections: { kind: ResultKind; items: CommandResult[] }[] = [];
    if (pageHits.length > 0) sections.push({ kind: 'page', items: pageHits });
    if (movieHits.length > 0) sections.push({ kind: 'movie', items: movieHits });
    if (armorHits.length > 0) sections.push({ kind: 'armor', items: armorHits });
    if (charHits.length > 0) sections.push({ kind: 'character', items: charHits });

    const flat: CommandResult[] = sections.flatMap((s) => s.items);
    return { sections, flat };
  }, [query, runPageNav, onClose, onSelectTitle, navigate]);

  // Reset active highlight when query changes
  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  // Auto-focus search input
  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  // Scroll active row into view during keyboard navigation
  useEffect(() => {
    const activeEl = listRef.current?.querySelector<HTMLElement>(`[data-cmd-idx="${activeIndex}"]`);
    activeEl?.scrollIntoView({ block: 'nearest' });
  }, [activeIndex]);

  // Full keyboard control: ArrowUp, ArrowDown, Enter, Escape
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
        return;
      }
      const total = groupedResults.flat.length;
      if (total === 0) return;

      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveIndex((i) => (i + 1) % total);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveIndex((i) => (i - 1 + total) % total);
      } else if (e.key === 'Enter') {
        e.preventDefault();
        groupedResults.flat[activeIndex]?.action();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose, groupedResults.flat, activeIndex]);

  const renderIcon = (kind: ResultKind, isActive: boolean) => {
    const base = isActive ? 'bg-arc/20 text-arc border-arc/40' : 'bg-white/[0.04] text-mist border-white/10';
    if (kind === 'movie') return <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border ${base}`}><Film className="h-3.5 w-3.5" /></span>;
    if (kind === 'armor') return <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border ${base}`}><Cpu className="h-3.5 w-3.5" /></span>;
    if (kind === 'character') return <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border ${base}`}><User className="h-3.5 w-3.5" /></span>;
    return <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border ${base}`}><ArrowRight className="h-3.5 w-3.5" /></span>;
  };

  let runningIndex = 0;

  return (
    <motion.div
      className="fixed inset-0 z-[155] flex items-start justify-center px-3 pt-[7vh] sm:px-4 sm:pt-[11vh]"
      role="dialog"
      aria-modal="true"
      aria-label="Stark Industries Command Palette"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
    >
      <div className="absolute inset-0 bg-black/80 backdrop-blur-md" onClick={onClose} />

      <motion.div
        initial={reduced ? { opacity: 0 } : { opacity: 0, y: -14, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={reduced ? { opacity: 0 } : { opacity: 0, y: -10, scale: 0.98 }}
        transition={{ duration: 0.24, ease: EASE }}
        className="relative z-10 flex max-h-[84vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-arc/30 bg-[#080a10]/96 shadow-[0_32px_100px_rgba(0,0,0,0.92),0_0_60px_-20px_rgba(125,211,252,0.22)] backdrop-blur-2xl"
      >
        {/* Top Stark technical hairline */}
        <span
          aria-hidden
          className="pointer-events-none absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-arc/70 to-transparent"
        />

        {/* HUD Header Strip */}
        <div className="flex items-center justify-between border-b border-white/[0.06] bg-arc/[0.03] px-4 py-2 font-mono text-[9.5px] uppercase tracking-[0.26em] text-arc/85 sm:px-5">
          <span className="flex items-center gap-2">
            <span className="h-1.5 w-1.5 rounded-full bg-arc shadow-[0_0_8px_#7dd3fc]" />
            STARK.OS // Command Palette
          </span>
          <span>{groupedResults.flat.length} Results</span>
        </div>

        {/* Search Input */}
        <div className="flex items-center gap-3 border-b border-white/10 px-4 py-3.5 sm:px-5">
          <Search className="h-4.5 w-4.5 shrink-0 text-arc" />
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Search pages, movies, characters, and armors"
            aria-activedescendant={groupedResults.flat[activeIndex]?.key}
            placeholder="Jump to a page, movie, hero, armor, phase, or year..."
            className="w-full bg-transparent text-sm text-bone placeholder:text-smoke focus:outline-none sm:text-[15px]"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="rounded px-2 py-0.5 font-mono text-[10px] text-mist transition hover:bg-white/10 hover:text-bone"
            >
              CLR
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            aria-label="Close command palette"
            className="rounded border border-white/15 px-2 py-0.5 font-mono text-[10px] font-bold text-mist transition hover:border-arc/50 hover:text-bone"
          >
            ESC
          </button>
        </div>

        {/* Results List */}
        <div
          ref={listRef}
          data-lenis-prevent
          role="listbox"
          aria-label="Command palette results"
          className="flex-1 space-y-5 overflow-y-auto p-3 sm:p-4"
        >
          {groupedResults.flat.length === 0 ? (
            <div className="py-12 text-center">
              <p className="font-display text-3xl text-silver">No Matches Found</p>
              <p className="mt-1.5 text-xs text-smoke">
                Try “Stark”, “Mark LXXXV”, “Infinity”, “Endgame”, “Thor”, or “Doomsday”.
              </p>
            </div>
          ) : (
            groupedResults.sections.map((section) => {
              const meta = SECTION_META[section.kind];
              return (
                <div key={section.kind}>
                  <p className={`mb-1.5 px-2.5 font-mono text-[10px] font-bold uppercase tracking-[0.24em] ${meta.color}`}>
                    {meta.label}
                  </p>
                  <div className="space-y-1">
                    {section.items.map((item) => {
                      const idx = runningIndex++;
                      const isActive = idx === activeIndex;
                      return (
                        <button
                          key={item.key}
                          id={item.key}
                          data-cmd-idx={idx}
                          role="option"
                          aria-selected={isActive}
                          type="button"
                          onMouseEnter={() => setActiveIndex(idx)}
                          onClick={item.action}
                          className={`flex w-full items-center justify-between gap-3 rounded-xl border px-3 py-2.5 text-left transition ${
                            isActive
                              ? 'border-arc/40 bg-arc/[0.09] shadow-[0_0_24px_-8px_rgba(125,211,252,0.3)]'
                              : 'border-transparent hover:bg-white/[0.04]'
                          }`}
                        >
                          <div className="flex min-w-0 items-center gap-3">
                            {renderIcon(item.kind, isActive)}
                            <div className="min-w-0">
                              <p className={`truncate text-sm font-semibold ${isActive ? 'text-bone' : 'text-silver'}`}>
                                <HighlightText text={item.title} query={query} />
                              </p>
                              <p className="truncate text-xs text-mist">
                                <HighlightText text={item.subtitle} query={query} />
                              </p>
                            </div>
                          </div>
                          <div className="flex shrink-0 items-center gap-2">
                            <span
                              className={`rounded px-1.5 py-0.5 font-mono text-[9.5px] font-bold tracking-wider ${
                                isActive ? 'bg-arc/20 text-arc' : 'bg-white/[0.05] text-smoke'
                              }`}
                            >
                              {item.meta}
                            </span>
                            {isActive && <CornerDownLeft className="hidden h-3.5 w-3.5 text-arc sm:block" />}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Keycap Footer */}
        <div className="hidden items-center justify-between border-t border-white/[0.07] bg-black/30 px-5 py-2.5 font-mono text-[10px] text-smoke sm:flex">
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1.5">
              <kbd className="rounded border border-white/15 bg-white/[0.04] px-1.5 py-0.5 text-silver">↑↓</kbd>
              Navigate
            </span>
            <span className="flex items-center gap-1.5">
              <kbd className="rounded border border-white/15 bg-white/[0.04] px-1.5 py-0.5 text-silver">↵</kbd>
              Open
            </span>
            <span className="flex items-center gap-1.5">
              <kbd className="rounded border border-white/15 bg-white/[0.04] px-1.5 py-0.5 text-silver">ESC</kbd>
              Close
            </span>
          </div>
          <span className="text-arc/70">CTRL / ⌘ + K</span>
        </div>
      </motion.div>
    </motion.div>
  );
}
