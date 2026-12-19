import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Activity, ArrowRight, Cpu, Layers, Power, Shield, Sliders, Zap } from 'lucide-react';
import { mcuTitles } from '../data/mcuTitles';
import { ironManArmors } from '../data/armors';
import { characters } from '../data/characters';
import type { MCUTitle } from '../types/mcu';
import { audioEngine } from '../utils/audioEngine';
import { ArcReactor, EASE, SectionHeading } from '../components/fx';

type ReactorVariant = 'mk1' | 'mk6' | 'mk85';

export default function StarkIndustriesPage({
  onOpenTitle,
  onNotify,
}: {
  onOpenTitle: (t: MCUTitle) => void;
  onNotify?: (msg: string) => void;
}) {
  const [variant, setVariant] = useState<ReactorVariant>('mk6');
  const [overdrive, setOverdrive] = useState(false);
  const [powerLevel, setPowerLevel] = useState(78);
  const [commandMode, setCommandMode] = useState(false);
  const [selectedArmorIdx, setSelectedArmorIdx] = useState(2); // Mark III

  useEffect(() => {
    window.scrollTo(0, 0);
    document.title = 'Stark Industries — Interactive Command Center | MCU Legacy';
  }, []);

  const activeArmor = ironManArmors[selectedArmorIdx];

  const triggerOverdrive = () => {
    const next = !overdrive;
    setOverdrive(next);
    setPowerLevel(next ? 100 : 78);
    audioEngine.playArcPulse();
    if (onNotify) {
      onNotify(next ? 'Simulated Stark Core: Overdrive engaged.' : 'Simulated Stark Core: Nominal operating output.');
    }
  };

  const cycleVariant = (v: ReactorVariant) => {
    setVariant(v);
    audioEngine.playUiTick();
  };

  const simulatedSystems = [
    { label: 'Repulsor Capacitors', status: overdrive ? 'OVERCHARGE' : 'READY', val: overdrive ? 100 : 88, color: 'bg-arc' },
    { label: 'Flight Stabilizers', status: 'CALIBRATED', val: Math.min(100, powerLevel + 6), color: 'bg-stark-gold' },
    { label: 'HUD Neural Link', status: 'ONLINE', val: 94, color: 'bg-arc' },
    { label: 'Nanotech Reserve', status: variant === 'mk85' ? 'ACTIVE' : 'STANDBY', val: variant === 'mk85' ? 96 : 42, color: 'bg-crimson-2' },
  ];

  const arcCoreSpecs = {
    mk1: { name: 'Mark I Miniature Core', output: '3 GJ/s (Story Reference)', material: 'Palladium Ring Array' },
    mk6: { name: 'Mark VI Clean Element', output: 'High-Efficiency (Fictional)', material: 'Synthesized Triangular Core' },
    mk85: { name: 'Mark LXXXV Nano-RT', output: 'Adaptive Surge (Simulated)', material: 'Programmable Housing Unit' },
  };

  return (
    <div className="stark-grid relative min-h-screen overflow-hidden bg-[#04060a] pb-24 pt-28">
      {/* Subtle blueprint scan beam */}
      <div
        aria-hidden
        className="hud-scan pointer-events-none fixed inset-x-0 top-0 z-[5] h-px bg-gradient-to-r from-transparent via-arc/45 to-transparent"
      />
      <div
        aria-hidden
        className="pointer-events-none fixed inset-0 bg-[radial-gradient(60%_50%_at_50%_15%,rgba(125,211,252,0.12),transparent_70%),radial-gradient(50%_50%_at_85%_80%,rgba(245,196,81,0.06),transparent_70%)]"
      />

      <div className="relative z-10">
        <SectionHeading
          arc
          headingAs="h1"
          kicker="Simulated Engineering Laboratory · Fictional Interface Data"
          title="Stark Industries Command Center"
          aside={
            <button
              type="button"
              onClick={() => {
                setCommandMode((m) => !m);
                audioEngine.playPanelTick();
              }}
              className={`inline-flex items-center gap-2 rounded-full border px-5 py-2.5 font-mono text-xs font-bold uppercase tracking-[0.2em] transition ${
                commandMode
                  ? 'border-stark-gold bg-stark-gold text-ink shadow-[0_0_24px_rgba(245,196,81,0.3)]'
                  : 'border-arc/40 bg-arc/10 text-arc hover:bg-arc/20'
              }`}
            >
              <Layers className="h-3.5 w-3.5" />
              {commandMode ? 'Exit Archive Grid' : 'Command Archive Mode'}
            </button>
          }
        />

        {/* Clear disclaimer badge */}
        <div className="gutter mb-8">
          <div className="inline-flex flex-wrap items-center gap-2 rounded-xl border border-arc/25 bg-black/50 px-4 py-2 font-mono text-[11px] text-silver backdrop-blur">
            <span className="h-2 w-2 rounded-full bg-arc" />
            <span>STARK.OS v85.4 · Telemetry meters, power readouts, and schematics are simulated fictional interface visualizations.</span>
          </div>
        </div>

        {/* Main Command Center Grid */}
        <div className="gutter grid gap-6 lg:grid-cols-[1.05fr_1fr]">
          {/* Left: Interactive Arc Reactor Console */}
          <motion.section
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: EASE }}
            className="glass-arc flex flex-col justify-between rounded-3xl p-6 sm:p-9"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.28em] text-arc">Primary Power Core</p>
                <h2 className="mt-1 font-display text-3xl tracking-wide text-bone">{arcCoreSpecs[variant].name}</h2>
              </div>
              <span
                className={`rounded-full border px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-[0.2em] ${
                  overdrive ? 'border-stark-gold bg-stark-gold/20 text-stark-gold' : 'border-arc/40 bg-arc/10 text-arc'
                }`}
              >
                {overdrive ? 'OVERDRIVE' : 'NOMINAL'}
              </span>
            </div>

            <div className="my-8 flex flex-col items-center justify-center">
              <ArcReactor
                size={270}
                boosted={overdrive}
                variant={variant}
                onClick={triggerOverdrive}
                label="Toggle Arc Reactor overdrive"
              />
              <p className="mt-5 font-mono text-xs text-mist">
                Output Level: <strong className="text-bone">{powerLevel}%</strong> · {arcCoreSpecs[variant].material}
              </p>
            </div>

            {/* Variant switcher + Output slider */}
            <div className="space-y-4 border-t border-white/10 pt-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex gap-2">
                  {(['mk1', 'mk6', 'mk85'] as const).map((v) => (
                    <button
                      key={v}
                      type="button"
                      onClick={() => cycleVariant(v)}
                      className={`rounded-lg border px-3 py-1.5 font-mono text-xs font-bold uppercase transition ${
                        variant === v
                          ? 'border-arc bg-arc text-ink'
                          : 'border-white/15 bg-ink/70 text-mist hover:text-bone'
                      }`}
                    >
                      {v === 'mk1' ? 'Mk I' : v === 'mk6' ? 'Mk VI' : 'Mk LXXXV'}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={triggerOverdrive}
                  className="inline-flex items-center gap-2 rounded-lg bg-stark-gold px-4 py-1.5 font-mono text-xs font-bold uppercase text-ink transition hover:brightness-105"
                >
                  <Power className="h-3.5 w-3.5" /> {overdrive ? 'Stabilize' : 'Pulse Overdrive'}
                </button>
              </div>

              <div className="flex items-center gap-3">
                <Sliders className="h-4 w-4 shrink-0 text-arc" />
                <input
                  type="range"
                  min={20}
                  max={100}
                  value={powerLevel}
                  onChange={(e) => setPowerLevel(Number(e.target.value))}
                  aria-label="Simulated reactor output level"
                  className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-white/15 accent-[#7dd3fc]"
                />
                <span className="w-10 text-right font-mono text-xs text-bone">{powerLevel}%</span>
              </div>
            </div>
          </motion.section>

          {/* Right: Simulated Telemetry & Engineering Schematic SVG */}
          <div className="space-y-6">
            {/* System Status Panel */}
            <motion.section
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.08, ease: EASE }}
              className="metallic-card rounded-3xl p-6 sm:p-7"
            >
              <div className="mb-4 flex items-center justify-between">
                <h2 className="flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-[0.26em] text-arc">
                  <Activity className="h-4 w-4" /> System Diagnostics (Simulated)
                </h2>
                <span className="font-mono text-[10px] text-smoke">DIAG-04</span>
              </div>

              <div className="space-y-4">
                {simulatedSystems.map((sys) => (
                  <div key={sys.label}>
                    <div className="mb-1.5 flex items-center justify-between font-mono text-xs">
                      <span className="text-bone/90">{sys.label}</span>
                      <span className="text-mist">
                        {sys.status} · <strong className="text-bone">{sys.val}%</strong>
                      </span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-white/10">
                      <motion.div
                        className={`h-full ${sys.color}`}
                        initial={{ width: 0 }}
                        animate={{ width: `${sys.val}%` }}
                        transition={{ duration: 0.65, ease: EASE }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </motion.section>

            {/* Technical Engineering Schematic SVG (Original Vector Art) */}
            <motion.section
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.14, ease: EASE }}
              className="glass-arc rounded-3xl p-6 sm:p-7"
            >
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <h2 className="flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-[0.26em] text-stark-gold">
                  <Cpu className="h-4 w-4" /> Armor Schematic Preview
                </h2>
                <select
                  aria-label="Select armor schematic"
                  value={selectedArmorIdx}
                  onChange={(e) => setSelectedArmorIdx(Number(e.target.value))}
                  className="rounded-lg border border-arc/30 bg-ink px-3 py-1 font-mono text-xs text-bone"
                >
                  {ironManArmors.map((a, i) => (
                    <option key={a.id} value={i}>
                      {a.mark} — {a.nickname}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid gap-4 sm:grid-cols-[0.9fr_1.1fr] sm:items-center">
                {/* Wireframe Helmet / Chestplate Blueprint SVG */}
                <div className="relative flex aspect-square items-center justify-center overflow-hidden rounded-2xl border border-arc/25 bg-[#050a12]">
                  <svg viewBox="0 0 200 200" className="h-[88%] w-[88%]" fill="none" aria-hidden>
                    <circle cx="100" cy="100" r="88" stroke="#7dd3fc" strokeOpacity="0.2" strokeDasharray="4 6" />
                    <circle cx="100" cy="100" r="68" stroke="#f5c451" strokeOpacity="0.22" strokeDasharray="8 6" />
                    {/* Stylized geometric armored helmet blueprint */}
                    <path
                      d="M66 36 L100 22 L134 36 L146 86 L138 142 L100 174 L62 142 L54 86 Z"
                      stroke={activeArmor.accent}
                      strokeWidth="1.8"
                      fill={`${activeArmor.accent}14`}
                    />
                    <path
                      d="M72 48 L100 38 L128 48 L124 88 L100 94 L76 88 Z"
                      stroke="#7dd3fc"
                      strokeWidth="1.3"
                    />
                    {/* Visor eyes */}
                    <polygon points="72,96 94,102 90,109 70,104" fill="#bae6fd" fillOpacity="0.85" />
                    <polygon points="128,96 106,102 110,109 130,104" fill="#bae6fd" fillOpacity="0.85" />
                    {/* Jawline callouts */}
                    <path d="M68 128 L100 138 L132 128" stroke={activeArmor.secondary} strokeWidth="1.4" />
                    <line x1="20" y1="102" x2="62" y2="102" stroke="#7dd3fc" strokeOpacity="0.45" strokeDasharray="3 3" />
                    <line x1="138" y1="102" x2="180" y2="102" stroke="#7dd3fc" strokeOpacity="0.45" strokeDasharray="3 3" />
                  </svg>
                  <span className="absolute bottom-2 right-2 font-mono text-[9px] text-arc/80">
                    WIREFRAME · {activeArmor.mark}
                  </span>
                </div>

                <div className="space-y-3 text-xs">
                  <div>
                    <p className="font-display text-2xl leading-none text-bone">{activeArmor.name}</p>
                    <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.2em] text-arc">
                      {activeArmor.firstAppearance}
                    </p>
                  </div>
                  <p className="leading-relaxed text-mist">{activeArmor.summary}</p>
                  <div className="grid grid-cols-2 gap-2 pt-1 font-mono text-[10px]">
                    <div className="rounded-lg border border-white/10 bg-ink/80 p-2">
                      <span className="text-smoke">INTEGRITY (SIM)</span>
                      <p className="mt-0.5 text-sm font-bold text-stark-gold">{activeArmor.simulatedMetrics.armorIntegrity}%</p>
                    </div>
                    <div className="rounded-lg border border-white/10 bg-ink/80 p-2">
                      <span className="text-smoke">MOBILITY (SIM)</span>
                      <p className="mt-0.5 text-sm font-bold text-arc">{activeArmor.simulatedMetrics.mobility}%</p>
                    </div>
                  </div>
                  <Link
                    to={`/armors?suit=${activeArmor.id}`}
                    className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-stark-gold hover:underline"
                  >
                    Open Full Suit File <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            </motion.section>
          </div>
        </div>

        {/* Archive Metrics Row */}
        <div className="gutter mt-8 grid gap-4 sm:grid-cols-3">
          <div className="metallic-card rounded-2xl p-6">
            <Zap className="mb-2 h-5 w-5 text-arc" />
            <p className="font-display text-4xl text-bone">{mcuTitles.length}</p>
            <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-mist">Indexed MCU Releases</p>
          </div>
          <div className="metallic-card rounded-2xl p-6">
            <Shield className="mb-2 h-5 w-5 text-stark-gold" />
            <p className="font-display text-4xl text-bone">{ironManArmors.length}</p>
            <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-mist">Curated Armors (Mk I–LXXXV)</p>
          </div>
          <div className="metallic-card rounded-2xl p-6">
            <Cpu className="mb-2 h-5 w-5 text-crimson-2" />
            <p className="font-display text-4xl text-bone">{characters.length}</p>
            <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-mist">Hero &amp; Team Dossiers</p>
          </div>
        </div>

        {/* Optional Command-Center Mode: Compact Archive Matrix */}
        {commandMode && (
          <motion.section
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            className="gutter mt-10"
          >
            <div className="glass-arc rounded-3xl p-6">
              <div className="mb-5 flex items-center justify-between">
                <h3 className="font-mono text-xs font-bold uppercase tracking-[0.28em] text-arc">
                  Command Matrix — All {mcuTitles.length} MCU Entries
                </h3>
                <span className="font-mono text-[10px] text-mist">Click any entry to inspect</span>
              </div>
              <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {mcuTitles.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => onOpenTitle(t)}
                    className="flex items-center justify-between gap-2 rounded-lg border border-white/10 bg-ink/80 px-3 py-2 text-left font-mono text-[11px] transition hover:border-arc/60 hover:bg-arc/10"
                  >
                    <span className="truncate text-bone">{t.title}</span>
                    <span className="shrink-0 text-arc">P{t.phase}·{t.year}</span>
                  </button>
                ))}
              </div>
            </div>
          </motion.section>
        )}
      </div>
    </div>
  );
}
