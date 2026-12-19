import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Box, GitCompare, Shield, Zap } from 'lucide-react';
import { ARMOR_CATEGORIES, ironManArmors, type ArmorSpec } from '../data/armors';
import { getTitleById } from '../data/mcuTitles';
import type { MCUTitle } from '../types/mcu';
import { audioEngine } from '../utils/audioEngine';
import { ArcReactor, CinematicImage, EASE, SectionHeading } from '../components/fx';

export default function ArmorsPage({ onOpenTitle }: { onOpenTitle: (t: MCUTitle) => void }) {
  const [searchParams] = useSearchParams();
  const [category, setCategory] = useState<(typeof ARMOR_CATEGORIES)[number]>('All');
  const [selectedId, setSelectedId] = useState<string>('mark-3');
  const [compareMode, setCompareMode] = useState(false);
  const [compareId, setCompareId] = useState<string>('mark-85');
  const [revealKey, setRevealKey] = useState(0);

  useEffect(() => {
    window.scrollTo(0, 0);
    document.title = 'Iron Man Armor Gallery — Mark I to Mark LXXXV | MCU Legacy';
  }, []);

  useEffect(() => {
    const suit = searchParams.get('suit');
    if (suit && ironManArmors.some((a) => a.id === suit)) {
      setSelectedId(suit);
      setRevealKey((k) => k + 1);
    }
  }, [searchParams]);

  const filtered = useMemo(() => {
    if (category === 'All') return ironManArmors;
    return ironManArmors.filter((a) => a.category === category);
  }, [category]);

  const selected = useMemo(
    () => ironManArmors.find((a) => a.id === selectedId) ?? ironManArmors[0],
    [selectedId],
  );

  const compared = useMemo(
    () => ironManArmors.find((a) => a.id === compareId) ?? ironManArmors[ironManArmors.length - 1],
    [compareId],
  );

  const selectSuit = (id: string) => {
    setSelectedId(id);
    setRevealKey((k) => k + 1);
    audioEngine.playArcPulse();
  };

  const renderMetricBar = (label: string, val: number, accent: string) => (
    <div key={label}>
      <div className="mb-1 flex justify-between font-mono text-[11px]">
        <span className="text-mist">{label}</span>
        <span className="font-bold text-bone">{val}%</span>
      </div>
      <div className="h-1.5 overflow-hidden rounded-full bg-white/10">
        <motion.div
          className="h-full rounded-full"
          style={{ backgroundColor: accent }}
          initial={{ width: 0 }}
          animate={{ width: `${val}%` }}
          transition={{ duration: 0.65, ease: EASE }}
        />
      </div>
    </div>
  );

  const movie = getTitleById(selected.titleId);

  return (
    <div className="relative min-h-screen overflow-hidden bg-ink pb-24 pt-28">
      <div
        aria-hidden
        className="pointer-events-none fixed inset-0 bg-[radial-gradient(60%_50%_at_75%_15%,rgba(245,196,81,0.09),transparent_70%),radial-gradient(50%_50%_at_15%_80%,rgba(229,19,43,0.09),transparent_70%)]"
      />

      <div className="relative z-10">
        <SectionHeading
          gold
          headingAs="h1"
          kicker="Hall of Armor · Curated Archive"
          title="Mark I To Mark LXXXV"
          aside={
            <div className="flex flex-wrap items-center gap-2.5">
              <Link
                to="/armory"
                className="inline-flex items-center gap-2 rounded-full border border-arc/45 bg-arc/12 px-5 py-2.5 text-xs font-bold uppercase tracking-[0.18em] text-arc transition hover:bg-arc hover:text-ink"
              >
                <Box className="h-4 w-4" /> Launch 3D Armory
              </Link>
              <button
                type="button"
                onClick={() => {
                  setCompareMode((v) => !v);
                  audioEngine.playUiTick();
                }}
                className={`inline-flex items-center gap-2 rounded-full border px-5 py-2.5 text-xs font-bold uppercase tracking-[0.18em] transition ${
                  compareMode
                    ? 'border-stark-gold bg-stark-gold text-ink'
                    : 'border-white/20 bg-ink-2 text-bone hover:border-stark-gold hover:text-stark-gold'
                }`}
              >
                <GitCompare className="h-4 w-4" />
                {compareMode ? 'Exit Comparison' : 'Compare Armors'}
              </button>
            </div>
          }
        />

        {/* Featured Armor Reveal Stage */}
        <div className="gutter mb-12">
          <AnimatePresence mode="wait">
            <motion.section
              key={`${selected.id}-${revealKey}`}
              initial={{ opacity: 0, y: 18, scale: 0.99 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.55, ease: EASE }}
              className="metallic-card relative overflow-hidden rounded-3xl shadow-2xl"
              style={{
                background: `radial-gradient(90% 80% at 80% 15%, ${selected.palette.via}, transparent 65%), linear-gradient(150deg, ${selected.palette.from}, ${selected.palette.to})`,
              }}
            >
              <div className="grid gap-8 p-6 sm:p-10 lg:grid-cols-[0.95fr_1.05fr] lg:items-center">
                {/* Visual Reveal Stage */}
                <div className="relative flex min-h-[340px] items-center justify-center overflow-hidden rounded-2xl border border-white/15 bg-black/50 sm:min-h-[420px]">
                  {selected.image ? (
                    <>
                      <CinematicImage
                        src={selected.image}
                        alt={selected.name}
                        className="h-full w-full"
                        imgClassName={`${selected.imagePosition ?? 'object-center'} object-cover`}
                      />
                      <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-black/25" />
                    </>
                  ) : (
                    <div className="relative flex flex-col items-center justify-center p-10 text-center">
                      <ArcReactor
                        size={200}
                        boosted
                        variant={selected.number === 1 ? 'mk1' : selected.number >= 50 ? 'mk85' : 'mk6'}
                      />
                      <p className="mt-5 font-mono text-[11px] uppercase tracking-[0.3em] text-silver">
                        Vector Schematic · No Licensed Photo Attached
                      </p>
                    </div>
                  )}

                  <span
                    className="absolute left-4 top-4 rounded-md bg-black/70 px-3 py-1 font-mono text-[11px] font-bold tracking-[0.22em] backdrop-blur"
                    style={{ color: selected.accent }}
                  >
                    #{String(selected.number).padStart(2, '0')} · {selected.category}
                  </span>
                </div>

                {/* Dossier Info */}
                <div className="space-y-5">
                  <div>
                    <p className="font-mono text-xs font-bold uppercase tracking-[0.28em]" style={{ color: selected.accent }}>
                      {selected.year} · {selected.firstAppearance}
                    </p>
                    <h2 className="mt-2 font-display text-[clamp(2.8rem,6vw,5rem)] leading-[0.86] tracking-wide text-bone">
                      {selected.mark}
                    </h2>
                    <p className="mt-1 font-serif text-xl italic text-silver">{selected.nickname}</p>
                  </div>

                  <p className="text-sm leading-relaxed text-bone/85 sm:text-base">{selected.summary}</p>

                  <div className="grid gap-2 text-xs sm:grid-cols-2">
                    <div className="rounded-xl border border-white/10 bg-black/45 p-3">
                      <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-smoke">Power Source</p>
                      <p className="mt-1 font-semibold text-bone">{selected.powerCore}</p>
                    </div>
                    <div className="rounded-xl border border-white/10 bg-black/45 p-3">
                      <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-smoke">Archive Status</p>
                      <p className="mt-1 font-semibold text-bone">{selected.status}</p>
                    </div>
                  </div>

                  {/* Verified highlights */}
                  <ul className="space-y-1.5 text-xs text-bone/85 sm:text-sm">
                    {selected.highlights.map((h) => (
                      <li key={h} className="flex items-start gap-2.5">
                        <Zap className="mt-0.5 h-3.5 w-3.5 shrink-0" style={{ color: selected.accent }} />
                        {h}
                      </li>
                    ))}
                  </ul>

                  {/* Simulated HUD metrics (clearly labeled) */}
                  <div className="rounded-2xl border border-white/10 bg-black/45 p-4">
                    <p className="mb-3 font-mono text-[10px] uppercase tracking-[0.22em] text-arc">
                      Simulated Interface Visualization (Non-Official Ratings)
                    </p>
                    <div className="grid gap-3 sm:grid-cols-2">
                      {renderMetricBar('Armor Integrity', selected.simulatedMetrics.armorIntegrity, selected.accent)}
                      {renderMetricBar('Mobility', selected.simulatedMetrics.mobility, '#7dd3fc')}
                      {renderMetricBar('Energy Output', selected.simulatedMetrics.energyOutput, '#f5c451')}
                      {renderMetricBar('Versatility', selected.simulatedMetrics.versatility, '#ff3d5a')}
                    </div>
                  </div>

                  {movie && (
                    <button
                      type="button"
                      onClick={() => onOpenTitle(movie)}
                      className="inline-flex items-center gap-2 rounded-full bg-bone px-5 py-2.5 text-xs font-extrabold uppercase tracking-[0.16em] text-ink transition hover:bg-stark-gold"
                    >
                      Open {movie.title} ({movie.year}) <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </div>
            </motion.section>
          </AnimatePresence>
        </div>

        {/* Side-by-Side Comparison Interface */}
        <AnimatePresence>
          {compareMode && (
            <motion.section
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="gutter mb-12 overflow-hidden"
            >
              <div className="glass-arc rounded-3xl p-6 sm:p-8">
                <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-[0.26em] text-arc">
                      Side-by-Side Analysis · Simulated Visualization Bars
                    </p>
                    <h3 className="mt-1 font-display text-3xl text-bone">
                      {selected.mark} vs {compared.mark}
                    </h3>
                  </div>
                  <select
                    aria-label="Choose second armor to compare"
                    value={compareId}
                    onChange={(e) => setCompareId(e.target.value)}
                    className="rounded-xl border border-arc/40 bg-ink px-4 py-2 text-xs font-semibold text-bone"
                  >
                    {ironManArmors.map((a) => (
                      <option key={a.id} value={a.id}>
                        Compare with {a.mark} ({a.year})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid gap-6 md:grid-cols-2">
                  {[selected, compared].map((suit: ArmorSpec) => (
                    <div key={suit.id} className="rounded-2xl border border-white/10 bg-ink/80 p-5">
                      <div className="mb-4 flex items-center justify-between">
                        <div>
                          <p className="font-display text-2xl text-bone">{suit.mark}</p>
                          <p className="text-xs text-mist">{suit.firstAppearance}</p>
                        </div>
                        <Shield className="h-5 w-5" style={{ color: suit.accent }} />
                      </div>
                      <p className="mb-4 text-xs text-bone/80">{suit.powerCore}</p>
                      <div className="space-y-3">
                        {renderMetricBar('Armor Integrity (Sim)', suit.simulatedMetrics.armorIntegrity, suit.accent)}
                        {renderMetricBar('Mobility (Sim)', suit.simulatedMetrics.mobility, '#7dd3fc')}
                        {renderMetricBar('Energy Output (Sim)', suit.simulatedMetrics.energyOutput, '#f5c451')}
                        {renderMetricBar('Versatility (Sim)', suit.simulatedMetrics.versatility, '#ff3d5a')}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </motion.section>
          )}
        </AnimatePresence>

        {/* Category Filter Tabs */}
        <div className="gutter mb-6 flex flex-wrap gap-2">
          {ARMOR_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`rounded-full border px-4 py-2 text-xs font-bold uppercase tracking-[0.16em] transition ${
                category === cat
                  ? 'border-stark-gold bg-stark-gold text-ink'
                  : 'border-white/15 bg-ink-2 text-mist hover:text-bone'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Armor Archive Grid */}
        <div className="gutter grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filtered.map((armor) => {
            const active = armor.id === selected.id;
            return (
              <button
                key={armor.id}
                type="button"
                onClick={() => selectSuit(armor.id)}
                className={`group relative flex flex-col justify-between overflow-hidden rounded-2xl border p-5 text-left transition hover:-translate-y-1 ${
                  active
                    ? 'border-stark-gold bg-stark-gold/10 shadow-[0_0_32px_rgba(245,196,81,0.2)]'
                    : 'border-white/10 bg-ink-2 hover:border-white/30'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between font-mono text-[10px] font-bold uppercase tracking-[0.2em]">
                    <span style={{ color: armor.accent }}>{armor.category}</span>
                    <span className="text-mist">{armor.year}</span>
                  </div>
                  <h3 className="mt-2 font-display text-3xl leading-none tracking-wide text-bone group-hover:text-stark-gold">
                    {armor.mark}
                  </h3>
                  <p className="mt-1 text-xs font-medium text-silver">{armor.nickname}</p>
                  <p className="mt-2 line-clamp-2 text-xs text-mist">{armor.summary}</p>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-3 font-mono text-[10px]">
                  <span className="truncate text-smoke">{armor.firstAppearance}</span>
                  <span className="shrink-0 font-bold text-stark-gold">{active ? 'ACTIVE' : 'SELECT →'}</span>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
