import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { BrowserRouter, Route, Routes, useLocation, useNavigate, useParams } from 'react-router-dom';
import { AnimatePresence, LayoutGroup, motion } from 'framer-motion';
import { getTitleById } from './data/mcuTitles';
import type { MCUTitle } from './types/mcu';
import { SmoothScrollProvider, useSmoothScroll } from './hooks/smoothScroll';
import { useWatchlist } from './hooks/useWatchlist';
import { usePreferences } from './hooks/usePreferences';
import { useReducedMotionPref } from './hooks/useMedia';
import { audioEngine } from './utils/audioEngine';
import CustomCursor from './components/CustomCursor';
import OpeningSequence from './components/OpeningSequence';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import HomePage from './pages/HomePage';
import { EASE } from './components/fx';

// Route-level code splitting for fast initial load
const IronManPage = lazy(() => import('./pages/IronManPage'));
const StarkIndustriesPage = lazy(() => import('./pages/StarkIndustriesPage'));
const StarkArmoryPage = lazy(() => import('./pages/StarkArmoryPage'));
const ArmorsPage = lazy(() => import('./pages/ArmorsPage'));
const AvengersPage = lazy(() => import('./pages/AvengersPage'));
const InfinitySagaPage = lazy(() => import('./pages/InfinitySagaPage'));
const MultiversePage = lazy(() => import('./pages/MultiversePage'));
const TimelinePage = lazy(() => import('./pages/TimelinePage'));
const CharactersPage = lazy(() => import('./pages/CharactersPage'));
const DoomsdayPage = lazy(() => import('./pages/DoomsdayPage'));
const WatchlistPage = lazy(() => import('./pages/WatchlistPage'));
const NotFoundPage = lazy(() => import('./pages/NotFoundPage'));

// Code-split overlays
const MovieDetailModal = lazy(() => import('./components/MovieDetailModal'));
const TrailerModal = lazy(() => import('./components/TrailerModal'));
const PosterViewerModal = lazy(() => import('./components/PosterViewerModal'));
const GlobalSearchModal = lazy(() => import('./components/GlobalSearchModal'));
const SagaReelModal = lazy(() => import('./components/SagaReelModal'));

const INTRO_SEEN_KEY = 'mcu-saga-intro-seen-v2';

function hasSeenIntro(): boolean {
  try {
    return localStorage.getItem(INTRO_SEEN_KEY) === '1';
  } catch {
    return false;
  }
}

export default function App() {
  return (
    <BrowserRouter>
      <SmoothScrollProvider>
        <SagaShell />
      </SmoothScrollProvider>
    </BrowserRouter>
  );
}

function TitleRouteHandler({ onOpenTitle }: { onOpenTitle: (t: MCUTitle) => void }) {
  const { id } = useParams();
  const navigate = useNavigate();

  useEffect(() => {
    if (!id) return;
    const found = getTitleById(id);
    if (found) {
      onOpenTitle(found);
      navigate('/', { replace: true });
    } else {
      navigate('/not-found', { replace: true });
    }
  }, [id, onOpenTitle, navigate]);

  return null;
}

function PageLoader() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center">
      <div className="flex flex-col items-center gap-3">
        <span className="h-8 w-8 animate-spin rounded-full border-2 border-arc border-t-transparent" />
        <span className="font-mono text-[11px] uppercase tracking-[0.32em] text-mist">Loading Archive...</span>
      </div>
    </div>
  );
}

function SagaShell() {
  const location = useLocation();
  const reduced = useReducedMotionPref();
  const [showOpening, setShowOpening] = useState(() => !hasSeenIntro());
  const [selectedTitle, setSelectedTitle] = useState<MCUTitle | null>(null);
  const [trailerItem, setTrailerItem] = useState<MCUTitle | null>(null);
  const [posterItem, setPosterItem] = useState<MCUTitle | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [reelOpen, setReelOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const keyBuffer = useRef('');

  const { lock, unlock, scrollTo } = useSmoothScroll();

  // Scroll smoothly to hash target or top when route changes
  useEffect(() => {
    if (showOpening) return;
    if (location.hash) {
      const id = location.hash;
      const t = window.setTimeout(() => {
        if (document.querySelector(id)) scrollTo(id);
      }, 320);
      return () => clearTimeout(t);
    }
    window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'instant' as ScrollBehavior });
  }, [location.pathname, location.hash, showOpening, scrollTo, reduced]);
  const { watchlist, recentlyViewed, toggleWatchlist, isInWatchlist, markViewed, clearRecent } = useWatchlist();
  const { prefs, toggleMute, setVolume, toggleAmbience, favorites, toggleFavorite, isFavorite } = usePreferences();

  useEffect(() => {
    if (!showOpening) return;
    lock();
    return unlock;
  }, [showOpening, lock, unlock]);

  const finishOpening = useCallback(() => {
    try {
      localStorage.setItem(INTRO_SEEN_KEY, '1');
    } catch {
      /* ignore */
    }
    setShowOpening(false);
  }, []);

  const replayIntro = useCallback(() => {
    setSelectedTitle(null);
    setSearchOpen(false);
    setShowOpening(true);
  }, []);

  const openTitle = useCallback(
    (item: MCUTitle) => {
      audioEngine.playUiTick();
      markViewed(item.id);
      setSelectedTitle(item);
    },
    [markViewed],
  );

  const handleToggleWatchlist = useCallback(
    (id: string) => {
      const wasIn = isInWatchlist(id);
      toggleWatchlist(id);
      audioEngine.playUiTick();
      const t = getTitleById(id);
      if (t) {
        setToast(wasIn ? `Removed “${t.title}” from Watchlist` : `Saved “${t.title}” to Watchlist`);
      }
    },
    [isInWatchlist, toggleWatchlist],
  );

  const handleToggleFavorite = useCallback(
    (id: string) => {
      const wasFav = isFavorite(id);
      toggleFavorite(id);
      audioEngine.playUiTick();
      const t = getTitleById(id);
      if (t) {
        setToast(wasFav ? `Removed “${t.title}” from Favorites` : `Favorited “${t.title}”`);
      }
    },
    [isFavorite, toggleFavorite],
  );

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 2900);
    return () => clearTimeout(t);
  }, [toast]);

  // Global keyboard shortcuts + discoverable Stark Easter Eggs (`JARVIS`, `3000`)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.key === '/' || ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k')) {
        e.preventDefault();
        setSearchOpen(true);
        return;
      }
      if (e.key.length === 1) {
        keyBuffer.current = (keyBuffer.current + e.key.toUpperCase()).slice(-8);
        if (keyBuffer.current.endsWith('JARVIS')) {
          keyBuffer.current = '';
          audioEngine.playArcPulse();
          setToast('J.A.R.V.I.S.: “At your service, sir. All Stark systems nominal.”');
        } else if (keyBuffer.current.endsWith('3000')) {
          keyBuffer.current = '';
          audioEngine.playHeroicSwell();
          setToast('“I love you 3000.” — Proof that Tony Stark has a heart.');
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  return (
    <LayoutGroup>
      <div className="grain" aria-hidden />
      <CustomCursor />

      <AnimatePresence>
        {showOpening && (
          <OpeningSequence
            key="opening"
            onDone={finishOpening}
            muted={prefs.muted}
            onToggleMute={toggleMute}
          />
        )}
      </AnimatePresence>

      {!showOpening && (
        <motion.div
          initial={{ opacity: 0, filter: 'blur(8px)' }}
          animate={{ opacity: 1, filter: 'blur(0px)' }}
          transition={{ duration: 0.75, ease: EASE }}
          className="flex min-h-screen flex-col"
        >
          <Navbar
            watchlistCount={watchlist.length}
            muted={prefs.muted}
            volume={prefs.volume}
            ambience={prefs.ambience}
            onToggleMute={toggleMute}
            onVolumeChange={setVolume}
            onToggleAmbience={toggleAmbience}
            onOpenSearch={() => setSearchOpen(true)}
            onReplayIntro={replayIntro}
          />

          <main className="flex-1">
            <Suspense fallback={<PageLoader />}>
              <AnimatePresence mode="wait">
                <motion.div
                  key={location.pathname}
                  initial={reduced ? { opacity: 0 } : { opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reduced ? { opacity: 0 } : { opacity: 0, y: -6 }}
                  transition={{ duration: reduced ? 0.12 : 0.24, ease: EASE }}
                >
                  <Routes location={location}>
                    <Route
                      path="/"
                      element={
                        <HomePage
                          watchlist={watchlist}
                          recentlyViewed={recentlyViewed}
                          favorites={favorites}
                          isInWatchlist={isInWatchlist}
                          isFavorite={isFavorite}
                          onToggleWatchlist={handleToggleWatchlist}
                          onToggleFavorite={handleToggleFavorite}
                          onOpenTitle={openTitle}
                          onWatchTrailer={setTrailerItem}
                          onPlayReel={() => setReelOpen(true)}
                          onNotify={setToast}
                        />
                      }
                    />
                    <Route
                      path="/iron-man"
                      element={<IronManPage onOpenTitle={openTitle} onWatchTrailer={setTrailerItem} />}
                    />
                    <Route
                      path="/stark-industries"
                      element={<StarkIndustriesPage onOpenTitle={openTitle} onNotify={setToast} />}
                    />
                    <Route
                      path="/armory"
                      element={<StarkArmoryPage />}
                    />
                    <Route
                      path="/armors"
                      element={<ArmorsPage onOpenTitle={openTitle} />}
                    />
                    <Route
                      path="/avengers"
                      element={<AvengersPage onOpenTitle={openTitle} />}
                    />
                    <Route
                      path="/infinity-saga"
                      element={<InfinitySagaPage onOpenTitle={openTitle} isInWatchlist={isInWatchlist} onToggleWatchlist={handleToggleWatchlist} />}
                    />
                    <Route
                      path="/multiverse"
                      element={<MultiversePage onOpenTitle={openTitle} isInWatchlist={isInWatchlist} onToggleWatchlist={handleToggleWatchlist} />}
                    />
                    <Route path="/timeline" element={<TimelinePage onOpenTitle={openTitle} />} />
                    <Route path="/characters" element={<CharactersPage onOpenTitle={openTitle} />} />
                    <Route
                      path="/doomsday"
                      element={
                        <DoomsdayPage
                          isInWatchlist={isInWatchlist}
                          onToggleWatchlist={handleToggleWatchlist}
                          onOpenTitle={openTitle}
                        />
                      }
                    />
                    <Route
                      path="/watchlist"
                      element={
                        <WatchlistPage
                          watchlist={watchlist}
                          recentlyViewed={recentlyViewed}
                          isInWatchlist={isInWatchlist}
                          onToggleWatchlist={handleToggleWatchlist}
                          onOpenTitle={openTitle}
                          onClearRecent={clearRecent}
                        />
                      }
                    />
                    <Route path="/title/:id" element={<TitleRouteHandler onOpenTitle={openTitle} />} />
                    <Route path="*" element={<NotFoundPage />} />
                  </Routes>
                </motion.div>
              </AnimatePresence>
            </Suspense>
          </main>

          {location.pathname !== '/armory' && <Footer onReplayIntro={replayIntro} />}
        </motion.div>
      )}

      <Suspense fallback={null}>
        <AnimatePresence>
          {selectedTitle && (
            <MovieDetailModal
              key={`detail-${selectedTitle.id}`}
              item={selectedTitle}
              inWatchlist={isInWatchlist(selectedTitle.id)}
              onToggleWatchlist={handleToggleWatchlist}
              onClose={() => setSelectedTitle(null)}
              onSwitch={openTitle}
              onWatchTrailer={setTrailerItem}
              onOpenPoster={setPosterItem}
            />
          )}
        </AnimatePresence>

        <AnimatePresence>
          {trailerItem && <TrailerModal key="trailer" item={trailerItem} onClose={() => setTrailerItem(null)} />}
        </AnimatePresence>

        <AnimatePresence>
          {posterItem && <PosterViewerModal key="poster" item={posterItem} onClose={() => setPosterItem(null)} />}
        </AnimatePresence>

        <AnimatePresence>
          {searchOpen && <GlobalSearchModal key="search" onClose={() => setSearchOpen(false)} onSelectTitle={openTitle} />}
        </AnimatePresence>

        <AnimatePresence>
          {reelOpen && <SagaReelModal key="reel" onClose={() => setReelOpen(false)} />}
        </AnimatePresence>
      </Suspense>

      <AnimatePresence>
        {toast && (
          <motion.div
            role="status"
            className="glass-gold fixed bottom-6 left-1/2 z-[180] w-[min(92vw,420px)] -translate-x-1/2 rounded-xl px-5 py-3 text-center text-xs font-semibold tracking-wide text-bone shadow-2xl"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 24 }}
          >
            {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </LayoutGroup>
  );
}
