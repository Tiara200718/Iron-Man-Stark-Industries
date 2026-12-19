import { useEffect, useState, type ReactNode } from 'react';
import type { MotifType, Palette } from '../types/mcu';
import { fetchOptionalTmdbPoster } from '../services/tmdb';

/**
 * Original Saga brand mark (no copyrighted studio logo used).
 */
export function SagaMark({ className = '' }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2 ${className}`}>
      <span className="relative flex h-6 w-6 items-center justify-center rounded-md bg-gradient-to-br from-crimson to-[#8a0919] shadow-[0_0_16px_rgba(229,19,43,0.5)]">
        <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden>
          <circle cx="12" cy="12" r="7.5" fill="none" stroke="#f5c451" strokeWidth="1.6" />
          <polygon points="12,7 16,15 8,15" fill="none" stroke="#f4f1ec" strokeWidth="1.5" strokeLinejoin="round" />
        </svg>
      </span>
      <span className="flex items-baseline gap-1.5">
        <span className="font-display text-[1.15em] leading-none tracking-[0.08em] text-bone">MCU</span>
        <span className="font-sans text-[0.55em] font-bold tracking-[0.34em] text-stark-gold">SAGA</span>
      </span>
    </span>
  );
}

/**
 * Art-directed theatrical key-art backdrop with phase-accurate crimson/gold/cosmic lighting.
 */
export function PosterBackdrop({ palette, children, className = '' }: { palette: Palette; children?: ReactNode; className?: string }) {
  return (
    <div
      className={`absolute inset-0 overflow-hidden ${className}`}
      style={{
        background: `radial-gradient(120% 90% at 80% 15%, ${palette.via} 0%, transparent 62%),
          radial-gradient(90% 80% at 10% 95%, ${palette.from} 0%, transparent 72%),
          linear-gradient(160deg, ${palette.from} 0%, ${palette.to} 100%)`,
      }}
    >
      <div
        aria-hidden
        className="absolute -right-1/4 -top-1/3 h-[140%] w-[70%] rotate-[18deg] opacity-40 blur-2xl"
        style={{ background: `linear-gradient(90deg, transparent, ${palette.accent}55, transparent)` }}
      />
      {/* Subtle cinema scanlines */}
      <div
        aria-hidden
        className="absolute inset-0 opacity-[0.16] [background-image:repeating-linear-gradient(0deg,rgba(255,255,255,0.05)_0px,rgba(255,255,255,0.05)_1px,transparent_1px,transparent_4px)]"
      />
      {children}
      <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/25 to-black/15" />
    </div>
  );
}

/**
 * Renders original theatrical key-art motif SVG for any MCU movie, series, or character,
 * and optionally enhances with TMDB artwork if VITE_TMDB_READ_TOKEN is configured.
 */
export function TitleArt({
  id,
  title,
  year,
  type = 'Movie',
  palette,
  motif,
  className = '',
  preferBackdrop = false,
}: {
  id: string;
  title: string;
  year: number;
  type?: string;
  palette: Palette;
  motif: MotifType;
  className?: string;
  preferBackdrop?: boolean;
}) {
  const [tmdbImg, setTmdbImg] = useState<string | null>(null);
  const [imgLoaded, setImgLoaded] = useState(false);

  useEffect(() => {
    let mounted = true;
    setImgLoaded(false);
    setTmdbImg(null);
    const mediaType = type === 'Series' ? 'tv' : 'movie';
    void fetchOptionalTmdbPoster(title, year, mediaType).then((res) => {
      if (!mounted || !res) return;
      const chosen = preferBackdrop ? res.backdropUrl || res.posterUrl : res.posterUrl || res.backdropUrl;
      if (chosen) setTmdbImg(chosen);
    });
    return () => {
      mounted = false;
    };
  }, [title, year, type, preferBackdrop]);

  const a = palette.accent;
  const s = palette.secondary ?? '#f4f1ec';

  return (
    <PosterBackdrop palette={palette} className={className}>
      <svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full" aria-hidden>
        <defs>
          <radialGradient id={`glow-${id}`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={a} stopOpacity="0.45" />
            <stop offset="100%" stopColor={a} stopOpacity="0" />
          </radialGradient>
        </defs>
        <circle cx="270" cy="115" r="140" fill={`url(#glow-${id})`} />

        {motif === 'arc' && (
          <g transform="translate(268 118)" fill="none" stroke={a}>
            <circle cx="0" cy="0" r="66" strokeWidth="1.5" strokeOpacity="0.45" strokeDasharray="8 5" />
            <circle cx="0" cy="0" r="52" strokeWidth="2.5" strokeOpacity="0.8" />
            <circle cx="0" cy="0" r="34" stroke={s} strokeWidth="2.2" />
            <polygon points="0,-24 21,14 -21,14" stroke={s} strokeWidth="2" strokeLinejoin="round" />
            <circle cx="0" cy="0" r="10" fill={s} fillOpacity="0.85" />
            {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
              <line key={deg} x1="0" y1="-52" x2="0" y2="-38" transform={`rotate(${deg})`} strokeWidth="3" strokeOpacity="0.7" />
            ))}
          </g>
        )}

        {motif === 'shield' && (
          <g transform="translate(268 118)" fill="none">
            <circle cx="0" cy="0" r="64" stroke={a} strokeWidth="4" strokeOpacity="0.8" />
            <circle cx="0" cy="0" r="48" stroke={s} strokeWidth="4" strokeOpacity="0.65" />
            <circle cx="0" cy="0" r="32" stroke={a} strokeWidth="4" strokeOpacity="0.85" />
            <circle cx="0" cy="0" r="18" fill={s} fillOpacity="0.28" stroke={s} strokeWidth="1.5" />
            <polygon points="0,-13 4,-4 13,-4 6,2 8,12 0,6 -8,12 -6,2 -13,-4 -4,-4" fill={s} fillOpacity="0.9" />
          </g>
        )}

        {motif === 'mjolnir' && (
          <g transform="translate(228 60)" fill="none" stroke={a}>
            <rect x="8" y="8" width="72" height="44" rx="5" strokeWidth="2.5" fill={a} fillOpacity="0.14" />
            <line x1="44" y1="52" x2="44" y2="128" stroke={s} strokeWidth="5" strokeLinecap="round" />
            <path d="M-24 22 L12 40 L-10 68 L28 96" stroke={s} strokeWidth="1.8" strokeOpacity="0.7" />
            <path d="M90 12 L124 44 L98 76" stroke={a} strokeWidth="1.8" strokeOpacity="0.7" />
          </g>
        )}

        {motif === 'thunder' && (
          <g fill="none" stroke={a}>
            <path d="M265 18 L225 108 L268 108 L235 200 L315 88 L270 88 Z" strokeWidth="2.2" fill={a} fillOpacity="0.16" />
            <circle cx="270" cy="110" r="76" stroke={s} strokeWidth="1" strokeDasharray="4 6" strokeOpacity="0.45" />
          </g>
        )}

        {motif === 'gamma' && (
          <g transform="translate(268 118)" fill="none" stroke={a}>
            <circle cx="0" cy="0" r="56" strokeWidth="2" strokeOpacity="0.65" />
            <path d="M0 0 L-38 -52 M0 0 L52 -24 M0 0 L42 48 M0 0 L-46 38 M0 0 L0 -68" strokeWidth="2.4" strokeLinecap="round" />
            <circle cx="0" cy="0" r="14" fill={a} fillOpacity="0.35" />
          </g>
        )}

        {motif === 'tesseract' && (
          <g transform="translate(220 55)" fill="none" stroke={a}>
            <rect x="10" y="10" width="84" height="84" strokeWidth="2" strokeOpacity="0.85" fill={a} fillOpacity="0.1" />
            <rect x="32" y="32" width="84" height="84" stroke={s} strokeWidth="1.6" strokeOpacity="0.7" />
            <line x1="10" y1="10" x2="32" y2="32" strokeWidth="1.5" />
            <line x1="94" y1="10" x2="116" y2="32" strokeWidth="1.5" />
            <line x1="10" y1="94" x2="32" y2="116" strokeWidth="1.5" />
            <line x1="94" y1="94" x2="116" y2="116" strokeWidth="1.5" />
          </g>
        )}

        {motif === 'cosmic' && (
          <g transform="translate(268 118)" fill="none">
            <ellipse cx="0" cy="0" rx="76" ry="28" transform="rotate(-22)" stroke={a} strokeWidth="2" strokeOpacity="0.8" />
            <ellipse cx="0" cy="0" rx="68" ry="22" transform="rotate(28)" stroke={s} strokeWidth="1.4" strokeOpacity="0.55" />
            <circle cx="0" cy="0" r="22" fill={a} fillOpacity="0.35" stroke={a} strokeWidth="2" />
            <circle cx="-54" cy="-32" r="3" fill={s} />
            <circle cx="60" cy="24" r="2.5" fill={a} />
          </g>
        )}

        {motif === 'ultron' && (
          <g transform="translate(218 52)" fill="none" stroke={a}>
            <path d="M50 0 L95 30 L85 95 L50 120 L15 95 L5 30 Z" strokeWidth="2.4" fill={a} fillOpacity="0.12" />
            <path d="M24 52 L42 60 L24 66 Z M76 52 L58 60 L76 66 Z" fill={a} />
            <path d="M32 88 H68" stroke={s} strokeWidth="3" strokeOpacity="0.7" />
          </g>
        )}

        {motif === 'quantum' && (
          <g transform="translate(268 118)" fill="none">
            {[20, 36, 52, 68].map((r, idx) => (
              <circle key={r} cx="0" cy="0" r={r} stroke={idx % 2 === 0 ? a : s} strokeWidth="1.6" strokeDasharray="6 4" strokeOpacity={0.9 - idx * 0.15} />
            ))}
            <circle cx="0" cy="0" r="8" fill={a} />
          </g>
        )}

        {motif === 'mystic' && (
          <g transform="translate(268 118)" fill="none" stroke={a}>
            <circle cx="0" cy="0" r="62" strokeWidth="2" />
            <rect x="-42" y="-42" width="84" height="84" strokeWidth="1.6" strokeOpacity="0.8" />
            <rect x="-42" y="-42" width="84" height="84" transform="rotate(45)" stroke={s} strokeWidth="1.6" strokeOpacity="0.65" />
            <circle cx="0" cy="0" r="18" stroke={s} strokeWidth="2" fill={a} fillOpacity="0.2" />
          </g>
        )}

        {motif === 'spider' && (
          <g transform="translate(268 118)" fill="none" stroke={a}>
            {[22, 44, 66].map((r) => (
              <polygon key={r} points={`0,${-r} ${r * 0.86},${-r * 0.5} ${r * 0.86},${r * 0.5} 0,${r} ${-r * 0.86},${r * 0.5} ${-r * 0.86},${-r * 0.5}`} strokeWidth="1.5" strokeOpacity="0.65" />
            ))}
            {[0, 60, 120, 180, 240, 300].map((deg) => (
              <line key={deg} x1="0" y1="0" x2="0" y2="-74" transform={`rotate(${deg})`} stroke={s} strokeWidth="1.3" strokeOpacity="0.55" />
            ))}
          </g>
        )}

        {motif === 'panther' && (
          <g transform="translate(268 118)" fill="none">
            <path d="M-40 -48 L40 -48 L52 8 L0 58 L-52 8 Z" stroke={a} strokeWidth="2.2" fill={a} fillOpacity="0.14" />
            {[-28, -14, 0, 14, 28].map((x) => (
              <polygon key={x} points={`${x},-36 ${x + 6},-24 ${x},-12 ${x - 6},-24`} stroke={s} strokeWidth="1.4" strokeOpacity="0.75" />
            ))}
          </g>
        )}

        {motif === 'gauntlet' && (
          <g transform="translate(268 118)">
            <circle cx="0" cy="0" r="64" fill="none" stroke={a} strokeWidth="1.6" strokeOpacity="0.45" />
            {[
              { x: 0, y: -40, c: '#fbbf24' },
              { x: 36, y: -18, c: '#a855f7' },
              { x: 32, y: 26, c: '#38bdf8' },
              { x: 0, y: 42, c: '#ef4444' },
              { x: -32, y: 26, c: '#4ade80' },
              { x: -36, y: -18, c: '#fb923c' },
            ].map((gem, idx) => (
              <g key={idx}>
                <circle cx={gem.x} cy={gem.y} r="10" fill={gem.c} fillOpacity="0.85" />
                <circle cx={gem.x} cy={gem.y} r="15" fill="none" stroke={gem.c} strokeWidth="1.2" strokeOpacity="0.5" />
              </g>
            ))}
          </g>
        )}

        {motif === 'nova' && (
          <g transform="translate(268 118)" fill="none">
            <polygon points="0,-64 16,-18 64,0 16,18 0,64 -16,18 -64,0 -16,-18" stroke={a} strokeWidth="2.2" fill={a} fillOpacity="0.18" />
            <circle cx="0" cy="0" r="34" stroke={s} strokeWidth="1.5" strokeDasharray="5 4" />
          </g>
        )}

        {motif === 'hex' && (
          <g transform="translate(268 118)" fill="none" stroke={a}>
            {[28, 46, 66].map((r, i) => (
              <polygon
                key={r}
                points={`0,${-r} ${r * 0.88},${-r * 0.45} ${r * 0.88},${r * 0.45} 0,${r} ${-r * 0.88},${r * 0.45} ${-r * 0.88},${-r * 0.45}`}
                strokeWidth={2.2 - i * 0.4}
                strokeOpacity={0.9 - i * 0.2}
              />
            ))}
            <path d="M-24 -6 L-12 -18 L0 -6 L12 -18 L24 -6 L18 22 H-18 Z" stroke={s} strokeWidth="1.8" fill={a} fillOpacity="0.22" />
          </g>
        )}

        {motif === 'tva' && (
          <g transform="translate(268 118)" fill="none">
            <path d="M-76 0 C-40 -52, 40 52, 76 0" stroke={a} strokeWidth="2.5" />
            <path d="M-76 18 C-30 -24, 30 34, 76 -24" stroke={s} strokeWidth="1.6" strokeOpacity="0.7" />
            <path d="M-76 -20 C-20 30, 20 -36, 76 22" stroke={a} strokeWidth="1.4" strokeOpacity="0.55" />
            <circle cx="0" cy="0" r="14" stroke={s} strokeWidth="2" fill={a} fillOpacity="0.25" />
          </g>
        )}

        {motif === 'rings' && (
          <g transform="translate(268 118)" fill="none">
            {[0, 1, 2, 3, 4].map((i) => (
              <circle key={i} cx={(i - 2) * 18} cy={(i % 2 === 0 ? -1 : 1) * 14} r="20" stroke={i % 2 === 0 ? a : s} strokeWidth="3" strokeOpacity="0.8" />
            ))}
          </g>
        )}

        {motif === 'celestial' && (
          <g transform="translate(268 118)" fill="none" stroke={a}>
            <circle cx="0" cy="0" r="64" strokeWidth="1.8" strokeOpacity="0.65" />
            <circle cx="0" cy="-22" r="8" fill={a} />
            <circle cx="-20" cy="10" r="8" fill={s} fillOpacity="0.8" />
            <circle cx="20" cy="10" r="8" fill={s} fillOpacity="0.8" />
            <path d="M0 -64 V64 M-64 0 H64" strokeWidth="1" strokeOpacity="0.35" />
          </g>
        )}

        {motif === 'crescent' && (
          <g transform="translate(268 118)" fill="none">
            <path d="M18 -56 A56 56 0 1 0 18 56 A42 48 0 1 1 18 -56 Z" fill={a} fillOpacity="0.25" stroke={a} strokeWidth="2.2" />
            <circle cx="0" cy="0" r="68" stroke={s} strokeWidth="1" strokeDasharray="4 6" strokeOpacity="0.4" />
          </g>
        )}

        {motif === 'multiverse' && (
          <g transform="translate(268 118)" fill="none">
            {[-18, 0, 18].map((offset, i) => (
              <polygon
                key={offset}
                points="0,-54 48,0 0,54 -48,0"
                transform={`translate(${offset} ${offset * 0.4}) rotate(${i * 15})`}
                stroke={i === 1 ? s : a}
                strokeWidth="2"
                strokeOpacity={0.85 - i * 0.15}
              />
            ))}
          </g>
        )}

        {motif === 'radar' && (
          <g transform="translate(268 118)" fill="none" stroke={a}>
            {[16, 32, 48, 64].map((r) => (
              <circle key={r} cx="0" cy="0" r={r} strokeWidth="1.8" strokeOpacity={0.85 - r * 0.008} />
            ))}
            <line x1="-70" y1="0" x2="70" y2="0" stroke={s} strokeWidth="1" strokeOpacity="0.4" />
          </g>
        )}

        {motif === 'fantastic' && (
          <g transform="translate(268 118)" fill="none">
            <circle cx="0" cy="0" r="56" stroke={a} strokeWidth="3" />
            <circle cx="0" cy="0" r="68" stroke={s} strokeWidth="1.2" strokeDasharray="8 6" strokeOpacity="0.6" />
            <path d="M10 -32 L-22 10 H16 M8 -32 V34" stroke={s} strokeWidth="5.5" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        )}

        {motif === 'doomsday' && (
          <g transform="translate(268 118)" fill="none">
            <circle cx="0" cy="0" r="68" stroke={a} strokeWidth="1.8" strokeDasharray="10 5" strokeOpacity="0.7" />
            <path d="M-38 -42 L0 -58 L38 -42 L44 20 L0 58 L-44 20 Z" stroke={s} strokeWidth="2.4" fill={a} fillOpacity="0.16" />
            <path d="M-24 -8 L-8 -2 L-24 2 Z M24 -8 L8 -2 L24 2 Z" fill={a} />
            <path d="M-16 26 H16" stroke={s} strokeWidth="2" strokeOpacity="0.75" />
          </g>
        )}
      </svg>

      {tmdbImg && (
        <img
          src={tmdbImg}
          alt={title}
          loading="lazy"
          onLoad={() => setImgLoaded(true)}
          className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ${imgLoaded ? 'opacity-85' : 'opacity-0'}`}
        />
      )}
    </PosterBackdrop>
  );
}
