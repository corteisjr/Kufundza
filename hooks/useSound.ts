"use client";

import { useCallback, useEffect, useSyncExternalStore } from "react";
import {
  type AmbientEvent,
  soundManager,
  type PlayOptions,
  type SoundEvent,
} from "@/lib/sounds";

export function useSound() {
  const snapshot = useSyncExternalStore(
    soundManager.subscribe,
    soundManager.getSnapshot,
    soundManager.getServerSnapshot,
  );

  const play = useCallback(
    (event: SoundEvent, opts?: PlayOptions) => soundManager.play(event, opts),
    [],
  );

  const stop = useCallback(
    (event: SoundEvent) => soundManager.stop(event),
    [],
  );
  const startAmbient = useCallback(
    (event: AmbientEvent) => soundManager.startAmbient(event),
    [],
  );
  const stopAmbient = useCallback(() => soundManager.stopAmbient(), []);

  const toggleMute = useCallback(() => soundManager.toggleMute(), []);
  const setVolume = useCallback((v: number) => soundManager.setVolume(v), []);

  return {
    play,
    stop,
    startAmbient,
    stopAmbient,
    toggleMute,
    setVolume,
    isMuted: snapshot.muted,
    volume: snapshot.volume,
    firstInteraction: snapshot.firstInteraction,
    enabled: snapshot.enabled,
  };
}

/**
 * Loops `eco_thinking` at its debounce interval while `active` is true.
 * Used to give Eco a "thinking" vocalization during chat streaming.
 */
export function useThinkingSound(active: boolean): void {
  useEffect(() => {
    if (!active) return;
    soundManager.play("eco_thinking");
    const handle = window.setInterval(() => {
      soundManager.play("eco_thinking");
    }, 800);
    return () => {
      window.clearInterval(handle);
      soundManager.stop("eco_thinking");
    };
  }, [active]);
}
