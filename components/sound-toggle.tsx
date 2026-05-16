"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Volume2, VolumeX } from "lucide-react";
import { useSound } from "@/hooks/useSound";

export function SoundToggle() {
  const { isMuted, toggleMute, firstInteraction, enabled } = useSound();

  const label = enabled
    ? isMuted
      ? "Ativar sons"
      : "Desativar sons"
    : "Sons desativados nesta build";

  return (
    <div className="relative">
      <button
        type="button"
        onClick={toggleMute}
        disabled={!enabled}
        aria-label={label}
        aria-pressed={!isMuted}
        title={label}
        className={
          "tap-pop grid h-12 w-12 place-items-center rounded-full border-[3px] border-terra/15 bg-white shadow-chunk transition hover:bg-creme-dark focus-visible:outline-dashed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sol disabled:cursor-not-allowed disabled:opacity-50"
        }
      >
        {isMuted ? (
          <VolumeX className="h-5 w-5 text-terra-soft" strokeWidth={2.8} />
        ) : (
          <Volume2 className="h-5 w-5 text-terra" strokeWidth={2.8} />
        )}
      </button>

      <AnimatePresence>
        {enabled && firstInteraction && isMuted ? (
          <motion.div
            key="sound-tip"
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.25 }}
            className="pointer-events-none absolute right-0 top-[calc(100%+8px)] z-40 whitespace-nowrap rounded-2xl border-[3px] border-sol/40 bg-white px-3 py-1.5 text-xs font-extrabold text-terra shadow-chunk"
            role="status"
          >
            🔊 Toque para ativar os sons!
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
