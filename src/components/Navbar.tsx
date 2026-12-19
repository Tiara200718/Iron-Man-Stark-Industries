import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from 'framer-motion';
import {
  Bookmark,
  ChevronDown,
  Command,
  Radio,
  Sparkles,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import {
  DESKTOP_NAV_GROUPS,
  isGroupActive,
  isItemActive,
  type NavGroup,
  type NavItem,
} from '../data/navigation';
import { SagaMark } from './PosterArt';
import { EASE, Magnetic, ScrollProgressBar } from './fx';
import { useReducedMotionPref } from '../hooks/useMedia';
import { useSmoothScroll } from '../hooks/smoothScroll';
import { audioEngine } from '../utils/audioEngine';

function accentClasses(accent?: NavItem['accent']) {
  switch (accent) {
    case 'gold':
      return { text: 'text-stark-gold', dot: 'bg-stark-gold', bg: 'bg-stark-gold/10' };
    case 'crimson':
      return { text: 'text-crimson-2', dot: 'bg-crimson-2', bg: 'bg-crimson/15' };
    case 'doom':
      return { text: 'text-doom', dot: 'bg-doom', bg: 'bg-doom/12' };
    default:
      return { text: 'text-arc', dot: 'bg-arc', bg: 'bg-arc/12' };
  }
}

export default function Navbar({
  watchlistCount,
  muted,
  volume,
  ambience,
  onToggleMute,
  onVolumeChange,
  onToggleAmbience,
  onOpenSearch,
  onReplayIntro,
}: {
  watchlistCount: number;
  muted: boolean;
  volume: number;
  ambience: boolean;
  onToggleMute: () => void;
  onVolumeChange: (v: number) => void;
  onToggleAmbience: () => void;
  onOpenSearch: () => void;
  onReplayIntro: () => void;
}) {
  const { pathname, hash } = useLocation();
  const navigate = useNavigate();
  const { scrollY } = useScroll();
  const { scrollTo, lock, unlock } = useSmoothScroll();
  const reduced = useReducedMotionPref();

  const [scrolled, setScrolled] = useState(false);
  const [openGroup, setOpenGroup] = useState<string | null>(null);
  const [mobileNav, setMobileNav] = useState(false);
  const [audioOpen, setAudioOpen] = useState(false);

  const headerRef = useRef<HTMLElement>(null);
  const closeTimerRef = useRef<number | null>(null);

  const isHome = pathname === '/';

  useMotionValueEvent(scrollY, 'change', (y) => {
    setScrolled(y > 28);
  });

  // Close menus on route change
  useEffect(() => {
    setOpenGroup(null);
    setMobileNav(false);
    setAudioOpen(false);
  }, [pathname, hash]);

  // Lock body scroll while mobile drawer is open
  useEffect(() => {
    if (!mobileNav) return;
    lock();
    return unlock;
  }, [mobileNav, lock, unlock]);

  // Close popovers on outside click or Escape
  useEffect(() => {
    const onPointerDown = (e: PointerEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) {
        setOpenGroup(null);
        setAudioOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpenGroup(null);
        setAudioOpen(false);
        setMobileNav(false);
      }
    };
    document.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('keydown', onKey);
    };
  }, []);

  const clearHoverClose = () => {
    if (closeTimerRef.current) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  };

  const scheduleHoverClose = () => {
    clearHoverClose();
    closeTimerRef.current = window.setTimeout(() => setOpenGroup(null), 160);
  };

  const handleSmartNavigate = useCallback(
    (to: string) => {
      audioEngine.playUiTick();
      setOpenGroup(null);
      setMobileNav(false);
      if (to === '/#collection') {
        if (pathname === '/') {
          scrollTo('#collection');
        } else {
          navigate('/#collection');
        }
        return;
      }
      if (to === '/' && pathname === '/') {
        scrollTo('#top');
        return;
      }
      navigate(to);
    },
    [navigate, pathname, scrollTo],
  );

  // Transparent/minimal at top of homepage; refined floating glass bar everywhere else or on scroll
  const useGlass = scrolled || !isHome || openGroup !== null || audioOpen;

  return (
    <>
      <ScrollProgressBar />

      <header
        ref={headerRef}
        className={`fixed inset-x-0 top-0 z-[65] transition-all duration-500 ease-[var(--ease-cine)] ${
          useGlass ? 'px-3 pt-2.5 sm:px-5 sm:pt-3.5' : 'px-0 pt-0'
        }`}
      >
        <div
          className={`relative mx-auto flex items-center justify-between gap-2 transition-all duration-500 ease-[var(--ease-cine)] ${
            useGlass
              ? 'max-w-[1440px] rounded-2xl border border-arc/20 bg-[#08090e]/82 px-3.5 py-2 shadow-[0_18px_50px_-14px_rgba(0,0,0,0.88),inset_0_1px_0_rgba(255,255,255,0.06)] backdrop-blur-xl sm:px-5'
              : 'gutter h-[68px] border-b border-transparent bg-gradient-to-b from-black/75 via-black/30 to-transparent md:h-[76px]'
          }`}
        >
          {/* Subtle top/bottom Stark technical hairline when floating */}
          {useGlass && (
            <>
              <span
                aria-hidden
                className="pointer-events-none absolute inset-x-8 -top-px h-px bg-gradient-to-r from-transparent via-arc/45 to-transparent"
              />
              <span
                aria-hidden
                className="pointer-events-none absolute left-2 top-2 h-2 w-2 rounded-tl border-l border-t border-arc/40"
              />
              <span
                aria-hidden
                className="pointer-events-none absolute right-2 top-2 h-2 w-2 rounded-tr border-r border-t border-arc/40"
              />
            </>
          )}

          {/* Brand Mark */}
          <Magnetic strength={0.14}>
            <button
              type="button"
              onClick={() => handleSmartNavigate('/')}
              aria-label="Iron Man & MCU Legacy Home"
              className="group relative flex shrink-0 items-center gap-2.5 rounded-xl px-1.5 py-1 text-[18px] transition focus-visible:outline-none sm:text-[19px]"
            >
              <SagaMark />
              <span className="hidden font-mono text-[9px] font-semibold uppercase tracking-[0.26em] text-arc/75 2xl:inline">
                STARK.OS
              </span>
            </button>
          </Magnetic>

          {/* Desktop 7-Item Floating Navigation */}
          <nav
            aria-label="Primary Navigation"
            className="hidden items-center gap-0.5 lg:flex xl:gap-1"
          >
            {DESKTOP_NAV_GROUPS.map((group: NavGroup) => {
              const active = isGroupActive(group, pathname, hash);
              const isOpen = openGroup === group.id;
              const hasDropdown = Boolean(group.items && group.items.length > 0);

              return (
                <div
                  key={group.id}
                  className="relative"
                  onMouseEnter={() => {
                    if (!hasDropdown) return;
                    clearHoverClose();
                    setAudioOpen(false);
                    setOpenGroup(group.id);
                  }}
                  onMouseLeave={() => {
                    if (!hasDropdown) return;
                    scheduleHoverClose();
                  }}
                >
                  <Magnetic strength={0.16}>
                    {hasDropdown ? (
                      <button
                        type="button"
                        onClick={() => {
                          audioEngine.playUiTick();
                          setAudioOpen(false);
                          setOpenGroup((cur) => (cur === group.id ? null : group.id));
                        }}
                        aria-expanded={isOpen}
                        aria-haspopup="menu"
                        className={`group relative flex items-center gap-1 whitespace-nowrap rounded-xl px-2.5 py-2 text-[12px] font-medium tracking-[0.04em] transition-colors xl:px-3.5 xl:text-[12.5px] ${
                          active || isOpen
                            ? 'text-bone'
                            : 'text-silver/75 hover:text-bone'
                        }`}
                      >
                        {active && (
                          <motion.span
                            layoutId="stark-active-pill"
                            transition={reduced ? { duration: 0 } : { type: 'spring', stiffness: 420, damping: 34 }}
                            className="absolute inset-0 -z-10 rounded-xl border border-arc/30 bg-arc/[0.08] shadow-[0_0_20px_rgba(125,211,252,0.14)]"
                          />
                        )}
                        <span className="xl:hidden">{group.shortLabel ?? group.label}</span>
                        <span className="hidden xl:inline">{group.label}</span>
                        <ChevronDown
                          className={`h-3.5 w-3.5 text-arc/70 transition-transform duration-200 ${
                            isOpen ? 'rotate-180 text-arc' : ''
                          }`}
                        />
                        {active && (
                          <motion.span
                            layoutId="stark-active-line"
                            transition={reduced ? { duration: 0 } : { type: 'spring', stiffness: 420, damping: 34 }}
                            className="absolute bottom-1 left-3 right-3 h-[1.5px] rounded-full bg-gradient-to-r from-transparent via-arc to-transparent"
                          />
                        )}
                      </button>
                    ) : (
                      <Link
                        to={group.to!}
                        onClick={(e) => {
                          if (group.to === '/' && pathname === '/') {
                            e.preventDefault();
                            handleSmartNavigate('/');
                          } else {
                            audioEngine.playUiTick();
                          }
                        }}
                        className={`group relative flex items-center gap-1.5 whitespace-nowrap rounded-xl px-2.5 py-2 text-[12px] font-medium tracking-[0.04em] transition-colors xl:px-3.5 xl:text-[12.5px] ${
                          active ? 'text-bone' : 'text-silver/75 hover:text-bone'
                        }`}
                      >
                        {active && (
                          <motion.span
                            layoutId="stark-active-pill"
                            transition={reduced ? { duration: 0 } : { type: 'spring', stiffness: 420, damping: 34 }}
                            className="absolute inset-0 -z-10 rounded-xl border border-arc/30 bg-arc/[0.08] shadow-[0_0_20px_rgba(125,211,252,0.14)]"
                          />
                        )}
                        <span className="xl:hidden">{group.shortLabel ?? group.label}</span>
                        <span className="hidden xl:inline">{group.label}</span>
                        {active && (
                          <motion.span
                            layoutId="stark-active-line"
                            transition={reduced ? { duration: 0 } : { type: 'spring', stiffness: 420, damping: 34 }}
                            className="absolute bottom-1 left-3 right-3 h-[1.5px] rounded-full bg-gradient-to-r from-transparent via-arc to-transparent"
                          />
                        )}
                      </Link>
                    )}
                  </Magnetic>

                  {/* Stark OS Technical Dropdown Panel */}
                  <AnimatePresence>
                    {hasDropdown && isOpen && (
                      <motion.div
                        role="menu"
                        initial={reduced ? { opacity: 0 } : { opacity: 0, y: 10, scale: 0.97 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={reduced ? { opacity: 0 } : { opacity: 0, y: 6, scale: 0.97 }}
                        transition={{ duration: 0.22, ease: EASE }}
                        className="absolute left-1/2 top-[calc(100%+10px)] z-40 w-[310px] -translate-x-1/2 overflow-hidden rounded-2xl border border-arc/25 bg-[#090b11]/95 p-2 shadow-[0_24px_70px_rgba(0,0,0,0.92),0_0_0_1px_rgba(125,211,252,0.08)] backdrop-blur-2xl"
                      >
                        <div className="mb-1 flex items-center justify-between border-b border-white/[0.07] px-3 py-1.5 font-mono text-[9.5px] uppercase tracking-[0.26em] text-arc/75">
                          <span>{group.label}</span>
                          <span>SYS // 0{group.items!.length}</span>
                        </div>
                        <div className="space-y-0.5">
                          {group.items!.map((item) => {
                            const Icon = item.icon;
                            const itemActive = isItemActive(item, pathname, hash);
                            const ac = accentClasses(item.accent);
                            return (
                              <button
                                key={item.id}
                                type="button"
                                role="menuitem"
                                onClick={() => handleSmartNavigate(item.to)}
                                className={`group/item flex w-full items-start gap-3 rounded-xl px-3 py-2.5 text-left transition ${
                                  itemActive
                                    ? 'border border-arc/25 bg-arc/[0.08]'
                                    : 'border border-transparent hover:border-white/10 hover:bg-white/[0.045]'
                                }`}
                              >
                                <span
                                  className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${ac.bg} ${ac.text}`}
                                >
                                  <Icon className="h-4 w-4" />
                                </span>
                                <span className="min-w-0 flex-1">
                                  <span className="flex items-center gap-2 text-[12.5px] font-semibold text-bone group-hover/item:text-arc">
                                    {item.label}
                                    {itemActive && (
                                      <span className={`h-1.5 w-1.5 rounded-full ${ac.dot}`} />
                                    )}
                                  </span>
                                  <span className="mt-0.5 block text-[11px] leading-snug text-mist">
                                    {item.description}
                                  </span>
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </nav>

          {/* Right Utility Controls */}
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            {/* Global Command Palette Trigger */}
            <button
              type="button"
              onClick={() => {
                audioEngine.playUiTick();
                setOpenGroup(null);
                setAudioOpen(false);
                onOpenSearch();
              }}
              aria-label="Open command palette (Ctrl+K)"
              className="group flex h-9 items-center gap-2 rounded-xl border border-arc/25 bg-arc/[0.06] px-2.5 text-xs font-medium text-silver transition hover:border-arc/60 hover:bg-arc/[0.12] hover:text-bone hover:shadow-[0_0_20px_rgba(125,211,252,0.18)] sm:px-3"
            >
              <Command className="h-3.5 w-3.5 text-arc" />
              <span className="hidden text-[11.5px] tracking-wide sm:inline lg:hidden 2xl:inline">Command</span>
              <kbd className="hidden rounded border border-white/15 bg-black/40 px-1.5 py-0.5 font-mono text-[9.5px] text-arc/90 sm:inline">
                ⌘K
              </kbd>
            </button>

            {/* Watchlist Shortcut */}
            <Link
              to="/watchlist"
              onClick={() => audioEngine.playUiTick()}
              aria-label={`Watchlist (${watchlistCount} saved)`}
              className={`relative flex h-9 items-center gap-1.5 rounded-xl border px-2.5 text-xs font-medium transition sm:px-3 ${
                pathname === '/watchlist'
                  ? 'border-stark-gold/50 bg-stark-gold/12 text-stark-gold'
                  : 'border-white/12 bg-white/[0.03] text-silver hover:border-stark-gold/45 hover:text-bone'
              }`}
            >
              <Bookmark className="h-3.5 w-3.5 text-stark-gold" />
              {watchlistCount > 0 && (
                <span className="font-mono text-[10.5px] font-bold text-bone">
                  {watchlistCount}
                </span>
              )}
            </Link>

            {/* Audio Console Popover (desktop & tablet) */}
            <div className="relative hidden sm:block">
              <button
                type="button"
                onClick={() => {
                  setOpenGroup(null);
                  setAudioOpen((v) => !v);
                }}
                aria-label="Audio console"
                aria-expanded={audioOpen}
                className={`flex h-9 w-9 items-center justify-center rounded-xl border transition ${
                  !muted
                    ? 'border-arc/50 bg-arc/12 text-arc shadow-[0_0_16px_rgba(125,211,252,0.2)]'
                    : 'border-white/12 bg-white/[0.03] text-mist hover:border-white/30 hover:text-bone'
                }`}
              >
                {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
              </button>

              <AnimatePresence>
                {audioOpen && (
                  <motion.div
                    initial={reduced ? { opacity: 0 } : { opacity: 0, y: 10, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={reduced ? { opacity: 0 } : { opacity: 0, y: 6, scale: 0.96 }}
                    transition={{ duration: 0.2, ease: EASE }}
                    className="absolute right-0 top-[calc(100%+10px)] w-64 rounded-2xl border border-arc/25 bg-[#090b11]/96 p-4 shadow-[0_24px_60px_rgba(0,0,0,0.9)] backdrop-blur-2xl"
                  >
                    <div className="flex items-center justify-between border-b border-white/[0.07] pb-2.5">
                      <span className="font-mono text-[10px] font-bold uppercase tracking-[0.22em] text-arc">
                        Audio Console
                      </span>
                      <button
                        type="button"
                        onClick={onToggleMute}
                        className={`rounded-full px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider transition ${
                          muted ? 'bg-white/10 text-mist' : 'bg-arc text-ink'
                        }`}
                      >
                        {muted ? 'Enable' : 'Live'}
                      </button>
                    </div>

                    <div className="mt-4">
                      <div className="mb-1.5 flex items-center justify-between text-[11px] text-mist">
                        <span>Master Gain</span>
                        <span className="font-mono text-bone">{Math.round(volume * 100)}%</span>
                      </div>
                      <input
                        type="range"
                        min={0}
                        max={1}
                        step={0.05}
                        value={volume}
                        onChange={(e) => onVolumeChange(parseFloat(e.target.value))}
                        aria-label="Master audio volume"
                        className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-white/15 accent-[#7dd3fc]"
                      />
                    </div>

                    <button
                      type="button"
                      onClick={onToggleAmbience}
                      className={`mt-4 flex w-full items-center justify-between rounded-xl border px-3 py-2 text-xs font-medium transition ${
                        ambience && !muted
                          ? 'border-arc/50 bg-arc/12 text-arc'
                          : 'border-white/10 bg-black/40 text-mist hover:text-bone'
                      }`}
                    >
                      <span className="flex items-center gap-2">
                        <Radio className="h-3.5 w-3.5" /> Reactor Ambience
                      </span>
                      <span className="font-mono text-[10px] font-bold uppercase">
                        {ambience && !muted ? 'ON' : 'OFF'}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setAudioOpen(false);
                        onReplayIntro();
                      }}
                      className="mt-2.5 flex w-full items-center justify-center gap-2 rounded-xl border border-stark-gold/25 bg-stark-gold/[0.06] px-3 py-2 text-[11px] font-semibold text-stark-gold transition hover:bg-stark-gold/15"
                    >
                      <Sparkles className="h-3.5 w-3.5" /> Replay Opening Sequence
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Dedicated Mobile Drawer Toggle */}
            <button
              type="button"
              className="flex h-9 w-9 flex-col items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-white/[0.04] transition hover:border-arc/50 lg:hidden"
              aria-label={mobileNav ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileNav}
              onClick={() => {
                audioEngine.playUiTick();
                setMobileNav((v) => !v);
              }}
            >
              <motion.span
                className="block h-[1.5px] w-4 rounded-full bg-bone"
                animate={{ rotate: mobileNav ? 45 : 0, y: mobileNav ? 3.75 : 0 }}
              />
              <motion.span
                className="block h-[1.5px] w-4 rounded-full bg-arc"
                animate={{ opacity: mobileNav ? 0 : 1, scaleX: mobileNav ? 0 : 1 }}
              />
              <motion.span
                className="block h-[1.5px] w-4 rounded-full bg-bone"
                animate={{ rotate: mobileNav ? -45 : 0, y: mobileNav ? -3.75 : 0 }}
              />
            </button>
          </div>
        </div>
      </header>

      {/* Dedicated Full-Height Mobile Navigation Experience */}
      <AnimatePresence>
        {mobileNav && (
          <motion.div
            key="mobile-drawer"
            role="dialog"
            aria-modal="true"
            aria-label="Mobile Navigation"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 z-[80] bg-black/80 backdrop-blur-md lg:hidden"
            onClick={() => setMobileNav(false)}
          >
            <motion.nav
              data-lenis-prevent
              onClick={(e) => e.stopPropagation()}
              initial={reduced ? { opacity: 0 } : { x: '100%' }}
              animate={{ x: 0, opacity: 1 }}
              exit={reduced ? { opacity: 0 } : { x: '100%' }}
              transition={{ duration: 0.34, ease: EASE }}
              className="ml-auto flex h-full w-[min(92vw,390px)] flex-col overflow-y-auto border-l border-arc/25 bg-[#07080d]/98 px-5 pb-8 pt-5 shadow-2xl"
            >
              {/* Mobile Drawer Header */}
              <div className="mb-5 flex items-center justify-between border-b border-white/10 pb-4">
                <div>
                  <SagaMark className="text-lg" />
                  <p className="mt-1 font-mono text-[9.5px] uppercase tracking-[0.26em] text-arc/80">
                    STARK.OS // NAVIGATION
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setMobileNav(false)}
                  aria-label="Close navigation"
                  className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 bg-white/[0.04] text-bone hover:border-arc"
                >
                  <X className="h-4.5 w-4.5" />
                </button>
              </div>

              {/* Mobile Command Palette Launcher */}
              <button
                type="button"
                onClick={() => {
                  setMobileNav(false);
                  onOpenSearch();
                }}
                className="mb-6 flex w-full items-center justify-between rounded-xl border border-arc/30 bg-arc/[0.07] px-4 py-3 text-left text-xs font-medium text-silver transition active:scale-[0.99]"
              >
                <span className="flex items-center gap-2.5">
                  <Command className="h-4 w-4 text-arc" />
                  Search pages, heroes, armors...
                </span>
                <span className="rounded bg-black/50 px-1.5 py-0.5 font-mono text-[9px] text-arc">
                  OPEN
                </span>
              </button>

              {/* Grouped Large Touch-Friendly Links */}
              <div className="flex-1 space-y-5">
                {DESKTOP_NAV_GROUPS.map((group) => {
                  if (!group.items) {
                    const Icon = group.icon;
                    const active = isGroupActive(group, pathname, hash);
                    return (
                      <button
                        key={group.id}
                        type="button"
                        onClick={() => handleSmartNavigate(group.to!)}
                        className={`flex w-full items-center gap-3.5 rounded-xl border px-4 py-3.5 text-left transition ${
                          active
                            ? 'border-arc/40 bg-arc/10 text-bone'
                            : 'border-white/[0.06] bg-white/[0.025] text-silver hover:border-white/20 hover:text-bone'
                        }`}
                      >
                        <Icon className={`h-5 w-5 ${active ? 'text-arc' : 'text-mist'}`} />
                        <span className="font-display text-2xl leading-none tracking-wide">
                          {group.label}
                        </span>
                        {active && (
                          <span className="ml-auto h-2 w-2 rounded-full bg-arc shadow-[0_0_8px_#7dd3fc]" />
                        )}
                      </button>
                    );
                  }

                  return (
                    <div key={group.id} className="space-y-2">
                      <p className="px-2 font-mono text-[10px] font-bold uppercase tracking-[0.26em] text-arc/75">
                        {group.label}
                      </p>
                      <div className="space-y-1.5">
                        {group.items.map((item) => {
                          const Icon = item.icon;
                          const active = isItemActive(item, pathname, hash);
                          const ac = accentClasses(item.accent);
                          return (
                            <button
                              key={item.id}
                              type="button"
                              onClick={() => handleSmartNavigate(item.to)}
                              className={`flex w-full items-center gap-3 rounded-xl border px-3.5 py-3 text-left transition ${
                                active
                                  ? 'border-arc/35 bg-arc/[0.08]'
                                  : 'border-white/[0.05] bg-white/[0.02] hover:bg-white/[0.05]'
                              }`}
                            >
                              <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${ac.bg} ${ac.text}`}>
                                <Icon className="h-4 w-4" />
                              </span>
                              <span className="min-w-0 flex-1">
                                <span className="block text-sm font-semibold text-bone">{item.label}</span>
                                <span className="block truncate text-[11px] text-mist">{item.description}</span>
                              </span>
                              {item.id === 'watchlist' && watchlistCount > 0 && (
                                <span className="rounded-full bg-stark-gold px-2 py-0.5 font-mono text-[10px] font-bold text-ink">
                                  {watchlistCount}
                                </span>
                              )}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Mobile Footer Utility Actions */}
              <div className="mt-6 grid grid-cols-2 gap-2 border-t border-white/10 pt-5">
                <button
                  type="button"
                  onClick={onToggleMute}
                  className={`flex items-center justify-center gap-2 rounded-xl border py-3 text-xs font-semibold transition ${
                    !muted
                      ? 'border-arc/50 bg-arc/12 text-arc'
                      : 'border-white/15 bg-white/[0.03] text-mist'
                  }`}
                >
                  {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
                  {muted ? 'Audio Off' : 'Audio On'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMobileNav(false);
                    onReplayIntro();
                  }}
                  className="flex items-center justify-center gap-2 rounded-xl border border-stark-gold/30 bg-stark-gold/[0.07] py-3 text-xs font-semibold text-stark-gold"
                >
                  <Sparkles className="h-4 w-4" /> Replay Intro
                </button>
              </div>
            </motion.nav>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
