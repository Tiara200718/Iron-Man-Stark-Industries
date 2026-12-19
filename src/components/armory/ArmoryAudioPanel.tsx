import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Music,
  Pause,
  Play,
  SkipBack,
  SkipForward,
  Sliders,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { ARMORY_TRACKS, armoryAudio } from '../../utils/armoryAudio';
import { EASE } from '../fx';

function formatSec(sec: number) {
  const s = Math.max(0, Math.floor(sec));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${m}:${String(r).padStart(2, '0')}`;
}

export default function ArmoryAudioPanel({
  open,
  onClose,
  masterVol,
  musicVol,
  sfxVol,
  onMasterVol,
  onMusicVol,
  onSfxVol,
  syncEnabled,
  onToggleSync,
}: {
  open: boolean;
  onClose: () => void;
  masterVol: number;
  musicVol: number;
  sfxVol: number;
  onMasterVol: (v: number) => void;
  onMusicVol: (v: number) => void;
  onSfxVol: (v: number) => void;
  syncEnabled: boolean;
  onToggleSync: () => void;
}) {
  const [snap, setSnap] = useState({
    enabled: false,
    playing: false,
    muted: false,
    ducked: false,
    trackIndex: 0,
    progress: 0,
    elapsedSec: 0,
  });

  useEffect(() => {
    return armoryAudio.subscribe(setSnap);
  }, []);

  const track = ARMORY_TRACKS[snap.trackIndex] ?? ARMORY_TRACKS[0];

  return (
    <AnimatePresence>
      {open && (
        <motion.aside
          initial={{ opacity: 0, y: -10, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -8, scale: 0.97 }}
          transition={{ duration: 0.22, ease: EASE }}
          aria-label="Stark Armory audio control panel"
          className="absolute right-3 top-[134px] z-30 w-[min(92vw,310px)] overflow-hidden rounded-2xl border border-arc/30 bg-[#070a12]/95 shadow-[0_24px_70px_rgba(0,0,0,0.9)] backdrop-blur-2xl sm:right-5"
        >
          {/* Header */}
          <div className="flex items-center justify-between border-b border-white/[0.08] bg-arc/[0.05] px-4 py-2.5">
            <span className="flex items-center gap-2 font-mono text-[10px] font-bold uppercase tracking-[0.22em] text-arc">
              <Sliders className="h-3.5 w-3.5" /> Audio Control Panel
            </span>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close audio panel"
              className="text-mist hover:text-bone"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="space-y-4 p-4">
            {/* Current Track Readout */}
            <div className="rounded-xl border border-white/10 bg-black/45 p-3">
              <div className="flex items-center justify-between gap-2 font-mono text-[9.5px] uppercase tracking-[0.2em]">
                <span className="flex items-center gap-1.5 text-stark-gold">
                  <Music className="h-3 w-3" /> Track 0{snap.trackIndex + 1} / 0{ARMORY_TRACKS.length}
                </span>
                {snap.ducked ? (
                  <span className="rounded bg-arc/20 px-1.5 py-0.5 text-[8.5px] font-bold text-arc">
                    DUCKED
                  </span>
                ) : (
                  <span className="text-mist">{track.bpm} BPM</span>
                )}
              </div>

              <p className="mt-1 font-display text-2xl leading-none tracking-wide text-bone">
                {track.title}
              </p>
              <p className="mt-0.5 text-[11px] text-mist">{track.mood}</p>

              {/* Track Progress Indicator */}
              <div className="mt-3">
                <div className="h-1.5 overflow-hidden rounded-full bg-white/10">
                  <div
                    className="h-full bg-gradient-to-r from-arc via-stark-gold to-arc transition-[width] duration-200"
                    style={{ width: `${Math.min(100, Math.round(snap.progress * 100))}%` }}
                  />
                </div>
                <div className="mt-1 flex justify-between font-mono text-[9.5px] text-smoke">
                  <span>{formatSec(snap.elapsedSec)}</span>
                  <span>{formatSec(track.durationSec)}</span>
                </div>
              </div>

              {/* Transport Controls: Prev / Play-Pause / Next / Mute */}
              <div className="mt-3 flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => armoryAudio.prevTrack()}
                  aria-label="Previous track"
                  className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/12 bg-white/[0.04] text-silver transition hover:border-arc/50 hover:text-bone"
                >
                  <SkipBack className="h-3.5 w-3.5" />
                </button>

                <button
                  type="button"
                  onClick={() => {
                    if (!snap.enabled) armoryAudio.enable(track.id);
                    else armoryAudio.togglePlay();
                  }}
                  className="flex h-9 flex-1 items-center justify-center gap-1.5 rounded-lg bg-gradient-to-r from-arc to-[#bae6fd] font-mono text-[10.5px] font-bold uppercase tracking-wider text-ink transition hover:brightness-110"
                >
                  {snap.playing && snap.enabled ? (
                    <>
                      <Pause className="h-3.5 w-3.5 fill-ink" /> Pause
                    </>
                  ) : (
                    <>
                      <Play className="h-3.5 w-3.5 fill-ink" /> {snap.enabled ? 'Play' : 'Start Audio'}
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => armoryAudio.nextTrack()}
                  aria-label="Next track"
                  className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/12 bg-white/[0.04] text-silver transition hover:border-arc/50 hover:text-bone"
                >
                  <SkipForward className="h-3.5 w-3.5" />
                </button>

                <button
                  type="button"
                  onClick={() => armoryAudio.setMuted(!snap.muted)}
                  aria-label={snap.muted ? 'Unmute audio' : 'Mute audio'}
                  className={`flex h-9 w-9 items-center justify-center rounded-lg border transition ${
                    snap.muted
                      ? 'border-crimson-2/50 bg-crimson/15 text-crimson-2'
                      : 'border-white/12 bg-white/[0.04] text-arc hover:border-arc/50'
                  }`}
                >
                  {snap.muted ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
                </button>
              </div>
            </div>

            {/* Dynamic Sync Toggle */}
            <button
              type="button"
              onClick={onToggleSync}
              className={`flex w-full items-center justify-between rounded-xl border px-3 py-2 font-mono text-[10px] font-bold uppercase tracking-wider transition ${
                syncEnabled
                  ? 'border-arc/40 bg-arc/10 text-arc'
                  : 'border-white/10 bg-white/[0.02] text-mist hover:text-bone'
              }`}
            >
              <span>Sync Music To Suit State</span>
              <span>{syncEnabled ? 'AUTO' : 'MANUAL'}</span>
            </button>

            {/* Volume Sliders: Master, Music, SFX */}
            <div className="space-y-3 font-mono text-[10.5px]">
              <label className="block">
                <span className="mb-1 flex justify-between text-silver">
                  <span>Master Volume</span>
                  <span>{Math.round(masterVol * 100)}%</span>
                </span>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={masterVol}
                  onChange={(e) => {
                    const v = parseFloat(e.target.value);
                    onMasterVol(v);
                    armoryAudio.setMasterVolume(v);
                  }}
                  className="h-1.5 w-full cursor-pointer accent-[#7dd3fc]"
                />
              </label>

              <label className="block">
                <span className="mb-1 flex justify-between text-silver">
                  <span>Orchestral Score</span>
                  <span>{Math.round(musicVol * 100)}%</span>
                </span>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={musicVol}
                  onChange={(e) => {
                    const v = parseFloat(e.target.value);
                    onMusicVol(v);
                    armoryAudio.setMusicVolume(v);
                  }}
                  className="h-1.5 w-full cursor-pointer accent-[#7dd3fc]"
                />
              </label>

              <label className="block">
                <span className="mb-1 flex justify-between text-silver">
                  <span>Sound Effects</span>
                  <span>{Math.round(sfxVol * 100)}%</span>
                </span>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={sfxVol}
                  onChange={(e) => {
                    const v = parseFloat(e.target.value);
                    onSfxVol(v);
                    armoryAudio.setSfxVolume(v);
                  }}
                  className="h-1.5 w-full cursor-pointer accent-[#f5c451]"
                />
              </label>
            </div>

            <p className="text-[10px] leading-relaxed text-smoke">
              Original synthesized orchestral-electronic score. Starts only after your click, ducks during assistant speech, and fades out when leaving.
            </p>
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
