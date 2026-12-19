import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { CinematicImage, EASE, SectionHeading } from './fx';

const CHAPTERS = [
  {
    num: '01',
    era: '2008 · GENESIS',
    title: 'The Birth of Iron Man',
    text: 'In a dim cave with a box of scrap and a car battery keeping him alive, Tony Stark hammered together the Mark I—changing both his own destiny and modern blockbuster cinema forever.',
    image: '/assets/mark-1.jpg',
    imgClass: 'object-cover object-center',
    aspect: 'aspect-[16/10]',
    link: '/iron-man',
    cta: 'Read The Legacy',
    accent: 'text-stark-gold',
    border: 'hover:border-stark-gold/55',
  },
  {
    num: '02',
    era: '2012 · ASSEMBLY',
    title: 'The Rise of the Avengers',
    text: 'Six extraordinary individuals who never meant to be a team stood shoulder to shoulder in the heart of Manhattan—turning an audacious experiment into a global cultural phenomenon.',
    image: '/assets/rdj-avengers.jpg',
    imgClass: 'object-cover object-top',
    aspect: 'aspect-[16/11]',
    link: '/avengers',
    cta: 'Enter Avengers Experience',
    accent: 'text-arc',
    border: 'hover:border-arc/55',
  },
  {
    num: '03',
    era: '2013–2018 · COSMIC',
    title: 'The Infinity Saga',
    text: 'Six primordial singularities scattered across realms—Space, Mind, Reality, Power, Time, and Soul—drew Earth’s heroes into a decade-long collision course with Thanos.',
    image: '/assets/gauntlet.jpg',
    imgClass: 'object-cover object-center',
    aspect: 'aspect-[16/10]',
    link: '/infinity-saga',
    cta: 'Explore Infinity Stones',
    accent: 'text-cosmic',
    border: 'hover:border-cosmic/55',
  },
  {
    num: '04',
    era: '2019 · ENDGAME',
    title: 'The Fall and Sacrifice',
    text: 'The man who began the journey with bravado ended it with quiet courage—wielding the Infinity Stones one final time so the universe could live again.',
    image: '/assets/mark-7.jpg',
    imgClass: 'object-cover object-top',
    aspect: 'aspect-[4/3]',
    link: '/iron-man#sacrifice',
    cta: 'Honour The Tribute',
    accent: 'text-crimson-2',
    border: 'hover:border-crimson-2/55',
  },
  {
    num: '05',
    era: '2021–2026 · INCURSIONS',
    title: 'The Multiverse',
    text: 'When the Sacred Timeline shattered, realities collided. Alternate Spider-Men, chaotic hexes, the TVA, and the Fantastic Four herald an unprecedented storm.',
    image: '/assets/mark-5.jpg',
    imgClass: 'object-cover object-center',
    aspect: 'aspect-[16/10]',
    link: '/multiverse',
    cta: 'Enter The Multiverse',
    accent: 'text-doom',
    border: 'hover:border-doom/55',
  },
  {
    num: '06',
    era: 'ONWARD · ETERNAL',
    title: 'The Legacy Continues',
    text: 'From the armor vault of Mark I–LXXXV to a new generation of heroes stepping into the light, the spark forged inside Stark’s workshop endures across every timeline.',
    image: '/assets/mark-3.jpg',
    imgClass: 'object-cover object-top',
    aspect: 'aspect-[4/3]',
    link: '/armors',
    cta: 'Inspect Armor Vault',
    accent: 'text-stark-gold',
    border: 'hover:border-stark-gold/55',
  },
];

export default function StoryJourney() {
  return (
    <section id="story-journey" className="relative py-20 sm:py-28">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_45%_at_50%_10%,rgba(245,196,81,0.06),transparent_70%)]"
      />

      <SectionHeading
        gold
        kicker="Six Chapters of a Cinematic Universe"
        title="The Journey"
      />

      <div className="gutter grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {CHAPTERS.map((ch, idx) => (
          <motion.article
            key={ch.num}
            initial={{ opacity: 0, y: 26 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '0px 0px -40px 0px' }}
            transition={{ duration: 0.65, delay: Math.min(idx, 5) * 0.06, ease: EASE }}
            className="group h-full"
          >
            <Link
              to={ch.link}
              className={`metallic-card flex h-full flex-col overflow-hidden rounded-2xl transition duration-500 hover:-translate-y-1 ${ch.border}`}
            >
              <div className={`relative ${ch.aspect} w-full overflow-hidden`}>
                <CinematicImage
                  src={ch.image}
                  alt={ch.title}
                  className="h-full w-full"
                  imgClassName={`${ch.imgClass} transition-transform duration-[1.2s] ease-[var(--ease-cine)] group-hover:scale-105`}
                />
                <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-ink via-ink/20 to-transparent" />
                <span className="absolute left-4 top-4 rounded-md bg-black/65 px-2.5 py-1 font-mono text-[10px] font-bold tracking-[0.22em] text-bone backdrop-blur">
                  CHAPTER {ch.num}
                </span>
              </div>

              <div className="flex flex-1 flex-col justify-between p-6">
                <div>
                  <p className={`text-[10px] font-bold uppercase tracking-[0.26em] ${ch.accent}`}>{ch.era}</p>
                  <h3 className="mt-1.5 font-display text-3xl leading-[0.95] tracking-wide text-bone transition group-hover:text-stark-gold">
                    {ch.title}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-mist">{ch.text}</p>
                </div>

                <span className={`mt-5 inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.2em] ${ch.accent}`}>
                  {ch.cta} <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                </span>
              </div>
            </Link>
          </motion.article>
        ))}
      </div>
    </section>
  );
}
