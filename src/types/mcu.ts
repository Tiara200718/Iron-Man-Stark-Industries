export type PhaseNumber = 1 | 2 | 3 | 4 | 5 | 6;

export type ReleaseType = 'Movie' | 'Series' | 'Special' | 'Upcoming';

export type SagaName = 'The Infinity Saga' | 'The Multiverse Saga';

export type MotifType =
  | 'arc'
  | 'gamma'
  | 'shield'
  | 'mjolnir'
  | 'tesseract'
  | 'cosmic'
  | 'ultron'
  | 'quantum'
  | 'mystic'
  | 'spider'
  | 'panther'
  | 'gauntlet'
  | 'nova'
  | 'hex'
  | 'tva'
  | 'rings'
  | 'celestial'
  | 'crescent'
  | 'thunder'
  | 'multiverse'
  | 'fantastic'
  | 'doomsday'
  | 'radar';

export interface Palette {
  from: string;
  via: string;
  to: string;
  accent: string;
  secondary?: string;
}

export interface MCUTitle {
  id: string;
  title: string;
  year: number;
  releaseDate: string; // ISO YYYY-MM-DD for verified dates, or YYYY
  phase: PhaseNumber;
  saga: SagaName;
  type: ReleaseType;
  chronologicalOrder: number;
  releaseOrder: number;
  director: string;
  cast: string[];
  runtime?: string;
  genres: string[];
  overview: string;
  tagline: string;
  trailerYoutubeId?: string;
  trailerUrl: string;
  isAvengersCrossover?: boolean;
  isFlagship?: boolean;
  isUpcoming?: boolean;
  verifiedStatus?: string;
  tmdbId?: number;
  imdbRating?: string; // Only populated if verified; never fabricated
  palette: Palette;
  motif: MotifType;
  keyMilestones: string[];
  relatedIds: string[];
}

export interface CharacterProfile {
  id: string;
  name: string;
  alias: string;
  actor: string;
  debutYear: number;
  debutTitleId: string;
  status: string;
  affiliation: string;
  accentColor: string;
  palette: Palette;
  motif: MotifType;
  quote: string;
  bio: string;
  abilities: string[];
  appearances: string[]; // MCUTitle IDs
}

export interface MCUCollection {
  id: string;
  title: string;
  kicker: string;
  description: string;
  palette: Palette;
  titleIds: string[];
}
