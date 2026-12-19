import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useMotionValue, useScroll, useSpring, useTransform } from 'framer-motion';
import { ArrowDown, Compass, Play, Shield } from 'lucide-react';
import { mcuTitles, getTitleById } from '../data/mcuTitles';
import type { MCUTitle } from '../types/mcu';
import { useFinePointer } from '../hooks/useMedia';
import { useSmoothScroll } from '../hooks/smoothScroll';
import { audioEngine } from '../utils/audioEngine';
import { ArcReactor, EASE, Magnetic, Particles } from './fx';

const container = { hidden: {}, show: { transition: { staggerChildren: 0.08, delayChildren: 0.14 } } };
const item = {
  hidden: { opacity: 0, y: 24, filter: 'blur(8px)' },
  show: { opacity: 1, y: 0, filter: 'blur(0px)', transition: { duration: 0.85, ease: EASE } },
};

export default function HeroSection({
  onPlayReel,
  onOpenTitle,
  onNotify,
}: {
  onPlayReel: () => void;
  onOpenTitle: (t: MCUTitle) => void;
  onNotify?: (msg: string) => void;
}) {
  const ref = useRef<HTMLElement>(null);
  const fine = useFinePointer();
  const { scrollTo } = useSmoothScroll();
  const [reactorBoost, setReactorBoost] = useState(false);
  const [pulseCount, setPulseCount] = useState(0);

  const ironMan = getTitleById('iron-man')!;

  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  const bgY = useTransform(scrollYProgress, [0, 1], ['0%', '16%']);
  const reactorY = useTransform(scrollYProgress, [0, 1], ['0%', '20%']);
  const textY = useTransform(scrollYProgress, [0, 1], ['0%', '-18%']);
  const fade = useTransform(scrollYProgress, [0, 0.82], [1, 0]);

  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const px = useSpring(mx, { stiffness: 55, damping: 18 });
  const py = useSpring(my, { stiffness: 55, damping: 18 });
  const glowX = useTransform(px, [-1, 1], ['-4%', '4%']);
  const chipX = useTransform(px, [-1, 1], [12, -12]);
  const chipY = useTransform(py, [-1, 1], [8, -8]);

  const pulseReactor = () => {
    const next = pulseCount + 1;
    setPulseCount(next);
    setReactorBoost((b) => !b);
    audioEngine.playArcPulse();
    if (next === 5 && onNotify) {
      setReactorBoost(true);
      audioEngine.playHeroicSwell();
      onNotify('EASTER EGG UNLOCKED: “I love you 3000.” — Arc Core Overdrive engaged.');
    }
  };

  return (
    <section
      id="top"
      ref={ref}
      className="relative flex min-h-[100svh] items-center overflow-hidden pt-20"
      onPointerMove={(e) => {
        if (!fine) return;
        mx.set((e.clientX / window.innerWidth) * 2 - 1);
        my.set((e.clientY / window.innerHeight) * 2 - 1);
      }}
    >
      {/* Full-bleed atmospheric Iron Man portrait layer on right */}
      <motion.div aria-hidden style={{ y: bgY }} className="pointer-events-none absolute inset-0">
        <div className="absolute inset-y-0 right-0 w-full opacity-35 sm:w-[70%] lg:w-[58%] lg:opacity-55">
          <img
            src="/assets/rdj-stark.jpg"
            alt=""
            className="h-full w-full object-cover object-top mix-blend-lighten"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-ink via-ink/65 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-t from-ink via-transparent to-ink/70" />
        </div>
      </motion.div>

      {/* Crimson, Gold & Arc Reactor ambient light wash */}
      <motion.div aria-hidden className="pointer-events-none absolute inset-0" style={{ x: glowX }}>
        <div className="absolute right-[-6%] top-[-8%] h-[82vh] w-[70vw] rounded-full bg-[radial-gradient(closest-side,rgba(229,19,43,0.28),rgba(245,196,81,0.09)_50%,transparent)] blur-3xl lg:w-[55vw]" />
        <div className="absolute bottom-[-22%] left-[-10%] h-[65vh] w-[58vw] rounded-full bg-[radial-gradient(closest-side,rgba(125,211,252,0.14),transparent)] blur-3xl" />
      </motion.div>

      <Particles count={44} color="245,196,81" className="z-[1]" />

      <div aria-hidden className="pointer-events-none absolute inset-0 z-[1] overflow-hidden">
        <span className="light-streak left-[30%] top-[24%] w-[46vw]" style={{ animationDelay: '0.6s' }} />
        <span className="light-streak left-[20%] top-[72%] w-[38vw]" style={{ animationDelay: '3.6s' }} />
      </div>

      <div className="gutter relative z-[4] grid w-full items-center gap-10 py-10 lg:grid-cols-[1.18fr_0.82fr] lg:py-16">
        {/* Hero Editorial Copy */}
        <motion.div style={{ y: textY, opacity: fade }} variants={container} initial="hidden" animate="show">
          <motion.div variants={item} className="mb-4 flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-2 rounded-full border border-stark-gold/40 bg-stark-gold/10 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.28em] text-stark-gold">
              <span className="h-1.5 w-1.5 rounded-full bg-arc shadow-[0_0_8px_#7dd3fc]" />
              2008 – 2026 · Earth-616 Archive
            </span>
            <span className="text-[11px] font-medium uppercase tracking-[0.22em] text-mist">
              {mcuTitles.length} Films, Series &amp; Specials
            </span>
          </motion.div>

          <motion.h1
            variants={item}
            className="font-display leading-[0.85] tracking-[0.02em] text-bone drop-shadow-[0_12px_36px_rgba(0,0,0,0.65)]"
            style={{ fontSize: 'clamp(3.15rem, 7.6vw, 6.8rem)' }}
          >
            ONE MAN.
            <br />
            <span className="shimmer-gold">ONE ARMOR.</span>
            <br />
            AN <span className="text-crimson-2">INFINITE</span> LEGACY.
          </motion.h1>

          <motion.p
            variants={item}
            className="mt-5 max-w-xl font-serif text-xl italic leading-snug text-bone/90 sm:text-2xl"
          >
            From the cave that changed everything to the battles that defined a universe.
          </motion.p>

          <motion.p
            variants={item}
            className="mt-4 max-w-lg text-sm leading-relaxed text-mist sm:text-[15px]"
          >
            Step inside Tony Stark’s engineering archive and relive eighteen years of Marvel Studios cinema — from the Mark I prototype
            to the Infinity Saga, the Multiverse fractures, and the road to Avengers: Doomsday.
          </motion.p>

          <motion.div variants={item} className="mt-8 flex flex-wrap items-center gap-3">
            <Magnetic>
              <button
                type="button"
                onClick={() => scrollTo('#collection')}
                className="flex min-h-12 items-center gap-2.5 rounded-md bg-gradient-to-r from-bone to-stark-gold px-6 py-3 text-xs font-extrabold uppercase tracking-[0.16em] text-ink shadow-[0_0_32px_rgba(245,196,81,0.28)] transition hover:brightness-105 sm:px-7"
              >
                <Compass className="h-4 w-4" /> Explore The MCU
              </button>
            </Magnetic>

            <Magnetic>
              <Link
                to="/iron-man"
                className="glass-gold flex min-h-12 items-center gap-2 rounded-md px-5 py-3 text-xs font-bold uppercase tracking-[0.16em] text-stark-gold transition hover:bg-stark-gold/20 sm:px-6"
              >
                <Shield className="h-4 w-4" /> The Iron Man Legacy
              </Link>
            </Magnetic>

            <button
              type="button"
              data-cursor="play"
              onClick={onPlayReel}
              className="glass flex min-h-12 items-center gap-2 rounded-md px-5 py-3 text-xs font-bold uppercase tracking-[0.15em] text-bone transition hover:border-arc/50 hover:text-arc"
            >
              <Play className="h-3.5 w-3.5 fill-current" /> Experience The Saga
            </button>
          </motion.div>

          <motion.button
            variants={item}
            type="button"
            onClick={() => scrollTo('#story-journey')}
            className="mt-10 inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.28em] text-mist transition hover:text-stark-gold"
          >
            <ArrowDown className="h-3.5 w-3.5 animate-bounce text-stark-gold" /> Begin The Six-Chapter Journey
          </motion.button>
        </motion.div>

        {/* Right Interactive Arc Reactor Showcase */}
        <motion.div
          style={{ y: reactorY, opacity: fade }}
          className="relative mx-auto flex items-center justify-center lg:ml-auto lg:mr-0"
        >
          <div className="relative flex items-center justify-center p-6 sm:p-10">
            <div className="hidden sm:block">
              <ArcReactor
                size={340}
                boosted={reactorBoost}
                variant={reactorBoost ? 'mk85' : 'mk6'}
                onClick={pulseReactor}
                label="Activate Arc Reactor core pulse"
              />
            </div>
            <div className="sm:hidden">
              <ArcReactor
                size={230}
                boosted={reactorBoost}
                variant={reactorBoost ? 'mk85' : 'mk6'}
                onClick={pulseReactor}
                label="Activate Arc Reactor core pulse"
              />
            </div>

            {/* Selective floating museum placards */}
            <motion.button
              type="button"
              onClick={() => onOpenTitle(ironMan)}
              style={{ x: chipX, y: chipY }}
              className="glass-gold absolute -left-2 top-6 hidden rounded-xl px-4 py-2.5 text-left transition hover:scale-105 md:block"
            >
              <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-stark-gold">May 2, 2008</p>
              <p className="text-xs font-semibold text-bone">Iron Man · Genesis</p>
            </motion.button>

            <motion.div
              style={{ x: chipX, y: chipY }}
              className="glass-arc absolute -right-2 top-16 hidden rounded-xl px-4 py-2.5 md:block"
            >
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-arc">
                {reactorBoost ? 'CORE: OVERDRIVE' : 'CORE: NOMINAL'}
              </p>
              <p className="text-xs font-semibold text-bone">Click Reactor to Pulse</p>
            </motion.div>

            <Link
              to="/armors"
              className="glass absolute -bottom-1 right-4 hidden rounded-xl border-white/15 px-4 py-2.5 transition hover:border-stark-gold md:block"
            >
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-stark-gold">Armor Vault</p>
              <p className="text-xs font-semibold text-bone">Mark I → Mark LXXXV</p>
            </Link>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
