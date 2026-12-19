export interface InfinityStone {
  id: string;
  name: string;
  color: string;
  glow: string;
  aspect: string;
  container: string;
  firstAppearance: string;
  titleIds: string[];
  keyHolders: string[];
  lore: string;
  significance: string;
}

export const infinityStones: InfinityStone[] = [
  {
    id: 'space',
    name: 'Space Stone',
    color: '#38bdf8',
    glow: 'rgba(56,189,248,0.55)',
    aspect: 'Space & Teleportation',
    container: 'The Tesseract',
    firstAppearance: 'Captain America: The First Avenger (2011)',
    titleIds: ['captain-america-the-first-avenger', 'the-avengers', 'captain-marvel', 'avengers-infinity-war', 'loki'],
    keyHolders: ['Red Skull', 'Mar-Vell', 'Loki', 'S.H.I.E.L.D.', 'Thanos'],
    lore: 'Forged at the dawn of the universe, the Space Stone grants dominion over distance and location—capable of tearing open wormholes across galaxies.',
    significance: 'Powered the HYDRA weapons program, opened the Chitauri portal above New York, and later initiated Loki’s TVA time-branch journey.',
  },
  {
    id: 'mind',
    name: 'Mind Stone',
    color: '#f5c451',
    glow: 'rgba(245,196,81,0.55)',
    aspect: 'Consciousness & Intellect',
    container: 'Loki’s Scepter → Vision’s Forehead',
    firstAppearance: 'The Avengers (2012)',
    titleIds: ['the-avengers', 'avengers-age-of-ultron', 'captain-america-civil-war', 'avengers-infinity-war', 'wandavision'],
    keyHolders: ['Loki', 'HYDRA', 'Ultron', 'Vision', 'Thanos'],
    lore: 'An ancient sentient jewel embodying the collective consciousness of the cosmos, capable of unlocking latent abilities and shaping artificial minds.',
    significance: 'Awakened Wanda & Pietro Maximoff, gave birth to both Ultron and Vision, and became the emotional centerpiece of Infinity War.',
  },
  {
    id: 'reality',
    name: 'Reality Stone',
    color: '#ef4444',
    glow: 'rgba(239,68,68,0.55)',
    aspect: 'Matter & Perception',
    container: 'The Aether',
    firstAppearance: 'Thor: The Dark World (2013)',
    titleIds: ['thor-the-dark-world', 'guardians-of-the-galaxy', 'avengers-infinity-war', 'avengers-endgame'],
    keyHolders: ['Malekith', 'The Collector', 'Thanos'],
    lore: 'Uniquely manifesting as a shifting crimson fluid before solidifying, the Reality Stone bends matter, illusion, and physical laws at will.',
    significance: 'Guarded by Asgard and the Collector until Thanos used it on Knowhere to deceive the Guardians and ambush Gamora.',
  },
  {
    id: 'power',
    name: 'Power Stone',
    color: '#a855f7',
    glow: 'rgba(168,85,247,0.55)',
    aspect: 'Raw Cosmic Energy',
    container: 'The Orb',
    firstAppearance: 'Guardians of the Galaxy (2014)',
    titleIds: ['guardians-of-the-galaxy', 'avengers-infinity-war', 'avengers-endgame'],
    keyHolders: ['Ronan the Accuser', 'Nova Corps', 'Thanos'],
    lore: 'Radiating cataclysmic violet energy capable of destroying entire civilizations, the Power Stone amplifies its wielder’s strength and the other five stones.',
    significance: 'United the Guardians of the Galaxy on Xandar when Star-Lord, Gamora, Drax, and Rocket shared its burden together.',
  },
  {
    id: 'time',
    name: 'Time Stone',
    color: '#4ade80',
    glow: 'rgba(74,222,128,0.55)',
    aspect: 'Past, Present & Probability',
    container: 'Eye of Agamotto',
    firstAppearance: 'Doctor Strange (2016)',
    titleIds: ['doctor-strange', 'avengers-infinity-war', 'avengers-endgame'],
    keyHolders: ['Agamotto', 'The Ancient One', 'Doctor Strange', 'Thanos'],
    lore: 'Held within Kamar-Taj’s Eye of Agamotto, the Time Stone allows its master to rewind events, trap cosmic entities in loops, or scan millions of futures.',
    significance: 'Revealed the single 1-in-14,000,605 path in which the Avengers prevail—requiring Tony Stark to survive Titan.',
  },
  {
    id: 'soul',
    name: 'Soul Stone',
    color: '#fb923c',
    glow: 'rgba(251,146,60,0.55)',
    aspect: 'Life, Spirit & Sacrifice',
    container: 'Vormir Sanctuary',
    firstAppearance: 'Avengers: Infinity War (2018)',
    titleIds: ['avengers-infinity-war', 'avengers-endgame'],
    keyHolders: ['Red Skull (Stonekeeper)', 'Thanos', 'Clint Barton'],
    lore: 'The most mysterious of all six singularities, hidden on Vormir and demanding an irrevocable price: a soul for a soul.',
    significance: 'Claimed both Gamora in 2018 and Natasha Romanoff in 2019, cementing sacrifice as the emotional core of the Infinity Saga.',
  },
];
