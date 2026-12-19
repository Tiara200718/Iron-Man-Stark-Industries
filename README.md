# MARVEL CINEMATIC UNIVERSE — THE COMPLETE SAGA (2008–2026)

An interactive, dark-cinematic web experience celebrating the entire Marvel Cinematic Universe — beginning with **Iron Man (2008)** and culminating in **Avengers: Doomsday (2026)**.

> **Disclaimer:** This is an unofficial fan-built frontend showcase. It uses original art-directed SVG/CSS visuals, synthesized Web Audio API sound design, and links to official YouTube trailers without hosting copyrighted footage or official studio trademarks.

## Key Features

- **Cinematic Opening Sequence:** Full-screen obsidian intro with letterbox reveal, comic-panel flip transitions, original Web Audio orchestral score (with mute/unmute controls), Arc Reactor ignition for *Iron Man (2008)*, and Skip Intro / Replay support.
- **Iron Man (2008) Flagship Experience (`/iron-man`):** Interactive Mark I–LXXXV Armor Telemetry, animated Arc Reactor core, Tony Stark dossier, official trailer modal, and connected trilogy timeline.
- **Complete MCU Phases 1–6 Archive:** Searchable and filterable collection across Movies, Series, Specials, and Upcoming releases with Release Order vs. Chronological Order sorting and loading skeletons.
- **Interactive MCU Timeline (`/timeline`):** Switchable between **Official Release Order** and **MCU Chronological Story Order**, with Vertical and Horizontal modes and Avengers crossover highlights.
- **Character Universe (`/characters`):** Searchable dossiers for 13 iconic MCU heroes and teams with biographies, abilities, and clickable title appearances.
- **Avengers: Doomsday Finale (`/doomsday`):** Live countdown to the scheduled US theatrical release (**December 18, 2026**), verified production and ensemble cast info, and essential prelude chapters.
- **Watchlist & Recently Viewed (`/watchlist`):** LocalStorage-persisted favourites and viewing history, plus Global Search (`/` or `⌘K`) and full-screen poster viewer.
- **Accessibility & Motion:** Respects `prefers-reduced-motion`, supports keyboard navigation (`Esc`, `/`, `Enter`), and adapts smoothly across mobile, tablet, and desktop.

## Tech Stack

- **React 18** + **TypeScript**
- **Vite 6** + **Tailwind CSS 4**
- **Framer Motion 11** + **Lenis** smooth scrolling
- **React Router 7** + **Lucide React**
- **Web Audio API** original cinematic score & sound effects

## Run Locally

Requires **Node.js 18+**.

```bash
npm install
npm run dev
```

Open the URL printed by Vite (typically `http://localhost:5173`).

### Optional TMDB Poster Enhancement

By default, every title uses built-in art-directed SVG key art with zero external API keys required. If you wish to optionally enhance cards with TMDB images locally, create a `.env` file (never commit `.env`):

```env
VITE_TMDB_READ_TOKEN=your_tmdb_v4_read_access_token
```

### Production Build

```bash
npm run build
npm run preview
```

## Deploying to GitHub / Static Hosting

1. Initialize and push to GitHub:
   ```bash
   git init
   git add .
   git commit -m "feat: MCU Complete Saga cinematic web experience"
   git branch -M main
   git remote add origin https://github.com/<your-username>/<repo-name>.git
   git push -u origin main
   ```
2. Deploy `dist/` effortlessly to **Vercel**, **Netlify**, or **Cloudflare Pages** (set build command `npm run build` and output directory `dist`, with SPA rewrite `/* -> /index.html`).
