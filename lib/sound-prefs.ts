"use client";

import { clamp } from "@/lib/utils";

export type SoundPrefs = {
  muted: boolean;
  volume: number;             // 0..0.7
  firstInteraction: boolean;
};

const KEY = "kufundza_sound_prefs";

export const VOLUME_MAX = 0.7;

export const defaultSoundPrefs: SoundPrefs = {
  muted: true,
  volume: 0.5,
  firstInteraction: true,
};

export function loadSoundPrefs(): SoundPrefs {
  if (typeof window === "undefined") return { ...defaultSoundPrefs };
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return { ...defaultSoundPrefs };
    const parsed = JSON.parse(raw) as Partial<SoundPrefs>;
    return {
      muted: parsed.muted ?? defaultSoundPrefs.muted,
      volume: clamp(parsed.volume ?? defaultSoundPrefs.volume, 0, VOLUME_MAX),
      firstInteraction:
        parsed.firstInteraction ?? defaultSoundPrefs.firstInteraction,
    };
  } catch {
    return { ...defaultSoundPrefs };
  }
}

export function saveSoundPrefs(prefs: SoundPrefs): void {
  if (typeof window === "undefined") return;
  try {
    const normalized: SoundPrefs = {
      muted: prefs.muted,
      volume: clamp(prefs.volume, 0, VOLUME_MAX),
      firstInteraction: prefs.firstInteraction,
    };
    window.localStorage.setItem(KEY, JSON.stringify(normalized));
  } catch {
    // localStorage may be unavailable (private mode, quota); preferences are best-effort.
  }
}
