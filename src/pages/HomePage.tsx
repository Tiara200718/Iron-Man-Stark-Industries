import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Clock, Cpu, Gem, Orbit, Shield, Sparkles } from 'lucide-react';
import type { MCUTitle } from '../types/mcu';
import HeroSection from '../components/HeroSection';
import StoryJourney from '../components/StoryJourney';
import QuickRails from '../components/QuickRails';
import IronManShowcase from '../components/IronManShowcase';
import PinnedShowcase from '../components/PinnedShowcase';
import PhaseCatalog from '../components/PhaseCatalog';
import { characters } from '../data/characters';
import { Magnetic } from '../components/fx';

export default function HomePage({
  watchlist,
  recentlyViewed,
  isInWatchlist,
  isFavorite,
  onToggleWatchlist,
  onToggleFavorite,
  onOpenTitle,
  onWatchTrailer,
  onPlayReel,
  onNotify,
}: {
  watchlist: string[];
  recentlyViewed: string[];
  favorites: string[];
  isInWatchlist: (id: string) => boolean;
  isFavorite: (id: string) => boolean;
  onToggleWatchlist: (id: string) => void;
  onToggleFavorite: (id: string) => void;
  onOpenTitle: (t: MCUTitle) => void;
  onWatchTrailer: (t: MCUTitle) => void;
  onPlayReel: () => void;
  onNotify: (msg: string) => void;
}) {
  useEffect(() => {
    document.title = 'Iron Man & MCU Legacy — The Complete Saga (2008–2026)';
  }, []);

  return (
    <>
      <HeroSection onPlayReel={onPlayReel} onOpenTitle={onOpenTitle} onNotify={onNotify} />

      <StoryJourney />

      <IronManShowcase onOpenTitle={onOpenTitle} onWatchTrailer={onWatchTrailer} />

      {/* Stark Command Center & Experience Portals */}
      <section className="gutter py-12 sm:py-16">
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
          <Link
            to="/stark-industries"
            className="stark-grid group relative overflow-hidden rounded-2xl border border-arc/25 bg-ink-2/90 p-7 transition hover:border-arc/70"
          >
            <Cpu className="mb-4 h-7 w-7 text-arc" />
            <p className="font-mono text-[10px] font-bold uppercase tracking-[0.26em] text-arc">Interactive Lab</p>
            <h3 className="mt-2 font-display text-3xl tracking-wide text-bone">Stark Industries</h3>
            <p className="mt-2 text-xs leading-relaxed text-mist">
              Arc Reactor energy console, HUD telemetry, engineering schematics, and command-center archive mode.
            </p>
            <span className="mt-5 inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.2em] text-arc transition group-hover:translate-x-1">
              Enter Lab <ArrowRight className="h-3.5 w-3.5" />
            </span>
          </Link>

          <Link
            to="/armors"
            className="metallic-card group relative overflow-hidden rounded-2xl p-7 transition hover:border-stark-gold/70"
          >
            <Shield className="mb-4 h-7 w-7 text-stark-gold" />
            <p className="text-[10px] font-bold uppercase tracking-[0.26em] text-stark-gold">Mark I — LXXXV</p>
            <h3 className="mt-2 font-display text-3xl tracking-wide text-bone">Armor Vault</h3>
            <p className="mt-2 text-xs leading-relaxed text-mist">
              Explore iconic suits with cinematic armor reveals, film appearances, and side-by-side comparison.
            </p>
            <span className="mt-5 inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.2em] text-stark-gold transition group-hover:translate-x-1">
              Inspect Suits <ArrowRight className="h-3.5 w-3.5" />
            </span>
          </Link>

          <Link
            to="/infinity-saga"
            className="glass-cosmic group relative overflow-hidden rounded-2xl p-7 transition hover:border-stark-gold/60"
          >
            <Gem className="mb-4 h-7 w-7 text-stark-gold" />
            <p className="text-[10px] font-bold uppercase tracking-[0.26em] text-cosmic">Phases 1 — 3</p>
            <h3 className="mt-2 font-display text-3xl tracking-wide text-bone">Infinity Saga</h3>
            <p className="mt-2 text-xs leading-relaxed text-mist">
              Interactive six-stone archive covering the Tesseract, Aether, Orb, Scepter, Eye, and Vormir.
            </p>
            <span className="mt-5 inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.2em] text-stark-gold transition group-hover:translate-x-1">
              Explore Stones <ArrowRight className="h-3.5 w-3.5" />
            </span>
          </Link>

          <Link
            to="/multiverse"
            className="group relative overflow-hidden rounded-2xl border border-doom/25 bg-gradient-to-br from-[#120a24] via-ink-2 to-[#061816] p-7 transition hover:border-doom/70"
          >
            <Orbit className="mb-4 h-7 w-7 text-doom" />
            <p className="text-[10px] font-bold uppercase tracking-[0.26em] text-doom">Phases 4 — 6</p>
            <h3 className="mt-2 font-display text-3xl tracking-wide text-bone">Multiverse Saga</h3>
            <p className="mt-2 text-xs leading-relaxed text-mist">
              Traverse dimensional branches, TVA anomalies, reality fractures, and the road to Doomsday.
            </p>
            <span className="mt-5 inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.2em] text-doom transition group-hover:translate-x-1">
              Enter Realities <ArrowRight className="h-3.5 w-3.5" />
            </span>
          </Link>
        </div>
      </section>

      <PinnedShowcase onOpen={onOpenTitle} />

      <QuickRails
        watchlist={watchlist}
        recentlyViewed={recentlyViewed}
        isInWatchlist={isInWatchlist}
        onToggleWatchlist={onToggleWatchlist}
        onOpenTitle={onOpenTitle}
      />

      <PhaseCatalog
        isInWatchlist={isInWatchlist}
        isFavorite={isFavorite}
        onToggleWatchlist={onToggleWatchlist}
        onToggleFavorite={onToggleFavorite}
        onOpenTitle={onOpenTitle}
      />

      {/* Timeline & Character Bridge */}
      <section className="gutter py-12 sm:py-16">
        <div className="grid gap-6 md:grid-cols-2">
          <Link
            to="/timeline"
            className="group relative overflow-hidden rounded-2xl border border-stark-gold/25 bg-gradient-to-br from-[#1b080d] via-ink-2 to-ink p-8 transition hover:border-stark-gold/65"
          >
            <Clock className="mb-4 h-7 w-7 text-stark-gold" />
            <p className="text-[11px] font-bold uppercase tracking-[0.28em] text-stark-gold">2008 — 2026 Chronicle</p>
            <h3 className="mt-2 font-display text-4xl tracking-wide text-bone sm:text-5xl">MCU Interactive Timeline</h3>
            <p className="mt-2 max-w-md text-sm text-mist">
              Switch between Official Release Order and Chronological Story Order in vertical or horizontal museum layouts.
            </p>
            <span className="mt-6 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.22em] text-stark-gold transition group-hover:translate-x-1">
              Explore Timeline <ArrowRight className="h-4 w-4" />
            </span>
          </Link>

          <Link
            to="/avengers"
            className="group relative overflow-hidden rounded-2xl border border-crimson/30 bg-gradient-to-br from-[#0e1526] via-ink-2 to-ink p-8 transition hover:border-crimson-2"
          >
            <Shield className="mb-4 h-7 w-7 text-crimson-2" />
            <p className="text-[11px] font-bold uppercase tracking-[0.28em] text-crimson-2">{characters.length} Iconic Dossiers</p>
            <h3 className="mt-2 font-display text-4xl tracking-wide text-bone sm:text-5xl">Avengers Experience</h3>
            <p className="mt-2 max-w-md text-sm text-mist">
              Meet Earth’s Mightiest Heroes, filter by team affiliation, and launch the interactive Assemble cinematic tribute.
            </p>
            <span className="mt-6 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.22em] text-crimson-2 transition group-hover:translate-x-1">
              Avengers Assemble <ArrowRight className="h-4 w-4" />
            </span>
          </Link>
        </div>
      </section>

      {/* Avengers: Doomsday Finale Callout */}
      <section className="relative overflow-hidden py-24 text-center sm:py-32">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_60%_at_50%_50%,rgba(45,212,191,0.14),rgba(229,19,43,0.14)_50%,transparent_75%)]"
        />
        <div className="gutter relative z-10 mx-auto max-w-3xl">
          <p className="inline-flex items-center gap-2 rounded-full border border-doom/40 bg-doom/10 px-4 py-1 text-[11px] font-bold uppercase tracking-[0.32em] text-doom">
            <Sparkles className="h-3.5 w-3.5" /> THE PHASE 6 CLIMAX · DECEMBER 18, 2026
          </p>
          <h2 className="mt-5 font-display text-[clamp(3.2rem,10vw,7.5rem)] leading-[0.85] tracking-wide text-bone">
            AVENGERS: <span className="text-doom">DOOMSDAY</span>
          </h2>
          <p className="mt-4 text-base text-mist sm:text-lg">
            All timelines converge. Enter the dedicated finale experience featuring cast announcements, live countdown, and the road from Endgame.
          </p>
          <div className="mt-8 flex justify-center">
            <Magnetic>
              <Link
                to="/doomsday"
                className="inline-flex items-center gap-3 rounded-full bg-gradient-to-r from-doom via-[#6ee7b7] to-bone px-8 py-4 text-sm font-extrabold uppercase tracking-[0.16em] text-ink shadow-[0_0_50px_rgba(45,212,191,0.32)] transition hover:scale-[1.02]"
              >
                Enter Doomsday Finale <ArrowRight className="h-4 w-4" />
              </Link>
            </Magnetic>
          </div>
        </div>
      </section>
    </>
  );
}
