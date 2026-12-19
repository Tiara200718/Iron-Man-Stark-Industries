import { useCallback, useEffect, useState } from 'react';
import { audioEngine } from '../utils/audioEngine';

const PREFS_KEY = 'mcu-saga-prefs-v2';
const FAVORITES_KEY = 'mcu-saga-favorites-v1';

export interface UserPreferences {
  muted: boolean;
  volume: number;
  ambience: boolean;
}

const DEFAULT_PREFS: UserPreferences = {
  muted: true, // Default audio OFF as required
  volume: 0.55,
  ambience: false,
};

function readPrefs(): UserPreferences {
  try {
    const raw = localStorage.getItem(PREFS_KEY);
    if (!raw) return DEFAULT_PREFS;
    const parsed = JSON.parse(raw);
    return {
      muted: true, // Always start muted on reload to prevent unexpected sound
      volume: typeof parsed.volume === 'number' ? Math.max(0, Math.min(1, parsed.volume)) : 0.55,
      ambience: false,
    };
  } catch {
    return DEFAULT_PREFS;
  }
}

function readIds(key: string): string[] {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

export function usePreferences() {
  const [prefs, setPrefs] = useState<UserPreferences>(readPrefs);
  const [favorites, setFavorites] = useState<string[]>(() => readIds(FAVORITES_KEY));

  useEffect(() => {
    audioEngine.setVolume(prefs.volume);
    audioEngine.setMuted(prefs.muted);
    try {
      localStorage.setItem(PREFS_KEY, JSON.stringify({ volume: prefs.volume }));
    } catch {
      /* ignore storage quota */
    }
  }, [prefs.volume, prefs.muted]);

  useEffect(() => {
    try {
      localStorage.setItem(FAVORITES_KEY, JSON.stringify(favorites));
    } catch {
      /* ignore storage quota */
    }
  }, [favorites]);

  const setMuted = useCallback((muted: boolean) => {
    setPrefs((p) => {
      audioEngine.setMuted(muted);
      return { ...p, muted, ambience: muted ? false : p.ambience };
    });
  }, []);

  const toggleMute = useCallback(() => {
    setPrefs((p) => {
      const nextMuted = !p.muted;
      audioEngine.setMuted(nextMuted);
      if (!nextMuted) audioEngine.playUiTick();
      return { ...p, muted: nextMuted, ambience: nextMuted ? false : p.ambience };
    });
  }, []);

  const setVolume = useCallback((volume: number) => {
    const v = Math.max(0, Math.min(1, volume));
    audioEngine.setVolume(v);
    setPrefs((p) => ({ ...p, volume: v }));
  }, []);

  const toggleAmbience = useCallback(() => {
    setPrefs((p) => {
      if (p.muted) {
        audioEngine.setMuted(false);
        const on = audioEngine.toggleAmbience(true);
        return { ...p, muted: false, ambience: on };
      }
      const on = audioEngine.toggleAmbience(!p.ambience);
      return { ...p, ambience: on };
    });
  }, []);

  const toggleFavorite = useCallback((id: string) => {
    setFavorites((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [id, ...prev]));
  }, []);

  const isFavorite = useCallback((id: string) => favorites.includes(id), [favorites]);

  return {
    prefs,
    setMuted,
    toggleMute,
    setVolume,
    toggleAmbience,
    favorites,
    toggleFavorite,
    isFavorite,
  };
}
