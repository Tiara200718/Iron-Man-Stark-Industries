import {
  Bookmark,
  Clock,
  Compass,
  Cpu,
  Film,
  Gem,
  Home,
  Orbit,
  Shield,
  Sparkles,
  User,
  Users,
  type LucideIcon,
} from 'lucide-react';

export interface NavItem {
  id: string;
  label: string;
  shortLabel?: string;
  to: string;
  description: string;
  icon: LucideIcon;
  keywords: string[];
  accent?: 'cyan' | 'gold' | 'crimson' | 'doom';
  /** Marks route prefixes/paths that should light up this item */
  matchPaths?: string[];
}

export interface NavGroup {
  id: string;
  label: string;
  shortLabel?: string;
  to?: string;
  matchPaths: string[];
  icon: LucideIcon;
  items?: NavItem[];
  accent?: 'cyan' | 'gold' | 'crimson' | 'doom';
}

/**
 * Single source of truth for every primary route and searchable page
 * across Desktop Navbar, Dropdowns, Mobile Menu, and Command Palette.
 */
export const ALL_PAGES: NavItem[] = [
  {
    id: 'home',
    label: 'Home',
    to: '/',
    description: 'Cinematic introduction & complete six-chapter MCU journey',
    icon: Home,
    keywords: ['home', 'start', 'main', 'saga', 'hero', 'intro', 'legacy'],
    accent: 'cyan',
  },
  {
    id: 'stark-industries',
    label: 'Stark Industries',
    shortLabel: 'Stark Lab',
    to: '/stark-industries',
    description: 'Arc Reactor command center, diagnostics & schematics',
    icon: Cpu,
    keywords: ['stark', 'lab', 'workshop', 'command', 'reactor', 'hud', 'jarvis', 'telemetry'],
    accent: 'cyan',
  },
  {
    id: 'armors',
    label: 'Iron Man Armors',
    shortLabel: 'Armors',
    to: '/armors',
    description: 'Hall of Armor archive — Mark I through Mark LXXXV',
    icon: Shield,
    keywords: ['armor', 'armors', 'suit', 'suits', 'mark', 'hall of armor', 'iron man', 'hulkbuster', 'nanotech'],
    accent: 'gold',
  },
  {
    id: 'stark-armory',
    label: 'Stark Armory 3D',
    shortLabel: 'Armory 3D',
    to: '/armory',
    description: 'Live Suit Protocol — interactive 3D hangar, assembly & assistant',
    icon: Sparkles,
    keywords: ['armory', '3d', 'live suit', 'protocol', 'walk', 'assemble', 'jarvis', 'voice', 'hangar', 'inspect', 'three'],
    accent: 'cyan',
  },
  {
    id: 'tony-stark',
    label: 'Tony Stark',
    shortLabel: 'Tony Stark',
    to: '/iron-man',
    description: 'Emotional tribute & legacy chronicle (2008–2019)',
    icon: User,
    keywords: ['tony', 'stark', 'iron man', 'legacy', 'tribute', 'rdj', 'robert downey', 'origin', '2008'],
    accent: 'gold',
  },
  {
    id: 'avengers',
    label: 'Avengers Experience',
    shortLabel: 'Avengers',
    to: '/avengers',
    description: 'Earth’s Mightiest Heroes & interactive Assemble tribute',
    icon: Users,
    keywords: ['avengers', 'assemble', 'team', 'heroes', 'founding six', 'endgame', 'infinity war'],
    accent: 'crimson',
  },
  {
    id: 'characters',
    label: 'Heroes Roster',
    shortLabel: 'Heroes',
    to: '/characters',
    description: 'Searchable character dossiers, abilities & appearances',
    icon: Compass,
    keywords: ['characters', 'heroes', 'roster', 'dossier', 'thor', 'captain america', 'hulk', 'spider-man', 'loki', 'wanda'],
    accent: 'gold',
  },
  {
    id: 'archive',
    label: 'Complete Collection',
    shortLabel: 'Collection',
    to: '/#collection',
    description: 'Filter all 55 MCU films, series & specials by phase and saga',
    icon: Film,
    keywords: ['mcu', 'archive', 'collection', 'movies', 'series', 'catalog', 'phases', 'browse', 'all'],
    accent: 'cyan',
  },
  {
    id: 'timeline',
    label: 'Interactive Timeline',
    shortLabel: 'Timeline',
    to: '/timeline',
    description: 'Release & chronological story order (vertical & horizontal)',
    icon: Clock,
    keywords: ['timeline', 'chronological', 'release', 'order', 'history', '2008', '2026'],
    accent: 'gold',
  },
  {
    id: 'watchlist',
    label: 'My Watchlist',
    shortLabel: 'Watchlist',
    to: '/watchlist',
    description: 'Saved titles & recently viewed browsing history',
    icon: Bookmark,
    keywords: ['watchlist', 'saved', 'bookmarks', 'history', 'recently viewed', 'queue'],
    accent: 'crimson',
  },
  {
    id: 'infinity-saga',
    label: 'Infinity Saga',
    shortLabel: 'Infinity',
    to: '/infinity-saga',
    description: 'Phases 1–3 journey & interactive six Infinity Stones',
    icon: Gem,
    keywords: ['infinity', 'saga', 'stones', 'gauntlet', 'tesseract', 'time', 'space', 'mind', 'soul', 'power', 'reality', 'thanos'],
    accent: 'gold',
  },
  {
    id: 'multiverse',
    label: 'Multiverse Saga',
    shortLabel: 'Multiverse',
    to: '/multiverse',
    description: 'Phases 4–6, branching realities & cosmic portals',
    icon: Orbit,
    keywords: ['multiverse', 'tva', 'realities', 'branches', 'phase 4', 'phase 5', 'phase 6', 'loki', 'strange'],
    accent: 'cyan',
  },
  {
    id: 'doomsday',
    label: 'Avengers: Doomsday',
    shortLabel: 'Doomsday',
    to: '/doomsday',
    description: 'Phase 6 climax countdown & confirmed ensemble (Dec 2026)',
    icon: Sparkles,
    keywords: ['doomsday', 'doctor doom', '2026', 'phase 6', 'finale', 'countdown', 'upcoming'],
    accent: 'doom',
  },
];

export const getPageById = (id: string) => ALL_PAGES.find((p) => p.id === id)!;

/**
 * Refined 7-item top-level desktop navigation architecture.
 * Groups related destinations inside sleek dropdowns to prevent crowding.
 */
export const DESKTOP_NAV_GROUPS: NavGroup[] = [
  {
    id: 'home',
    label: 'Home',
    to: '/',
    matchPaths: ['/'],
    icon: Home,
  },
  {
    id: 'stark-industries',
    label: 'Stark Industries',
    shortLabel: 'Stark',
    matchPaths: ['/stark-industries', '/armory'],
    icon: Cpu,
    accent: 'cyan',
    items: [getPageById('stark-industries'), getPageById('stark-armory')],
  },
  {
    id: 'armors',
    label: 'Iron Man Armors',
    shortLabel: 'Armors',
    to: '/armors',
    matchPaths: ['/armors'],
    icon: Shield,
    accent: 'gold',
  },
  {
    id: 'tony-stark',
    label: 'Tony Stark',
    shortLabel: 'Tony Stark',
    to: '/iron-man',
    matchPaths: ['/iron-man'],
    icon: User,
    accent: 'gold',
  },
  {
    id: 'avengers-group',
    label: 'Avengers',
    matchPaths: ['/avengers', '/characters'],
    icon: Users,
    accent: 'crimson',
    items: [getPageById('avengers'), getPageById('characters')],
  },
  {
    id: 'mcu-archive-group',
    label: 'MCU Archive',
    shortLabel: 'Archive',
    matchPaths: ['/timeline', '/watchlist'],
    icon: Film,
    accent: 'cyan',
    items: [getPageById('archive'), getPageById('timeline'), getPageById('watchlist')],
  },
  {
    id: 'infinity-multiverse-group',
    label: 'Infinity & Multiverse',
    shortLabel: 'Sagas',
    matchPaths: ['/infinity-saga', '/multiverse', '/doomsday'],
    icon: Orbit,
    accent: 'doom',
    items: [getPageById('infinity-saga'), getPageById('multiverse'), getPageById('doomsday')],
  },
];

export function isGroupActive(group: NavGroup, pathname: string, hash: string): boolean {
  if (group.id === 'home') return pathname === '/' && hash !== '#collection';
  if (group.id === 'mcu-archive-group' && pathname === '/' && hash === '#collection') return true;
  return group.matchPaths.some((p) => pathname === p || (p !== '/' && pathname.startsWith(`${p}/`)));
}

export function isItemActive(item: NavItem, pathname: string, hash: string): boolean {
  if (item.to === '/#collection') return pathname === '/' && hash === '#collection';
  if (item.to === '/') return pathname === '/' && hash !== '#collection';
  return pathname === item.to || pathname.startsWith(`${item.to}/`);
}
