import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, Cpu, Heart, Play, Shield } from 'lucide-react';
import { getTitleById } from '../data/mcuTitles';
import type { MCUTitle } from '../types/mcu';
import { audioEngine } from '../utils/audioEngine';
import { ArcReactor, CinematicImage, EASE, Magnetic, Particles, RevealText } from '../components/fx';

const LEGACY_CHAPTERS = [
  {
    id: 'genius',
    year: 'BEFORE 2008',
    title: 'Genius, Billionaire, Inventor',
    image: '/assets/rdj-stark.jpg',
    imgClass: 'object-cover object-top',
    aspect: 'aspect-[3/4]',
    titleId: 'iron-man',
    narrative:
      'Born into the shadow of Howard Stark’s industrial empire, Tony Stark transformed Stark Industries into the world’s foremost defense contractor—shielding himself behind wit, brilliance, and steel long before he understood the cost of the weapons bearing his name.',
    accent: '#f5c451',
  },
  {
    id: 'cave',
    year: '2008',
    title: 'The Cave & The First Armor',
    image: '/assets/mark-1.jpg',
    imgClass: 'object-cover object-center',
    aspect: 'aspect-[16/10]',
    titleId: 'iron-man',
    narrative:
      'Wounded by his own missile and kept alive by a miniature electromagnet, Tony met Ho Yinsen. Together they hammered the Mark I from scrap iron. Yinsen’s final reminder—“Don’t waste your life”—gave birth to a hero.',
    accent: '#f59e0b',
  },
  {
    id: 'evolution',
    year: '2008–2010',
    title: 'The Evolution of Iron Man',
    image: '/assets/mark-3.jpg',
    imgClass: 'object-cover object-top',
    aspect: 'aspect-[3/4]',
    titleId: 'iron-man-2',
    narrative:
      'With the gold-titanium Mark III and the portable Mark V briefcase armor, Tony refined his craft from survival tool into a symbol of accountability—synthesizing a clean new element to replace toxic palladium and refusing to let the suit fall into the wrong hands.',
    accent: '#e5132b',
  },
  {
    id: 'avengers',
    year: '2012',
    title: 'The Creation of the Avengers',
    image: '/assets/rdj-avengers.jpg',
    imgClass: 'object-cover object-top',
    aspect: 'aspect-[4/4]',
    titleId: 'the-avengers',
    narrative:
      'When Loki opened the sky above Stark Tower, the man accused of never making the sacrifice play flew a nuclear warhead straight through the wormhole into deep space—proving that even inside the Mark VII, a mortal man could stand among gods.',
    accent: '#7dd3fc',
  },
  {
    id: 'infinity',
    year: '2015–2018',
    title: 'The Infinity War Era',
    image: '/assets/mark-5.jpg',
    imgClass: 'object-cover object-center',
    aspect: 'aspect-[16/10]',
    titleId: 'avengers-infinity-war',
    narrative:
      'Haunted by nightmares of a cosmic invasion, Tony built Ultron, endured the fracture of Civil War, mentored Peter Parker, and forged the nanotech Mark L. On Titan, he fought Thanos to a standstill until the Mad Titan spoke his name with quiet respect.',
    accent: '#a855f7',
  },
  {
    id: 'sacrifice',
    year: '2019',
    title: 'The Final Sacrifice',
    image: '/assets/gauntlet.jpg',
    imgClass: 'object-cover object-center',
    aspect: 'aspect-[16/10]',
    titleId: 'avengers-endgame',
    narrative:
      'Five years into peace with a family he never dreamed of having, Tony still solved the equation of time. When the battle reached its final breath, he seized all six Infinity Stones inside the Mark LXXXV and gave everything so everyone else could come home.',
    accent: '#f5c451',
  },
  {
    id: 'legacy',
    year: 'ETERNAL',
    title: 'His Lasting Legacy',
    image: '/assets/mark-7.jpg',
    imgClass: 'object-cover object-top',
    aspect: 'aspect-[3/4]',
    titleId: 'spider-man-far-from-home',
    narrative:
      'From the Avengers campus to the floating wreath drifting across a quiet lake, Tony Stark’s real invention wasn’t the Arc Reactor or eighty-five suits of armor—it was inspiring an entire universe of heroes to believe they could build something better.',
    accent: '#7dd3fc',
  },
];

const STARK_TIMELINE = [
  { year: '2008', event: 'Iron Man — Mark I, II & III', id: 'iron-man' },
  { year: '2010', event: 'Iron Man 2 — Mark V & Clean Element', id: 'iron-man-2' },
  { year: '2012', event: 'The Avengers — Battle of New York', id: 'the-avengers' },
  { year: '2013', event: 'Iron Man 3 — Clean Slate Protocol', id: 'iron-man-3' },
  { year: '2015', event: 'Age of Ultron — Hulkbuster & Vision', id: 'avengers-age-of-ultron' },
  { year: '2016', event: 'Civil War — Sokovia Accords', id: 'captain-america-civil-war' },
  { year: '2017', event: 'Homecoming — Mentoring Peter Parker', id: 'spider-man-homecoming' },
  { year: '2018', event: 'Infinity War — Duel on Titan', id: 'avengers-infinity-war' },
  { year: '2019', event: 'Endgame — The Mark LXXXV Snap', id: 'avengers-endgame' },
];

export default function IronManPage({
  onOpenTitle,
  onWatchTrailer,
}: {
  onOpenTitle: (t: MCUTitle) => void;
  onWatchTrailer: (t: MCUTitle) => void;
}) {
  const [reactorBoost, setReactorBoost] = useState(false);
  const ironMan = getTitleById('iron-man')!;

  useEffect(() => {
    window.scrollTo(0, 0);
    document.title = 'Tony Stark — The Legacy | Iron Man & MCU';
  }, []);

  const triggerReactor = () => {
    setReactorBoost((b) => !b);
    audioEngine.playArcPulse();
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-ink pb-24">
      {/* Full-bleed Emotional Tribute Hero */}
      <section className="relative flex min-h-[88svh] items-end overflow-hidden pb-16 pt-28 sm:items-center sm:pb-20">
        <div aria-hidden className="pointer-events-none absolute inset-0">
          <img
            src="/assets/rdj-stark.jpg"
            alt=""
            className="h-full w-full object-cover object-top opacity-35"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/60 to-ink/75" />
          <div className="absolute inset-0 bg-gradient-to-r from-ink via-ink/65 to-transparent" />
        </div>
        <Particles count={36} color="245,196,81" />

        <div className="gutter relative z-10 grid w-full items-center gap-10 lg:grid-cols-[1.2fr_0.8fr]">
          <div>
            <Link
              to="/"
              className="mb-8 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.24em] text-mist transition hover:text-stark-gold"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> Back to Saga
            </Link>

            <p className="text-[11px] font-bold uppercase tracking-[0.36em] text-stark-gold">
              A Tribute To Anthony Edward Stark · 2008–2019
            </p>
            <RevealText
              as="h1"
              text="TONY STARK: THE LEGACY"
              className="mt-3 font-display text-[clamp(3.3rem,8.5vw,7.4rem)] leading-[0.84] tracking-wide text-bone"
            />
            <p className="mt-5 max-w-xl font-serif text-xl italic text-bone/90 sm:text-2xl">
              “Proof that Tony Stark has a heart.”
            </p>
            <p className="mt-4 max-w-xl text-sm leading-relaxed text-mist sm:text-base">
              Before the multiverse, before the Infinity Stones, before the Avengers ever assembled—there was one engineer who
              refused to stay silent in the dark.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <Magnetic>
                <button
                  type="button"
                  data-cursor="play"
                  onClick={() => onWatchTrailer(ironMan)}
                  className="inline-flex min-h-12 items-center gap-2 rounded-md bg-gradient-to-r from-bone to-stark-gold px-6 text-xs font-extrabold uppercase tracking-[0.16em] text-ink transition hover:brightness-105"
                >
                  <Play className="h-3.5 w-3.5 fill-ink" /> Watch Iron Man (2008)
                </button>
              </Magnetic>
              <Link
                to="/armors"
                className="glass-gold inline-flex min-h-12 items-center gap-2 rounded-md px-5 text-xs font-bold uppercase tracking-[0.16em] text-stark-gold transition hover:bg-stark-gold/20"
              >
                <Shield className="h-4 w-4" /> Explore Armor Vault
              </Link>
              <Link
                to="/stark-industries"
                className="glass-arc inline-flex min-h-12 items-center gap-2 rounded-md px-5 text-xs font-bold uppercase tracking-[0.16em] text-arc transition hover:bg-arc/15"
              >
                <Cpu className="h-4 w-4" /> Stark Workshop
              </Link>
            </div>
          </div>

          <div className="mx-auto flex flex-col items-center gap-4">
            <ArcReactor size={270} boosted={reactorBoost} variant={reactorBoost ? 'mk85' : 'mk6'} onClick={triggerReactor} />
            <span className="font-mono text-[10px] uppercase tracking-[0.3em] text-arc">
              {reactorBoost ? 'Reactor Output: Overdrive' : 'Tap Core to Tribute'}
            </span>
          </div>
        </div>
      </section>

      {/* Seven Emotional Tribute Chapters */}
      <section className="gutter space-y-20 py-14 sm:space-y-28 sm:py-20">
        {LEGACY_CHAPTERS.map((ch, idx) => {
          const reversed = idx % 2 === 1;
          const movie = getTitleById(ch.titleId);
          return (
            <motion.article
              key={ch.id}
              id={ch.id}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '0px 0px -60px 0px' }}
              transition={{ duration: 0.75, ease: EASE }}
              className="grid items-center gap-8 lg:grid-cols-2 lg:gap-14"
            >
              <div className={reversed ? 'lg:order-2' : ''}>
                <div className={`relative mx-auto overflow-hidden rounded-2xl border border-white/12 shadow-2xl ${ch.aspect === 'aspect-[3/4]' ? 'max-w-md' : 'w-full'} ${ch.aspect}`}>
                  <CinematicImage
                    src={ch.image}
                    alt={ch.title}
                    className="h-full w-full"
                    imgClassName={ch.imgClass}
                  />
                  <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-ink/80 via-transparent to-transparent" />
                  <span
                    className="absolute left-4 top-4 rounded bg-black/65 px-2.5 py-1 font-mono text-[10px] font-bold tracking-[0.22em] backdrop-blur"
                    style={{ color: ch.accent }}
                  >
                    CHAPTER 0{idx + 1} · {ch.year}
                  </span>
                </div>
              </div>

              <div className={reversed ? 'lg:order-1' : ''}>
                <p className="font-mono text-[11px] font-bold uppercase tracking-[0.3em]" style={{ color: ch.accent }}>
                  {ch.year}
                </p>
                <h2 className="mt-2 font-display text-[clamp(2.5rem,5vw,4.3rem)] leading-[0.88] tracking-wide text-bone">
                  {ch.title}
                </h2>
                <p className="mt-5 max-w-xl text-base leading-relaxed text-bone/80 sm:text-[17px]">
                  {ch.narrative}
                </p>
                {movie && (
                  <button
                    type="button"
                    onClick={() => onOpenTitle(movie)}
                    className="mt-6 inline-flex items-center gap-2 rounded-full border border-white/20 px-5 py-2.5 text-xs font-bold uppercase tracking-[0.18em] text-bone transition hover:border-stark-gold hover:text-stark-gold"
                  >
                    Inspect {movie.title} ({movie.year}) <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </motion.article>
          );
        })}
      </section>

      {/* Visual Life & Arc Timeline */}
      <section className="gutter mt-8 border-t border-white/10 pt-16">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.32em] text-stark-gold">2008 — 2019</p>
            <h2 className="mt-1 font-display text-4xl tracking-wide text-bone sm:text-5xl">The Stark Chronicle</h2>
          </div>
          <Link to="/timeline" className="text-xs font-bold uppercase tracking-[0.2em] text-arc hover:underline">
            Full MCU Timeline →
          </Link>
        </div>

        <div className="rail flex snap-x snap-mandatory gap-4 overflow-x-auto pb-4">
          {STARK_TIMELINE.map((node) => {
            const title = getTitleById(node.id);
            return (
              <button
                key={node.id}
                type="button"
                onClick={() => title && onOpenTitle(title)}
                className="metallic-card group w-60 shrink-0 snap-start rounded-2xl p-5 text-left transition hover:border-stark-gold/60"
              >
                <span className="font-display text-3xl text-stark-gold">{node.year}</span>
                <p className="mt-2 text-sm font-semibold leading-snug text-bone group-hover:text-stark-gold">
                  {node.event}
                </p>
                <p className="mt-3 text-[10px] font-bold uppercase tracking-[0.2em] text-mist">Inspect Chapter →</p>
              </button>
            );
          })}
        </div>
      </section>

      {/* Closing Tribute Plaque */}
      <section className="gutter mt-20">
        <div className="glass-gold mx-auto max-w-3xl rounded-3xl p-10 text-center sm:p-14">
          <Heart className="mx-auto h-7 w-7 fill-crimson-2 text-crimson-2" />
          <p className="mt-5 font-serif text-3xl italic text-bone sm:text-4xl">
            “Part of the journey is the end.”
          </p>
          <p className="mt-3 text-xs font-bold uppercase tracking-[0.34em] text-stark-gold">
            Anthony Edward Stark · Iron Man · 2008–Forever
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link
              to="/armors"
              className="rounded-full bg-stark-gold px-6 py-3 text-xs font-extrabold uppercase tracking-[0.16em] text-ink transition hover:brightness-105"
            >
              Visit Armor Vault
            </Link>
            <Link
              to="/avengers"
              className="rounded-full border border-white/25 px-6 py-3 text-xs font-bold uppercase tracking-[0.16em] text-bone transition hover:border-arc hover:text-arc"
            >
              Avengers Experience
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
