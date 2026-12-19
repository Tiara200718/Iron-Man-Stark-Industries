import { useLayoutEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useMotionValue, useScroll, useSpring, useTransform } from 'framer-motion';
import { getTitleById } from '../data/mcuTitles';
import type { MCUTitle } from '../types/mcu';
import { useDesktop, useReducedMotionPref } from '../hooks/useMedia';
import { EASE, RevealText, Tilt } from './fx';
import { TitleArt } from './PosterArt';

const TENTPOLE_IDS = [
  'iron-man',
  'the-avengers',
  'avengers-infinity-war',
  'avengers-endgame',
  'the-fantastic-four-first-steps',
  'avengers-doomsday',
];

export default function PinnedShowcase({ onOpen }: { onOpen: (t: MCUTitle) => void }) {
  const desktop = useDesktop();
  const reduced = useReducedMotionPref();
  const tentpoles = TENTPOLE_IDS.map((id) => getTitleById(id)).filter((t): t is MCUTitle => Boolean(t));

  return desktop && !reduced ? (
    <PinnedTrack titles={tentpoles} onOpen={onOpen} />
  ) : (
    <RailTrack titles={tentpoles} onOpen={onOpen} />
  );
}

function IntroBlock() {
  return (
    <div className="flex w-full shrink-0 flex-col justify-center lg:w-[33vw]">
      <p className="mb-3 flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.32em] text-stark-gold">
        <span className="h-px w-8 bg-stark-gold" /> SAGA TENTPOLES · 2008–2026
      </p>
      <RevealText as="h2" text="ICONIC CHAPTERS" className="font-display text-[clamp(3.2rem,8vw,6.8rem)] leading-[0.86] text-bone" />
      <p className="mt-4 max-w-sm text-[15px] leading-relaxed text-mist">
        From the cave in Afghanistan to the convergence of realities — six defining milestones that forged the Marvel Cinematic Universe.
      </p>
      <p className="mt-6 hidden text-xs tracking-[0.24em] text-smoke lg:block">SCROLL TO TRAVERSE →</p>
    </div>
  );
}

function TentpoleCard({ item, index, onOpen }: { item: MCUTitle; index: number; onOpen: () => void }) {
  return (
    <motion.article
      className="w-[82vw] shrink-0 snap-start sm:w-[58vw] lg:w-[40vw] xl:w-[36vw]"
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '0px -8% 0px 0px' }}
      transition={{ duration: 0.75, delay: index * 0.06, ease: EASE }}
    >
      <Tilt max={5} className="group rounded-2xl">
        <div
          role="button"
          tabIndex={0}
          data-cursor="view"
          onClick={onOpen}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              onOpen();
            }
          }}
          className="focus-ring relative aspect-[4/5] overflow-hidden rounded-2xl ring-1 ring-white/15 transition duration-500 group-hover:shadow-[0_38px_80px_-20px_rgba(0,0,0,0.85)] group-hover:ring-stark-gold/55 sm:aspect-[16/12] lg:aspect-auto lg:h-[62vh]"
        >
          <div className="absolute inset-0 transition-transform duration-[1.4s] ease-[var(--ease-cine)] group-hover:scale-[1.07]">
            <TitleArt id={item.id} title={item.title} year={item.year} type={item.type} palette={item.palette} motif={item.motif} preferBackdrop />
          </div>

          <div className="absolute left-5 top-5 flex items-center gap-2 sm:left-7 sm:top-7">
            <span className="rounded bg-crimson px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.22em] text-white">
              Phase {item.phase}
            </span>
            <span className="text-[10px] font-bold tracking-[0.26em] text-stark-gold">{item.saga.toUpperCase()}</span>
          </div>

          <span className="absolute right-5 top-5 rounded border border-white/30 px-2 py-0.5 text-[10px] font-bold text-bone sm:right-7 sm:top-7">
            {item.year}
          </span>

          <div className="absolute inset-x-0 bottom-0 p-5 sm:p-7 [transform:translateZ(36px)]">
            <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-[0.24em] text-mist">{item.genres.join(' · ')}</p>
            <h3 className="font-display text-[clamp(2.2rem,4.6vw,4rem)] leading-[0.88] tracking-wide text-bone">{item.title}</h3>
            <p className="mt-2.5 max-w-md text-sm leading-relaxed text-bone/80 line-clamp-2">{item.overview}</p>
            <div className="mt-4 inline-flex items-center gap-2 rounded-md bg-bone px-4 py-2 text-xs font-bold tracking-wide text-ink transition group-hover:bg-stark-gold">
              ▶ EXPLORE CHAPTER
            </div>
          </div>
        </div>
      </Tilt>
    </motion.article>
  );
}

function OutroCard() {
  return (
    <Link
      to="/doomsday"
      data-cursor="link"
      className="group flex aspect-[4/5] w-[72vw] shrink-0 snap-start flex-col items-center justify-center gap-4 rounded-2xl border border-dashed border-doom/40 bg-doom/5 p-6 text-center transition hover:border-doom sm:w-[44vw] lg:aspect-auto lg:h-[62vh] lg:w-[24vw]"
    >
      <span className="flex h-16 w-16 items-center justify-center rounded-full border border-doom/50 text-2xl text-doom transition group-hover:scale-110 group-hover:bg-doom group-hover:text-ink">
        →
      </span>
      <span className="font-display text-4xl tracking-wide text-bone">AVENGERS: DOOMSDAY</span>
      <span className="text-xs font-semibold uppercase tracking-[0.22em] text-doom">Enter Finale Experience · Dec 18, 2026</span>
    </Link>
  );
}

function PinnedTrack({ titles, onOpen }: { titles: MCUTitle[]; onOpen: (t: MCUTitle) => void }) {
  const wrap = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const [dist, setDist] = useState(0);
  const distMV = useMotionValue(0);

  useLayoutEffect(() => {
    const measure = () => {
      if (!track.current) return;
      const d = Math.max(0, track.current.scrollWidth - window.innerWidth);
      setDist(d);
      distMV.set(d);
    };
    measure();
    const ro = new ResizeObserver(measure);
    if (track.current) ro.observe(track.current);
    window.addEventListener('resize', measure);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, [distMV]);

  const { scrollYProgress } = useScroll({ target: wrap, offset: ['start start', 'end end'] });
  const raw = useTransform([scrollYProgress, distMV], ([p, d]: number[]) => -p * d);
  const x = useSpring(raw, { stiffness: 120, damping: 30, mass: 0.4 });
  const bar = useTransform(scrollYProgress, [0, 1], [0, 1]);

  return (
    <div ref={wrap} style={{ height: `calc(100vh + ${dist}px)` }} className="relative">
      <div className="sticky top-0 flex h-screen flex-col justify-center overflow-hidden">
        <div
          aria-hidden
          className="absolute inset-0 bg-[radial-gradient(50%_60%_at_70%_50%,rgba(229,19,43,0.12),transparent_70%)]"
        />
        <motion.div ref={track} style={{ x }} className="gutter relative flex items-center gap-8 pr-[10vw]" data-cursor="drag">
          <IntroBlock />
          {titles.map((item, i) => (
            <TentpoleCard key={item.id} item={item} index={i} onOpen={() => onOpen(item)} />
          ))}
          <OutroCard />
        </motion.div>

        <div className="gutter absolute inset-x-0 bottom-8 flex items-center gap-4">
          <span className="text-[10px] font-bold tracking-[0.3em] text-stark-gold">THE COMPLETE SAGA</span>
          <div className="h-[2px] flex-1 overflow-hidden rounded bg-white/10">
            <motion.div className="h-full origin-left bg-gradient-to-r from-crimson to-stark-gold" style={{ scaleX: bar }} />
          </div>
        </div>
      </div>
    </div>
  );
}

function RailTrack({ titles, onOpen }: { titles: MCUTitle[]; onOpen: (t: MCUTitle) => void }) {
  return (
    <div className="py-10">
      <div className="gutter mb-6">
        <IntroBlock />
      </div>
      <div className="rail gutter flex snap-x snap-mandatory gap-4 overflow-x-auto pb-6">
        {titles.map((item, i) => (
          <TentpoleCard key={item.id} item={item} index={i} onOpen={() => onOpen(item)} />
        ))}
        <OutroCard />
      </div>
    </div>
  );
}
