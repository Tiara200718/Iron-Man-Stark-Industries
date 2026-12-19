import type { MCUCollection } from '../types/mcu';

export const mcuCollections: MCUCollection[] = [
  {
    id: 'avengers-crossover-saga',
    title: 'Avengers Assemble',
    kicker: 'The Tentpole Crossovers',
    description: 'Every major Avengers convergence from the Battle of New York (2012) to the upcoming Avengers: Doomsday (2026).',
    palette: { from: '#24070e', via: '#63111c', to: '#07070a', accent: '#f5c451' },
    titleIds: ['the-avengers', 'avengers-age-of-ultron', 'captain-america-civil-war', 'avengers-infinity-war', 'avengers-endgame', 'avengers-doomsday'],
  },
  {
    id: 'tony-stark-trilogy',
    title: 'The Stark Legacy',
    kicker: 'Genius · Billionaire · Hero',
    description: 'Trace Tony Stark’s complete evolution from the Afghan cave in 2008 to his final snap in 2019.',
    palette: { from: '#2b060a', via: '#75310f', to: '#07070a', accent: '#f5c451' },
    titleIds: ['iron-man', 'iron-man-2', 'the-avengers', 'iron-man-3', 'captain-america-civil-war', 'avengers-endgame'],
  },
  {
    id: 'multiverse-fractures',
    title: 'Multiverse Fractures',
    kicker: 'Timeline · Hex · Incursions',
    description: 'The key series and films breaking open alternate timelines, the TVA, and the road to Doctor Doom.',
    palette: { from: '#071b14', via: '#3a124a', to: '#07070a', accent: '#2dd4bf' },
    titleIds: ['wandavision', 'loki', 'spider-man-no-way-home', 'doctor-strange-in-the-multiverse-of-madness', 'loki-season-2', 'deadpool-and-wolverine', 'the-fantastic-four-first-steps', 'avengers-doomsday'],
  },
  {
    id: 'cosmic-horizons',
    title: 'Cosmic Odyssey',
    kicker: 'Knowhere · Asgard · Hala',
    description: 'Leave Earth’s atmosphere with the Guardians, Thor, Captain Marvel, and the Fantastic Four.',
    palette: { from: '#190a2b', via: '#12437a', to: '#07070a', accent: '#c084fc' },
    titleIds: ['guardians-of-the-galaxy', 'guardians-of-the-galaxy-vol-2', 'thor-ragnarok', 'captain-marvel', 'guardians-of-the-galaxy-vol-3', 'the-marvels', 'the-fantastic-four-first-steps'],
  },
];
