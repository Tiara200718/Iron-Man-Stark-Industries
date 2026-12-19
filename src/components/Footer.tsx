import { Link } from 'react-router-dom';
import { Sparkles } from 'lucide-react';
import { getPageById } from '../data/navigation';
import { SagaMark } from './PosterArt';

const STARK_LINKS = ['stark-industries', 'stark-armory', 'armors', 'tony-stark', 'avengers'].map(getPageById);
const UNIVERSE_LINKS = ['infinity-saga', 'multiverse', 'timeline', 'characters', 'doomsday'].map(getPageById);

export default function Footer({ onReplayIntro }: { onReplayIntro: () => void }) {
  return (
    <footer className="border-t border-white/10 bg-[#050508] py-16">
      <div className="gutter grid gap-10 md:grid-cols-[1.5fr_1fr_1fr_1fr]">
        <div>
          <SagaMark className="text-xl" />
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-mist">
            An interactive cinematic tribute to Iron Man &amp; the Marvel Cinematic Universe (2008–2026) — crafted with
            original Web Audio synthesis, engineering interfaces, and curated release archives.
          </p>
          <p className="mt-4 font-serif text-base italic text-stark-gold/90">
            “Part of the journey is the end.”
          </p>
          <p className="mt-3 text-[11px] leading-relaxed text-smoke">
            Unofficial fan tribute. Not affiliated with Marvel Studios or The Walt Disney Company. Technical HUD metrics and multiverse diagrams are clearly labeled simulated visualizations.
          </p>
        </div>

        <div>
          <p className="mb-3 font-mono text-[10.5px] font-bold uppercase tracking-[0.26em] text-arc">Iron Man Core</p>
          <ul className="space-y-2 text-sm text-mist">
            {STARK_LINKS.map((p) => (
              <li key={p.id}>
                <Link to={p.to} className="transition hover:text-bone">
                  {p.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <p className="mb-3 font-mono text-[10.5px] font-bold uppercase tracking-[0.26em] text-stark-gold">The Universe</p>
          <ul className="space-y-2 text-sm text-mist">
            {UNIVERSE_LINKS.map((p) => (
              <li key={p.id}>
                <Link
                  to={p.to}
                  className={`transition hover:text-bone ${p.id === 'doomsday' ? 'text-doom' : ''}`}
                >
                  {p.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <p className="mb-3 font-mono text-[10.5px] font-bold uppercase tracking-[0.26em] text-silver">Command</p>
          <button
            type="button"
            onClick={onReplayIntro}
            className="inline-flex items-center gap-2 rounded-xl border border-arc/25 bg-arc/[0.06] px-4 py-2 text-xs font-semibold tracking-wider text-bone transition hover:border-arc hover:text-arc"
          >
            <Sparkles className="h-3.5 w-3.5 text-arc" /> Replay Opening Sequence
          </button>
          <p className="mt-4 text-xs text-smoke">
            Shortcuts: <code className="text-arc">Ctrl/⌘ K</code> Command Palette · <code className="text-mist">Esc</code> Close
          </p>
          <p className="mt-2 text-[11px] text-smoke">
            Tip: Type <code className="text-arc">JARVIS</code> or <code className="text-stark-gold">3000</code> anywhere for a hidden Stark tribute.
          </p>
        </div>
      </div>
    </footer>
  );
}
