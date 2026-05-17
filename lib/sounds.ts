"use client";

import { Howl } from "howler";
import {
  defaultSoundPrefs,
  loadSoundPrefs,
  saveSoundPrefs,
  VOLUME_MAX,
  type SoundPrefs,
} from "@/lib/sound-prefs";
import { clamp } from "@/lib/utils";

export type SoundEvent =
  | "click"
  | "pop"
  | "whoosh"
  | "chip"
  | "xp_gain"
  | "level_up"
  | "badge_unlock"
  | "quiz_correct"
  | "quiz_wrong"
  | "lesson_complete"
  | "certificate"
  | "eco_hello"
  | "eco_thinking"
  | "eco_happy"
  | "ambient_savanna";

export type AmbientEvent = Extract<SoundEvent, `ambient_${string}`>;

export interface PlayOptions {
  volume?: number; // overrides baseVolume for this play only
}

export interface SoundSnapshot {
  muted: boolean;
  volume: number;
  firstInteraction: boolean;
  enabled: boolean;
}

interface SoundDef {
  src: string[];
  preload: boolean;
  baseVolume: number;
  loop?: boolean;
  debounceMs?: number;
}

const DEFAULT_DEBOUNCE_MS = 100;

const SOUND_CATALOG: Record<SoundEvent, SoundDef> = {
  click:           { src: ["/sounds/click.mp3", "/sounds/click.ogg"],                     preload: true,  baseVolume: 0.5, debounceMs: 60 },
  pop:             { src: ["/sounds/pop.mp3", "/sounds/pop.ogg"],                         preload: true,  baseVolume: 0.6 },
  whoosh:          { src: ["/sounds/whoosh.mp3", "/sounds/whoosh.ogg"],                   preload: true,  baseVolume: 0.4 },
  chip:            { src: ["/sounds/chip.mp3", "/sounds/chip.ogg"],                       preload: true,  baseVolume: 0.5 },
  xp_gain:         { src: ["/sounds/xp_gain.mp3", "/sounds/xp_gain.ogg"],                 preload: true,  baseVolume: 0.7 },
  level_up:        { src: ["/sounds/level_up.mp3", "/sounds/level_up.ogg"],               preload: true,  baseVolume: 0.8 },
  badge_unlock:    { src: ["/sounds/badge_unlock.mp3", "/sounds/badge_unlock.ogg"],       preload: true,  baseVolume: 0.7 },
  quiz_correct:    { src: ["/sounds/quiz_correct.mp3", "/sounds/quiz_correct.ogg"],       preload: true,  baseVolume: 0.7 },
  quiz_wrong:      { src: ["/sounds/quiz_wrong.mp3", "/sounds/quiz_wrong.ogg"],           preload: true,  baseVolume: 0.5 },
  lesson_complete: { src: ["/sounds/lesson_complete.mp3", "/sounds/lesson_complete.ogg"], preload: false, baseVolume: 0.8 },
  certificate:     { src: ["/sounds/certificate.mp3", "/sounds/certificate.ogg"],         preload: false, baseVolume: 0.85 },
  eco_hello:       { src: ["/sounds/eco_hello.mp3", "/sounds/eco_hello.ogg"],             preload: true,  baseVolume: 0.7 },
  eco_thinking:    { src: ["/sounds/eco_thinking.mp3", "/sounds/eco_thinking.ogg"],       preload: true,  baseVolume: 0.4, debounceMs: 400 },
  eco_happy:       { src: ["/sounds/eco_happy.mp3", "/sounds/eco_happy.ogg"],             preload: false, baseVolume: 0.7 },
  ambient_savanna: { src: ["/sounds/ambient_savanna.mp3", "/sounds/ambient_savanna.ogg"], preload: false, baseVolume: 0.2, loop: true },
};

const FLAG_ENABLED =
  (process.env.NEXT_PUBLIC_SOUNDS_ENABLED ?? "true") === "true";

export interface SoundManager {
  play(event: SoundEvent, opts?: PlayOptions): void;
  stop(event: SoundEvent): void;
  startAmbient(event: AmbientEvent): void;
  stopAmbient(): void;
  isMuted(): boolean;
  toggleMute(): void;
  setVolume(v: number): void;
  getVolume(): number;
  hasInteracted(): boolean;
  markInteracted(): void;
  subscribe(listener: () => void): () => void;
  getSnapshot(): SoundSnapshot;
  getServerSnapshot(): SoundSnapshot;
}

function createNoopManager(enabled: boolean): SoundManager {
  const snapshot: SoundSnapshot = {
    muted: true,
    volume: 0,
    firstInteraction: true,
    enabled,
  };
  return {
    play: () => {},
    stop: () => {},
    startAmbient: () => {},
    stopAmbient: () => {},
    isMuted: () => true,
    toggleMute: () => {},
    setVolume: () => {},
    getVolume: () => 0,
    hasInteracted: () => false,
    markInteracted: () => {},
    subscribe: () => () => {},
    getSnapshot: () => snapshot,
    getServerSnapshot: () => snapshot,
  };
}

function createBrowserManager(): SoundManager {
  const prefs: SoundPrefs = loadSoundPrefs();
  const howls = new Map<SoundEvent, Howl>();
  const loadStatus = new Map<SoundEvent, "ok" | "loading" | "error">();
  const warnedMissing = new Set<SoundEvent>();
  const lastPlayedAt = new Map<SoundEvent, number>();
  const listeners = new Set<() => void>();
  let currentAmbient: AmbientEvent | null = null;

  const motionMql =
    typeof window.matchMedia === "function"
      ? window.matchMedia("(prefers-reduced-motion: reduce)")
      : null;
  let motionReduced = motionMql?.matches ?? false;
  motionMql?.addEventListener?.("change", (ev) => {
    motionReduced = ev.matches;
    if (motionReduced && currentAmbient) stopAmbient();
    notify();
  });

  let cachedSnapshot: SoundSnapshot = {
    muted: prefs.muted,
    volume: prefs.volume,
    firstInteraction: prefs.firstInteraction,
    enabled: true,
  };

  function snapshot(): SoundSnapshot {
    return cachedSnapshot;
  }

  function invalidateSnapshot(): void {
    cachedSnapshot = {
      muted: prefs.muted,
      volume: prefs.volume,
      firstInteraction: prefs.firstInteraction,
      enabled: true,
    };
  }

  function notify() {
    invalidateSnapshot();
    for (const l of listeners) l();
  }

  function persist() {
    saveSoundPrefs(prefs);
  }

  function getOrCreateHowl(event: SoundEvent): Howl | null {
    const cached = howls.get(event);
    if (cached) return cached;
    const def = SOUND_CATALOG[event];
    if (!def) return null;
    loadStatus.set(event, "loading");
    const howl = new Howl({
      src: def.src,
      preload: def.preload,
      loop: def.loop ?? false,
      volume: 0,
      onload: () => loadStatus.set(event, "ok"),
      onloaderror: () => {
        loadStatus.set(event, "error");
        if (
          process.env.NODE_ENV === "development" &&
          !warnedMissing.has(event)
        ) {
          warnedMissing.add(event);
          console.warn(
            `[sounds] missing asset for "${event}" — expected at ${def.src[0]}. ` +
              `See public/sounds/SOUNDS.md for download sources.`,
          );
        }
      },
    });
    howls.set(event, howl);
    return howl;
  }

  function effectiveVolume(event: SoundEvent, override?: number): number {
    if (prefs.muted) return 0;
    const def = SOUND_CATALOG[event];
    const base = clamp(override ?? def.baseVolume, 0, 1);
    const v = clamp(prefs.volume, 0, VOLUME_MAX) * base;
    return motionReduced ? v * 0.5 : v;
  }

  function play(event: SoundEvent, opts?: PlayOptions): void {
    if (motionReduced && event.startsWith("ambient_")) return;
    if (prefs.muted) return;
    if (loadStatus.get(event) === "error") return;

    const def = SOUND_CATALOG[event];
    const debounce = def.debounceMs ?? DEFAULT_DEBOUNCE_MS;
    const now = Date.now();
    const last = lastPlayedAt.get(event) ?? 0;
    if (now - last < debounce) return;
    lastPlayedAt.set(event, now);

    const howl = getOrCreateHowl(event);
    if (!howl) return;
    howl.volume(effectiveVolume(event, opts?.volume));
    howl.play();
  }

  function stop(event: SoundEvent): void {
    const howl = howls.get(event);
    howl?.stop();
  }

  function startAmbient(event: AmbientEvent): void {
    if (motionReduced) return;
    if (prefs.muted) return;
    if (currentAmbient && currentAmbient !== event) stopAmbient();
    currentAmbient = event;
    const howl = getOrCreateHowl(event);
    if (!howl) return;
    howl.volume(effectiveVolume(event));
    if (!howl.playing()) howl.play();
  }

  function stopAmbient(): void {
    if (!currentAmbient) return;
    howls.get(currentAmbient)?.stop();
    currentAmbient = null;
  }

  function isMuted(): boolean {
    return prefs.muted;
  }

  function toggleMute(): void {
    prefs.muted = !prefs.muted;
    prefs.firstInteraction = false;
    if (prefs.muted) {
      // Stop everything currently playing.
      for (const howl of howls.values()) howl.stop();
      currentAmbient = null;
    }
    persist();
    notify();
  }

  function setVolume(v: number): void {
    prefs.volume = clamp(v, 0, VOLUME_MAX);
    // Apply to anything currently playing (ambient is the main case).
    if (currentAmbient) {
      const howl = howls.get(currentAmbient);
      howl?.volume(effectiveVolume(currentAmbient));
    }
    persist();
    notify();
  }

  function getVolume(): number {
    return prefs.volume;
  }

  function hasInteracted(): boolean {
    return !prefs.firstInteraction;
  }

  function markInteracted(): void {
    if (!prefs.firstInteraction) return;
    prefs.firstInteraction = false;
    persist();
    notify();
  }

  function subscribe(listener: () => void): () => void {
    listeners.add(listener);
    return () => listeners.delete(listener);
  }

  return {
    play,
    stop,
    startAmbient,
    stopAmbient,
    isMuted,
    toggleMute,
    setVolume,
    getVolume,
    hasInteracted,
    markInteracted,
    subscribe,
    getSnapshot: snapshot,
    getServerSnapshot: () => ({
      muted: defaultSoundPrefs.muted,
      volume: defaultSoundPrefs.volume,
      firstInteraction: defaultSoundPrefs.firstInteraction,
      enabled: true,
    }),
  };
}

export const soundManager: SoundManager =
  typeof window === "undefined" || !FLAG_ENABLED
    ? createNoopManager(FLAG_ENABLED)
    : createBrowserManager();
